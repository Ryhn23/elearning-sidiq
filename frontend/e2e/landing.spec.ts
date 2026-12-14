import { test, expect } from '@playwright/test';

test('Root route renders SIDIQ-aligned login screen', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle(/Sidiq E-Learning/);
  await expect(page.getByRole('button', { name: 'Masuk Sistem' })).toBeVisible();
});
