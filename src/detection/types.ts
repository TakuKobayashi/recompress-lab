import type { Buffer } from 'node:buffer';

export type DetectionImage = {
  contentType: 'image/png' | 'image/jpeg';
  data: Buffer;
};

export type DetectionResult<Details extends object = Record<string, unknown>> = {
  score: number;
  details: Details;
  skipped?: true;
  image?: DetectionImage;
};
