import { Locator, Page, expect } from '@playwright/test';

export class HeaderComponent {
  readonly page: Page;
  readonly loginLink: Locator;
  readonly userGreeting: Locator;
  readonly userDropdownTrigger: Locator;
  readonly logoutButton: Locator;
  readonly adminLink: Locator;
  readonly logoutSuccessToast: Locator;

  constructor(page: Page) {
    this.page = page;
    this.loginLink = page.locator('header, .ant-menu, div').locator('a[href="/login"]:has-text("Đăng Nhập")');
    this.userGreeting = page.locator('span:has-text("Welcome")');
    this.userDropdownTrigger = page.locator('span:has-text("Welcome")');
    this.logoutButton = page.locator('.ant-dropdown-menu-item:has-text("Đăng xuất"), li:has-text("Đăng xuất")');
    this.adminLink = page.locator('.ant-dropdown-menu-item a[href="/admin"]');
    this.logoutSuccessToast = page.locator('.ant-message-success:has-text("Đăng xuất thành công")');
  }

  async logout() {
    await this.userDropdownTrigger.click();
    await this.logoutButton.waitFor({ state: 'visible' });
    await this.logoutButton.click();
    await expect(this.logoutSuccessToast).toBeVisible();
  }
}

