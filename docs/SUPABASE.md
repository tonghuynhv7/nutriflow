# Nối NutriFlow với Supabase

Khi chưa làm các bước này, web vẫn chạy và lưu dữ liệu trong trình duyệt.

## 1. Tạo dự án

1. Vào https://supabase.com, đăng nhập rồi chọn **New project**.
2. Đặt tên `nutriflow`, vùng **Southeast Asia (Singapore)**, chọn gói Free.
3. Mật khẩu database do bạn tự đặt và tự giữ. Ứng dụng không dùng tới nó.

## 2. Tạo bảng

1. Mở **SQL Editor**, tạo truy vấn mới.
2. Dán toàn bộ file `supabase/migrations/20261223000000_nutriflow.sql` rồi bấm **Run**. Chỉ chạy một lần.
3. Mở **Table Editor**, kiểm tra có đủ `profiles`, `diary_entries`, `water_logs`, `favorites`.

## 3. Cài đặt đăng nhập

Trong phần **Authentication**:

- **Xác nhận email:** dịch vụ gửi thư có sẵn của Supabase giới hạn rất ít thư mỗi giờ và chỉ dành cho thử nghiệm. Để demo, có thể tắt **Confirm email** ở nhà cung cấp Email. Khi đó ai cũng đăng ký được bằng email không phải của mình, nên chỉ hợp với bản demo.
- **URL Configuration:** đặt **Site URL** là địa chỉ web đã deploy, thêm `http://localhost:3000/**` vào **Redirect URLs**.

## 4. Điền khóa

Sao chép `.env.example` thành `.env.local`, điền hai giá trị lấy trong phần cài đặt **API Keys** và nút **Connect** của dự án:

```
NEXT_PUBLIC_SUPABASE_URL=https://<ma-du-an>.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
```

Tắt rồi chạy lại `npm run dev`.

- Khóa `sb_publishable_...` được phép xuất hiện trong trình duyệt. Dữ liệu được bảo vệ bằng Row Level Security trong file SQL.
- Không dùng khóa `sb_secret_...` hoặc `service_role` cho web này. Hai khóa đó bỏ qua mọi quy tắc bảo mật.
- `.env.local` đã nằm trong `.gitignore`.

## 5. Khi làm CI/CD

Next.js chép hai giá trị trên vào code lúc build. Vì vậy chúng phải có ở bước `npm run build` trong pipeline hoặc `docker build`, đặt lúc chạy container là quá muộn.

## Lưu ý

- Dự án gói Free bị tạm dừng sau khoảng một tuần không hoạt động. Mở lại trong trang quản trị trước ngày demo.
- Tài khoản tạo khi chưa nối Supabase chỉ nằm trong trình duyệt và không được chuyển lên.

## Cách hoạt động

- Thao tác được ghi ngay trên máy, sau 0,6 giây thì gửi lên Supabase. Mất mạng thì giữ lại và tự gửi lại.
- Mở lại tab sẽ lấy thay đổi từ thiết bị khác. Hai thiết bị cùng sửa một món thì lần gửi sau được giữ.
- Đăng xuất sẽ xóa bản lưu trên máy sau khi đã gửi xong.
