import { test, expect } from '@playwright/test';
import { UserManagePage } from '../pages/admin/user-manage.page';
import path from 'path';

// Chạy test suite này dưới quyền Admin
test.use({ storageState: path.resolve(__dirname, '../.auth/admin.json') });

test.describe('Module Quản Lý Người Dùng (Admin User Management)', () => {
  let userManagePage: UserManagePage;

  test.beforeEach(async ({ page }) => {
    userManagePage = new UserManagePage(page);
  });

  test('TC01 - Xem danh sách người dùng trên DataTable', async ({ page }) => {
    await userManagePage.goto();
    // Bảng dữ liệu hiển thị các dòng người dùng
    await expect(userManagePage.tableRows.first()).toBeVisible({ timeout: 10000 });
    const rowCount = await userManagePage.tableRows.count();
    expect(rowCount).toBeGreaterThan(0);
  });

  test('TC02 - Mở Modal Thêm mới User và kiểm tra đầy đủ các trường nhập liệu', async ({ page }) => {
    await userManagePage.goto();
    await userManagePage.openCreateModal();

    const modal = userManagePage.page.locator('.ant-modal');
    await expect(modal.locator('input#email')).toBeVisible();
    await expect(modal.locator('input#password')).toBeVisible();
    await expect(modal.locator('input#name')).toBeVisible();
    await expect(modal.locator('input#age')).toBeVisible();
    await expect(modal.locator('input#address')).toBeVisible();
  });

  test('TC03 - Kiểm tra hộp thoại xác nhận khi bấm Xóa User (Popconfirm)', async ({ page }) => {
    await userManagePage.goto();
    await expect(userManagePage.tableRows.first()).toBeVisible({ timeout: 10000 });

    // Click icon xóa của dòng đầu tiên
    const deleteBtn = userManagePage.tableRows.first().locator('.anticon-delete, span:has(.anticon-delete)');
    await deleteBtn.click();

    // Kiểm tra Popconfirm hỏi xác nhận
    const popconfirm = userManagePage.page.locator('.ant-popover:has-text("Bạn có chắc chắn muốn xóa user này ?")');
    await expect(popconfirm).toBeVisible({ timeout: 5000 });

    // Bấm nút "Hủy" để bảo toàn dữ liệu
    const cancelButton = popconfirm.locator('button:has-text("Hủy")');
    await cancelButton.click();
    await expect(popconfirm).toBeHidden();
  });
});
