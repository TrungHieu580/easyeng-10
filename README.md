# EasyEng 10

Web quản lý gia sư và tự học Tiếng Anh 10 theo sách Global Success (10 Unit, 4 Review). HTML, CSS và JavaScript thuần, không cần cài đặt hay build.

- **Gia sư:** hồ sơ học sinh, 5 từ cần dò lại đầu buổi, bảng lỗi cần tránh, nhật ký buổi học, tin nhắn phụ huynh, kho từ, phiếu bài tập 3 dạng, xuất Word A4 dọc/ngang, bốc đề nói, sửa bài nói 2 phút.
- **Quản trị:** duyệt tài khoản đăng ký, đặt vai trò giáo viên hoặc học sinh, khoá, xoá.
- **Học sinh:** ôn 5 từ cũ, học 5 từ mới, làm 5 câu, luyện tập theo Unit, khung câu nói, phản xạ 3 giây, sổ lỗi.

Cách dùng và cách bật tài khoản đăng nhập: xem [HUONG-DAN.md](HUONG-DAN.md).

## Các tệp

| Tệp | Nội dung |
| --- | --- |
| `data/` | Học liệu: từ vựng, ngữ pháp, thẻ lỗi, 40 đề nói, 200 câu hỏi phụ |
| `core.js` | Nhịp 5 từ/ngày, ôn ngắt quãng, sinh bài tập, link chia sẻ |
| `store.js` | Lưu trên trình duyệt hoặc Supabase |
| `export.js` | Xuất Word và in |
| `teacher.js`, `student.js`, `app.js` | Giao diện |
| `account.js` | Đăng nhập, đăng ký, trang quản trị tài khoản |
| `supabase/schema.sql` | Bảng và phân quyền |
| `supabase/functions/account/` | Hàm máy chủ gửi mật khẩu qua email |
| `config.js` | Điền khoá Supabase ở đây |

Thư viện tải từ jsDelivr khi cần: [docx](https://github.com/dolanmiu/docx) 9.5.1 (MIT), [supabase-js](https://github.com/supabase/supabase-js) 2.57.4 (MIT).
