import { readFile, writeFile } from 'node:fs/promises';

const target = process.argv[2];
if (!target) {
  throw new Error('Usage: node scripts/prepare-release.mjs <standalone-server.js>');
}

const source = await readFile(target, 'utf8');
const bootstrap = "process.env.PORT ||= '3100';\n";

if (!source.startsWith(bootstrap)) {
  await writeFile(target, bootstrap + source, 'utf8');
}
