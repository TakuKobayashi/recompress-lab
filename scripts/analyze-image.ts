import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { parseArgs } from 'node:util';
import { analyzeImage } from '../src/detection';

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    help: { type: 'boolean' },
    'fast-exit': { type: 'boolean' },
    'output-dir': { type: 'string' },
    'trust-anchors': { type: 'string' },
  },
});

if (values.help) {
  console.log(
    "npm run analyze:image '--' <image> [--fast-exit] [--output-dir <dir>] [--trust-anchors <pem>]"
  );
} else {
  if (positionals.length !== 1) throw new Error('Specify one input image. Use --help for options.');
  const [buffer, trustAnchors] = await Promise.all([
    readFile(positionals[0]),
    values['trust-anchors'] ? readFile(values['trust-anchors'], 'utf8') : undefined,
  ]);
  const directory = values['output-dir'];
  const { images, ...result } = await analyzeImage(buffer, {
    fastExit: values['fast-exit'],
    includeImages: !!directory,
    trustAnchors,
  });
  const imageFiles: Record<string, string> = {};
  if (directory) {
    await mkdir(directory, { recursive: true });
    for (const [method, image] of Object.entries(images)) {
      const filename = `${method}.${image.contentType === 'image/jpeg' ? 'jpg' : 'png'}`;
      await writeFile(join(directory, filename), image.data);
      imageFiles[method] = filename;
    }
    await writeFile(
      join(directory, 'analysis.json'),
      JSON.stringify({ ...result, imageFiles }, null, 2) + '\n'
    );
  }
  console.log(JSON.stringify({ ...result, imageFiles }, null, 2));
}
