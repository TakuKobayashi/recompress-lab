import { Buffer } from 'node:buffer';
import { Jimp } from 'jimp';
import type { JimpInstance } from 'jimp';

export async function readImage(input: ArrayBuffer) {
  return (await Jimp.read(Buffer.from(input))).bitmap;
}

export async function performEla(
  original: JimpInstance['bitmap'],
  {
    quality,
    scale,
    outputType = 'image/png',
  }: {
    quality: number;
    scale: number;
    outputType?: 'image/png' | 'image/jpeg';
  }
) {
  const jpeg = await new Jimp(original).getBuffer('image/jpeg', { quality });
  const { data: recompressed } = (await Jimp.read(jpeg)).bitmap;
  const { width, height, data } = original;
  const output = Buffer.alloc(data.length);
  let totalDifference = 0;

  for (let index = 0; index < data.length; index += 4) {
    for (let channel = index; channel < index + 3; channel++) {
      const difference = Math.abs(data[channel] - recompressed[channel]);
      totalDifference += difference;
      output[channel] = Math.min(255, difference * scale);
    }
    output[index + 3] = 255;
  }

  const image = await new Jimp({ width, height, data: output }).getBuffer(outputType);

  return {
    image,
    width,
    height,
    meanAbsoluteDifference: Number((totalDifference / (width * height * 3)).toFixed(4)),
  };
}
