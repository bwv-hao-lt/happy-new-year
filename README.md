# Happy New Year 2027 — Nguyệt ✨

Web thiệp chúc mừng Năm Mới 2027 (pháo hoa Canvas + âm thanh nổ pháo thật + đếm ngược giao thừa UTC+7 + thẻ đếm ngày yêu + lá thư cuối năm).

## Chạy thử local
```bash
npm start
```
Mở `http://127.0.0.1:8766` trên trình duyệt.

### Chế độ xem trước nhanh trước 00:00
- Đếm ngược 10 giây rồi tự chuyển giao thừa + pháo hoa chữ: `http://127.0.0.1:8766/?demo=countdown` (có thể chỉnh `?demo=countdown&seconds=5`).
- Vào thẳng màn chúc **Happy New Year 2027**: `http://127.0.0.1:8766/?demo=celebrate`.

## Chỉnh nhanh nội dung
Toàn bộ tiêu đề, câu chúc, danh sách pháo hoa chữ và lá thư cuối năm nằm gọn trong `config.js`.

## Kiểm thử
```bash
npm test
```

## Ghi nhận mã nguồn mở
Lõi mô phỏng pháo hoa Canvas & âm thanh (`js/fireworks/*`, `js/lib/*`, `audio/*`) được tùy biến từ [NianBroken/Firework_Simulator](https://github.com/NianBroken/Firework_Simulator) theo giấy phép Apache-2.0 (`LICENSE`).
