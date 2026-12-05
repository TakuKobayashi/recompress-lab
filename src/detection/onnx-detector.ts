import { readFile } from 'node:fs/promises';
import { basename, resolve } from 'node:path';
import { Jimp, type JimpInstance } from 'jimp';
import type { InferenceSession } from 'onnxruntime-web';
import type { DetectionResult } from './types';

const rgbMean = [0.485, 0.456, 0.406];
const rgbDeviation = [0.229, 0.224, 0.225];

export type OnnxOptions = {
  modelPath?: string;
  inputSize?: number;
  outputName?: string;
  outputType?: 'logits' | 'probabilities';
  aiClass?: number | null;
  editingClass?: number;
};

export type OnnxDetails = {
  model: string;
  reason?: 'model_not_found';
  inputShape?: number[];
  outputName?: string;
  imageKind?: 'model_input';
  probabilities?: number[];
  aiGenerationProbability?: number;
  editingProbability?: number;
};

type Runtime = typeof import('onnxruntime-web/wasm');
let loaded: { path: string; runtime: Runtime; session: InferenceSession } | undefined;
let queue = Promise.resolve();

async function modelFor(path: string) {
  if (loaded?.path === path) return loaded;
  let bytes: Buffer;
  try {
    bytes = await readFile(path);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return;
    throw error;
  }
  const runtime = await import('onnxruntime-web/wasm');
  runtime.env.wasm.numThreads = 1;
  runtime.env.wasm.proxy = false;
  await loaded?.session.release();
  loaded = undefined;
  const session = await runtime.InferenceSession.create(bytes, { executionProviders: ['wasm'] });
  loaded = { path, runtime, session };
  return loaded;
}

function nchw(data: Buffer, size: number) {
  const pixels = size ** 2;
  const input = new Float32Array(pixels * 3);
  for (let channel = 0; channel < 3; channel++) {
    for (let pixel = 0; pixel < pixels; pixel++) {
      input[channel * pixels + pixel] =
        (data[pixel * 4 + channel] / 255 - rgbMean[channel]) / rgbDeviation[channel];
    }
  }
  return input;
}

function probabilitiesOf(data: Float32Array | Float64Array, type: OnnxOptions['outputType']) {
  if (!data.length || !data.every(Number.isFinite))
    throw new Error('ONNX classifier returned invalid numbers.');
  if (type === 'probabilities') {
    if (data.some((value) => value < 0 || value > 1))
      throw new Error('ONNX probabilities must be in [0, 1].');
    return data.length === 1 ? [1 - data[0], data[0]] : Array.from(data);
  }
  if (data.length === 1) {
    const positive = 1 / (1 + Math.exp(-data[0]));
    return [1 - positive, positive];
  }
  let peak = -Infinity;
  for (const value of data) peak = Math.max(peak, value);
  const distribution = Array.from(data, (value) => Math.exp(value - peak));
  const total = distribution.reduce((sum, value) => sum + value, 0);
  return distribution.map((value) => value / total);
}

export function onnxDetector(
  input: Pick<JimpInstance, 'bitmap'>,
  options: OnnxOptions = {},
  includeImage = false
): Promise<DetectionResult<OnnxDetails>> {
  const task = queue.then(async (): Promise<DetectionResult<OnnxDetails>> => {
    const path = resolve(
      options.modelPath ?? process.env.IMAGE_ONNX_MODEL_PATH ?? 'models/ai-detector.onnx'
    );
    const model = basename(path);
    const loadedModel = await modelFor(path);
    if (!loadedModel)
      return { score: 0, skipped: true, details: { model, reason: 'model_not_found' } };
    const { runtime, session } = loadedModel;
    const size = options.inputSize ?? 224;
    if (!Number.isInteger(size) || size < 1 || size > 1024)
      throw new Error('ONNX inputSize must be an integer from 1 to 1024.');
    if (session.inputNames.length !== 1)
      throw new Error('ONNX classifier must have a single RGB input.');
    const outputName = options.outputName ?? session.outputNames[0];
    if (!session.outputNames.includes(outputName))
      throw new Error('ONNX outputName does not exist in the model.');
    const preview = new Jimp(input.bitmap).clone().resize({ w: size, h: size });
    const inputShape = [1, 3, size, size];
    const tensor = new runtime.Tensor('float32', nchw(preview.bitmap.data, size), inputShape);
    const output = (await session.run({ [session.inputNames[0]]: tensor }, [outputName]))[
      outputName
    ];
    if (
      !output ||
      output.dims.length > 2 ||
      (output.dims.length === 2 && output.dims[0] !== 1) ||
      !(output.data instanceof Float32Array || output.data instanceof Float64Array)
    ) {
      throw new Error('ONNX classifier must return one floating-point score or class vector.');
    }
    const probabilities = probabilitiesOf(output.data, options.outputType);
    const probability = (index?: number | null) => {
      if (index === null || index === undefined) return;
      if (!Number.isInteger(index) || index < 0 || index >= probabilities.length) {
        throw new Error(`ONNX class index ${index} is out of range.`);
      }
      return probabilities[index];
    };
    const aiGenerationProbability = probability(
      options.aiClass === undefined ? 1 : options.aiClass
    );
    const editingProbability = probability(options.editingClass);
    if (aiGenerationProbability === undefined && editingProbability === undefined) {
      throw new Error('Select an AI-generation class or an editing class for the ONNX classifier.');
    }
    return {
      score: Math.max(aiGenerationProbability ?? 0, editingProbability ?? 0),
      details: {
        model,
        inputShape,
        outputName,
        probabilities,
        aiGenerationProbability,
        editingProbability,
        imageKind: includeImage ? 'model_input' : undefined,
      },
      image: includeImage
        ? { contentType: 'image/png', data: await preview.getBuffer('image/png') }
        : undefined,
    };
  });
  // Node uses one WASM thread and keeps a single model session resident.
  queue = task.then(
    () => undefined,
    () => undefined
  );
  return task;
}
