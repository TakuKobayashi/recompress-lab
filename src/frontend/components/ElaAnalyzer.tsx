import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import styles from './ElaAnalyzer.module.css';

const imageTypes = 'image/jpeg,image/jpg,image/png';
const elaPath = '/api/ela?format=json&includeImage=true';
const apiOrigin = import.meta.env.VITE_ELA_API_ORIGIN;
const elaEndpoint = apiOrigin ? new URL(elaPath, apiOrigin).href : elaPath;

type AnalysisResponse = {
  original: { filename: string; size: number; width: number; height: number };
  quality: number;
  scale: number;
  meanAbsoluteDifference: number;
  image?: { contentType: 'image/jpeg'; jpegBase64: string };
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

export default function ElaAnalyzer() {
  const [isDragging, setIsDragging] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [quality, setQuality] = useState(75);
  const [scale, setScale] = useState(10);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<{
    image: Blob;
    json: Blob;
    summary: string;
  } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const previewUrl = useObjectUrl(file);
  const elaUrl = useObjectUrl(result?.image ?? null);
  const jsonUrl = useObjectUrl(result?.json ?? null);

  function selectFile(nextFile: File) {
    setFile(null);
    setResult(null);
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
    setError(null);

    try {
      const form = new FormData();
      form.set('image', file);
      form.set('quality', String(quality));
      form.set('scale', String(scale));

      const response = await fetch(elaEndpoint, { method: 'POST', body: form });
      if (!response.ok) {
        const body = await response.json().catch(() => null);
        throw new Error(body?.error ?? `解析に失敗しました (HTTP ${response.status})`);
      }

      const rawJson = await response.text();
      const data: AnalysisResponse = JSON.parse(rawJson);
      const image = data.image;
      if (image?.contentType !== 'image/jpeg' || typeof image.jpegBase64 !== 'string') {
        throw new Error('API から JPEG の差分画像を取得できませんでした。');
      }
      const { jpegBase64, contentType } = image;
      const bytes = Uint8Array.from(atob(jpegBase64), (character) => character.charCodeAt(0));

      setResult({
        image: new Blob([bytes], { type: contentType }),
        json: new Blob([rawJson], { type: 'application/json' }),
        summary: JSON.stringify(
          {
            ...data,
            image: { contentType, jpegBase64: '（画像データは表示を省略）' },
          },
          null,
          2
        ),
      });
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
              JPEG 再圧縮品質 <output>{quality}</output>
              <input
                type="range"
                min="1"
                max="99"
                value={quality}
                onChange={(event) => setQuality(Number(event.target.value))}
              />
            </label>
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
            <button type="submit">{isAnalyzing ? '解析中…' : 'ELA 解析を実行'}</button>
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
          <figure>
            <figcaption>ELA 差分（JPEG）</figcaption>
            {result && elaUrl ? (
              <img src={elaUrl} alt="JPEG 再圧縮によるピクセル差分の可視化" />
            ) : (
              <p role="status">
                {isAnalyzing ? '変換しています…' : '解析を実行すると表示されます'}
              </p>
            )}
          </figure>
        </div>
      )}

      {result && (
        <section className={styles.json} aria-label="API レスポンス">
          <div className={styles.resultHeader}>
            <h2>
              API レスポンス <code>JSON</code>
            </h2>
            <div className={styles.actions}>
              <a href={elaUrl} download="ela-result.jpg">
                ELA 画像を保存
              </a>
              <a href={jsonUrl} download="ela-result.json">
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
