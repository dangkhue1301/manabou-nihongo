# 学ぼう！にほんご — Web tự học tiếng Nhật

Trang web miễn phí để tự học theo giáo trình **学ぼう！にほんご (Manabou! Nihongo)** Vol. 3 初中級 (JLPT N3) và Vol. 4 中級 (JLPT N2).

**Học ngay:** https://dangkhue1301.github.io/manabou-nihongo/

## Có gì trong web

- Đủ **40 bài** (Vol. 3: bài 1–20, Vol. 4: bài 21–40), mỗi bài có 6 mục: 本文・質問, 新出語彙, 重要な文型, 復習と関連表現, 応用練習（話す）, 応用練習（書く）.
- Giao diện mặc định toàn tiếng Nhật. Bấm vào câu hoặc nút 「訳」 để xem nghĩa tiếng Việt của riêng câu đó, hoặc bật 「VI訳」 để hiện toàn bộ.
- Bật/tắt furigana, đổi cỡ chữ, nghe đọc câu bằng giọng đọc của trình duyệt.
- Bài tập điền từ và trắc nghiệm có chấm tự động, quiz từ vựng, lưu bản nháp bài viết.
- Tiến độ lưu ngay trên trình duyệt (localStorage): chuỗi ngày học, lịch 14 ngày, % từng kỹ năng. Có xuất/nhập file sao lưu JSON để chuyển máy.
- Mở khóa bài theo thứ tự: hoàn thành đủ 6 mục của bài hiện tại để mở bài kế tiếp.
- Không cần tài khoản, không có quảng cáo, không gửi dữ liệu đi đâu.

> **Lưu ý:** Bài 1–7 và 21 đã được soát tay. Các bài còn lại được chép bằng nhận dạng chữ (OCR) và dịch máy, nên có thể còn lỗi chữ, furigana hoặc bản dịch. Thấy lỗi thì [báo cho dự án](../../issues/new/choose) hoặc gửi pull request nhé.

## Chạy trên máy

Cần Node.js 22 trở lên.

```bash
git clone https://github.com/dangkhue1301/manabou-nihongo.git
cd manabou-nihongo
npm install
npm run dev        # mở http://localhost:5173
```

Các lệnh khác:

| Lệnh | Việc làm |
| --- | --- |
| `npm test` | Chạy kiểm thử (Vitest) |
| `npm run typecheck` | Kiểm tra kiểu TypeScript |
| `npm run build` | Tạo bản dựng tĩnh trong `dist/` |
| `npm run preview` | Xem thử bản dựng |
| `npm run index:lessons` | Tạo lại chỉ mục bài học sau khi sửa dữ liệu bài |

## Cấu trúc mã nguồn

```
src/
  components/          Giao diện (trang chủ, bài học, tiến độ, tra cứu ngữ pháp)
  components/sections/ 6 mục học của mỗi bài
  data/lessons/vol3/   Dữ liệu bài 1–20
  data/lessons/vol4/   Dữ liệu bài 21–40
  data/catalog.ts      Mục lục 40 bài
  hooks/useStudyStore.ts  Lưu tiến độ vào localStorage
  utils/               Furigana, chấm đáp án, tiến độ, mở khóa bài
public/images/         Ảnh bìa và tranh minh họa (WebP)
scripts/               Công cụ OCR/nhập dữ liệu từ PDF
```

Furigana trong dữ liệu viết theo dạng `[漢字|かんじ]`.

## Đóng góp

Mọi đóng góp đều quý: sửa lỗi chữ Nhật, furigana, bản dịch, đáp án, hay cải thiện giao diện. Xem [CONTRIBUTING.md](CONTRIBUTING.md).

## Giấy phép

- Mã nguồn: [MIT](LICENSE).
- Nội dung giáo trình (văn bản bài học, hình ảnh): thuộc bản quyền của 専門教育出版 và chủ sở hữu gốc, được công bố với sự cho phép để tự học phi thương mại. Xem [CONTENT_NOTICE.md](CONTENT_NOTICE.md).

---

### English

A free, open-source self-study web app for the Japanese textbook series *Manabou! Nihongo* Vol. 3–4 (JLPT N3–N2), with Vietnamese translations on demand, furigana toggle, auto-graded exercises and local progress tracking. Built with React, TypeScript and Vite; deployed to GitHub Pages. Code is MIT-licensed; textbook content belongs to its rights holders and is used with permission for non-commercial study.
