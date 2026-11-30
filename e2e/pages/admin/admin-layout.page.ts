import { Locator, Page, expect } from '@playwright/test';

export class AdminLayoutPage {
  readonly page: Page;
  readonly dashboardLink: Locator;
  readonly userLink: Locator;
  readonly companyLink: Locator;
  readonly jobLink: Locator;
  readonly resumeLink: Locator;
  readonly roleLink: Locator;
  readonly permissionLink: Locator;
  readonly userWelcome: Locator;

  constructor(page: Page) {
    this.page = page;
    this.dashboardLink = page.locator('aside a[href="/admin"], .ant-layout-sider a[href="/admin"]');
    this.userLink = page.locator('aside a[href="/admin/user"], .ant-layout-sider a[href="/admin/user"]');
    this.companyLink = page.locator('aside a[href="/admin/company"], .ant-layout-sider a[href="/admin/company"]');
    this.jobLink = page.locator('aside a[href="/admin/job"], .ant-layout-sider a[href="/admin/job"]');
    this.resumeLink = page.locator('aside a[href="/admin/resume"], .ant-layout-sider a[href="/admin/resume"]');
    this.roleLink = page.locator('aside a[href="/admin/role"], .ant-layout-sider a[href="/admin/role"]');
    this.permissionLink = page.locator('aside a[href="/admin/permission"], .ant-layout-sider a[href="/admin/permission"]');
    this.userWelcome = page.locator('.ant-layout-header span:has-text("Welcome"), header span:has-text("Welcome")');
  }

  async gotoDashboard() {
    await this.page.goto('/admin');
    await this.page.waitForLoadState('networkidle');
  }
}

