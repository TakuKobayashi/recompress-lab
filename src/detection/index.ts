import { imageSize } from 'image-size';
import { Jimp } from 'jimp';
import { c2paDetector } from './c2pa-detector';
import { copyMoveDetector } from './copy-move-detector';
import { elaDetector, readExif } from './ela-detector';
import { fftDetector } from './fft-detector';
import { onnxDetector, type OnnxDetails, type OnnxOptions } from './onnx-detector';
import type { DetectionImage, DetectionResult } from './types';

export type Method = 'c2pa' | 'ela' | 'fft' | 'copyMove' | 'onnx';
type Target = 'editing' | 'aiGeneration';
type Weights = Partial<Record<Target, Partial<Record<Method, number>>>>;
type Thresholds = { medium: number; high: number };

export type AnalyzeOptions = {
  fastExit?: boolean;
  includeImages?: boolean;
  elaScale?: number;
  trustAnchors?: string;
  maxDecodedPixels?: number;
  onnx?: OnnxOptions;
  weights?: Weights;
  thresholds?: Partial<Record<Target, Thresholds>>;
};

type Observer = {
  exif: (data: Awaited<ReturnType<typeof readExif>>) => Promise<void>;
  detector: (
    method: Method,
    data: Omit<DetectionResult<object>, 'image'>,
    image?: DetectionImage
  ) => Promise<void>;
};

const mimeTypes: Partial<Record<string, string>> = {
  jpg: 'image/jpeg',
  png: 'image/png',
  bmp: 'image/bmp',
  gif: 'image/gif',
  tiff: 'image/tiff',
};
const methods: Method[] = ['c2pa', 'ela', 'fft', 'copyMove', 'onnx'];
const maxSide = 1024;
const defaultWeights = {
  editing: { c2pa: 1, ela: 0.25, copyMove: 0.75, onnx: 1 },
  aiGeneration: { c2pa: 1, fft: 0.15, onnx: 0.85 },
};
const defaultThresholds = { medium: 0.4, high: 0.7 };

function readWeights(overrides?: Weights) {
  const env = process.env.IMAGE_DETECTION_WEIGHTS;
  const configured = overrides ?? (env ? (JSON.parse(env) as Weights) : {});
  if (!configured || typeof configured !== 'object' || Array.isArray(configured)) {
    throw new Error('Detection weights must be an object.');
  }
  for (const [target, weights] of Object.entries(configured)) {
    if (
      (target !== 'editing' && target !== 'aiGeneration') ||
      !weights ||
      typeof weights !== 'object' ||
      Array.isArray(weights)
    ) {
      throw new Error(`Invalid detection weights for ${target}.`);
    }
    for (const [method, weight] of Object.entries(weights)) {
      if (!methods.includes(method as Method) || !Number.isFinite(weight) || weight < 0) {
        throw new Error(`Weight for ${target}.${method} must be finite and nonnegative.`);
      }
    }
  }
  return {
    editing: { ...defaultWeights.editing, ...configured.editing },
    aiGeneration: { ...defaultWeights.aiGeneration, ...configured.aiGeneration },
  };
}

function validateThresholds(thresholds: Thresholds) {
  if (
    !Number.isFinite(thresholds.medium) ||
    !Number.isFinite(thresholds.high) ||
    thresholds.medium < 0 ||
    thresholds.high > 1 ||
    thresholds.medium >= thresholds.high
  ) {
    throw new Error('Detection thresholds must satisfy 0 ≤ medium < high ≤ 1.');
  }
  return thresholds;
}

function verdict(
  values: Partial<Record<Method, number>>,
  weights: Partial<Record<Method, number>>,
  thresholds: Thresholds,
  confirmed: boolean,
  classify = true
) {
  const sources = methods.flatMap((method) => {
    const score = values[method];
    const weight = weights[method] ?? 0;
    return score !== undefined && weight > 0 ? [{ method, score, weight }] : [];
  });
  const largest = sources.reduce((maximum, source) => Math.max(maximum, source.weight), 0);
  const total = sources.reduce((sum, source) => sum + source.weight / largest, 0);
  const score = confirmed
    ? 1
    : total > 0
      ? sources.reduce((sum, source) => sum + source.score * (source.weight / largest), 0) / total
      : null;
  const level: 'low' | 'medium' | 'high' | null =
    score === null || (!classify && !confirmed)
      ? null
      : score >= thresholds.high
        ? 'high'
        : score >= thresholds.medium
          ? 'medium'
          : 'low';
  return { score, level, confirmed, thresholds, sources };
}

function skipped(reason: string, message?: string): DetectionResult {
  return { score: 0, skipped: true, details: { reason, message } };
}

async function safely<T extends object>(detect: () => Promise<DetectionResult<T>>) {
  try {
    return await detect();
  } catch (error) {
    return skipped('detector_failed', error instanceof Error ? error.message : String(error));
  }
}

