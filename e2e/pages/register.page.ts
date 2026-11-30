import { Locator, Page, expect } from '@playwright/test';

export interface RegisterUserData {
  name: string;
  email: string;
  password: string;
  age: number | string;
  gender: 'male' | 'female' | 'other';
  address: string;
}

export class RegisterPage {
  readonly page: Page;
  readonly heading: Locator;
  readonly nameInput: Locator;
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly ageInput: Locator;
  readonly genderSelector: Locator;
  readonly addressInput: Locator;
  readonly submitButton: Locator;
  readonly loginLink: Locator;
  readonly errorNotification: Locator;
  readonly formValidationErrors: Locator;
  readonly successMessage: Locator;

  constructor(page: Page) {
    this.page = page;
    this.heading = page.locator('h2:has-text("Đăng Ký Tài Khoản")');
    this.nameInput = page.locator('input#basic_name');
    this.emailInput = page.locator('input#basic_email');
    this.passwordInput = page.locator('input#basic_password');
    this.ageInput = page.locator('input#basic_age');
    this.genderSelector = page.locator('.ant-form-item:has(#basic_gender) .ant-select-selector');
    this.addressInput = page.locator('input#basic_address');
    this.submitButton = page.locator('button[type="submit"]:has-text("Đăng ký")');
    this.loginLink = page.locator('main a[href="/login"], .ant-form a[href="/login"]');
    this.errorNotification = page.locator('.ant-notification-notice-description');
    this.formValidationErrors = page.locator('.ant-form-item-explain-error');
    this.successMessage = page.locator('.ant-message-success, .ant-message-notice');
  }

  async goto() {
    await this.page.goto('/register');
    await expect(this.submitButton).toBeVisible();
  }

  async register(data: RegisterUserData) {
    await this.nameInput.fill(data.name);
    await this.emailInput.fill(data.email);
    await this.passwordInput.fill(data.password);
    await this.ageInput.fill(String(data.age));

    // Antd Select interaction: click selector để mở dropdown
    await this.genderSelector.click();
    const genderOptionText =
      data.gender === 'male' ? 'Nam' : data.gender === 'female' ? 'Nữ' : 'Khác';
    const dropdown = this.page.locator('.ant-select-dropdown:not(.ant-select-dropdown-hidden)');
    await dropdown.waitFor({ state: 'visible' });
    await dropdown.locator(`.ant-select-item-option-content:has-text("${genderOptionText}")`).click();

    await this.addressInput.fill(data.address);
    await this.submitButton.click();
  }
}

