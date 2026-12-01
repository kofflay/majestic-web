import { readFile, writeFile } from 'node:fs/promises';

const serverPath = process.argv[2];
if (!serverPath) {
  throw new Error('Usage: node prepare-release.mjs <standalone-server.js>');
}

let source = await readFile(serverPath, 'utf8');
const before = source;
source = source.replace(
  /process\.env\.PORT\s*\|\|\s*3000/g,
  "process.env.PORT || 3100",
);
source = source.replace(
  /process\.env\.HOSTNAME\s*\|\|\s*['"]0\.0\.0\.0['"]/g,
  "process.env.HOSTNAME || '127.0.0.1'",
);

if (source === before && !source.includes('process.env.PORT || 3100')) {
  throw new Error('Could not locate the standalone Next.js port default.');
}

await writeFile(serverPath, source);
console.log('Prepared isolated standalone server defaults: PORT=3100, HOSTNAME=127.0.0.1');
