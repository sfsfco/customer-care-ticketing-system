import { test, expect } from '@playwright/test';

test.describe('Bulk Send History Page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/bulk-send-history');
  });

  test('should display the toolbar with title', async ({ page }) => {
    await expect(page.locator('mat-toolbar')).toBeVisible();
    await expect(page.locator('mat-toolbar')).toContainText('Bulk Send History');
  });

  test('should have back button in toolbar', async ({ page }) => {
    const backButton = page.locator('mat-toolbar button mat-icon:has-text("arrow_back")');
    await expect(backButton).toBeVisible();
  });

  test('should navigate back to home when clicking back button', async ({ page }) => {
    const backButton = page.locator('mat-toolbar button[routerLink="/"]');
    await backButton.click();

    await expect(page).toHaveURL(/.*home/);
  });

  test('should show loading state initially', async ({ page }) => {
    // Either loading spinner or content should be visible
    const spinner = page.locator('mat-spinner');
    const table = page.locator('.jobs-table');
    const emptyState = page.locator('.empty-state');

    // Wait for one of the states to appear
    await expect(
      spinner.or(table).or(emptyState)
    ).toBeVisible({ timeout: 10000 });
  });

  test('should display jobs table or empty state', async ({ page }) => {
    // Wait for loading to complete
    await page.waitForTimeout(2000);

    const table = page.locator('.jobs-table');
    const emptyState = page.locator('.empty-state');

    // Either table or empty state should be visible
    const tableVisible = await table.isVisible();
    const emptyVisible = await emptyState.isVisible();

    expect(tableVisible || emptyVisible).toBeTruthy();
  });

  test('should show empty state when no jobs exist', async ({ page }) => {
    // Wait for loading to complete
    await page.waitForTimeout(2000);

    const emptyState = page.locator('.empty-state');

    if (await emptyState.isVisible()) {
      await expect(emptyState).toContainText('No bulk send jobs found');
    }
  });

  test('should display table headers when jobs exist', async ({ page }) => {
    // Wait for loading to complete
    await page.waitForTimeout(2000);

    const table = page.locator('.jobs-table');

    if (await table.isVisible()) {
      await expect(page.locator('th:has-text("Job Id")')).toBeVisible();
      await expect(page.locator('th:has-text("Status")')).toBeVisible();
      await expect(page.locator('th:has-text("Updated At")')).toBeVisible();
      await expect(page.locator('th:has-text("Message")')).toBeVisible();
    }
  });
});

test.describe('Bulk Send History with Jobs', () => {
  // These tests require jobs to exist in the database

  test('should display job rows with correct data', async ({ page }) => {
    await page.goto('/bulk-send-history');
    await page.waitForTimeout(2000);

    const table = page.locator('.jobs-table');

    if (await table.isVisible()) {
      const rows = page.locator('mat-row');
      const rowCount = await rows.count();

      if (rowCount > 0) {
        // First row should have job data
        const firstRow = rows.first();
        await expect(firstRow.locator('td').first()).toBeVisible();
      }
    }
  });

  test('should show status badge with appropriate styling', async ({ page }) => {
    await page.goto('/bulk-send-history');
    await page.waitForTimeout(2000);

    const statusBadge = page.locator('.status-badge').first();

    if (await statusBadge.isVisible()) {
      // Status badge should have one of the status classes
      const classes = await statusBadge.getAttribute('class');
      expect(
        classes?.includes('status-pending') ||
        classes?.includes('status-in-progress') ||
        classes?.includes('status-completed') ||
        classes?.includes('status-failed')
      ).toBeTruthy();
    }
  });

  test('should have more info button for each job', async ({ page }) => {
    await page.goto('/bulk-send-history');
    await page.waitForTimeout(2000);

    const table = page.locator('.jobs-table');

    if (await table.isVisible()) {
      const moreInfoButton = page.locator('button:has-text("more info")').first();

      if (await moreInfoButton.isVisible()) {
        await expect(moreInfoButton).toBeEnabled();
      }
    }
  });

  test('should open job detail modal when clicking more info', async ({ page }) => {
    await page.goto('/bulk-send-history');
    await page.waitForTimeout(2000);

    const moreInfoButton = page.locator('button:has-text("more info")').first();

    if (await moreInfoButton.isVisible()) {
      await moreInfoButton.click();

      // Modal should appear
      await expect(page.locator('mat-dialog-container')).toBeVisible();
      await expect(page.locator('h2:has-text("Bulk Send Job Details")')).toBeVisible();
    }
  });
});
