import { build } from 'esbuild';

const target = process.argv[2];
if (target !== 'node' && target !== 'lambda') {
  throw new Error('Expected API build target: node or lambda');
}

await build({
  entryPoints: [`src/entrypoints/${target}.ts`],
  bundle: true,
  platform: 'node',
  target: 'node22',
  format: 'esm',
  banner: {
    // Bundled CommonJS dependencies use require for Node.js built-ins.
    js: `import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);`,
  },
  outfile: `dist/${target}/index.mjs`,
});
