import { spawn } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { createWriteStream } from 'node:fs';
import { mkdir, mkdtemp, rename, rm, stat, writeFile } from 'node:fs/promises';
import { basename, dirname, join } from 'node:path';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import type { ReadableStream } from 'node:stream/web';
import { setTimeout as delay } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

const root = fileURLToPath(new URL('../.datasets/', import.meta.url));
const hub = 'https://huggingface.co';
const viewer = 'https://datasets-server.huggingface.co';
const imageExtension = /\.(?:avif|bmp|dng|gif|heic|heif|jpe?g|jxl|png|svg|tiff?|webp)$/i;

type Asset = {
  path: string;
  url: string;
  size?: number;
  extract?: boolean | Record<string, string>;
};
type Source =
  { assets: Asset[] } | { hubId: string; files: RegExp; samples?: boolean } | { github: string };

function casia(
  id: string,
  repo: string,
  maskFilename: string,
  sizes: [number, number],
  nestedArchives?: Record<string, string>
): Source {
  return {
    assets: [
      {
        path: 'images.zip',
        url: `https://drive.usercontent.google.com/download?id=${id}&export=download&confirm=t`,
        size: sizes[0],
        extract: nestedArchives ?? true,
      },
      {
        path: 'masks.zip',
        url: `https://raw.githubusercontent.com/namtpham/${repo}/master/${encodeURIComponent(maskFilename)}`,
        size: sizes[1],
        extract: true,
      },
    ],
  };
}

const sources = new Map<string, Source>([
  [
    'casia-v2',
    casia(
      '1IDUgcoUeonBxx2rASX-_QwV9fhbtqdY8',
      'casia2groundtruth',
      'CASIA2.0_Groundtruth.zip',
      [2672680418, 5087883]
    ),
  ],
  [
    'casia-v1',
    casia(
      '14f3jU2VsxTYopgSE1Vvv4hMlFvpAKHUY',
      'casia1groundtruth',
      'CASIA 1.0 groundtruth.zip',
      [95120960, 941027],
      {
        'CASIA 1.0 dataset/Au.zip': 'authentic',
        'CASIA 1.0 dataset/Modified Tp.zip': 'tampered',
      }
    ),
  ],
  ['casia-v2-fake', { hubId: 'KhangTruong/Casia-v2.0-Fake', files: /\.parquet$/, samples: true }],
  [
    'comofod',
    {
      assets: [
        {
          path: 'comofod_small.rar',
          url: 'https://www.vcl.fer.hr/comofod/comofod_small.rar',
          size: 3213318957,
          extract: true,
        },
      ],
    },
  ],
  ['tiny-genimage', { hubId: 'TheKernel01/Tiny-GenImage', files: /\.parquet$/, samples: true }],
  [
    'genimage-plus-plus',
    { hubId: 'Lunahera/genimagepp', files: /^(?:archives\/|[^/]+_prompt\.json$)/ },
  ],
  [
    'ai-generated-vs-real',
    {
      hubId: 'Hemg/AI-Generated-vs-Real-Images-Datasets',
      files: /\.(?:parquet|bmp|gif|jpe?g|png|tiff?|webp)$/i,
      samples: true,
    },
  ],
  ['c2pa', { github: 'c2pa-org/public-testfiles' }],
]);

const encodePath = (name: string) => name.split('/').map(encodeURIComponent).join('/');

