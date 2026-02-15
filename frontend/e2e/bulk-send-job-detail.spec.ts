import { test, expect } from '@playwright/test';

test.describe('Bulk Send Job Detail Modal', () => {
  // Helper to open the job detail modal
  async function openJobDetailModal(page: any) {
    await page.goto('/bulk-send-history');
    await page.waitForTimeout(2000);

    const moreInfoButton = page.locator('button:has-text("more info")').first();

    if (await moreInfoButton.isVisible()) {
      await moreInfoButton.click();
      await page.waitForSelector('mat-dialog-container');
      return true;
    }
    return false;
  }

  test('should display job details in modal', async ({ page }) => {
    const opened = await openJobDetailModal(page);

    if (opened) {
      // Should show job ID
      await expect(page.locator('.detail-row:has-text("Job Id")')).toBeVisible();

      // Should show message
      await expect(page.locator('.detail-row:has-text("Message")')).toBeVisible();

      // Should show status
      await expect(page.locator('.detail-row:has-text("Status")')).toBeVisible();

      // Should show updated at
      await expect(page.locator('.detail-row:has-text("Updated At")')).toBeVisible();
    }
  });

  test('should show progress bar for running jobs', async ({ page }) => {
    const opened = await openJobDetailModal(page);

    if (opened) {
      // If the job is running, progress bar should be visible
      const progressBar = page.locator('mat-progress-bar');
      const statusText = await page.locator('.detail-row:has-text("Status") .value').textContent();

      if (statusText?.includes('In progress')) {
        await expect(progressBar).toBeVisible();
      }
    }
  });

  test('should display tickets table', async ({ page }) => {
    const opened = await openJobDetailModal(page);

    if (opened) {
      const ticketsSection = page.locator('.tickets-section');

      if (await ticketsSection.isVisible()) {
        // Should have table headers
        await expect(page.locator('th:has-text("Ticket Id")')).toBeVisible();
        await expect(page.locator('th:has-text("Status")')).toBeVisible();
        await expect(page.locator('th:has-text("Processed At")')).toBeVisible();
      }
    }
  });

  test('should show ticket status with appropriate styling', async ({ page }) => {
    const opened = await openJobDetailModal(page);

    if (opened) {
      const ticketStatus = page.locator('.ticket-status').first();

      if (await ticketStatus.isVisible()) {
        const classes = await ticketStatus.getAttribute('class');
        expect(
          classes?.includes('ticket-succeeded') ||
          classes?.includes('ticket-failed') ||
          classes?.includes('ticket-pending')
        ).toBeTruthy();
      }
    }
  });

  test('should close modal when clicking close button', async ({ page }) => {
    const opened = await openJobDetailModal(page);

    if (opened) {
      const closeButton = page.locator('mat-dialog-actions button:has-text("Close")');
      await closeButton.click();

      await expect(page.locator('mat-dialog-container')).not.toBeVisible();
    }
  });
});
