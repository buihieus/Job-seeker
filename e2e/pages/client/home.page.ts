import { Locator, Page, expect } from '@playwright/test';

export class HomePage {
  readonly page: Page;
  readonly searchSkillSelect: Locator;
  readonly searchLocationSelect: Locator;
  readonly searchButton: Locator;
  readonly jobCards: Locator;
  readonly companyCards: Locator;
  readonly viewAllJobsLink: Locator;

  constructor(page: Page) {
    this.page = page;
    this.searchSkillSelect = page.locator('.ant-form:has-text("Tìm theo kỹ năng")');
    this.searchLocationSelect = page.locator('.ant-form:has-text("Địa điểm")');
    this.searchButton = page.locator('button:has-text("Search")');
    this.jobCards = page.locator('.ant-card:has(div[class*="job-title"])');
    this.companyCards = page.locator('div[class*="card-company"]');
    this.viewAllJobsLink = page.locator('a[href="/job"]:has-text("Xem tất cả")');
  }

  async goto() {
    await this.page.goto('/');
    await this.page.waitForLoadState('networkidle');
  }

  async clickFirstJob() {
    await this.jobCards.first().waitFor({ state: 'visible', timeout: 10000 });
    const firstJobTitle = await this.jobCards.first().locator('div[class*="job-title"]').innerText();
    await this.jobCards.first().click();
    return firstJobTitle;
  }
}

