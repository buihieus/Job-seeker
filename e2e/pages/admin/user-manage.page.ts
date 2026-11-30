import { Locator, Page, expect } from '@playwright/test';

export interface AdminCreateUserData {
  email: string;
  password: string;
  name: string;
  age: number | string;
  genderText: 'Nam' | 'Nữ' | 'Khác';
  roleName: string;
  companyName: string;
  address: string;
}

export class UserManagePage {
  readonly page: Page;
  readonly addNewButton: Locator;
  readonly tableRows: Locator;
  readonly modalTitle: Locator;
  readonly modalSubmitButton: Locator;
  readonly successToast: Locator;

  constructor(page: Page) {
    this.page = page;
    this.addNewButton = page.locator('button:has-text("Thêm mới")');
    this.tableRows = page.locator('.ant-table-row');
    this.modalTitle = page.locator('.ant-modal-title:has-text("User")');
    this.modalSubmitButton = page.locator('.ant-modal button:has-text("Tạo mới")');
    this.successToast = page.locator('.ant-message-success');
  }

  async goto() {
    await this.page.goto('/admin/user');
    await this.page.waitForLoadState('networkidle');
  }

  async openCreateModal() {
    await this.addNewButton.click();
    await this.modalTitle.waitFor({ state: 'visible' });
  }

  async deleteFirstUser() {
    const deleteButton = this.tableRows.first().locator('.anticon-delete, span:has(.anticon-delete)');
    await deleteButton.click();
    // Bấm nút "Xác nhận" trên Popconfirm
    const confirmButton = this.page.locator('.ant-popover button:has-text("Xác nhận"), .ant-popconfirm button:has-text("Xác nhận")');
    await confirmButton.waitFor({ state: 'visible' });
    await confirmButton.click();
    await expect(this.page.locator('.ant-message-success')).toBeVisible({ timeout: 10000 });
  }
}

