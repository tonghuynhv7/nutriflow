# Design System NutriFlow

Phong cách: Modern Minimalism kết hợp Bento Grid. Được lập từ bản yêu cầu và công cụ UI UX Pro Max (variance 4, motion 3, density 5).

Công cụ gợi ý Neumorphism, tông tím và cặp font Lora/Raleway cho nhóm "nutrition tracking". Ba gợi ý này trái với bản yêu cầu nên không dùng. Phần được giữ lại là thang khoảng cách, thời lượng chuyển động, quy tắc trợ năng, biểu đồ và điều hướng.

## Màu

| Vai trò | Sáng | Tối | Dùng cho |
|---|---|---|---|
| `brand` | `#16A34A` | `#22C55E` | Logo, vòng năng lượng, cột biểu đồ, viền chọn |
| `primary` | `#15803D` | `#22C55E` | Nền nút có chữ |
| `background` | `#F8FAFC` | `#0B110E` | Nền trang |
| `card` | `#FFFFFF` | `#121A17` | Ô bento |
| `foreground` | `#0F172A` | `#EEF4F0` | Chữ chính |
| `muted-foreground` | `#526073` | `#9FB0A7` | Chữ phụ |
| `protein` | `#2563EB` | `#3B82F6` | Đạm |
| `carbs` | `#D97706` | `#D97706` | Tinh bột |
| `fat` | `#DB2777` | `#DB2777` | Chất béo |
| `water` | `#0284C7` | `#38BDF8` | Nước uống |

Chữ trắng trên `#16A34A` chỉ đạt tương phản khoảng 3,3:1, thấp hơn mức 4,5:1 của WCAG AA. Vì vậy nút dùng `#15803D` (khoảng 5:1), còn `#16A34A` giữ cho hình và điểm nhấn. Ba màu chất dinh dưỡng đã qua kiểm tra phân biệt cho người mù màu ở cả hai chế độ, và luôn đi kèm nhãn chữ.

## Chữ

Be Vietnam Pro, bốn độ đậm 400, 500, 600, 700.

| Cấp | Cỡ | Độ đậm |
|---|---|---|
| Tiêu đề landing | 40-56 px | 700 |
| Tiêu đề trang | 24-28 px | 700 |
| Số liệu chính | 36 px | 700 |
| Tiêu đề ô | 16 px | 600 |
| Nội dung | 16 px | 400 |
| Phụ chú | 12-14 px | 400 |

## Khoảng cách, bo góc, đổ bóng

- Bước khoảng cách 4 px. Khe giữa các ô 16 px, lề trong ô 20-24 px, khoảng cách mục landing 64-96 px.
- Bo góc: ô bento 20 px, khối landing 24 px, ảnh nhỏ và ô nhập 12 px.
- Một lớp bóng nhẹ cho ô ở chế độ sáng. Chế độ tối dùng viền thay bóng.

## Bố cục

- Dưới 768 px: một cột, thanh điều hướng dưới với nút thêm món ở giữa.
- Từ 768 px: sidebar 256 px, thu gọn còn 60 px.
- Từ 1024 px: lưới 12 cột. Tổng quan chia 8/4 rồi 5/7.

## Chuyển động

- 150-250 ms cho hover và thêm/xóa món, 400-700 ms cho vòng năng lượng và thanh chất.
- Tắt khi hệ điều hành bật "giảm chuyển động".

## Trợ năng

- Vùng chạm tối thiểu 44 px trên thiết bị cảm ứng.
- Viền focus thấy rõ, nút chỉ có icon đều có tên đọc được.
- Biểu đồ năng lượng có bảng số liệu thay thế ở trang Thống kê.
