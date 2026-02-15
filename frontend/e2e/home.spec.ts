import { test, expect } from '@playwright/test';

test.describe('Home Page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('should display the toolbar with title', async ({ page }) => {
    await expect(page.locator('mat-toolbar')).toBeVisible();
    await expect(page.locator('mat-toolbar')).toContainText('Customer Care System');
  });

  test('should have bulk send history link in toolbar', async ({ page }) => {
    const historyLink = page.locator('mat-toolbar a[routerLink="/bulk-send-history"]');
    await expect(historyLink).toBeVisible();
    await expect(historyLink).toContainText('Bulk send history');
  });

  test('should display tickets list', async ({ page }) => {
    await expect(page.locator('app-tickets-list')).toBeVisible();
  });

  test('should navigate to bulk send history when clicking link', async ({ page }) => {
    await page.click('mat-toolbar a[routerLink="/bulk-send-history"]');
    await expect(page).toHaveURL(/.*bulk-send-history/);
  });
});
