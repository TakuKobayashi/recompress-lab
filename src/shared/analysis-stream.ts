export const analysisStreamType = 'application/octet-stream';

export type AnalysisEvent =
  | {
      type: 'detector';
      method: 'exif' | 'c2pa' | 'ela' | 'fft' | 'copyMove' | 'onnx';
      result: { score?: number; skipped?: boolean; details: object };
      contentType?: 'image/png' | 'image/jpeg';
    }
  | { type: 'complete'; result: Record<string, unknown> }
  | { type: 'error'; message: string };

export async function* readAnalysisStream(body: ReadableStream<Uint8Array>) {
  const reader = body.getReader();
  let pending: Uint8Array = new Uint8Array();
  async function take(size: number, allowEnd = false) {
    const data = new Uint8Array(size);
    let offset = 0;
    while (offset < size) {
      if (!pending.length) {
        const next = await reader.read();
        if (next.done) {
          if (allowEnd && offset === 0) return null;
          throw new Error('解析結果の受信が途中で終了しました。');
        }
        pending = next.value;
      }
      const length = Math.min(size - offset, pending.length);
      data.set(pending.subarray(0, length), offset);
      offset += length;
      pending = pending.subarray(length);
    }
    return data;
  }
  try {
    let prefix;
    while ((prefix = await take(8, true))) {
      const sizes = new DataView(prefix.buffer);
      const metadataBytes = sizes.getUint32(0);
      const imageBytes = sizes.getUint32(4);
      if (metadataBytes === 0 || metadataBytes > 1024 * 1024 || imageBytes > 16 * 1024 * 1024) {
        throw new Error('解析結果の形式が不正です。');
      }
      const event = JSON.parse(
        new TextDecoder().decode((await take(metadataBytes)) ?? undefined)
      ) as AnalysisEvent;
      const image = imageBytes ? await take(imageBytes) : null;
      yield { event, image };
    }
  } finally {
    await reader.cancel().catch(() => undefined);
    reader.releaseLock();
  }
}
