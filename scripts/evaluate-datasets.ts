import { randomUUID } from 'node:crypto';
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { basename, dirname, extname, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { createApp } from '../src/api/app';

const root = fileURLToPath(new URL('../', import.meta.url));
const datasets = join(root, '.datasets');
const mimeTypes: Record<string, string> = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
};

type Sample = {
  dataset: string;
  path: string;
  label?: string;
};

type ViewerManifest = {
  features: { name: string; type: { _type?: string; names?: string[] } }[];
  rows: { row: Record<string, unknown> }[];
};

type ElaResponse = Record<string, unknown> & {
  meanAbsoluteDifference: number;
  image?: { contentType?: string; jpegBase64?: string };
};

const posixPath = (path: string) => path.split(sep).join('/');
const markdown = (text: string) => text.replace(/[\r\n]+/g, ' ').replace(/[\\|`*_\[\]<>]/g, '\\$&');

function isReference(path: string) {
  const parts = path.split('/');
  return parts.some((part) => /^(?:masks?|ground[_ -]?truth|manifests)$/i.test(part));
}

function sourceLabel(dataset: string, path: string) {
  if (dataset === 'casia-v2-fake') return '加工済み';
  if (dataset === 'casia-v1' || dataset === 'casia-v2') {
    if (/^Au_/i.test(basename(path))) return '未加工';
    if (/^(?:Sp|Tp)_/i.test(basename(path))) return '加工済み';
  }
  if (dataset === 'ai-generated-vs-real') {
    if (path.startsWith('files/AiArtData/')) return 'AiArtData';
    if (path.startsWith('files/RealArt/')) return 'RealArt';
  }
}

async function samplesFor(dataset: string, prefix: string | undefined, limit: number | undefined) {
  const folder = join(datasets, dataset);
  const entries = await readdir(folder, { recursive: true, withFileTypes: true });
  const paths = entries
    .filter((entry) => entry.isFile())
    .map((entry) => posixPath(relative(folder, join(entry.parentPath, entry.name))))
    .sort();
  const labels = new Map<string, string>();
  const references = new Set<string>();
  for (const path of paths.filter(
    (path) => path.startsWith('samples/') && path.endsWith('/rows.json')
  )) {
    const manifest = JSON.parse(await readFile(join(folder, path), 'utf8')) as ViewerManifest;
    const labelNames = manifest.features.find(({ name }) => name === 'label')?.type.names;
    for (const { row } of manifest.rows) {
      for (const { name, type } of manifest.features) {
        if (type._type !== 'Image') continue;
        const image = row[name] as { src?: string } | null;
        if (typeof image?.src !== 'string') continue;
        const imagePath = posixPath(join(dirname(path), image.src));
        if (name !== 'image') references.add(imagePath);
        if (name === 'image' && typeof row.label === 'number') {
          labels.set(imagePath, labelNames?.[row.label] ?? String(row.label));
        }
      }
    }
  }
  return paths
    .filter(
      (path) =>
        mimeTypes[extname(path).toLowerCase()] && !isReference(path) && !references.has(path)
    )
    .filter((path) => dataset !== 'comofod' || !/^\d+_[BM](?:_|\.)/i.test(basename(path)))
    .filter((path) => !prefix || path.startsWith(prefix))
    .slice(0, limit)
    .map((path): Sample => ({
      dataset,
      path,
      label: labels.get(path) ?? sourceLabel(dataset, path),
    }));
}

function makeRequester(apiOrigin?: string) {
  const path = '/api/ela?format=json&includeImage=true';
  if (!apiOrigin) {
    const app = createApp('nodejs');
    return (form: FormData) => app.request(path, { method: 'POST', body: form });
  }
  const origin = new URL(apiOrigin);
  if (
    !['http:', 'https:'].includes(origin.protocol) ||
    origin.username ||
    origin.password ||
    origin.pathname !== '/' ||
    origin.search ||
    origin.hash
  ) {
    throw new Error('--api-origin には HTTP(S) のオリジンを指定してください。');
  }
  const endpoint = new URL(path, origin);
  return (form: FormData) => fetch(endpoint, { method: 'POST', body: form, redirect: 'error' });
}

async function evaluate(
  request: ReturnType<typeof makeRequester> | undefined,
  sample: Sample,
  index: number,
  output: string
) {
  const id = String(index + 1).padStart(5, '0');
  const extension = extname(sample.path).toLowerCase();
  const originalPath = `original/${id}${extension}`;
  const jsonPath = `results/${id}.json`;
  const elaPath = `ela/${id}.jpg`;
  const filename = markdown(basename(sample.path));
  let original = filename;
  let result = '';
  let transformed = '—';
  const details: Record<string, unknown> = {};
  let failed = false;
  try {
    const image = await readFile(join(datasets, sample.dataset, sample.path));
    await writeFile(join(output, originalPath), image);
    original = `[![元画像](./${originalPath})](./${originalPath})<br>${filename}`;
    if (!request) {
      const { analyzeImage } = await import('../src/detection');
      const { images, ...analysis } = await analyzeImage(image, { includeImages: true });
      details.analysis = analysis;
      const artifacts: Record<string, string> = {};
      const captions = {
        ela: 'ELA差分',
        fft: '周波数スペクトル',
        copyMove: 'Copy-Move対応点',
        onnx: 'モデル入力',
        c2pa: 'C2PA',
      };
      for (const [method, artifact] of Object.entries(images)) {
        const name = `${method}/${id}.${artifact.contentType === 'image/jpeg' ? 'jpg' : 'png'}`;
        await mkdir(join(output, method), { recursive: true });
        await writeFile(join(output, name), artifact.data);
        artifacts[method] = `../${name}`;
      }
      details.images = artifacts;
      transformed =
        Object.entries(artifacts)
          .map(
            ([method, path]) =>
              `[![${captions[method as keyof typeof captions]}](./${path.slice(3)})](./${path.slice(3)})`
          )
          .join('<br>') || '—';
      const describe = ({ score, level }: typeof analysis.editing) => {
        const grades = { high: '高い', medium: 'ある', low: '低い' };
        return level ? `${grades[level]} (${score?.toFixed(3)})` : '—';
      };
      result = `加工 ${describe(analysis.editing)}<br>生成AI ${describe(analysis.aiGeneration)}`;
      failed = Object.values(analysis.detectors).some(
        ({ details }) =>
          'reason' in details &&
          (details.reason === 'detector_failed' || details.reason === 'decode_failed')
      );
    } else {
      const form = new FormData();
      form.set('image', new File([image], basename(sample.path), { type: mimeTypes[extension] }));
      const response = await request(form);
      details.httpStatus = response.status;
      const body = (await response.json().catch(() => undefined)) as ElaResponse | undefined;
      if (!response.ok) {
        const error = typeof body?.error === 'string' ? body.error : response.statusText;
        throw new Error(`HTTP ${response.status}${error ? ` ${error}` : ''}`);
      }
      if (!body || typeof body.meanAbsoluteDifference !== 'number') {
        throw new Error('API 応答に平均絶対差分がありません。');
      }
      const { image: artifact, ...responseData } = body;
      details.response = responseData;
      if (artifact?.contentType !== 'image/jpeg' || typeof artifact.jpegBase64 !== 'string') {
        throw new Error('API 応答に JPEG の差分画像がありません。');
      }
      const jpeg = Buffer.from(artifact.jpegBase64, 'base64');
      if (jpeg[0] !== 0xff || jpeg[1] !== 0xd8) throw new Error('差分画像を読み取れません。');
      await writeFile(join(output, elaPath), jpeg);
      details.image = `../${elaPath}`;
      transformed = `[![ELA差分](./${elaPath})](./${elaPath})`;
      result = `平均絶対差分 ${body.meanAbsoluteDifference}`;
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    details.error = message;
    result = `失敗 (${markdown(message)})`;
    failed = true;
    console.error(`${sample.dataset}/${sample.path}: ${message}`);
  }
  const method = request ? 'ELA' : '統合解析';
  await writeFile(
    join(output, jsonPath),
    JSON.stringify({ sample, method, ...details }, null, 2) + '\n'
  );
  const row = `| ${markdown(sample.dataset)} | ${original} | ${markdown(sample.label ?? '—')} | ${method} | ${result}<br>[JSON](./${jsonPath}) | ${transformed} |`;
  return { row, failed };
}

async function main() {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      'api-origin': { type: 'string' },
      integrated: { type: 'boolean' },
      match: { type: 'string' },
      limit: { type: 'string' },
      help: { type: 'boolean' },
    },
  });
  if (values.help) {
    console.log(
      "npm run evaluate:datasets '--' [<dataset> ...] [--match <prefix>] [--limit <count>] [--api-origin <origin> | --integrated]"
    );
    return;
  }
  const limit = values.limit === undefined ? undefined : Number(values.limit);
  if (limit !== undefined && (!Number.isSafeInteger(limit) || limit < 1)) {
    throw new Error('--limit には正の整数を指定してください。');
  }
  if (values.integrated && values['api-origin'])
    throw new Error('--integrated はローカル実行専用です。');
  const installed = (await readdir(datasets, { withFileTypes: true }))
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort();
  const selected = positionals.length ? [...new Set(positionals)] : installed;
  const samples: Sample[] = [];
  for (const id of selected) {
    if (!installed.includes(id)) throw new Error(`.datasets/${id}/ が見つかりません。`);
    const available = await samplesFor(id, values.match, limit);
    if (!available.length) console.warn(`${id} に対象の JPEG / PNG がありません。`);
    samples.push(...available);
  }
  if (!samples.length)
    throw new Error('対象画像がありません。画像を取得するか、アーカイブから展開してください。');
  const request = values.integrated ? undefined : makeRequester(values['api-origin']);
  const run = `${new Date().toISOString().replaceAll(':', '-')}-${randomUUID().slice(0, 8)}`;
  const output = join(root, 'docs', 'validation-runs', run);
  for (const folder of ['original', 'ela', 'results']) {
    await mkdir(join(output, folder), { recursive: true });
  }
  const lines = [
    '# 画像検証結果',
    '',
    values.integrated
      ? 'ローカルの統合検知を実行しました。'
      : values['api-origin']
        ? `実行先は ${markdown(new URL(values['api-origin']).origin)} の \`/api/ela\` です。`
        : 'ローカルの `/api/ela` を実行しました。',
    '',
    values.integrated
      ? '配布元ラベルは入力画像の情報です。各手法のスコアと使用した判定境界は JSON で確認できます。'
      : '配布元ラベルは入力画像の情報です。ELA の平均絶対差分は加工判定を表しません。',
    '',
    '| データセット | 元画像 | 配布元ラベル | 処理 | 結果 | 変換後の画像 |',
    '| --- | --- | --- | --- | --- | --- |',
  ];
  let failures = 0;
  for (const [index, sample] of samples.entries()) {
    const result = await evaluate(request, sample, index, output);
    lines.push(result.row);
    if (result.failed) failures++;
    console.log(`[${index + 1}/${samples.length}] ${sample.dataset}/${sample.path}`);
  }
  const report = join(output, 'report.md');
  await writeFile(
    report,
    [
      ...lines,
      '',
      `全 ${samples.length} 件、成功 ${samples.length - failures} 件、失敗 ${failures} 件。`,
      '',
    ].join('\n')
  );
  console.log(report);
  if (failures) process.exitCode = 1;
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
});