function localPath(directory: string, name: string) {
  const parts = name.split('/');
  if (parts.some((part) => part === '' || part === '.' || part === '..')) {
    throw new Error(`Invalid remote path: ${name}`);
  }
  return join(
    directory,
    ...parts.map((part) => {
      const escaped = part.replace(
        /[<>:"\\|?*%\p{Cc}]|[. ]$/gu,
        (char) => `%${char.charCodeAt(0).toString(16).padStart(2, '0')}`
      );
      return /^(?:con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\.|$)/i.test(escaped)
        ? `%${escaped.charCodeAt(0).toString(16)}${escaped.slice(1)}`
        : escaped;
    })
  );
}

async function responseFor(url: string) {
  const origin = new URL(url);
  for (let attempt = 0; ; attempt++) {
    const response = await fetch(url);
    if (response.status === 200) return response;
    await response.body?.cancel();
    if (attempt >= 2 || (response.status !== 429 && response.status < 500)) {
      throw new Error(`HTTP ${response.status} from ${origin.origin + origin.pathname}`);
    }
    const retryAfter = Number(response.headers.get('retry-after')) || 2 ** attempt;
    await delay(Math.min(30, retryAfter) * 1000);
  }
}

async function jsonFrom<T>(url: string) {
  return (await (await responseFor(url)).json()) as T;
}

async function statIfExists(path: string) {
  try {
    return await stat(path);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error;
  }
}

async function download(asset: Asset, target: string) {
  const existing = await statIfExists(target);
  if (
    existing?.isFile() &&
    (asset.size === undefined ? existing.size > 0 : existing.size === asset.size)
  ) {
    return;
  }
  const response = await responseFor(asset.url);
  const type = response.headers.get('content-type') ?? '';
  if (!response.body || (type.includes('text/html') && !asset.path.endsWith('.html'))) {
    await response.body?.cancel();
    throw new Error(`Expected a file for ${asset.path}, received ${type || 'an empty response'}.`);
  }
  const expectedSize =
    asset.size ??
    (response.headers.has('content-encoding')
      ? undefined
      : Number(response.headers.get('content-length')) || undefined);
  const temp = `${target}.${randomUUID()}.part`;
  try {
    await mkdir(dirname(target), { recursive: true });
    await pipeline(
      Readable.fromWeb(response.body as ReadableStream<Uint8Array>),
      createWriteStream(temp, { flags: 'wx' })
    );
    const size = (await stat(temp)).size;
    if (
      (expectedSize !== undefined && size !== expectedSize) ||
      (size === 0 && expectedSize !== 0)
    ) {
      throw new Error(
        `Unexpected file size for ${asset.path}: ${size} bytes (expected ${expectedSize ?? 'nonzero'}).`
      );
    }
    await rename(temp, target);
  } finally {
    await rm(temp, { force: true });
  }
}

async function extract(archive: string, target: string) {
  if ((await statIfExists(target))?.isDirectory()) return;
  const temp = await mkdtemp(join(dirname(target), '.extract-'));
  try {
    await new Promise<void>((resolve, reject) => {
      const command = process.platform === 'linux' ? 'bsdtar' : 'tar';
      const tar = spawn(command, ['-xf', archive, '-C', temp], { stdio: 'inherit' });
      tar.on('error', (error) =>
        reject(new Error('Archive extraction requires bsdtar (tar).', { cause: error }))
      );
      tar.on('close', (code) =>
        code === 0 ? resolve() : reject(new Error(`tar failed for ${archive} (exit ${code}).`))
      );
    });
    await rename(temp, target);
  } finally {
    await rm(temp, { recursive: true, force: true });
  }
}

type GitHubTree = {
  truncated: boolean;
  tree: { path: string; type: string; size: number }[];
};

async function getAssets(source: Source): Promise<Asset[]> {
  if ('assets' in source) return source.assets;
  if ('github' in source) {
    const repo = source.github;
    const api = `https://api.github.com/repos/${repo}`;
    const { sha } = await jsonFrom<{ sha: string }>(`${api}/commits/main`);
    const tree = await jsonFrom<GitHubTree>(`${api}/git/trees/${sha}?recursive=1`);
    if (tree.truncated) throw new Error(`Incomplete GitHub file list for ${repo}.`);
    return tree.tree
      .filter(
        (entry) =>
          entry.type === 'blob' &&
          (imageExtension.test(entry.path) ||
            /^(?:README\.md|LICENSE)$/i.test(entry.path) ||
            /\/image\/.*(?:README\.md|\.(?:c2pa|xmp|json))$/i.test(entry.path))
      )
      .map(({ path, size }) => ({
        path,
        size,
        url: `https://raw.githubusercontent.com/${repo}/${sha}/${encodePath(path)}`,
      }));
  }
  const { hubId, files } = source;
  const { sha } = await jsonFrom<{ sha: string }>(`${hub}/api/datasets/${hubId}/revision/main`);
  let next: string | undefined = `${hub}/api/datasets/${hubId}/tree/${sha}?recursive=true`;
  const assets: Asset[] = [];
  while (next) {
    const response = await responseFor(next);
    const entries = (await response.json()) as { path: string; type: string; size: number }[];
    for (const { path, type, size } of entries) {
      if (type === 'file' && (files.test(path) || path === 'README.md')) {
        assets.push({
          path,
          size,
          url: `${hub}/datasets/${hubId}/resolve/${sha}/${encodePath(path)}`,
        });
      }
    }
    const link = response.headers.get('link')?.match(/<([^>]+)>;\s*rel="next"/)?.[1];
    next = link ? new URL(link, response.url).href : undefined;
  }
  return assets;
}

type Split = { config: string; split: string };
type ViewerRows = {
  features: { name: string; type: { _type?: string } }[];
  rows: { row_idx: number; row: Record<string, unknown> }[];
};

async function sampleSplits(source: Extract<Source, { hubId: string }>, prefix?: string) {
  const params = new URLSearchParams({ dataset: source.hubId });
  const { splits } = await jsonFrom<{ splits: Split[] }>(`${viewer}/splits?${params}`);
  const selected = splits.filter(
    ({ config, split }) => !prefix || `${config}/${split}`.startsWith(prefix)
  );
  if (!selected.length) throw new Error('No matching dataset splits.');
  return selected;
}

async function downloadSamples(
  source: Extract<Source, { hubId: string }>,
  folder: string,
  count: number,
  splits: Split[]
) {
  for (const { config, split } of splits) {
    const directory = localPath(folder, `samples/${config}/${split}`);
    const rows: ViewerRows['rows'] = [];
    let features: ViewerRows['features'] = [];
    for (let offset = 0; offset < count;) {
      const length = Math.min(100, count - offset);
      const query = new URLSearchParams({
        dataset: source.hubId,
        config,
        split,
        offset: String(offset),
        length: String(length),
      });
      const page = await jsonFrom<ViewerRows>(`${viewer}/rows?${query}`);
      features = page.features;
      const imageColumns = features.filter(({ type }) => type._type === 'Image');
      if (!imageColumns.length) throw new Error(`No image columns in ${config}/${split}.`);
      for (const { row_idx, row } of page.rows) {
        for (const { name } of imageColumns) {
          const value = row[name] as { src?: string } | null;
          if (!value?.src) continue;
          const url = new URL(value.src);
          const filename = basename(url.pathname);
          const path = `${row_idx}/${name}/${filename}`;
          await download({ path, url: url.href }, localPath(directory, path));
          row[name] = { ...value, src: path };
        }
        rows.push({ row_idx, row });
      }
      if (page.rows.length < length) break;
      offset += page.rows.length;
    }
    if (!rows.length) throw new Error(`No rows in ${config}/${split}.`);
    await mkdir(directory, { recursive: true });
    await writeFile(
      join(directory, 'rows.json'),
      JSON.stringify({ dataset: source.hubId, config, split, features, rows }, null, 2)
    );
    console.log(`  ${config}/${split}: ${rows.length} rows`);
  }
}

async function main() {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      all: { type: 'boolean' },
      help: { type: 'boolean' },
      list: { type: 'boolean' },
      match: { type: 'string' },
      samples: { type: 'string' },
      'dry-run': { type: 'boolean' },
    },
  });
  if (values.help || values.list || (!values.all && !positionals.length)) {
    console.log(
      'npm run download:datasets -- [--all | <id> ...] [--match <prefix>] [--samples <count>] [--dry-run]'
    );
    console.log([...sources.keys()].join('\n'));
    return;
  }
  if (values.all && positionals.length) throw new Error('Select dataset IDs or --all.');
  if (values.match === '') throw new Error('--match requires a nonempty prefix.');
  const ids = values.all ? [...sources.keys()] : [...new Set(positionals)];
  const count = values.samples === undefined ? undefined : Number(values.samples);
  if (count !== undefined && (!Number.isSafeInteger(count) || count < 1))
    throw new Error('--samples must be a positive integer.');
  const selection = ids.map((id) => {
    const source = sources.get(id);
    if (!source) throw new Error(`Unknown dataset: ${id}. Use --list.`);
    if (count !== undefined && (!('hubId' in source) || !source.samples)) {
      throw new Error(
        `--samples is unavailable for ${id}. Use --match to choose an available file or archive.`
      );
    }
    return { id, source };
  });
  let failed = false;
  for (const { id, source } of selection) {
    const folder = join(root, id);
    console.log(`[${id}] ${folder}`);
    try {
      if (count !== undefined && 'hubId' in source) {
        const splits = await sampleSplits(source, values.match);
        if (values['dry-run']) {
          for (const { config, split } of splits)
            console.log(`  ${config}/${split}: up to ${count} rows`);
        } else {
          await downloadSamples(source, folder, count, splits);
        }
        continue;
      }
      const assets = (await getAssets(source)).filter(
        ({ path }) => !values.match || path.startsWith(values.match)
      );
      if (!assets.length) throw new Error('No matching downloadable files.');
      const bytes = assets.reduce((sum, asset) => sum + (asset.size ?? 0), 0);
      console.log(`  ${assets.length} files, ${(bytes / 1024 ** 3).toFixed(2)} GiB`);
      if (values['dry-run']) {
        for (const asset of assets.slice(0, 20)) console.log(`  ${asset.path}`);
        continue;
      }
      let complete = 0;
      for (const asset of assets) {
        const destination = localPath(folder, `files/${asset.path}`);
        await download(asset, destination);
        if (asset.extract) {
          const extracted = join(folder, basename(asset.path).replace(/\.(?:zip|rar)$/i, ''));
          await extract(destination, extracted);
          if (typeof asset.extract === 'object') {
            for (const [nestedArchive, target] of Object.entries(asset.extract)) {
              await extract(localPath(extracted, nestedArchive), localPath(extracted, target));
            }
          }
        }
        complete++;
        if (assets.length <= 20 || complete % 25 === 0 || complete === assets.length) {
          console.log(`  [${complete}/${assets.length}] ${asset.path}`);
        }
      }
    } catch (error) {
      failed = true;
      console.error(`[${id}] ${error instanceof Error ? error.message : error}`);
    }
  }
  if (failed) process.exitCode = 1;
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
