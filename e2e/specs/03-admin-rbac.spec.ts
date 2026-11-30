import { test, expect } from '@playwright/test';
import { AdminLayoutPage } from '../pages/admin/admin-layout.page';
import path from 'path';

test.describe('Module Phân Quyền & Dashboard (RBAC & Admin)', () => {
  test('TC01 - Chặn User thường khi truy cập trang Quản trị /admin (403 Not Permitted)', async ({ browser }) => {
    // Sử dụng session của user thường (Candidate)
    const userStatePath = path.resolve(__dirname, '../.auth/user.json');
    const context = await browser.newContext({ storageState: userStatePath });
    const page = await context.newPage();

    await page.goto('/admin');
    await page.waitForLoadState('networkidle');

    // Kiểm tra hiển thị màn hình 403 Not Permitted
    const forbiddenTitle = page.locator('.ant-result-title:has-text("403")');
    const forbiddenSubtitle = page.locator('.ant-result-subtitle:has-text("Sorry, you are not authorized to access this page.")');
    const backHomeButton = page.locator('button:has-text("Back Home")');

    await expect(forbiddenTitle).toBeVisible({ timeout: 10000 });
    await expect(forbiddenSubtitle).toBeVisible();
    await expect(backHomeButton).toBeVisible();

    await context.close();
  });

  test('TC02 - Admin truy cập /admin thành công và xem các số liệu Dashboard', async ({ browser }) => {
    // Sử dụng session của Admin
    const adminStatePath = path.resolve(__dirname, '../.auth/admin.json');
    const context = await browser.newContext({ storageState: adminStatePath });
    const page = await context.newPage();
    const adminLayout = new AdminLayoutPage(page);

    await adminLayout.gotoDashboard();

    // Kiểm tra Header chào mừng Admin
    await expect(adminLayout.userWelcome).toContainText("Welcome I'm admin");

    // Kiểm tra các Card thống kê hiển thị trên Dashboard
    const statCards = page.locator('.ant-statistic');
    await expect(statCards.first()).toBeVisible({ timeout: 10000 });
    const count = await statCards.count();
    expect(count).toBeGreaterThanOrEqual(1);

    await context.close();
  });
});

