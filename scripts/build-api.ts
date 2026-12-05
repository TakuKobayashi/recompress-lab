import { build } from 'esbuild';
import { cp, mkdir, readFile, readdir, rm, stat, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { dirname, join, relative, resolve, sep } from 'node:path';

const target = process.argv[2];
if (target !== 'node' && target !== 'lambda') {
  throw new Error('Expected API build target: node or lambda');
}

const external = ['@contentauth/c2pa-node', 'onnxruntime-web'];
const output = resolve('dist', target);
const project = resolve('.');
const wasmFiles = new Set([
  'ort.wasm.bundle.min.mjs',
  'ort-wasm-simd-threaded.mjs',
  'ort-wasm-simd-threaded.wasm',
]);

async function isFile(path: string) {
  try {
    return (await stat(path)).isFile();
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return false;
    throw error;
  }
}

async function stageDependencies(folder: string) {
  const copied = new Set<string>();
  async function copy(name: string, dependent = project): Promise<void> {
    for (let parent = dependent; ; parent = dirname(parent)) {
      const from = join(parent, 'node_modules', name);
      if (await isFile(join(from, 'package.json'))) {
        if (copied.has(from)) return;
        copied.add(from);
        const pkg = JSON.parse(await readFile(join(from, 'package.json'), 'utf8')) as {
          version: string;
          dependencies?: Record<string, string>;
        };
        const to = join(folder, relative(project, from));
        await mkdir(dirname(to), { recursive: true });
        if (name === 'onnxruntime-web') {
          const dist = join(to, 'dist');
          await mkdir(dist, { recursive: true });
          for (const entry of await readdir(dist, { withFileTypes: true })) {
            if (entry.isFile() && !wasmFiles.has(entry.name)) await rm(join(dist, entry.name));
          }
          await cp(join(from, 'package.json'), join(to, 'package.json'));
          for (const file of wasmFiles) await cp(join(from, 'dist', file), join(dist, file));
        } else {
          await cp(from, to, {
            recursive: true,
            filter: (path) => !relative(from, path).split(sep).includes('node_modules'),
          });
        }
        if (name === '@contentauth/c2pa-node') await stageC2pa(from, to, pkg.version);
        for (const dependency of Object.keys(pkg.dependencies ?? {})) await copy(dependency, from);
        return;
      }
      if (parent === project) throw new Error(`Missing Lambda dependency ${name}.`);
    }
  }
  for (const dependency of external) await copy(dependency);
}

async function stageC2pa(source: string, destination: string, version: string) {
  const native = join(destination, 'dist', 'index.node');
  if (process.platform === 'linux' && process.arch === 'x64' && (await isFile(native))) return;
  const cache = resolve('dist', 'lambda-runtime', `c2pa-${version}-linux-x64.node`);
  if (!(await isFile(cache))) {
    const tag = encodeURIComponent(`@contentauth/c2pa-node@${version}`);
    const url = `https://github.com/contentauth/c2pa-js/releases/download/${tag}/c2pa-node_x86_64-unknown-linux-gnu-v${version}.zip`;
    const response = await fetch(url);
    if (!response.ok)
      throw new Error(`C2PA Lambda binary download failed with HTTP ${response.status}.`);
    const require = createRequire(join(source, 'package.json'));
    const unzipper = require('unzipper') as {
      Open: {
        buffer(data: Buffer): Promise<{ files: { path: string; buffer(): Promise<Buffer> }[] }>;
      };
    };
    const { files } = await unzipper.Open.buffer(Buffer.from(await response.arrayBuffer()));
    const entry = files.find(({ path }) => /(?:^|\/)index\.node$/.test(path));
    if (!entry) throw new Error('C2PA release is missing index.node.');
    const binary = await entry.buffer();
    if (binary.subarray(0, 4).toString('hex') !== '7f454c46')
      throw new Error('C2PA binary is not a Linux executable.');
    await mkdir(dirname(cache), { recursive: true });
    await writeFile(cache, binary);
  }
  await cp(cache, native);
}

if (target === 'lambda') await stageDependencies(output);

await build({
  entryPoints: [`src/entrypoints/${target}.ts`],
  bundle: true,
  platform: 'node',
  target: 'node22',
  format: 'esm',
  external,
  banner: {
    // Bundled CommonJS dependencies use require for Node.js built-ins.
    js: `import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);`,
  },
  outfile: join(output, 'index.mjs'),
});
