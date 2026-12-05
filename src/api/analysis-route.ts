import { readFile } from 'node:fs/promises';
import { Hono } from 'hono';
import { stream } from 'hono/streaming';
import { imageSize } from 'image-size';
import { analyzeImage } from '../detection';
import { analysisStreamType, type AnalysisEvent } from '../shared/analysis-stream';

export const analysisRoute = new Hono().post('/api/analyze', async (c) => {
  let form: FormData;
  try {
    form = await c.req.formData();
  } catch {
    return c.json({ error: '画像の送信形式が正しくありません。' }, 400);
  }
  const file = form.get('image');
  if (!(file instanceof File)) return c.json({ error: '画像を指定してください。' }, 400);
  const buffer = Buffer.from(await file.arrayBuffer());
  try {
    const { type } = imageSize(buffer);
    if (type !== 'png' && type !== 'jpg')
      return c.json({ error: 'JPEG または PNG を指定してください。' }, 415);
  } catch {
    return c.json({ error: '画像を読み取れません。' }, 400);
  }
  const scale = Number(form.get('scale') ?? 10);
  if (!Number.isInteger(scale) || scale < 1 || scale > 50) {
    return c.json({ error: '差分の増幅係数は1〜50の整数を指定してください。' }, 400);
  }
  const includeImages = form.get('includeImage') === 'true';
  c.header('Content-Type', analysisStreamType);
  c.header('Cache-Control', 'no-store, no-transform');
  return stream(c, async (body) => {
    async function send(event: AnalysisEvent, image?: Uint8Array) {
      if (body.aborted) throw new Error('Analysis stream closed');
      const json = new TextEncoder().encode(JSON.stringify(event));
      const prefix = new DataView(new ArrayBuffer(8));
      prefix.setUint32(0, json.length);
      prefix.setUint32(4, image?.length ?? 0);
      await body.write(new Uint8Array(prefix.buffer));
      await body.write(json);
      if (image) await body.write(image);
      if (body.aborted) throw new Error('Analysis stream closed');
    }
    try {
      const pem = process.env.IMAGE_C2PA_TRUST_ANCHORS_PATH;
      const { images: _images, ...result } = await analyzeImage(
        buffer,
        {
          includeImages,
          elaScale: scale,
          trustAnchors: pem ? await readFile(pem, 'utf8') : undefined,
        },
        {
          exif: (details) =>
            send({
              type: 'detector',
              method: 'exif',
              result: { details, skipped: details.status !== 'present' },
            }),
          detector: (method, result, image) =>
            send(
              { type: 'detector', method, result, contentType: image?.contentType },
              image?.data
            ),
        }
      );
      await send({ type: 'complete', result });
    } catch (error) {
      if (!body.aborted) {
        console.error('Integrated image analysis failed:', error);
        await send({ type: 'error', message: '画像の解析に失敗しました。' });
      }
    }
  });
});
