# NutriFlow

Web theo dõi dinh dưỡng cho bữa ăn Việt: ghi nhật ký, tính calo theo khẩu phần, theo dõi đạm, tinh bột, chất béo và nước uống.

## Chạy trên máy

```bash
npm install
npm run dev
```

Mở http://localhost:3000. Chọn "Xem thử với dữ liệu mẫu" để vào ngay không cần đăng ký.

| Lệnh | Việc |
|---|---|
| `npm test` | Chạy unit test |
| `npm run lint` | Kiểm tra quy tắc code |
| `npm run typecheck` | Kiểm tra kiểu TypeScript |
| `npm run build` rồi `npm start` | Chạy bản production |

## Database

Dùng Supabase (PostgreSQL và Auth). Làm theo `docs/SUPABASE.md`, bảng dữ liệu nằm ở `supabase/migrations`.

## CI/CD

Pipeline ở `.github/workflows/ci-cd.yml`, cách cài đặt ở `docs/CI-CD.md`.

## Kiểm tra tình trạng

`GET /api/health` trả về trạng thái, phiên bản trong `package.json` và mã commit lấy từ biến môi trường `GIT_SHA`.

## Cấu trúc

- `src/app`: các trang. `(app)` cần đăng nhập, `(auth)` là đăng nhập và đăng ký.
- `src/components/shared`: component dùng lại. `app`, `landing`: component theo khu vực. `ui`: shadcn/ui.
- `src/lib`: công thức, dữ liệu món, nhật ký, lưu trữ và test.
- `docs/DESIGN-SYSTEM.md`: màu, chữ, khoảng cách, bố cục.

## Giới hạn hiện tại

- Khi chưa cấu hình Supabase, tài khoản và nhật ký chỉ lưu trong `localStorage` và không phải lớp bảo mật thật. Cách nối ở `docs/SUPABASE.md`.
- Dinh dưỡng món Việt là số ước tính, chỉ để tham khảo.

## Nguồn

Ảnh món ăn từ Wikimedia Commons, tác giả và giấy phép ở trang `/nguon-anh`.
