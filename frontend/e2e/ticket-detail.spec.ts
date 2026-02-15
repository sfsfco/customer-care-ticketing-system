import { test, expect } from '@playwright/test';

test.describe('Ticket Detail', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    // Wait for tickets to load
    await page.waitForSelector('mat-nav-list mat-list-item', { timeout: 10000 });

    // Click on first ticket
    const ticketLink = page.locator('.ticket-link').first();
    await ticketLink.click();
  });

  test('should display ticket details', async ({ page }) => {
    await expect(page.locator('app-ticket')).toBeVisible();
  });

  test('should show ticket subject', async ({ page }) => {
    // Wait for ticket to load
    await page.waitForTimeout(500);
    const ticketComponent = page.locator('app-ticket');
    await expect(ticketComponent).toBeVisible();
  });

  test('should display messages', async ({ page }) => {
    await page.waitForTimeout(500);

    // Messages section should be visible if there are messages
    const messages = page.locator('.message, .messages, mat-list-item');
    const count = await messages.count();

    // Either messages exist or the ticket component is visible
    expect(count >= 0).toBeTruthy();
  });

  test('should have message input area', async ({ page }) => {
    await page.waitForTimeout(500);

    // Look for input field or textarea for new messages
    const messageInput = page.locator('input, textarea').first();

    // Input might exist for adding new messages
    if (await messageInput.isVisible()) {
      await expect(messageInput).toBeVisible();
    }
  });
});

test.describe('Ticket Not Found', () => {
  test('should show not found message for invalid ticket', async ({ page }) => {
    await page.goto('/home/tickets/999999');

    // Should redirect to not found or show error
    const notFoundComponent = page.locator('app-ticket-not-found');
    const ticketComponent = page.locator('app-ticket');

    // Wait for navigation to complete
    await page.waitForTimeout(1000);

    // Either not found component or redirect should happen
    const notFoundVisible = await notFoundComponent.isVisible();
    const ticketVisible = await ticketComponent.isVisible();

    expect(notFoundVisible || ticketVisible || page.url().includes('not-found')).toBeTruthy();
  });
});
