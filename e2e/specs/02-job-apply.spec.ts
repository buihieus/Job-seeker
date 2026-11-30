import { test, expect } from '@playwright/test';
import { HomePage } from '../pages/client/home.page';
import { JobDetailPage } from '../pages/client/job-detail.page';
import { HeaderComponent } from '../pages/header.component';
import path from 'path';

// Chạy bài test này dưới quyền ứng viên (Candidate)
test.use({ storageState: path.resolve(__dirname, '../.auth/user.json') });

test.describe('Module Việc Làm & Ứng Tuyển (Job & Apply CV)', () => {
  let homePage: HomePage;
  let jobDetailPage: JobDetailPage;
  let header: HeaderComponent;

  test.beforeEach(async ({ page }) => {
    homePage = new HomePage(page);
    jobDetailPage = new JobDetailPage(page);
    header = new HeaderComponent(page);
  });

  test('TC01 - Xem danh sách việc làm ngoài trang chủ', async ({ page }) => {
    await homePage.goto();
    // Đảm bảo có ít nhất 1 tin tuyển dụng hiển thị
    await expect(homePage.jobCards.first()).toBeVisible({ timeout: 10000 });
    const count = await homePage.jobCards.count();
    expect(count).toBeGreaterThan(0);
  });

  test('TC02 - Xem chi tiết một công việc tuyển dụng', async ({ page }) => {
    await homePage.goto();
    const jobTitle = await homePage.clickFirstJob();

    // Kiểm tra URL và tiêu đề công việc hiển thị khớp với Card
    await expect(page).toHaveURL(/\/job\//);
    await expect(jobDetailPage.jobTitle).toContainText(jobTitle);
    await expect(jobDetailPage.applyNowButton).toBeVisible();
  });

  test('TC03 - Ứng viên nộp CV (Apply Job) thành công', async ({ page }) => {
    await homePage.goto();
    await homePage.clickFirstJob();

    // Chuẩn bị đường dẫn file CV mẫu
    const sampleCvPath = path.resolve(__dirname, '../fixtures/sample-cv.pdf');

    // Mở modal và nộp CV
    await jobDetailPage.applyResume(sampleCvPath);
  });

  test('TC04 - Kiểm tra lịch sử nộp CV trong Quản lý tài khoản', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');

    // Mở Dropdown ở Header
    await header.userDropdownTrigger.click();

    // Click vào "Quản lý tài khoản"
    const manageAccountOption = page.locator('.ant-dropdown-menu-item:has-text("Quản lý tài khoản")');
    await manageAccountOption.waitFor({ state: 'visible' });
    await manageAccountOption.click();

    // Kiểm tra Modal Quản lý tài khoản hiển thị bảng lịch sử nộp CV
    const accountModal = page.locator('.ant-modal:has-text("Quản lý tài khoản")');
    await expect(accountModal).toBeVisible({ timeout: 10000 });

    // Kiểm tra có ít nhất 1 dòng hồ sơ đã nộp
    const resumeRows = accountModal.locator('.ant-table-row');
    await expect(resumeRows.first()).toBeVisible({ timeout: 10000 });
  });
});
