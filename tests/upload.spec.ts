import { test, expect } from '@playwright/test';
import { UploadPage } from '../src/pages/UploadPage';
import path from 'path';

const SAMPLE_DOC = 'sample.pdf';

test.describe('Upload Module Tests', () => {
    // Tests must run in order: upload first, then verify, download, share, and delete last
    test.describe.configure({ mode: 'serial' });
    let uploadPage: UploadPage;

    test.beforeEach(async ({ page }) => {
        uploadPage = new UploadPage(page);
        await uploadPage.goTo();
    });

    test('TC-UP-001: Verify Document Upload Functionality', async ({ page }) => {
        const filePath = path.join(__dirname, 'fixtures', SAMPLE_DOC);
        await uploadPage.uploadFile(filePath);

        // Use cell role to target only the table cell, avoiding toast notifications
        await expect(page.getByRole('cell', { name: SAMPLE_DOC })).toBeVisible({ timeout: 60000 });
    });

    test('TC-UP-002: Verify Document Table Columns', async ({ page }) => {
        const headers = page.locator('.ant-table-thead th');
        await expect(headers).toContainText(['Document Name', 'Size', 'Uploaded At', 'Actions']);
    });

    test('TC-UP-003: Verify Document Download', async ({ page }) => {
        const download = await uploadPage.downloadDocument(SAMPLE_DOC);
        expect(download.suggestedFilename()).toBe(SAMPLE_DOC);
    });

    test('TC-UP-004: Verify Document Sharing', async ({ page }) => {
        // Ensure document is visible before sharing
        const row = await uploadPage.getDocumentRow(SAMPLE_DOC);
        await expect(row).toBeVisible({ timeout: 30000 });

        await uploadPage.shareDocument(SAMPLE_DOC);

        // Verify share dialog/modal appears
        await expect(page.getByRole('dialog')).toBeVisible();
        await expect(page.locator('.ant-modal-title')).toContainText('Share');
        
        // Close modal
        await page.keyboard.press('Escape');
    });

    test('TC-UP-005: Verify Document Deletion', async ({ page }) => {
        await uploadPage.deleteDocument(SAMPLE_DOC);
        // Ensure the row is gone
        await expect(page.getByRole('cell', { name: SAMPLE_DOC })).not.toBeVisible({ timeout: 20000 });
    });

});
