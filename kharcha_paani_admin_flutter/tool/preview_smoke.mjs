import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { chromium } from 'playwright-core';

const project = 'kharchapaani-890b8';
const report = JSON.parse(await readFile(process.argv[2], 'utf8'));
assert.equal(report.status, 'success');
const preview = new URL(report.result[project].url);
assert.match(preview.href, /^https:\/\/kharchapaani-890b8--flutter-migration-[a-z0-9]+\.web\.app\/?$/);

const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  const target = '/expenses/preview-smoke?householdId=preview-smoke';
  await page.route('**/flutter_bootstrap.js', route => route.abort(), { times: 1 });
  const response = await page.goto(new URL(target, preview).href, {
    waitUntil: 'domcontentloaded',
    timeout: 45000,
  });
  assert.equal(response.status(), 200);
  const reload = page.getByRole('button', { name: 'Reload preview' });
  await reload.waitFor();
  assert.match(await page.locator('#startup-message').textContent(), /could not load/i);
  const entrypoint = page.waitForResponse(response => {
    const url = new URL(response.url());
    return url.origin === preview.origin && /^\/main\.dart\.[a-f0-9]{8}\.js$/.test(url.pathname);
  }, { timeout: 90000 });
  await reload.click();
  const responseHeaders = (await entrypoint).headers();
  assert.match(responseHeaders['cache-control'], /immutable/);
  await page.waitForURL(url => url.pathname === '/login', { waitUntil: 'commit', timeout: 90000 });
  assert.equal(new URL(page.url()).searchParams.get('next'), target);
  await page.locator('#portal-startup').waitFor({ state: 'detached' });

  const enableAccessibility = page.locator('flt-semantics-placeholder');
  await enableAccessibility.waitFor({ state: 'attached' });
  await enableAccessibility.evaluate(node => node.click());
  const signIn = page.getByRole('button', { name: 'Sign In as Admin' });
  await signIn.waitFor();
  assert(await signIn.isEnabled());
  assert.equal(await page.evaluate(() => window.firebase_core.getApp().options.projectId), project);
  console.log(`Chromium opened the deployed preview and preserved the protected expense link: ${preview.origin}`);
} finally {
  await browser.close();
}
