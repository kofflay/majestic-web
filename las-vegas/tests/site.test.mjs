import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const html = await readFile(new URL('../public/las-vegas/index.html', import.meta.url), 'utf8');

test('public accounting landing page is present', () => {
  assert.match(html, /<html lang="ru">/);
  assert.match(html, /БАЛАНС — бухгалтерия, которая держит курс/);
  assert.match(html, /id="services"/);
  assert.match(html, /id="pricing"/);
  assert.match(html, /id="contact"/);
});

test('lead form clearly identifies its demo-only behavior', () => {
  assert.match(html, /Форма работает в демонстрационном режиме/);
});

test('release bootstrap sets the isolated service default port', async () => {
  const script = await readFile(new URL('../scripts/prepare-release.mjs', import.meta.url), 'utf8');
  assert.match(script, /process\.env\.PORT \|\|= '3100'/);
});
