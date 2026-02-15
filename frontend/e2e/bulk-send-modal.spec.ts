import { test, expect } from '@playwright/test';

test.describe('Bulk Send Modal', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    // Wait for tickets to load
    await page.waitForSelector('mat-nav-list mat-list-item', { timeout: 10000 });

    // Select a ticket to enable bulk send
    const checkbox = page.locator('mat-checkbox').first();
    await checkbox.click();
    await page.waitForTimeout(300);
  });

  test('should open bulk send modal when clicking bulk send button', async ({ page }) => {
    const bulkSendButton = page.locator('button:has-text("Bulk send")');
    await bulkSendButton.click();

    // Modal should appear
    await expect(page.locator('mat-dialog-container')).toBeVisible();
    await expect(page.locator('h2:has-text("Bulk send")')).toBeVisible();
  });

  test('should display ticket count in modal', async ({ page }) => {
    const bulkSendButton = page.locator('button:has-text("Bulk send")');
    await bulkSendButton.click();

    // Should show ticket count
    await expect(page.locator('.ticket-count')).toContainText('ticket');
  });

  test('should have message textarea', async ({ page }) => {
    const bulkSendButton = page.locator('button:has-text("Bulk send")');
    await bulkSendButton.click();

    const textarea = page.locator('textarea[formControlName="message"]');
    await expect(textarea).toBeVisible();
  });

  test('should disable send button when message is empty', async ({ page }) => {
    const bulkSendButton = page.locator('button:has-text("Bulk send")');
    await bulkSendButton.click();

    const sendButton = page.locator('mat-dialog-actions button:has-text("Send")');
    await expect(sendButton).toBeDisabled();
  });

  test('should enable send button when message is entered', async ({ page }) => {
    const bulkSendButton = page.locator('button:has-text("Bulk send")');
    await bulkSendButton.click();

    const textarea = page.locator('textarea[formControlName="message"]');
    await textarea.fill('Test bulk message');

    const sendButton = page.locator('mat-dialog-actions button:has-text("Send")');
    await expect(sendButton).toBeEnabled();
  });

  test('should close modal when clicking cancel', async ({ page }) => {
    const bulkSendButton = page.locator('button:has-text("Bulk send")');
    await bulkSendButton.click();

    await expect(page.locator('mat-dialog-container')).toBeVisible();

    const cancelButton = page.locator('mat-dialog-actions button:has-text("Cancel")');
    await cancelButton.click();

    await expect(page.locator('mat-dialog-container')).not.toBeVisible();
  });

  test('should show validation error when submitting empty message', async ({ page }) => {
    const bulkSendButton = page.locator('button:has-text("Bulk send")');
    await bulkSendButton.click();

    const textarea = page.locator('textarea[formControlName="message"]');
    await textarea.focus();
    await textarea.blur();

    // Should show validation error
    await expect(page.locator('mat-error')).toBeVisible();
  });
});
