import { readFile, writeFile } from 'node:fs/promises';

const target = process.argv[2];
if (!target) {
  throw new Error('Usage: node prepare-release.mjs <standalone-server.js>');
}

const source = await readFile(target, 'utf8');
const bootstrap = "process.env.PORT ||= '3100';\nprocess.env.HOSTNAME ||= '127.0.0.1';\n";

if (!source.startsWith(bootstrap)) {
  await writeFile(target, bootstrap + source, 'utf8');
}

console.log('Prepared isolated Next.js server defaults: PORT=3100, HOSTNAME=127.0.0.1');
