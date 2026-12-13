import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
const html = readFileSync('docs/index.html');
const server = createServer((req, res) => {
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.end(html);
});
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const url = 'http://127.0.0.1:' + server.address().port;
const browser = await chromium.launch({ headless: true });
try {
  for (const width of [320, 390, 768, 1024, 1440]) {
    const page = await browser.newPage({ viewport: { width, height: 900 } });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(url);
    await page.locator('.coverage-orbit').waitFor();
    const noOverflow = () =>
      page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1);
    assert.equal(await noOverflow(), true, 'Today overflow at ' + width);
    await page.getByRole('button', { name: 'Find / Ask', exact: true }).click();
    await page.locator('dialog input[type=search]').fill('Reading');
    await page.locator('dialog .result').first().click();
    await page.locator('dialog input[type=number]').fill('12');
    await page.getByRole('button', { name: 'Save observation' }).click();
    await page.locator('dialog').waitFor({ state: 'hidden' });
    await page.getByText('Saved.', { exact: true }).waitFor();
    await page.locator('nav').getByRole('button', { name: 'Observatory' }).click();
    await page.locator('.evidence-map').waitFor();
    assert.equal(await noOverflow(), true, 'Observatory overflow at ' + width);
    await page.locator('.evidence-day').last().click();
    await page.locator('.coverage-orbit').waitFor();
    await page.locator('nav').getByRole('button', { name: 'Life Desk' }).click();
    await page.getByRole('heading', { name: 'Make room for what matters.' }).waitFor();
    await page.locator('nav').getByRole('button', { name: 'Journal' }).click();
    await page.getByRole('heading', { name: 'A quiet space for reflection.' }).waitFor();
    await page.locator('nav').getByRole('button', { name: 'Settings' }).click();
    await page.getByRole('button', { name: 'Motion: On' }).click();
    assert.equal(await page.locator('html').getAttribute('data-motion'), 'false');
    assert.equal(await noOverflow(), true, 'Settings overflow at ' + width);
    assert.deepEqual(errors, [], 'Browser errors at ' + width);
    await page.close();
    console.log('Browser smoke passed at ' + width + 'px');
  }
} finally {
  await browser.close();
  server.close();
}