export async function analyzeImage(
  buffer: Buffer,
  options: AnalyzeOptions = {},
  observer?: Observer
) {
  const weights = readWeights(options.weights);
  const editingThresholds = validateThresholds(options.thresholds?.editing ?? defaultThresholds);
  const aiThresholds = validateThresholds(options.thresholds?.aiGeneration ?? defaultThresholds);
  const maxDecodedPixels = options.maxDecodedPixels ?? 8_000_000;
  if (!Number.isSafeInteger(maxDecodedPixels) || maxDecodedPixels <= 0) {
    throw new Error('maxDecodedPixels must be a positive integer.');
  }
  const original = imageSize(buffer);
  const mimeType = original.type && mimeTypes[original.type];
  if (!mimeType || original.width < 1 || original.height < 1) {
    throw new Error('Unsupported image. Expected JPEG, PNG, BMP, GIF, or TIFF.');
  }
  const [c2pa, exif] = await Promise.all([
    c2paDetector(buffer, mimeType, options.trustAnchors),
    readExif(buffer),
  ]);
  const integrityMismatch = c2pa.details.confirmed?.tampered ?? false;
  const signedAiGeneration = c2pa.details.confirmed?.aiGenerated ?? false;
  const early = options.fastExit === true && (integrityMismatch || signedAiGeneration);
  const includeImages = options.includeImages ?? false;
  const results: Record<Method, DetectionResult<object>> = {
    c2pa,
    ela: skipped('fast_exit'),
    fft: skipped('fast_exit'),
    copyMove: skipped('fast_exit'),
    onnx: skipped('fast_exit'),
  };
  async function report(method: Method, detection: DetectionResult<object>) {
    if (!observer) {
      results[method] = detection;
      return;
    }
    const { image, ...data } = detection;
    results[method] = data;
    await observer.detector(method, data, image);
  }
  await observer?.exif(exif);
  await report('c2pa', c2pa);
  const input = {
    mimeType,
    bytes: buffer.length,
    width: original.width,
    height: original.height,
    analyzedWidth: null as number | null,
    analyzedHeight: null as number | null,
  };
  if (!early) {
    let prepared: Awaited<ReturnType<typeof Jimp.read>> | undefined;
    let unavailable: DetectionResult | undefined;
    if (original.width * original.height > maxDecodedPixels) {
      unavailable = skipped('decoded_pixel_budget_exceeded', `Pixel budget: ${maxDecodedPixels}`);
    } else {
      try {
        prepared = await Jimp.read(buffer);
      } catch (error) {
        unavailable = skipped(
          'decode_failed',
          error instanceof Error ? error.message : String(error)
        );
      }
    }
    if (unavailable) {
      results.ela = results.fft = results.copyMove = results.onnx = unavailable;
    }
    if (prepared) {
      const image = prepared;
      const ratio = Math.min(1, maxSide / Math.max(image.width, image.height));
      if (ratio < 1)
        image.resize({
          w: Math.max(1, Math.round(image.width * ratio)),
          h: Math.max(1, Math.round(image.height * ratio)),
        });
      input.analyzedWidth = image.width;
      input.analyzedHeight = image.height;
      const tasks = {
        ela: () => safely(() => elaDetector(image.bitmap, exif, includeImages, options.elaScale)),
        fft: () => safely(() => fftDetector(image, includeImages)),
        copyMove: () => safely(() => copyMoveDetector(image, includeImages)),
        onnx: () => safely(() => onnxDetector(image, options.onnx, includeImages)),
      };
      const entries = ['ela', 'fft', 'copyMove', 'onnx'] as const;
      if (observer) {
        for (const method of entries) await report(method, await tasks[method]());
      } else {
        await Promise.all(entries.map(async (method) => report(method, await tasks[method]())));
      }
    }
  }
  if (observer && input.analyzedWidth === null) {
    for (const method of methods.slice(1)) await report(method, results[method]);
  }
  const model = results.onnx.details as OnnxDetails;
  const evidence = (method: Method) =>
    results[method].skipped ? undefined : results[method].score;
  const editing = verdict(
    {
      c2pa:
        integrityMismatch || (c2pa.details.signerTrusted && c2pa.details.edited) ? 1 : undefined,
      ela: evidence('ela'),
      fft: evidence('fft'),
      copyMove: evidence('copyMove'),
      onnx: model.editingProbability,
    },
    weights.editing,
    editingThresholds,
    integrityMismatch
  );
  const aiGeneration = verdict(
    {
      c2pa: signedAiGeneration ? 1 : undefined,
      ela: evidence('ela'),
      fft: evidence('fft'),
      copyMove: evidence('copyMove'),
      onnx: model.aiGenerationProbability,
    },
    weights.aiGeneration,
    aiThresholds,
    signedAiGeneration,
    model.aiGenerationProbability !== undefined
  );
  const images: Partial<Record<Method, DetectionImage>> = {};
  const detectors = {} as Record<Method, Omit<DetectionResult<object>, 'image'>>;
  for (const method of methods) {
    const { image, ...result } = results[method];
    detectors[method] = result;
    if (image) images[method] = image;
  }
  return { version: 1, input, fastExit: early, exif, editing, aiGeneration, detectors, images };
}
