import FFT from 'fft.js';
import { Jimp, type JimpInstance } from 'jimp';
import type { DetectionResult } from './types';

const size = 256;
const half = size / 2;
const window = Float64Array.from(
  { length: size },
  (_, i) => 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / (size - 1))
);
const signedFrequency = (i: number) => (i < half ? i : i - size);
const radius = Float32Array.from({ length: size ** 2 }, (_, index) =>
  Math.hypot(signedFrequency(index % size), signedFrequency(Math.floor(index / size)))
);

function powerSpectrum(grayscale: Buffer, mean: number) {
  const fft = new FFT(size);
  const row = new Array<number>(size);
  const input = fft.createComplexArray();
  const output = fft.createComplexArray();
  const rows = new Float64Array(size ** 2 * 2);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++)
      row[x] = (grayscale[(y * size + x) * 4] - mean) * window[x] * window[y];
    fft.realTransform(output, row);
    fft.completeSpectrum(output);
    rows.set(output, y * size * 2);
  }
  const power = new Float64Array(size ** 2);
  for (let x = 0; x < size; x++) {
    for (let y = 0; y < size; y++) {
      const offset = (y * size + x) * 2;
      input[y * 2] = rows[offset];
      input[y * 2 + 1] = rows[offset + 1];
    }
    fft.transform(output, input);
    for (let y = 0; y < size; y++) {
      power[y * size + x] = (output[y * 2] ** 2 + output[y * 2 + 1] ** 2) / size ** 4;
    }
  }
  return power;
}

function median(values: number[]) {
  values.sort((left, right) => left - right);
  return (values[(values.length - 1) >> 1] + values[values.length >> 1]) / 2;
}

async function spectrumImage(power: Float64Array) {
  const image = new Jimp({ width: size, height: size });
  const values = Float64Array.from(power, (value) => Math.log1p(value * size ** 2));
  const peak = values.reduce((max, value) => Math.max(max, value), 0) || 1;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const value = Math.round(
        (255 * values[((y + half) % size) * size + ((x + half) % size)]) / peak
      );
      const index = (y * size + x) * 4;
      image.bitmap.data.set([value, value, value, 255], index);
    }
  }
  return { contentType: 'image/png' as const, data: await image.getBuffer('image/png') };
}

export async function fftDetector(
  input: Pick<JimpInstance, 'bitmap'>,
  includeImage = false
): Promise<DetectionResult> {
  const { data } = new Jimp(input.bitmap).clone().resize({ w: size, h: size }).greyscale().bitmap;
  let sum = 0;
  let squared = 0;
  for (let i = 0; i < data.length; i += 4) {
    sum += data[i];
    squared += data[i] ** 2;
  }
  const mean = sum / size ** 2;
  const variance = Math.max(0, squared / size ** 2 - mean ** 2);
  const power = powerSpectrum(data, mean);
  const image = includeImage ? await spectrumImage(power) : undefined;
  if (variance === 0) return { score: 0, details: { size, reason: 'constant_luminance' }, image };

  const bins = Array.from({ length: half }, () => [] as number[]);
  for (let index = 0; index < power.length; index++) {
    const r = Math.floor(radius[index]);
    if (r < half) bins[r].push(power[index]);
  }
  const ringMedians = bins.map(median);
  const floor = (variance / size ** 2) * 1e-4;
  let peakRatio = 0;
  let peakFrequency: { x: number; y: number } | undefined;
  let tested = 0;
  for (let index = 0; index < power.length; index++) {
    const r = Math.floor(radius[index]);
    if (r < 48 || r >= half) continue;
    const x = signedFrequency(index % size);
    const y = signedFrequency(Math.floor(index / size));
    if (Math.abs(x) <= 2 || y <= 2) continue;
    tested++;
    const background = Math.max(floor, ringMedians[r] / Math.LN2);
    const ratio = power[index] / background;
    if (ratio > peakRatio) {
      peakRatio = ratio;
      peakFrequency = { x, y };
    }
  }
  // An exponential periodogram tail provides a reference for isolated peaks.
  const peakReference = Math.log(tested / 0.01);
  const peakScore = Math.max(0, (peakRatio - peakReference) / (peakRatio + peakReference));
  const band = (from: number, to: number) =>
    median(ringMedians.slice(from, to).map((value) => Math.max(value, floor)));
  const bands = [band(24, 40), band(54, 74), band(84, 108)];
  const middleDecay = Math.log(bands[0] / bands[1]) / Math.log(64 / 32);
  const highDecay = Math.log(bands[1] / bands[2]) / Math.log(96 / 64);
  const flattening = Math.max(0, middleDecay - highDecay);
  const decayScore = flattening / (1 + flattening);
  return {
    score: Math.max(peakScore, decayScore),
    details: {
      size,
      peakFrequency,
      peakRatio,
      peakReference,
      peakScore,
      middleDecay,
      highDecay,
      decayScore,
    },
    image,
  };
}
