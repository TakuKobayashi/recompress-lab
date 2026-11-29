import { Buffer } from 'node:buffer';
import decodeWebp, { init } from '@jsquash/webp/decode.js';
import webpDecoder from '@jsquash/webp/codec/dec/webp_dec.wasm';
import { Jimp } from 'jimp';
import type { JimpInstance } from 'jimp';

await init(webpDecoder);

export async function readImage(input: ArrayBuffer, format: 'jpg' | 'png' | 'webp') {
  if (format === 'webp') {
    const { data, width, height } = await decodeWebp(input);
    return { data: Buffer.from(data), width, height };
  }
  return (await Jimp.read(Buffer.from(input))).bitmap;
}

export async function performEla(
  original: JimpInstance['bitmap'],
  { quality, scale }: { quality: number; scale: number }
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

  const png = await new Jimp({ width, height, data: output }).getBuffer('image/png');

  return {
    png,
    width,
    height,
    meanAbsoluteDifference: Number((totalDifference / (width * height * 3)).toFixed(4)),
  };
}
