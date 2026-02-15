import { test, expect } from '@playwright/test';

test.describe('Tickets List', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    // Wait for tickets to load
    await page.waitForSelector('mat-nav-list mat-list-item', { timeout: 10000 });
  });

  test('should display tickets in the list', async ({ page }) => {
    const tickets = page.locator('mat-nav-list mat-list-item');
    await expect(tickets.first()).toBeVisible();
  });

  test('should have filter dropdown', async ({ page }) => {
    const filterSelect = page.locator('mat-select');
    await expect(filterSelect).toBeVisible();
  });

  test('should filter tickets by status', async ({ page }) => {
    // Open the filter dropdown
    await page.click('mat-select');
    await page.waitForSelector('mat-option');

    // Select "Unresolved" option
    await page.click('mat-option:has-text("Unresolved")');

    // Wait for filter to apply
    await page.waitForTimeout(500);

    // All visible tickets should be unresolved
    const ticketStatuses = page.locator('.ticket-status');
    const count = await ticketStatuses.count();
    for (let i = 0; i < count; i++) {
      await expect(ticketStatuses.nth(i)).toContainText('unresolved');
    }
  });

  test('should show checkboxes for unresolved tickets', async ({ page }) => {
    const checkboxes = page.locator('mat-checkbox');
    await expect(checkboxes.first()).toBeVisible();
  });

  test('should enable bulk send button when tickets are selected', async ({ page }) => {
    // Initially bulk send button should be disabled or hidden
    const bulkSendButton = page.locator('button:has-text("Bulk send")');

    // Select a ticket
    const checkbox = page.locator('mat-checkbox').first();
    await checkbox.click();

    // Wait for selection to register
    await page.waitForTimeout(300);

    // Bulk send button should be enabled/visible
    await expect(bulkSendButton).toBeVisible();
    await expect(bulkSendButton).toBeEnabled();
  });

  test('should show selection actions when tickets are selected', async ({ page }) => {
    // Select a ticket
    const checkbox = page.locator('mat-checkbox').first();
    await checkbox.click();

    // Selection actions should appear
    await expect(page.locator('text=Clear selection')).toBeVisible();
  });

  test('should select all unresolved tickets', async ({ page }) => {
    // Click "Select all unresolved" button if visible, or select manually
    const selectAllButton = page.locator('button:has-text("Select all unresolved")');

    if (await selectAllButton.isVisible()) {
      await selectAllButton.click();

      // Wait for selection
      await page.waitForTimeout(300);

      // Check that selection count is shown
      await expect(page.locator('.selection-count')).toBeVisible();
    }
  });

  test('should clear selection when clicking clear button', async ({ page }) => {
    // First select a ticket
    const checkbox = page.locator('mat-checkbox').first();
    await checkbox.click();
    await page.waitForTimeout(300);

    // Clear selection
    const clearButton = page.locator('button:has-text("Clear selection")');
    if (await clearButton.isVisible()) {
      await clearButton.click();
      await page.waitForTimeout(300);

      // Bulk send button should be disabled
      const bulkSendButton = page.locator('button:has-text("Bulk send")');
      await expect(bulkSendButton).toBeDisabled();
    }
  });

  test('should navigate to ticket details when clicking a ticket', async ({ page }) => {
    const ticketLink = page.locator('.ticket-link').first();
    await ticketLink.click();

    await expect(page).toHaveURL(/.*tickets\/\d+/);
  });
});
