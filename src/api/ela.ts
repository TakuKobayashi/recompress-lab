import { Buffer } from 'node:buffer';
import { Jimp } from 'jimp';
import type { JimpInstance } from 'jimp';

const recompressionQuality = 95;
export const elaBlockSize = 8;

export async function readImage(input: ArrayBuffer) {
  return (await Jimp.read(Buffer.from(input))).bitmap;
}

export async function performEla(
  original: JimpInstance['bitmap'],
  {
    scale,
    outputType,
    collectBlocks,
  }: {
    scale: number;
    outputType?: 'image/png' | 'image/jpeg';
    collectBlocks?: boolean;
  }
) {
  const jpeg = await new Jimp(original).getBuffer('image/jpeg', {
    quality: recompressionQuality,
  });
  const { data: recompressed } = (await Jimp.read(jpeg)).bitmap;
  const { width, height, data } = original;
  const output = outputType ? Buffer.alloc(data.length) : undefined;
  const blockColumns = Math.ceil(width / elaBlockSize);
  const blockTotals = collectBlocks
    ? new Uint32Array(blockColumns * Math.ceil(height / elaBlockSize))
    : undefined;
  let totalDifference = 0;

  for (let index = 0; index < data.length; index += 4) {
    let pixelDifference = 0;
    for (let channel = index; channel < index + 3; channel++) {
      const difference = Math.abs(data[channel] - recompressed[channel]);
      pixelDifference += difference;
      if (output) output[channel] = Math.min(255, difference * scale);
    }
    totalDifference += pixelDifference;
    if (blockTotals) {
      const pixel = index / 4;
      const column = Math.floor((pixel % width) / elaBlockSize);
      const row = Math.floor(pixel / width / elaBlockSize);
      blockTotals[row * blockColumns + column] += pixelDifference;
    }
    if (output) output[index + 3] = 255;
  }
  const blockMeans =
    blockTotals &&
    Array.from(blockTotals, (sum, index) => {
      const blockWidth = Math.min(elaBlockSize, width - (index % blockColumns) * elaBlockSize);
      const blockHeight = Math.min(
        elaBlockSize,
        height - Math.floor(index / blockColumns) * elaBlockSize
      );
      return sum / (blockWidth * blockHeight * 3);
    });

  const image =
    output && outputType
      ? await new Jimp({ width, height, data: output }).getBuffer(outputType)
      : undefined;

  return {
    image,
    width,
    height,
    blockMeans,
    meanAbsoluteDifference: Number((totalDifference / (width * height * 3)).toFixed(4)),
  };
}
