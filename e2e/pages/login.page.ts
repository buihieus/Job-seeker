import { Locator, Page, expect } from '@playwright/test';

export class LoginPage {
  readonly page: Page;
  readonly heading: Locator;
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly submitButton: Locator;
  readonly registerLink: Locator;
  readonly errorNotification: Locator;
  readonly formValidationErrors: Locator;
  readonly successMessage: Locator;

  constructor(page: Page) {
    this.page = page;
    this.heading = page.locator('h2:has-text("Đăng Nhập")');
    this.emailInput = page.locator('input#basic_username');
    this.passwordInput = page.locator('input#basic_password');
    this.submitButton = page.locator('button[type="submit"]:has-text("Đăng nhập")');
    this.registerLink = page.locator('main a[href="/register"], .ant-form a[href="/register"]');
    this.errorNotification = page.locator('.ant-notification-notice-description');
    this.formValidationErrors = page.locator('.ant-form-item-explain-error');
    this.successMessage = page.locator('.ant-message-success, .ant-message-notice');
  }

  async goto() {
    await this.page.goto('/login');
    await expect(this.submitButton).toBeVisible();
  }

  async fillEmail(email: string) {
    await this.emailInput.fill(email);
  }

  async fillPassword(password: string) {
    await this.passwordInput.fill(password);
  }

  async submit() {
    await this.submitButton.click();
  }

  async login(email: string, pass: string) {
    await this.fillEmail(email);
    await this.fillPassword(pass);
    await this.submit();
  }
}

