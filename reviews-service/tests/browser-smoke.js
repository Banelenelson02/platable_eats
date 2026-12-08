import { chromium } from 'playwright';
import assert from 'node:assert/strict';

const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.route('**/api/menu', route => route.fulfill({ status: 200, contentType: 'application/json', body: '[]' }));
  await page.goto('http://127.0.0.1:8000/', { waitUntil: 'domcontentloaded' });
  await page.locator('#loader').waitFor({ state: 'hidden', timeout: 20000 });
  await page.locator('#reviews').scrollIntoViewIfNeeded();
  await page.locator('#reviews-form').waitFor({ state: 'visible', timeout: 20000 });
  const sample = '<img src=x onerror=alert(1)> synthetic demo comment';
  await page.locator('#review-name').fill('Browser Demo Diner');
  await page.locator('input[name=rating][value="4"]').check();
  await page.locator('#review-comment').fill(sample);
  const response = page.waitForResponse(r => r.url().endsWith('/api/reviews') && r.request().method() === 'POST');
  await page.locator('#reviews-submit').click();
  assert.equal((await response).status(), 201);
  await page.locator('#reviews-list').getByText(sample, { exact: true }).waitFor();
  assert.equal(await page.locator('#reviews-list img').count(), 0);
  assert.match(await page.locator('#reviews-summary').innerText(), /4\.0 \/ 5/);
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.locator('#loader').waitFor({ state: 'hidden', timeout: 20000 });
  await page.locator('#reviews').scrollIntoViewIfNeeded();
  await page.locator('#reviews-list').getByText(sample, { exact: true }).waitFor();
  assert.deepEqual(errors, []);
  console.log('Mobile browser review submission, safe rendering and persistence passed.');
} finally {
  await browser.close();
}
