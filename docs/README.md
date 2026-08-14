# SE Learning Hub

Website GitHub Pages được tạo tự động từ các file Markdown trong kho học liệu.

## Chạy cục bộ

```bash
npm run build
npm run serve
```

Mở `http://localhost:4173`. Chạy `npm run check` để kiểm tra artifact.

## Dữ liệu đánh giá

- Tiến độ, khảo sát, peer review và điểm giáo viên được lưu bằng `localStorage` trên từng trình duyệt.
- Giáo viên có thể xuất bảng điểm CSV từ trang **Giáo viên**.
- Không nhập dữ liệu nhạy cảm: GitHub Pages là website tĩnh, không có xác thực hay cơ sở dữ liệu trung tâm.

## Xuất bản

Workflow `.github/workflows/pages.yml` build và deploy thư mục `docs` khi push lên `main` hoặc `master`. Trong GitHub, vào **Settings → Pages → Build and deployment → Source** và chọn **GitHub Actions**.
