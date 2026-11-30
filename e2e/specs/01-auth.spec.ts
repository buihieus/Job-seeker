import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/login.page';
import { RegisterPage } from '../pages/register.page';
import { HeaderComponent } from '../pages/header.component';

test.describe('Phần Xác Thực (Authentication Flow)', () => {
  let loginPage: LoginPage;
  let registerPage: RegisterPage;
  let header: HeaderComponent;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    registerPage = new RegisterPage(page);
    header = new HeaderComponent(page);
  });

  test('TC01 - Hiển thị lỗi validate khi để trống form Đăng nhập', async ({ page }) => {
    await loginPage.goto();
    await loginPage.submit();

    // Kiểm tra thông báo lỗi validation của Ant Design
    await expect(page.getByText('Email không được để trống!')).toBeVisible();
    await expect(page.getByText('Mật khẩu không được để trống!')).toBeVisible();
  });

  test('TC02 - Báo lỗi khi đăng nhập sai thông tin / sai mật khẩu', async ({ page }) => {
    await loginPage.goto();
    await loginPage.login('admin@gmail.com', 'wrongpassword_123');

    // Kiểm tra hiển thị notification thông báo lỗi từ backend
    await expect(loginPage.errorNotification).toBeVisible({ timeout: 10000 });
    // URL vẫn ở trang login
    await expect(page).toHaveURL(/\/login/);
  });

  test('TC03 - Đăng nhập thành công với tài khoản hợp lệ và chuyển về trang chủ', async ({ page }) => {
    await loginPage.goto();
    // Bắt phản hồi API đăng nhập và thực hiện đăng nhập
    const [response] = await Promise.all([
      page.waitForResponse(res => res.url().includes('/auth/login')),
      loginPage.login('admin@gmail.com', '123456')
    ]);
    expect(response.ok()).toBeTruthy();

    // Do login.tsx sử dụng `window.location.href = '/'` nên trang reload và chuyển hướng ngay lập tức về trang chủ
    await page.waitForURL('**/', { timeout: 10000 });

    // Kiểm tra Header hiển thị tên user đã đăng nhập
    await expect(header.userGreeting).toContainText("Welcome I'm admin");
  });

  test('TC04 - Điều hướng linh hoạt giữa trang Đăng Nhập và Đăng Ký', async ({ page }) => {
    await loginPage.goto();
    // Click chuyển sang trang Đăng Ký từ form
    await loginPage.registerLink.click();
    await expect(page).toHaveURL(/\/register/);
    await expect(registerPage.heading).toBeVisible();

    // Từ trang Đăng Ký click quay lại Đăng Nhập từ link trong form
    await registerPage.loginLink.click();
    await expect(page).toHaveURL(/\/login/);
    await expect(loginPage.heading).toBeVisible();
  });

  test('TC05 - Hiển thị lỗi validate khi để trống các trường trong form Đăng ký', async ({ page }) => {
    await registerPage.goto();
    await registerPage.submitButton.click();

    // Kiểm tra các trường bắt buộc
    await expect(page.getByText('Họ tên không được để trống!')).toBeVisible();
    await expect(page.getByText('Email không được để trống!')).toBeVisible();
    await expect(page.getByText('Mật khẩu không được để trống!')).toBeVisible();
    await expect(page.getByText('Tuổi không được để trống!')).toBeVisible();
    await expect(page.getByText('Giới tính không được để trống!')).toBeVisible();
    await expect(page.getByText('Địa chỉ không được để trống!')).toBeVisible();
  });

  test('TC06 - Đăng ký tài khoản mới thành công và đăng nhập bằng tài khoản vừa tạo', async ({ page }) => {
    const timestamp = Date.now();
    const newUser = {
      name: `Tester ${timestamp}`,
      email: `autotest_${timestamp}@gmail.com`,
      password: 'Password123!',
      age: 25,
      gender: 'male' as const,
      address: 'Hà Nội, Việt Nam',
    };

    // 1. Thực hiện Đăng Ký
    await registerPage.goto();

    const [registerResponse] = await Promise.all([
      page.waitForResponse(res => res.url().includes('/auth/register')),
      registerPage.register(newUser)
    ]);
    expect(registerResponse.ok()).toBeTruthy();

    // Kiểm tra thông báo đăng ký thành công hiển thị trên UI (Ở register dùng navigate('/login') nên toast AntD hiển thị đầy đủ)
    await expect(registerPage.successMessage).toBeVisible({ timeout: 10000 });
    await expect(registerPage.successMessage).toContainText('Đăng ký tài khoản thành công!');
    await page.waitForURL('**/login', { timeout: 10000 });

    // 2. Thử Đăng Nhập ngay với tài khoản vừa tạo
    await loginPage.login(newUser.email, newUser.password);
    await page.waitForURL('**/', { timeout: 10000 });

    // Kiểm tra Header hiển thị tên tài khoản mới
    await expect(header.userGreeting).toContainText(`Welcome ${newUser.name}`);
  });

  test('TC07 - Đăng xuất thành công khỏi hệ thống', async ({ page }) => {
    // Đăng nhập trước
    await loginPage.goto();
    await loginPage.login('admin@gmail.com', '123456');
    await page.waitForURL('**/', { timeout: 10000 });
    await expect(header.userGreeting).toBeVisible();

    // Thực hiện Đăng xuất
    await header.logout();

    // Kiểm tra xuất hiện lại nút Đăng Nhập
    await expect(header.loginLink).toBeVisible({ timeout: 10000 });
  });
});

