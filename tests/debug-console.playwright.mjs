import { expect, test } from '@playwright/test';

test('Debug console errors on localhost:3000', async ({ page }) => {
  const errors = [];
  const consoleMessages = [];

  page.on('console', (message) => {
    consoleMessages.push(`${message.type()}: ${message.text()}`);
  });

  page.on('pageerror', (error) => {
    errors.push(error.message);
  });

  // Navigate to the dev server
  await page.goto('http://localhost:3000', { waitUntil: 'networkidle', timeout: 30_000 });

  // Wait a bit for WebGL initialization
  await page.waitForTimeout(3000);

  // Check canvas exists and has WebGL context
  const canvasInfo = await page.evaluate(() => {
    const canvas = document.querySelector('#canvas');
    if (!canvas) return { found: false };
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    return {
      found: true,
      width: canvas.width,
      height: canvas.height,
      webgl: !!gl,
      webgl2: !!canvas.getContext('webgl2'),
      renderer: gl ? gl.getParameter(gl.RENDERER) : 'none',
      vendor: gl ? gl.getParameter(gl.VENDOR) : 'none'
    };
  });

  console.log('=== CANVAS INFO ===');
  console.log(JSON.stringify(canvasInfo, null, 2));

  console.log('\n=== CONSOLE MESSAGES ===');
  for (const m of consoleMessages) console.log(m);

  console.log('\n=== PAGE ERRORS ===');
  for (const e of errors) console.log(e);

  // Take screenshot
  await page.screenshot({ path: 'debug-screenshot.png', fullPage: true });
  console.log('\nScreenshot saved to debug-screenshot.png');

  // Don't fail - just report
  expect(true).toBe(true);
});
