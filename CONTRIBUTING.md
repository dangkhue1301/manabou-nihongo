# Hướng dẫn đóng góp

Cảm ơn bạn muốn giúp dự án! Có hai kiểu đóng góp chính.

## 1. Báo lỗi nội dung (không cần biết code)

Mở một issue mới và ghi:

- Bài và mục (ví dụ: 第12課 · 重要な文型), hoặc dán đường dẫn trang, ví dụ `#/lesson/v3-l12/grammar`.
- Nội dung đang sai và nội dung đúng.
- Nếu có thể, số trang trong sách (hiện ở đầu mỗi bài, ví dụ P.100–107).

## 2. Sửa trực tiếp bằng pull request

1. Fork repo, tạo nhánh mới.
2. Sửa dữ liệu trong `src/data/lessons/vol3/lessonXX.ts` hoặc `vol4/lessonXX.ts`.
   - Furigana viết dạng `[漢字|かんじ]`.
   - Mỗi câu có `jp` (tiếng Nhật) và `vi` (tiếng Việt).
   - Khi một bài OCR đã được soát lại toàn bộ, xóa dòng `"contentReview": "machine"` để bỏ nhãn cảnh báo.
3. Chạy kiểm tra trước khi gửi:

   ```bash
   npm run index:lessons
   npm run typecheck
   npm test
   npm run build
   ```

4. Mở pull request, mô tả ngắn bạn đã sửa gì.

## Quy ước giao diện

- Mặc định giao diện hoàn toàn tiếng Nhật; tiếng Việt chỉ hiện khi người học bật 「訳」 hoặc 「VI訳」. Đừng để chữ tiếng Việt lộ ra khi công tắc đang tắt.
- Kiểm tra trên màn hình rộng và điện thoại (khoảng 360–430px).
- Giữ bố cục và ngữ cảnh giống sách gốc.

## Nội dung giáo trình

Nội dung bài học thuộc bản quyền của nhà xuất bản và chỉ dùng cho tự học phi thương mại. Vui lòng không thêm tài liệu có bản quyền từ nguồn khác. Xem `CONTENT_NOTICE.md`.
