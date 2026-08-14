# Software Engineering Learning Hub

Kho học liệu Software Engineering theo lộ trình 10 tuần, từ nền tảng khoa học máy tính đến web, mobile, cloud, DevOps, blockchain và các ngôn ngữ lập trình hiện đại.

> **Học trực tuyến:** [aerovfx.github.io/Software_engineering](https://aerovfx.github.io/Software_engineering/)

## Tính năng

- Tự động tạo danh mục khóa học từ các file Markdown.
- Đọc bài theo tuần, tìm kiếm khóa học và lưu tiến độ trên trình duyệt.
- Khảo sát phản hồi cuối khóa.
- Đánh giá đồng đẳng theo rubric 40 điểm.
- Giáo viên chấm điểm, quy đổi thang 10 và xuất bảng điểm CSV.
- Giao diện responsive, hỗ trợ chế độ sáng và tối.

## Danh mục khóa học

### Nền tảng và Web/Mobile

- CS Fundamentals với Pascal.
- Web Front-End Development Foundations.
- Web Back-End Development Foundations.
- React Native.
- Rust Back-End Development.

### Cloud, DevOps và Web3

- Cloud Computing & DevOps.
- Professional Developer Tools — Git & Docker.
- Web3 & Blockchain với Solidity.
- Rust Web3 & Solana.

### Ngôn ngữ lập trình

- [Modern C++](5_Programming_Languages/cpp-modern-10weeks/INDEX.md).
- [Modern C#/.NET](5_Programming_Languages/csharp-dotnet-10weeks/INDEX.md).
- [Rust Fundamentals](5_Programming_Languages/rust-fundamentals-10weeks/INDEX.md).

## Cấu trúc

Mỗi khóa học thường gồm:

```text
<course>/
├── INDEX.md
├── schedule.md
├── lessons/week01.md ... week10.md
├── exercises/week01 ... week10
├── code/
└── projects/final_project.md
```

Website nằm trong [`docs/`](docs/README.md). Script [`scripts/build-course-data.mjs`](scripts/build-course-data.mjs) quét các file `INDEX.md` và bài học để tạo catalog cùng nội dung dùng cho GitHub Pages.

## Chạy cục bộ

Yêu cầu Node.js 22+ và Python 3:

```bash
npm run build
npm run check
npm run serve
```

Sau đó mở [http://localhost:4173](http://localhost:4173).

## Xuất bản

Workflow [`.github/workflows/pages.yml`](.github/workflows/pages.yml) tự động build và deploy lên GitHub Pages khi có thay đổi trên `main` hoặc `master`.

## Lưu ý về dữ liệu

GitHub Pages là website tĩnh. Tiến độ học, khảo sát, peer review và điểm giáo viên được lưu trong `localStorage` của từng trình duyệt. Giáo viên nên xuất CSV để lưu trữ hoặc nhập vào hệ thống quản lý lớp học chính thức; không nhập dữ liệu nhạy cảm lên website.
