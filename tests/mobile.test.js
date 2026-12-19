// Serve sites/forge-studio/dist on localhost before running this test.
const assert = require('node:assert/strict');
const { chromium } = require('playwright');

async function run() {
  const browser = await chromium.launch({ executablePath: process.env.FORGE_BROWSER || undefined });
  try {
    const page = await browser.newPage({
      viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, reducedMotion: 'reduce'
    });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    page.setDefaultTimeout(8000);
    const tap = selector => page.locator(selector).tap();
    const visible = selector => page.locator(selector).waitFor({ state: 'visible' });
    async function checkLayout(selector) {
      await visible(selector);
      await page.evaluate(() => document.fonts.ready);
      const { width, content } = await page.evaluate(() => ({
        width: document.documentElement.clientWidth, content: document.documentElement.scrollWidth
      }));
      assert.equal(content, width, `Horizontal overflow at ${width}px on ${selector}`);
    }
    async function checkReachable(selector) {
      const reachable = await page.locator(selector).evaluate(el => {
        const rect = el.getBoundingClientRect();
        return rect.height >= 44 && rect.top >= 0 && rect.bottom <= innerHeight &&
          el.contains(document.elementFromPoint(rect.x + rect.width / 2, rect.bottom - 2));
      });
      assert.ok(reachable, `${selector} is too small or obscured`);
    }
    async function checkKeyboardSpace(selector) {
      const viewport = page.viewportSize();
      await tap(selector);
      await page.setViewportSize({ width: viewport.width, height: 315 });
      await page.waitForFunction(selector => {
        const field = document.querySelector(selector);
        const rect = field.getBoundingClientRect();
        return field === document.activeElement && rect.top >= 0 && rect.bottom <= innerHeight;
      }, selector);
      await checkReachable(selector);
      await page.setViewportSize(viewport);
    }

    await page.goto(process.env.FORGE_URL || 'http://127.0.0.1:4173/');
    for (const [width, height] of [[320,568], [390,844], [430,932]]) {
      await page.setViewportSize({ width, height });
      await tap('[data-page="today"]');
      await checkLayout('.overview');
      await checkReachable('.session-hero button');
      await page.evaluate(() => window.scrollTo(0,document.body.scrollHeight));
      await checkReachable('.foot button');
      await checkReachable('[data-page="training"]');
      await tap('[data-page="training"]');
      await checkLayout('.tr-view');
      await checkReachable('.tr-detail [data-start]');
      await tap('[data-page="progress"]');
      await checkLayout('.fm-page');
      await checkReachable('[data-value="7"]');
    }

    // Simulate the reduced space left by a keyboard in a long form.
    await tap('.quick-toggle');
    await page.selectOption('[name=kind]', 'custom');
    await checkKeyboardSpace('[name=result]');
    await tap('.tr-close');

    // Log two results in an isolated browser context so the chart is interactive.
    for (const value of ['10', '12']) {
      await tap('.quick-toggle');
      await checkLayout('.tr-modal');
      await page.selectOption('[name=kind]', 'sprint');
      assert.equal(await page.getAttribute('[name=result]', 'inputmode'), 'decimal');
      await page.selectOption('[name=kind]', 'pushups');
      assert.equal(await page.getAttribute('[name=result]', 'inputmode'), 'numeric');
      await page.fill('[name=result]', value);
      await tap('.tr-form [type=submit]');
      await page.locator('.tr-modal').waitFor({ state: 'hidden' });
    }
    const plot = page.locator('.fm-plot[role=slider]');
    await plot.tap();
    await visible('.fm-readout.fm-selected');
    await plot.press('Home');
    assert.match(await page.textContent('.fm-readout'), /10 reps/);
    await tap('[data-page=progress]');
    assert.equal(await page.evaluate(() => scrollY), 0);

    // Select a non-default workout and resume it after a rest and a reload.
    await tap('[data-page=today]');
    await tap('.split-row[data-key=lowerA]');
    await tap('[data-start=lowerA]');
    await checkLayout('#workout.active');
    assert.equal(await page.isVisible('.primary-nav'), false);
    await tap('#howBtn');
    await tap('.posegrid');
    await visible('.posegrid[aria-pressed=true]');
    await tap('[data-close=guide]');
    await checkKeyboardSpace('#r1');
    await tap('[data-i="0"][data-a=w][data-d="1"]');
    const weight = await page.inputValue('#w0');
    await tap('[data-chk="0"]');
    await checkLayout('#timer');
    await page.setViewportSize({ width: 568, height: 320 });
    await checkReachable('#tSkip');
    await tap('#tSkip');
    await page.setViewportSize({ width: 320, height: 568 });
    await checkReachable('[data-chk="1"]');
    await tap('#wkBack');
    await checkLayout('.tr-view');
    await tap('.tr-detail [data-start=lowerA]');
    await visible('#workout.active');
    await page.waitForFunction(() => navigator.serviceWorker.controller !== null);
    await page.context().setOffline(true);
    await page.reload({ waitUntil: 'domcontentloaded' });
    await checkLayout('#workout.active');
    assert.equal(await page.inputValue('#w0'), weight);
    assert.equal(await page.getAttribute('[data-chk="0"]', 'aria-pressed'), 'true');
    await tap('#wkBack');
    await tap('[data-legacy=history]');
    await checkLayout('#history.active');
    await tap('#calPrev');
    await tap('#segList');
    await tap('[data-page=today]');
    await checkLayout('.overview');
    assert.match(await page.textContent('.session-hero button'), /Resume/);
    assert.deepEqual(errors, []);
    console.log('FORGE journal mobile tests passed');
  } finally {
    await browser.close();
  }
}

run().catch(error => { console.error(error); process.exitCode = 1; });
