import { Locator, Page, expect } from '@playwright/test';

export class JobDetailPage {
  readonly page: Page;
  readonly jobTitle: Locator;
  readonly applyNowButton: Locator;
  readonly applyModal: Locator;
  readonly uploadInput: Locator;
  readonly submitApplyButton: Locator;
  readonly successMessage: Locator;
  readonly notLoggedInNotice: Locator;

  constructor(page: Page) {
    this.page = page;
    this.jobTitle = page.locator('div[class*="header"]');
    this.applyNowButton = page.locator('button:has-text("Apply Now")');
    this.applyModal = page.locator('.ant-modal:has-text("Ứng Tuyển Job")');
    this.uploadInput = page.locator('.ant-modal input[type="file"]');
    this.submitApplyButton = page.locator('.ant-modal button:has-text("Rải CV Nào")');
    this.successMessage = page.locator('.ant-message-success:has-text("Rải CV thành công!")');
    this.notLoggedInNotice = page.locator('.ant-modal:has-text("Bạn chưa đăng nhập hệ thống")');
  }

  async openApplyModal() {
    await this.applyNowButton.waitFor({ state: 'visible' });
    await this.applyNowButton.click();
    await this.applyModal.waitFor({ state: 'visible' });
  }

  async applyResume(filePath: string) {
    await this.openApplyModal();
    // Đính kèm file qua input[type="file"]
    await this.uploadInput.setInputFiles(filePath);
    // Chờ upload file hoàn thành (toast upload success)
    await this.page.waitForSelector('.ant-message-success', { timeout: 10000 });
    // Bấm nút Rải CV
    await this.submitApplyButton.click();
    // Chờ thông báo thành công
    await expect(this.successMessage).toBeVisible({ timeout: 10000 });
  }
}

