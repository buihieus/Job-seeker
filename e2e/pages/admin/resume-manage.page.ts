import { Locator, Page, expect } from '@playwright/test';

export class ResumeManagePage {
  readonly page: Page;
  readonly tableRows: Locator;
  readonly statusTags: Locator;

  constructor(page: Page) {
    this.page = page;
    this.tableRows = page.locator('.ant-table-row');
    this.statusTags = page.locator('.ant-tag');
  }

  async goto() {
    await this.page.goto('/admin/resume');
    await this.page.waitForLoadState('networkidle');
  }
}

