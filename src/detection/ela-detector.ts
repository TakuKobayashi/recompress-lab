import exifr from 'exifr';
import type { JimpInstance } from 'jimp';
import { elaBlockSize, performEla } from '../api/ela';
import type { DetectionResult } from './types';

export type ExifDetails = {
  status: 'present' | 'missing' | 'unavailable';
  software?: string;
  editingSoftware?: string;
  make?: string;
  model?: string;
  reason?: string;
};

const editors =
  /\b(?:Adobe Photoshop(?: Lightroom)?|Lightroom|GIMP|Affinity Photo|Capture One|Snapseed|darktable|Pixelmator)\b/i;

export async function readExif(image: Buffer): Promise<ExifDetails> {
  try {
    const tags = await exifr.parse(image, {
      tiff: true,
      exif: true,
      gps: false,
      ifd1: false,
      xmp: false,
      iptc: false,
      icc: false,
    });
    if (!tags || !Object.keys(tags).length) return { status: 'missing' };
    const text = (value: unknown) =>
      typeof value === 'string' ? value.trim().slice(0, 256) : undefined;
    const software = text(tags.Software);
    return {
      status: 'present',
      software,
      editingSoftware: software?.match(editors)?.[0],
      make: text(tags.Make),
      model: text(tags.Model),
    };
  } catch (error) {
    return {
      status: 'unavailable',
      reason: error instanceof Error ? error.message : String(error),
    };
  }
}

export async function elaDetector(
  bitmap: JimpInstance['bitmap'],
  exif: ExifDetails,
  includeImage = false,
  scale = 10
): Promise<DetectionResult> {
  const result = await performEla(bitmap, {
    collectBlocks: true,
    scale,
    outputType: includeImage ? 'image/jpeg' : undefined,
  });
  const blocks = result.blockMeans!.sort((left, right) => left - right);
  const p95 = blocks[Math.ceil(blocks.length * 0.95) - 1];
  const mean = result.meanAbsoluteDifference;
  // A one-level floor prevents a nearly black residual map from dominating the score.
  const ratio = (p95 + 1) / (mean + 1);
  return {
    score: Math.max(0, 1 - 1 / ratio),
    details: {
      exif,
      blockSize: elaBlockSize,
      blockCount: blocks.length,
      meanAbsoluteDifference: mean,
      blockP95: p95,
      p95ToMeanRatio: ratio,
      regularization: 1,
    },
    image: result.image && { contentType: 'image/jpeg', data: result.image },
  };
}
