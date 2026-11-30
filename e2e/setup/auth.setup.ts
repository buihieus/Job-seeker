import { test as setup, expect } from '@playwright/test';
import { LoginPage } from '../pages/login.page';
import { TEST_DATA } from '../fixtures/test-data';
import path from 'path';
import fs from 'fs';

const authDir = path.resolve(__dirname, '../.auth');

setup('Authenticate as Admin and Candidate', async ({ browser }) => {
  // Đảm bảo thư mục e2e/.auth tồn tại
  if (!fs.existsSync(authDir)) {
    fs.mkdirSync(authDir, { recursive: true });
  }

  // 1. Setup Admin session
  const adminContext = await browser.newContext();
  const adminPage = await adminContext.newPage();
  const adminLoginPage = new LoginPage(adminPage);

  await adminLoginPage.goto();
  await adminLoginPage.login(TEST_DATA.ADMIN.email, TEST_DATA.ADMIN.password);
  await adminPage.waitForURL('**/', { timeout: 15000 });
  await expect(adminPage.locator('span:has-text("Welcome")')).toBeVisible({ timeout: 10000 });

  await adminContext.storageState({ path: path.join(authDir, 'admin.json') });
  await adminContext.close();

  // 2. Setup Candidate (User) session
  const userContext = await browser.newContext();
  const userPage = await userContext.newPage();
  const userLoginPage = new LoginPage(userPage);

  await userLoginPage.goto();
  await userLoginPage.login(TEST_DATA.CANDIDATE.email, TEST_DATA.CANDIDATE.password);
  await userPage.waitForURL('**/', { timeout: 15000 });
  await expect(userPage.locator('span:has-text("Welcome")')).toBeVisible({ timeout: 10000 });

  await userContext.storageState({ path: path.join(authDir, 'user.json') });
  await userContext.close();
});

