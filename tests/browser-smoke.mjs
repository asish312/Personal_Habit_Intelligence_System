import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import { previewTransport } from '../src/preview/entry.mjs';
const html = readFileSync('docs/index.html');
const privateHtml = readFileSync('apps-script/Index.html');
const server = createServer((req, res) => {
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  const pathname = new URL(req.url || '/', 'http://localhost').pathname;
  res.end(pathname === '/private' ? privateHtml : html);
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
    assert.equal(await page.locator('.living-horizon').count(), 1);
    assert.match(await page.locator('.horizon-clock').textContent(), /IST/);
    const noOverflow = () =>
      page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1);
    assert.equal(await noOverflow(), true, 'Today overflow at ' + width);
    const scene = await page.locator('.horizon-scene').boundingBox();
    const action = await page.locator('.arrival-lens').boundingBox();
    assert.ok(scene && action, 'Visible arrival regions');
    assert.ok(
      action.x + action.width <= scene.x + 2 || action.y + action.height <= scene.y + 2,
      'Action must not cover the landscape at ' + width
    );
    assert.ok(scene.height >= 120, 'Photographic horizon remains visible');
    assert.equal(await page.locator('.living-horizon').getAttribute('data-renderer'), 'photograph');
    assert.equal(await page.locator('.living-horizon canvas').count(), 0);
    const photoLoaded = await page.locator('.horizon-photo').evaluate(async (node) => {
      const background = getComputedStyle(node).backgroundImage;
      const url = background.slice(5, -2);
      const image = new Image();
      image.src = url;
      await image.decode();
      return image.naturalWidth > 1000 && image.naturalHeight > 500;
    });
    assert.ok(photoLoaded, 'Embedded Cassini photograph decoded');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    assert.equal(
      await page.locator('.horizon-photo').evaluate((node) => getComputedStyle(node).animationName),
      'none'
    );
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    const sky = page.getByRole('combobox', { name: 'Sky preview' });
    await sky.selectOption('6');
    assert.equal(await page.locator('.living-horizon').getAttribute('data-phase'), 'dawn');
    await sky.selectOption('12');
    assert.equal(await page.locator('.living-horizon').getAttribute('data-phase'), 'day');
    await sky.selectOption('0');
    assert.equal(await page.locator('.living-horizon').getAttribute('data-phase'), 'night');
    await sky.selectOption('live');
    if (width === 390 || width === 1024) {
      const renderer = await page.locator('.living-horizon').getAttribute('data-renderer');
      const shot = await page.locator('.brief').screenshot({ type: 'jpeg', quality: 55 });
      console.log('VISUAL_BEGIN ' + width + ' ' + renderer);
      for (const chunk of shot.toString('base64').match(/.{1,6000}/g) || []) console.log(chunk);
      console.log('VISUAL_END ' + width);
    }
    await page.getByRole('heading', { name: 'Daily observations', exact: true }).waitFor();
    const lens = page.locator('.next-action');
    await lens.getByRole('button', { name: 'Begin', exact: true }).click();
    await lens.getByText('Do the action away from the screen. Return when ready.').waitFor();
    await lens.getByRole('button', { name: 'Mark completed' }).click();
    await lens.getByRole('heading', { name: 'Plan a quiet family evening' }).waitFor();
    await page.getByText('Saved.', { exact: true }).waitFor();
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
  // Exercise the generated private HTML with a mock of google.script.run.
  const mock = await previewTransport('2026-12-13')({
    version: '1',
    route: 'today.get',
    input: { day: null }
  });
  mock.data.mode = 'live';
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  await page.addInitScript((payload) => {
    const runner = {
      withSuccessHandler(fn) {
        this.success = fn;
        return this;
      },
      withFailureHandler(fn) {
        this.failure = fn;
        return this;
      },
      yutoriRpcJson() {
        this.success(window.location.search ? '{invalid' : payload);
      }
    };
    window.google = { script: { run: runner } };
  }, JSON.stringify(mock));
  await page.goto(url + '/private');
  await page.locator('.coverage-orbit').waitFor();
  assert.equal(await page.getByText('PRIVATE · WRITES ON').count(), 1);
  await page.goto(url + '/private?invalid=1');
  await page.getByText(/Could not load data \(INVALID_RESPONSE\)/).waitFor();
  await page.getByRole('button', { name: 'Retry connection' }).waitFor();
  await page.close();
  console.log('Private HTML transport success and failure paths passed');
} finally {
  await browser.close();
  server.close();
}
