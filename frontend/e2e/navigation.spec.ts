import { test, expect } from '@playwright/test';

test.describe('Navigation', () => {
  test('should redirect root to home', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveURL(/.*home/);
  });

  test('should redirect unknown routes to home', async ({ page }) => {
    await page.goto('/unknown-route');
    await expect(page).toHaveURL(/.*home/);
  });

  test('should navigate between home and bulk send history', async ({ page }) => {
    // Start at home
    await page.goto('/');
    await expect(page).toHaveURL(/.*home/);

    // Navigate to bulk send history
    await page.click('a[routerLink="/bulk-send-history"]');
    await expect(page).toHaveURL(/.*bulk-send-history/);

    // Navigate back to home
    await page.click('button[routerLink="/"]');
    await expect(page).toHaveURL(/.*home/);
  });

  test('should navigate to ticket detail and back', async ({ page }) => {
    await page.goto('/');

    // Wait for tickets to load
    await page.waitForSelector('mat-nav-list mat-list-item', { timeout: 10000 });

    // Click on a ticket
    const ticketLink = page.locator('.ticket-link').first();
    const ticketHref = await ticketLink.getAttribute('href');
    await ticketLink.click();

    // Should be on ticket page
    await expect(page).toHaveURL(/.*tickets\/\d+/);

    // Click on a different ticket
    const secondTicket = page.locator('.ticket-link').nth(1);
    if (await secondTicket.isVisible()) {
      await secondTicket.click();
      await expect(page).toHaveURL(/.*tickets\/\d+/);
    }
  });

  test('should maintain toolbar visibility across pages', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('mat-toolbar')).toBeVisible();

    await page.goto('/bulk-send-history');
    await expect(page.locator('mat-toolbar')).toBeVisible();
  });
});
