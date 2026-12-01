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
  assert.match(page, /бухгалтерское сопровождение/i);
  assert.match(page, /Демонстрационные цены/);
  assert.match(page, /Демонстрационный сайт/);
});

test('lead form does not pretend to send data to a backend', async () => {
  const form = await read('../app/las-vegas/lead-form.jsx');
  assert.match(form, /данные никуда не отправлены/i);
  assert.match(form, /демонстрационном режиме/i);
});

test('deployment health route redirects to the isolated landing page', async () => {
  const route = await read('../app/las-vegas/start/route.js');
  assert.match(route, /NextResponse\.redirect/);
  assert.match(route, /\/las-vegas\//);
});

test('release helper pins the app to its reserved loopback port', async () => {
  const helper = await read('../prepare-release.mjs');
  assert.match(helper, /PORT\s*\|\|\s*3100/);
  assert.match(helper, /127\.0\.0\.1/);
});
