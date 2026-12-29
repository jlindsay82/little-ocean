import { test, expect } from '@playwright/test';
test('discover, persist and reset a friend', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Discover a new friend' }).click();
  await page.getByRole('button', { name: 'Pop the mysterious bubble' }).click();
  await page.locator('.magical-discovery input').fill('Pebble');
  await page.getByRole('button', { name: 'Welcome friend' }).click();
  await page.getByRole('button', { name: 'Enter aquarium' }).click();
  await expect(page.getByText('Friends · 2/9')).toBeVisible();
  await page.reload();
  await expect(page.getByText('Friends · 2/9')).toBeVisible();
  await page.getByText('Game settings', { exact: true }).click();
  page.once('dialog', (dialog) => {return dialog.accept()});
  await page.getByRole('button', { name: 'Reset Game' }).click();
  await expect(page.getByText('Friends · 1/9')).toBeVisible();
  await page.reload();
  await expect(page.getByText('Friends · 1/9')).toBeVisible();
});
test('bubble pop gives a reward and returns to aquarium', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await page.getByRole('button', { name: 'Bubble Pop' }).click();
  for (let i = 1; i <= 5; i++) await page.getByRole('button', { name: 'Pop bubble ' + i }).click();
  await expect(page.getByText(/Together: [5-9]/)).toBeVisible();
  await page.getByRole('button', { name: 'Done' }).click();
  await expect(page.getByRole('button', { name: 'Done' })).toHaveCount(0);
});
