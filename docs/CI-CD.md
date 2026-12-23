# CI/CD của NutriFlow

```
git push lên main
  -> Kiểm tra code    lint, kiểu dữ liệu, unit test
  -> Đóng gói Docker  build image, chạy thử, đẩy lên GitHub Container Registry
  -> Triển khai       Render chạy đúng image đó, rồi pipeline hỏi /api/health
```

Bước nào hỏng thì các bước sau không chạy, web đang chạy giữ nguyên bản cũ. Pull request chỉ kiểm tra và build thử, không triển khai.

## 1. Đưa code lên GitHub

Tạo repo **Public** tên `nutriflow`, không thêm README hay .gitignore. Sau đó, trong thư mục `nutriflow`:

```
git init -b main
git add .
git commit -m "NutriFlow: web theo dõi dinh dưỡng và pipeline CI/CD"
git remote add origin https://github.com/<ten-github>/nutriflow.git
git push -u origin main
```

`.env.local` nằm trong `.gitignore` nên không được đẩy lên. Email trong cấu hình git sẽ hiện công khai ở mỗi commit. Muốn ẩn thì dùng địa chỉ `noreply` trong **GitHub > Settings > Emails**.

## 2. Khai báo cho pipeline

Trong repo: **Settings > Secrets and variables > Actions**.

| Loại | Tên | Giá trị |
|---|---|---|
| Variable | `NEXT_PUBLIC_SUPABASE_URL` | Giống trong `.env.local` |
| Variable | `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Khóa `sb_publishable_...` |
| Variable | `APP_URL` | Địa chỉ web trên Render, thêm ở bước 4 |
| Secret | `RENDER_DEPLOY_HOOK_URL` | Deploy hook của Render, thêm ở bước 4 |

Hai giá trị Supabase là loại công khai nên để ở Variable. Deploy hook cho phép ra lệnh triển khai nên phải để ở Secret.

Vào **Actions**, mở lần chạy gần nhất rồi chọn **Re-run all jobs** để build lại với các giá trị trên. Job triển khai sẽ được bỏ qua vì chưa có `APP_URL`.

## 3. Cho Render đọc image

Ở trang GitHub của bạn: **Packages > nutriflow > Package settings > Change visibility > Public**.

## 4. Tạo dịch vụ trên Render

1. Vào https://render.com, chọn **New > Web Service > Existing Image**.
2. Image URL: `ghcr.io/<ten-github-chu-thuong>/nutriflow:latest`.
3. Vùng **Singapore**, gói **Free**, Health Check Path: `/api/health`.
4. Tạo xong, chép địa chỉ `https://....onrender.com` vào variable `APP_URL`.
5. Vào **Settings > Deploy Hook**, chép vào secret `RENDER_DEPLOY_HOOK_URL`.

## 5. Báo cho Supabase biết địa chỉ mới

**Authentication > URL Configuration**: đặt **Site URL** là địa chỉ Render.

## Lấy bằng chứng cho bài

1. **Thành công:** sửa một dòng chữ trên trang chủ rồi push. Chụp ba job xanh, web đã đổi và `/api/health` có `commit` trùng mã commit trên GitHub.
2. **Bị chặn:** tạo nhánh mới, sửa một số trong `src/lib/nutrition.ts` cho sai công thức, mở pull request. Chụp job "Kiểm tra code" đỏ và hai job sau bị bỏ qua.
3. **Quay lại bản cũ:** trong Render, mục **Events**, chọn **Rollback** ở lần triển khai trước.

## Lưu ý

- Web gói Free ngủ sau 15 phút không ai vào, lần mở đầu chờ khoảng một phút. Mở trước khi demo.
- Đổi giá trị `NEXT_PUBLIC_...` thì phải build lại image.
