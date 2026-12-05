import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import {
  analysisStreamType,
  readAnalysisStream,
  type AnalysisEvent,
} from '../../shared/analysis-stream';
import styles from './ElaAnalyzer.module.css';

const imageTypes = 'image/jpeg,image/jpg,image/png';
const analysisPath = '/api/analyze';
const apiOrigin = import.meta.env.VITE_ELA_API_ORIGIN;
const analysisEndpoint = apiOrigin ? new URL(analysisPath, apiOrigin).href : analysisPath;

type DetectorEvent = Extract<AnalysisEvent, { type: 'detector' }>;
type DetectorResult = DetectorEvent & { image: Blob | null };
const methods = {
  c2pa: 'C2PA 来歴',
  exif: 'EXIF',
  ela: 'ブロック ELA 差分',
  fft: 'FFT 周波数スペクトル',
  copyMove: 'Copy-Move 対応点',
  onnx: 'ONNX モデル入力',
};

function useObjectUrl(blob: Blob | null) {
  const [url, setUrl] = useState<string>();

  useEffect(() => {
    const nextUrl = blob ? URL.createObjectURL(blob) : undefined;
    setUrl(nextUrl);
    return () => {
      if (nextUrl) URL.revokeObjectURL(nextUrl);
    };
  }, [blob]);

  return url;
}

function DetectorCard({ method, result, image }: DetectorResult) {
  const imageUrl = useObjectUrl(image);
  const details = result.details as { status?: string; reason?: string };
  const status = result.skipped
    ? method === 'exif' && details.status === 'missing'
      ? 'EXIF なし'
      : '解析対象外'
    : result.score === undefined
      ? 'メタデータあり'
      : `スコア ${result.score.toFixed(3)}`;
  return (
    <figure>
      <figcaption>
        {methods[method]} · {status}
      </figcaption>
      {imageUrl && (
        <a href={imageUrl} download={`${method}.${image?.type === 'image/jpeg' ? 'jpg' : 'png'}`}>
          <img src={imageUrl} alt={methods[method]} />
        </a>
      )}
    </figure>
  );
}

export default function ElaAnalyzer() {
  const [isDragging, setIsDragging] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [scale, setScale] = useState(10);
  const [includeImages, setIncludeImages] = useState(true);
  const [detectors, setDetectors] = useState<DetectorResult[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<{
    json: Blob;
    summary: string;
  } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const previewUrl = useObjectUrl(file);
  const jsonUrl = useObjectUrl(result?.json ?? null);

  function selectFile(nextFile: File) {
    setFile(null);
    setResult(null);
    setDetectors([]);
    if (!imageTypes.split(',').includes(nextFile.type)) {
      setError('JPEG または PNG の画像を選んでください。');
      return;
    }
    setError(null);
    setFile(nextFile);
  }

  async function analyze(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!file || isAnalyzing) return;

    setIsAnalyzing(true);
    setResult(null);
    setDetectors([]);
    setError(null);

    try {
      const form = new FormData();
      form.set('image', file);
      form.set('scale', String(scale));
      if (includeImages) form.set('includeImage', 'true');

      const response = await fetch(analysisEndpoint, { method: 'POST', body: form });
      if (!response.ok) {
        const body = await response.json().catch(() => null);
        throw new Error(body?.error ?? `解析に失敗しました (HTTP ${response.status})`);
      }

      if (!response.body || !response.headers.get('content-type')?.startsWith(analysisStreamType)) {
        throw new Error('解析結果の形式が正しくありません。');
      }
      let complete = false;
      for await (const { event, image } of readAnalysisStream(response.body)) {
        if (event.type === 'error') throw new Error(event.message);
        if (event.type === 'detector') {
          const blob =
            image && event.contentType ? new Blob([image], { type: event.contentType }) : null;
          setDetectors((current) => [...current, { ...event, image: blob }]);
        } else if (event.type === 'complete') {
          const summary = JSON.stringify(event.result, null, 2);
          setResult({ json: new Blob([summary], { type: 'application/json' }), summary });
          complete = true;
        }
      }
      if (!complete) throw new Error('解析結果の受信が途中で終了しました。');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : '解析に失敗しました。');
    } finally {
      setIsAnalyzing(false);
    }
  }

  return (
    <div>
      <form onSubmit={analyze} aria-busy={isAnalyzing}>
        <div
          className={`${styles.dropzone} ${isDragging ? styles.dragging : ''}`}
          onDragOver={(event) => {
            event.preventDefault();
            event.dataTransfer.dropEffect = isAnalyzing ? 'none' : 'copy';
            if (!isAnalyzing) setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(event) => {
            event.preventDefault();
            setIsDragging(false);
            const droppedFile = event.dataTransfer.files[0];
            if (droppedFile && !isAnalyzing) selectFile(droppedFile);
          }}
        >
          <strong>ここに画像をドラッグ＆ドロップ</strong>
          <p id="image-formats">JPEG・PNG</p>
          <label className={styles.choose}>
            画像を選択
            <input
              className={styles.fileInput}
              type="file"
              accept={imageTypes}
              aria-describedby="image-formats"
              disabled={isAnalyzing}
              onChange={(event) => {
                const selected = event.currentTarget.files?.[0];
                if (selected) selectFile(selected);
                event.currentTarget.value = '';
              }}
            />
          </label>
          {file && (
            <p className={styles.filename}>
              {file.name} · {(file.size / 1024).toFixed(1)} KiB
            </p>
          )}
        </div>

        {file && (
          <fieldset className={styles.params} disabled={isAnalyzing}>
            <label>
              差分の増幅係数 <output>{scale}×</output>
              <input
                type="range"
                min="1"
                max="50"
                value={scale}
                onChange={(event) => setScale(Number(event.target.value))}
              />
            </label>
            <label className={styles.imageOption}>
              <input
                type="checkbox"
                checked={includeImages}
                onChange={(event) => setIncludeImages(event.target.checked)}
              />
              変換後の画像を表示
            </label>
            <button type="submit">{isAnalyzing ? '解析中…' : '画像を解析'}</button>
          </fieldset>
        )}
      </form>

      {error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}

      {file && previewUrl && (
        <div className={styles.comparison}>
          <figure>
            <figcaption>元画像</figcaption>
            <img src={previewUrl} alt="アップロードした元画像" />
          </figure>
          {detectors.map((detector) => (
            <DetectorCard key={detector.method} {...detector} />
          ))}
          {isAnalyzing && <p role="status">解析結果を受信しています…</p>}
        </div>
      )}

      {result && (
        <section className={styles.json} aria-label="API レスポンス">
          <div className={styles.resultHeader}>
            <h2>
              API レスポンス <code>JSON</code>
            </h2>
            <div className={styles.actions}>
              <a href={jsonUrl} download="analysis-result.json">
                完全な JSON を保存
              </a>
            </div>
          </div>
          <pre tabIndex={0}>{result.summary}</pre>
        </section>
      )}
    </div>
  );
}
