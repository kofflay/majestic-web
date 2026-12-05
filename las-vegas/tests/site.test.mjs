import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const read = (path) => readFile(new URL(path, import.meta.url), 'utf8');

test('standalone Next.js app is configured for an isolated release', async () => {
  const config = await read('../next.config.mjs');
  const packageJson = JSON.parse(await read('../package.json'));
  assert.match(config, /output:\s*['"]standalone['"]/);
  assert.equal(packageJson.scripts.build, 'next build');
  assert.equal(packageJson.dependencies.next, '15.5.29');
});

test('accounting landing page contains the key commercial sections', async () => {
  const page = await read('../app/las-vegas/page.jsx');
  for (const section of ['id="services"', 'id="approach"', 'id="pricing"', 'id="faq"', 'id="contact"']) {
    assert.ok(page.includes(section), `Missing section ${section}`);
  }
  assert.match(page, /бухгалтерские услуги в Хабаровске/i);
  assert.match(page, /нулевой отчётности — 500|нулёвк/i);
});

test('landing page has no Tilda CDN dependencies', async () => {
  const page = await read('../app/las-vegas/page.jsx');
  assert.doesNotMatch(page, /tildacdn|tilda\.ru|allrecords|static\.tilda/);
  const layout = await read('../app/layout.jsx');
  assert.doesNotMatch(layout, /tildacdn|tilda\.ru/);
});

test('lead form does not pretend to send data to a backend', async () => {
  const form = await read('../app/las-vegas/lead-form.jsx');
  assert.match(form, /данные никуда не отправлены/i);
  assert.match(form, /демонстрационном режиме/i);
});

test('deployment health route redirects to the isolated landing page', async () => {
  const route = await read('../app/las-vegas/start/route.js');
  assert.match(route, /status:\s*307/);
  assert.match(route, /Location:\s*'\/las-vegas\/'/);
});

test('release helper pins the app to its reserved loopback port', async () => {
  const helper = await read('../prepare-release.mjs');
  assert.match(helper, /PORT\s*\|\|=/);
  assert.match(helper, /127\.0\.0\.1/);
});