const { chromium } = await import(process.env.PLAYWRIGHT_MODULE ?? 'playwright');
import { spawn } from 'node:child_process';
import { setTimeout as delay } from 'node:timers/promises';

const server = spawn('pnpm', ['preview', '--host', '127.0.0.1', '--port', '4173', '--strictPort'], {
  stdio: 'ignore',
  shell: process.platform === 'win32'
});
let browser;
try {
  let ready = false;
  for (let i = 0; i < 40; i++) {
    try {
      const response = await fetch('http://127.0.0.1:4173/');
      if (response.ok) { ready = true; break; }
    } catch {}
    await delay(500);
  }
  if (!ready) throw new Error('Preview server did not become ready');

  browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  const pageErrors = [];
  page.on('pageerror', (error) => pageErrors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') pageErrors.push(message.text());
  });

  await page.goto('http://127.0.0.1:4173/', { waitUntil: 'networkidle' });
  await page.locator('.welcome-btn.primary').click();
  const canvas = page.locator('canvas.layer-screen');
  await canvas.waitFor({ state: 'visible', timeout: 15000 });
  await page.waitForFunction(() => {
    const el = document.querySelector('canvas.layer-screen');
    return el && el.width > 0 && el.height > 0 && el.getBoundingClientRect().width > 0;
  });

  const before = await canvas.boundingBox();
  await page.setViewportSize({ width: 980, height: 760 });
  await page.waitForTimeout(250);
  const narrow = await canvas.boundingBox();
  if (!before || !narrow || narrow.width >= before.width) {
    throw new Error('Canvas did not respond to viewport narrowing');
  }

  await page.mouse.move(narrow.x + narrow.width * 0.55, narrow.y + narrow.height * 0.45);
  await page.mouse.wheel(0, -420);
  await page.waitForTimeout(250);
  await page.keyboard.press('Control+0');
  await page.waitForTimeout(250);

  await page.setViewportSize({ width: 1280, height: 720 });
  await page.waitForTimeout(350);
  const wide = await canvas.boundingBox();
  if (!wide || Math.abs(wide.width - 1280) > 8 || wide.height < 500) {
    throw new Error('Canvas did not recover its dimensions after viewport expansion');
  }
  await page.screenshot({ path: 'artifacts/module-01-paper-resize.png', fullPage: true });
  if (pageErrors.length) throw new Error('Browser console/page errors: ' + pageErrors.join(' | '));
  console.log(JSON.stringify({ result: 'PASS', checks: ['paper notebook opens', 'canvas initializes', 'viewport narrows', 'wheel zoom interaction', 'Ctrl+0 fit reset', 'viewport expands'], before, narrow, wide, pageErrors }));
  await context.close();
} finally {
  if (browser) await browser.close();
  server.kill('SIGTERM');
}
