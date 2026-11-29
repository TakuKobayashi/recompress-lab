import { Hono } from 'hono';
import { bodyLimit } from 'hono/body-limit';
import { cors } from 'hono/cors';
import { logger } from 'hono/logger';
import { imageSize } from 'image-size';
import { performEla, readImage } from './ela';

const maxSize = 10 * 1024 * 1024;
const maxPixels = 2_000_000;

function readParameter(formData: FormData, name: string, fallback: number, max: number) {
  const value = formData.get(name);
  if (value === null || value === '') return fallback;
  if (typeof value !== 'string' || !/^[+-]?\d+$/.test(value.trim())) return null;
  return Math.min(max, Math.max(1, Number(value)));
}

export function createApp(runtime: 'cloudflare-workers' | 'aws-lambda') {
  const app = new Hono();

  app.use('/api/*', logger());
  app.use(
    '/api/*',
    cors({
      origin: '*',
      allowMethods: ['GET', 'POST', 'OPTIONS'],
      allowHeaders: ['Content-Type', 'Accept'],
    })
  );

  app.get('/api/health', (c) =>
    c.json({ status: 'ok', runtime, timestamp: new Date().toISOString() })
  );

  app.post(
    '/api/ela',
    bodyLimit({
      maxSize: maxSize + 64 * 1024,
      onError: (c) => c.json({ error: 'Multipart request is too large.' }, 413),
    }),
    async (c) => {
      const format = c.req.query('format');
      if (format !== undefined && format !== 'png' && format !== 'json') {
        return c.json({ error: 'format must be png or json.' }, 400);
      }

      let formData: FormData;
      try {
        formData = await c.req.formData();
      } catch {
        return c.json({ error: 'Invalid multipart/form-data request.' }, 400);
      }

      const file = formData.get('image') as File | string | null;
      if (!(file instanceof File)) {
        return c.json({ error: 'Missing required field: image (file).' }, 400);
      }
      if (file.size > maxSize) {
        return c.json({ error: 'Image too large. Maximum file size is 10 MiB.' }, 413);
      }

      const mime = file.type === 'image/jpg' ? 'image/jpeg' : file.type;
      if (mime !== 'image/jpeg' && mime !== 'image/png') {
        return c.json({ error: 'Unsupported image type. Allowed: JPEG, PNG.' }, 415);
      }

      const quality = readParameter(formData, 'quality', 75, 99);
      const scale = readParameter(formData, 'scale', 10, 50);
      if (quality === null || scale === null) {
        return c.json({ error: 'quality and scale must be integers.' }, 400);
      }

      const input = await file.arrayBuffer();
      let image: Awaited<ReturnType<typeof readImage>>;
      try {
        const { type, width, height } = imageSize(new Uint8Array(input));
        const expectedType = mime === 'image/jpeg' ? 'jpg' : 'png';
        if (type !== expectedType) {
          return c.json({ error: 'Image content does not match the declared format.' }, 415);
        }
        if (width < 1 || height < 1 || width * height > maxPixels) {
          return c.json({ error: 'Image dimensions exceed the limit of 2,000,000 pixels.' }, 413);
        }
        image = await readImage(input);
      } catch {
        return c.json({ error: 'The image is invalid or could not be decoded.' }, 400);
      }

      const { png, width, height, meanAbsoluteDifference } = await performEla(image, {
        quality,
        scale,
      });
      const cacheHeaders = { 'Cache-Control': 'no-store' };

      if (format === 'json') {
        return c.json(
          {
            original: { filename: file.name, size: file.size, width, height },
            quality,
            scale,
            meanAbsoluteDifference,
            image: { contentType: 'image/png', pngBase64: png.toString('base64') },
          },
          200,
          cacheHeaders
        );
      }

      return c.body(new Uint8Array(png), 200, {
        ...cacheHeaders,
        'Content-Type': 'image/png',
        'Content-Disposition': 'inline; filename="ela-result.png"',
        'X-ELA-Quality': String(quality),
        'X-ELA-Scale': String(scale),
        'X-Original-Filename': file.name.replace(/[^ -~]+/g, encodeURIComponent),
        'X-Original-Size': String(file.size),
      });
    }
  );

  app.notFound((c) => c.json({ error: 'Not found.' }, 404));
  app.onError((error, c) => {
    console.error('ELA request failed:', error);
    return c.json({ error: 'Failed to process image.' }, 500);
  });

  return app;
}
