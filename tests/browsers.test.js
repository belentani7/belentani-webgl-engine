// @ts-check
import { expect, test } from '@playwright/test';

test('Galactic engine starts or explicitly reports unavailable WebGL 2', async ({
  page,
  browserName
}) => {
  const response = await page.goto('/', { waitUntil: 'domcontentloaded' });
  expect(response?.ok()).toBe(true);
  const app = page.locator('#app');
  await expect(app).toHaveAttribute('data-engine-state', /^(ready|unsupported)$/, {
    timeout: 20_000
  });
  const state = await app.getAttribute('data-engine-state');
  if (state === 'unsupported') {
    // Chromium is our primary renderer gate; do not silently pass its failure.
    expect(browserName).not.toBe('chromium');
    await expect(page.locator('#engine-status')).toContainText('WebGL 2');
    return;
  }
  await expect(page.locator('#canvas')).toBeVisible();
  await expect(page.locator('#gpu-mode')).toBeVisible();
  await expect(page.locator('#engine-status')).toBeHidden();
});

test('Unavailable graphics capability has an accessible fallback', async ({ page }) => {
  await page.addInitScript(`
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function(type, ...args) {
      if (type === 'webgl2' || type === 'webgl' || type === 'experimental-webgl') return null;
      return original.call(this, type, ...args);
    };
  `);
  const response = await page.goto('/', { waitUntil: 'domcontentloaded' });
  expect(response?.ok()).toBe(true);
  await expect(page.locator('#app')).toHaveAttribute('data-engine-state', 'unsupported');
  await expect(page.locator('#engine-status')).toBeVisible();
  await expect(page.locator('#engine-status')).toContainText('WebGL 2');
});
