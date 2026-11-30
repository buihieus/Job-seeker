# Hướng dẫn chạy Playwright E2E Test cho phần Xác thực (Authentication)

Dự án kiểm thử tự động sử dụng Playwright được tổ chức tại thư mục gốc của dự án `job-seecker`.

## 📁 Cấu trúc thư mục

```text
job-seecker/
├── e2e/
│   ├── pages/                   # Page Object Model (POM)
│   │   ├── login.page.ts        # Quản lý selector & action trang Đăng nhập (/login)
│   │   ├── register.page.ts     # Quản lý selector & action trang Đăng ký (/register)
│   │   └── header.component.ts  # Quản lý Header (Welcome message, Dropdown, Đăng xuất)
│   └── specs/                   # Kịch bản kiểm thử (Test Specs)
│       └── auth.spec.ts         # Test suite gồm 7 test case cho Xác thực
├── playwright.config.ts         # File cấu hình Playwright (chạy trên port 3000)
├── package.json                 # Quản lý dependency & script test
└── tsconfig.e2e.json            # Cấu hình TypeScript cho E2E test
```

---

## 🎯 Các kịch bản kiểm thử (7 Test Cases)

1. **TC01 - Hiển thị lỗi validate khi để trống form Đăng nhập**: Kiểm tra validation của Ant Design khi chưa nhập Email hoặc Mật khẩu.
2. **TC02 - Báo lỗi khi đăng nhập sai thông tin / sai mật khẩu**: Nhập sai password và kiểm tra thông báo lỗi từ backend trả về.
3. **TC03 - Đăng nhập thành công với tài khoản hợp lệ**: Đăng nhập bằng `admin@gmail.com` / `123456`, kiểm tra toast thành công, redirect về trang chủ và hiển thị `Welcome I'm admin`.
4. **TC04 - Điều hướng linh hoạt giữa Đăng Nhập và Đăng Ký**: Kiểm tra các link chuyển tiếp qua lại giữa `/login` và `/register`.
5. **TC05 - Hiển thị lỗi validate khi để trống form Đăng ký**: Kiểm tra bắt buộc nhập đầy đủ: Họ tên, Email, Mật khẩu, Tuổi, Giới tính, Địa chỉ.
6. **TC06 - Đăng ký tài khoản mới và đăng nhập**: Tạo user ngẫu nhiên theo timestamp, đăng ký thành công, tự động chuyển về login và đăng nhập ngay với tài khoản mới.
7. **TC07 - Đăng xuất thành công**: Đăng nhập -> click dropdown avatar -> click Đăng xuất -> kiểm tra toast thành công và xuất hiện lại nút Đăng Nhập.

---

## 🚀 Cách chạy Test

### Bước 1: Khởi động Backend & Frontend
Đảm bảo cả 2 ứng dụng đang chạy:
- **Backend (NestJS)**: chạy tại `http://localhost:8080`
- **Frontend (React)**: chạy tại `http://localhost:3000`

### Bước 2: Cài đặt Browser Playwright (chỉ cần chạy lần đầu tiên)
```bash
npx playwright install chromium
```

### Bước 3: Chạy kịch bản Test
* **Chạy toàn bộ test ở chế độ headless**:
  ```bash
  npm test
  ```
* **Chạy với giao diện trực quan (Playwright UI Mode - Khuyên dùng)**:
  ```bash
  npm run test:ui
  ```
* **Chạy hiển thị trình duyệt (Headed mode)**:
  ```bash
  npm run test:headed
  ```
* **Xem báo cáo sau khi test (HTML Report)**:
  ```bash
  npm run test:report
  ```

