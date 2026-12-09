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
  const response = await page.goto(new URL(target, preview).href, {
    waitUntil: 'domcontentloaded',
    timeout: 45000,
  });
  assert.equal(response.status(), 200);
  await page.waitForURL(url => url.pathname === '/login', { waitUntil: 'commit', timeout: 90000 });
  assert.equal(new URL(page.url()).searchParams.get('next'), target);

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
