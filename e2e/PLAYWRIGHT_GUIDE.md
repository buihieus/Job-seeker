# 📘 CẨM NANG TOÀN DIỆN VỀ KIỂM THỬ TỰ ĐỘNG PLAYWRIGHT E2E
> **Dự án**: Job Seeker (NestJS Backend + React Ant Design Frontend)  
> **Tác giả**: Hướng dẫn xây dựng kiểm thử tự động toàn diện từ A - Z

---

## 📑 MỤC LỤC
1. [Kiến trúc & Tổ chức thư mục chuẩn](#1-kiến-trúc--tổ-chức-thư-mục-chuẩn)
2. [Cơ chế Lưu trữ Phiên Đăng nhập (Auth Storage State)](#2-cơ-chế-lưu-trữ-phiên-đăng-nhập-auth-storage-state)
3. [Mô hình Page Object Model (POM) trong Dự án](#3-mô-hình-page-object-model-pom-trong-dự-án)
4. [Bí quyết xử lý Component Ant Design & React](#4-bí-quyết-xử-lý-component-ant-design--react)
5. [Giải thích chi tiết các Module Test hiện có](#5-giải-thích-chi-tiết-các-module-test-hiện-có)
6. [Quy trình từng bước viết Test cho một chức năng mới](#6-quy-trình-từng-bước-viết-test-cho-một-chức-năng-mới)
7. [Cẩm nang chạy & Debug Playwright](#7-cẩm-nang-chạy--debug-playwright)

---

## 1. KIẾN TRÚC & TỔ CHỨC THƯ MỤC CHUẨN

Mã nguồn kiểm thử tự động được đặt tại thư mục gốc của dự án `job-seecker` để độc lập hoàn toàn với mã nguồn backend (`01-nestjs-final`) và frontend (`react-for-nest`):

```text
job-seecker/
├── e2e/
│   ├── .auth/                          # 📁 Chứa session đã login sẵn (Tự động sinh khi chạy test)
│   │   ├── admin.json                  # Phiên đăng nhập của tài khoản Admin
│   │   └── user.json                   # Phiên đăng nhập của tài khoản Ứng viên (Candidate)
│   │
│   ├── fixtures/                       # 📁 Dữ liệu mẫu & File đính kèm phục vụ test
│   │   ├── sample-cv.pdf               # File CV chuẩn PDF để test tính năng Upload CV
│   │   └── test-data.ts                # Khai báo thông tin tài khoản, biến môi trường mẫu
│   │
│   ├── pages/                          # 📁 Mô hình Page Object Model (Tách riêng UI Selector & Actions)
│   │   ├── login.page.ts               # Thao tác trên trang Đăng nhập (/login)
│   │   ├── register.page.ts            # Thao tác trên trang Đăng ký (/register)
│   │   ├── header.component.ts         # Header chung (Welcome user, Dropdown, Đăng xuất)
│   │   ├── client/                     # Nhóm trang phía Ứng viên (Client)
│   │   │   ├── home.page.ts            # Trang chủ, tìm kiếm việc làm, danh sách Card
│   │   │   └── job-detail.page.ts      # Chi tiết công việc, Modal nộp CV (ApplyModal)
│   │   └── admin/                      # Nhóm trang Quản trị (Admin)
│   │       ├── admin-layout.page.ts    # Sidebar menu, Header Admin
│   │       ├── user-manage.page.ts     # Quản lý User (DataTable, Modal Thêm/Sửa, Popconfirm Xóa)
│   │       └── resume-manage.page.ts   # Quản lý Hồ sơ CV (Trạng thái PENDING, REVIEWING...)
│   │
│   ├── setup/                          # 📁 Tiền xử lý (Pre-test Setup)
│   │   └── auth.setup.ts               # Tự động đăng nhập Admin & Candidate 1 lần duy nhất
│   │
│   ├── specs/                          # 📁 Kịch bản kiểm thử thực tế (Test Cases)
│   │   ├── 01-auth.spec.ts             # 7 Test Cases: Xác thực, validate, điều hướng, đăng xuất
│   │   ├── 02-job-apply.spec.ts        # 4 Test Cases: Tìm việc, xem chi tiết, upload CV, lịch sử CV
│   │   ├── 03-admin-rbac.spec.ts       # 2 Test Cases: Chặn User vào /admin (403), Admin vào Dashboard
│   │   └── 04-admin-user.spec.ts       # 3 Test Cases: Danh sách User, Modal Form, Popconfirm Xóa
│   │
│   ├── PLAYWRIGHT_GUIDE.md             # 📖 Tài liệu hướng dẫn chi tiết này
│   └── README.md                       # Hướng dẫn khởi chạy nhanh
│
├── playwright.config.ts                # File cấu hình trung tâm của Playwright
├── tsconfig.e2e.json                   # Cấu hình TypeScript cho bộ test
└── package.json                        # Quản lý script npm & dependencies
```

---

## 2. CƠ CHẾ LƯU TRỮ PHIÊN ĐĂNG NHẬP (AUTH STORAGE STATE)

### ❓ Vấn đề thực tế
* Nếu mỗi file test đều phải mở trang `/login`, gõ email, gõ password rồi submit:
  1. Bộ test sẽ chạy rất chậm (lãng phí 3–5 giây cho mỗi kịch bản).
  2. Backend NestJS trong dự án có cài đặt **Throttler Guard**: `@Throttle(5, 60)` (chỉ cho phép đăng nhập tối đa 5 lần trong 60 giây). Khi chạy hàng loạt test case, hệ thống sẽ bị chặn với mã lỗi HTTP `429 Too Many Requests`.

### 💡 Giải pháp của Playwright
Playwright cung cấp tính năng **Storage State** và **Project Dependencies**:
1. Trong file `e2e/setup/auth.setup.ts`:
   * Chạy trước toàn bộ bài test (`dependencies: ['setup']` trong `playwright.config.ts`).
   * Đăng nhập tài khoản `admin@gmail.com` $\rightarrow$ lưu Cookies và LocalStorage vào `e2e/.auth/admin.json`.
   * Đăng nhập tài khoản `user@gmail.com` $\rightarrow$ lưu Cookies và LocalStorage vào `e2e/.auth/user.json`.
2. Trong các file kiểm thử:
   * Khi muốn test quyền Ứng viên:
     ```typescript
     test.use({ storageState: path.resolve(__dirname, '../.auth/user.json') });
     ```
   * Khi muốn test quyền Admin:
     ```typescript
     test.use({ storageState: path.resolve(__dirname, '../.auth/admin.json') });
     ```
   * Trình duyệt mở ra là **ĐÃ ĐĂNG NHẬP SẴN**, truy cập thẳng vào trang đích mà không cần qua form Login!

---

## 3. MÔ HÌNH PAGE OBJECT MODEL (POM) TRONG DỰ ÁN

Mô hình POM giúp code kiểm thử **sạch, dễ đọc, và cực kỳ dễ bảo trì**. Khi giao diện (HTML/CSS) thay đổi, bạn chỉ cần sửa selector ở 1 file Page duy nhất, các file test spec không bị ảnh hưởng.

### Cấu trúc một class Page chuẩn:
```typescript
import { Locator, Page, expect } from '@playwright/test';

export class ExamplePage {
  readonly page: Page;
  // 1. Khai báo các Locators
  readonly titleHeading: Locator;
  readonly submitButton: Locator;

  // 2. Khởi tạo selector trong constructor
  constructor(page: Page) {
    this.page = page;
    this.titleHeading = page.locator('h1.title');
    this.submitButton = page.locator('button[type="submit"]');
  }

  // 3. Viết các hàm hành động (Actions)
  async goto() {
    await this.page.goto('/example');
  }

  async doAction() {
    await this.submitButton.click();
  }
}
```

---

## 4. BÍ QUYẾT XỬ LÝ COMPONENT ANT DESIGN & REACT

Dự án sử dụng thư viện **Ant Design (antd)** và **@ant-design/pro-components**. Dưới đây là những kinh nghiệm xử lý selector chính xác nhất:

### 1. Ant Design `<Select>` (Chọn Dropdown)
* ❌ **Sai lầm**: Click vào `input#basic_gender`. Thẻ input này có class `.ant-select-selection-search-input` và bị Ant Design ẩn đi, click vào sẽ **không mở được menu**.
* ✅ **Cách làm chuẩn**:
  ```typescript
  // 1. Click vào wrapper selector để mở dropdown menu
  await page.locator('.ant-form-item:has(#basic_gender) .ant-select-selector').click();

  // 2. Chờ dropdown mở ra và click chọn option mong muốn
  const dropdown = page.locator('.ant-select-dropdown:not(.ant-select-dropdown-hidden)');
  await dropdown.waitFor({ state: 'visible' });
  await dropdown.locator('.ant-select-item-option-content:has-text("Nam")').click();
  ```

### 2. Ant Design `<Upload>` (Nộp file CV)
* ❌ **Sai lầm**: Cố gắng click vào nút "Tải lên CV" rồi chờ hộp thoại File Picker của Windows (Playwright không thao tác được hộp thoại native OS).
* ✅ **Cách làm chuẩn**: Sử dụng phương thức `setInputFiles()` trỏ thẳng vào thẻ `<input type="file">` ẩn:
  ```typescript
  await page.locator('.ant-modal input[type="file"]').setInputFiles('/duong/dan/sample-cv.pdf');
  // Chờ thông báo upload thành công
  await page.waitForSelector('.ant-message-success', { timeout: 10000 });
  ```

### 3. Ant Design `<Popconfirm>` (Hộp thoại xác nhận Xóa)
* Khi bấm icon Thùng rác (`.anticon-delete`), Ant Design sẽ sinh ra một Popover nổi lên với nút "Xác nhận" và "Hủy":
  ```typescript
  // Click icon xóa
  await page.locator('.anticon-delete').first().click();

  // Xác nhận xóa
  const confirmBtn = page.locator('.ant-popover button:has-text("Xác nhận"), .ant-popconfirm button:has-text("Xác nhận")');
  await confirmBtn.waitFor({ state: 'visible' });
  await confirmBtn.click();
  ```

### 4. Xử lý reload trang do `window.location.href = '/'`
* Trong [`login.tsx`](file:///d:/hoidanit/nestjs/job-seecker/react-for-nest/src/pages/auth/login.tsx#L37), frontend dùng `window.location.href = '/'` khiến trang bị F5 tức thì, làm Toast Message bị hủy ngay khi trang chuyển tiếp.
* ✅ **Giải pháp khi test Login**:
  ```typescript
  // Đợi phản hồi API backend và submit
  const [response] = await Promise.all([
    page.waitForResponse(res => res.url().includes('/auth/login')),
    loginPage.login('admin@gmail.com', '123456')
  ]);
  expect(response.ok()).toBeTruthy();

  // Đợi chuyển hướng trang chủ hoàn tất
  await page.waitForURL('**/');
  // Kiểm tra Header hiển thị tên user
  await expect(header.userGreeting).toContainText("Welcome I'm admin");
  ```

---

## 5. GIẢI THÍCH CHI TIẾT CÁC MODULE TEST HIỆN CÓ

Dự án hiện có **17 Test Cases tự động** trải rộng trên 4 module nghiệp vụ:

### 🔹 Module 1: Xác thực người dùng ([`01-auth.spec.ts`](file:///d:/hoidanit/nestjs/job-seecker/e2e/specs/01-auth.spec.ts))
1. **TC01**: Kiểm tra validation khi để trống form Đăng nhập (hiển thị lỗi bắt buộc).
2. **TC02**: Kiểm tra thông báo lỗi khi đăng nhập sai thông tin / sai mật khẩu.
3. **TC03**: Đăng nhập thành công với tài khoản Admin (`admin@gmail.com` / `123456`) $\rightarrow$ chuyển hướng về trang chủ và hiển thị `Welcome I'm admin`.
4. **TC04**: Kiểm tra chuyển tiếp link qua lại giữa trang Đăng Nhập và Đăng Ký.
5. **TC05**: Kiểm tra validation khi để trống form Đăng ký (bắt buộc Họ tên, Email, Tuổi, Giới tính, Địa chỉ).
6. **TC06**: Đăng ký tài khoản mới thành công (tạo email ngẫu nhiên theo timestamp) $\rightarrow$ tự động đăng nhập ngay với tài khoản mới.
7. **TC07**: Đăng xuất khỏi hệ thống $\rightarrow$ kiểm tra toast thành công và xuất hiện lại nút Đăng Nhập.

### 🔹 Module 2: Việc làm & Ứng tuyển CV ([`02-job-apply.spec.ts`](file:///d:/hoidanit/nestjs/job-seecker/e2e/specs/02-job-apply.spec.ts))
*(Chạy với quyền Ứng viên: `storageState: e2e/.auth/user.json`)*
1. **TC01**: Kiểm tra danh sách Job cards hiển thị đầy đủ ngoài trang chủ.
2. **TC02**: Click vào job đầu tiên $\rightarrow$ chuyển sang trang chi tiết công việc `/job/:slug?id=...` $\rightarrow$ kiểm tra tiêu đề, mô tả và nút "Apply Now".
3. **TC03**: Bấm "Apply Now" $\rightarrow$ mở Modal $\rightarrow$ đính kèm `sample-cv.pdf` $\rightarrow$ bấm "Rải CV Nào" $\rightarrow$ kiểm tra thông báo `"Rải CV thành công!"`.
4. **TC04**: Mở menu Header $\rightarrow$ vào "Quản lý tài khoản" $\rightarrow$ kiểm tra dòng hồ sơ vừa nộp xuất hiện trong bảng lịch sử.

### 🔹 Module 3: Phân quyền & Dashboard ([`03-admin-rbac.spec.ts`](file:///d:/hoidanit/nestjs/job-seecker/e2e/specs/03-admin-rbac.spec.ts))
1. **TC01 (RBAC Security)**: Ứng viên thường truy cập `/admin` $\rightarrow$ Bị chặn ngay lập tức với màn hình **403 Not Permitted** (`Sorry, you are not authorized to access this page.`).
2. **TC02 (Admin Dashboard)**: Admin truy cập `/admin` thành công $\rightarrow$ Hiển thị các khối thống kê (Active Users, tổng số dữ liệu).

### 🔹 Module 4: Quản lý Người dùng ([`04-admin-user.spec.ts`](file:///d:/hoidanit/nestjs/job-seecker/e2e/specs/04-admin-user.spec.ts))
*(Chạy với quyền Admin: `storageState: e2e/.auth/admin.json`)*
1. **TC01**: Kiểm tra DataTable `/admin/user` tải dữ liệu thành công.
2. **TC02**: Bấm nút "Thêm mới" $\rightarrow$ mở Modal $\rightarrow$ kiểm tra đầy đủ các ô nhập: Email, Password, Tên, Tuổi, Địa chỉ.
3. **TC03**: Bấm icon Xóa $\rightarrow$ Hộp thoại Popconfirm hỏi *"Bạn có chắc chắn muốn xóa user này ?"* $\rightarrow$ bấm "Hủy" để bảo vệ an toàn dữ liệu mẫu.

---

## 6. QUY TRÌNH TỪNG BƯỚC VIẾT TEST CHO MỘT CHỨC NĂNG MỚI

Khi bạn phát triển thêm chức năng (ví dụ: Quản lý Công ty `/admin/company` hoặc Đăng tin tuyển dụng `/admin/job/upsert`), hãy làm đúng 4 bước sau:

### 📝 Bước 1: Khảo sát giao diện thật
1. Bật web lên, mở F12 (Inspect Element).
2. Xác định các selector quan trọng: Nút bấm có chữ gì? Input có `id` hay `name` gì? Khi thành công thì thông báo hiển thị class nào?

### 📝 Bước 2: Tạo Page Object Model trong `e2e/pages/`
Ví dụ tạo `e2e/pages/admin/company-manage.page.ts`:
```typescript
import { Locator, Page, expect } from '@playwright/test';

export class CompanyManagePage {
  readonly page: Page;
  readonly addNewBtn: Locator;
  readonly tableRows: Locator;

  constructor(page: Page) {
    this.page = page;
    this.addNewBtn = page.locator('button:has-text("Thêm mới")');
    this.tableRows = page.locator('.ant-table-row');
  }

  async goto() {
    await this.page.goto('/admin/company');
    await this.page.waitForLoadState('networkidle');
  }
}
```

### 📝 Bước 3: Tạo file kịch bản trong `e2e/specs/`
Ví dụ tạo `e2e/specs/05-admin-company.spec.ts`:
```typescript
import { test, expect } from '@playwright/test';
import { CompanyManagePage } from '../pages/admin/company-manage.page';
import path from 'path';

// Quyền Admin
test.use({ storageState: path.resolve(__dirname, '../.auth/admin.json') });

test.describe('Module Quản Lý Công Ty', () => {
  let companyPage: CompanyManagePage;

  test.beforeEach(async ({ page }) => {
    companyPage = new CompanyManagePage(page);
  });

  test('TC01 - Hiển thị danh sách công ty', async ({ page }) => {
    await companyPage.goto();
    await expect(companyPage.tableRows.first()).toBeVisible({ timeout: 10000 });
  });
});
```

### 📝 Bước 4: Kiểm tra và chạy thử
```bash
npx playwright test e2e/specs/05-admin-company.spec.ts --headed
```

---

## 7. CẨM NANG CHẠY & DEBUG PLAYWRIGHT

Dưới đây là các câu lệnh hữu ích nhất mà bạn sẽ sử dụng hàng ngày:

| Mục đích | Câu lệnh | Ghi chú |
| :--- | :--- | :--- |
| **Giao diện trực quan (UI Mode)** | `npm run test:ui` | **Khuyên dùng nhất**: Xem từng thao tác chuột, tua lại thời gian (time-travel), debug trực tiếp |
| **Chạy toàn bộ test** | `npm test` | Chạy ngầm (headless) nhanh nhất |
| **Chạy hiện trình duyệt thật** | `npm run test:headed` | Mở trình duyệt Chrome thật để nhìn Playwright tự động bấm |
| **Xem báo cáo HTML** | `npm run test:report` | Mở trang báo cáo trực quan kèm ảnh chụp/video các ca test bị lỗi |
| **Chạy riêng 1 file test** | `npx playwright test 02-job-apply.spec.ts` | Chỉ chạy file được chỉ định |
| **Debug từng dòng lệnh** | `npx playwright test --debug` | Mở Playwright Inspector, bấm nút "Step" để đi qua từng dòng code |
| **Sinh code tự động (Codegen)** | `npx playwright codegen http://localhost:3000` | Vừa click trên web thật, Playwright tự động ghi ra code test |

