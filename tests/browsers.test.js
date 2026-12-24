// @ts-check
import { expect, test } from '@playwright/test';

test('Test browsers', async ({ page }) => {
  const response = await page.goto('/');
  expect(response?.ok()).toBe(true);
  await expect(page.locator('#canvas')).toBeVisible();
});
