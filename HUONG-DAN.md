# Hướng dẫn EasyEng 10

## Dùng thử khi chưa bật tài khoản

Dữ liệu lưu trên trình duyệt của từng máy. Gia sư và học sinh trao đổi bằng link qua Zalo.

1. Mở trang web, chọn **Tôi là gia sư**, vào **Học sinh** và thêm học sinh.
2. Bấm **Gửi link cho em**, dán vào Zalo. Em mở link là vào thẳng Unit đang học.
3. Học xong, em bấm **Gửi tiến độ cho gia sư** và gửi link lại cho bạn.
4. Bạn mở link đó trên máy của mình, hoặc dán vào **Cài đặt → Nhận tiến độ**.
5. Sau mỗi buổi dạy, ghi buổi học rồi gửi link mới để em nhận bài về nhà và lỗi mới.

Tải **file sao lưu** trong Cài đặt mỗi tuần. Xoá dữ liệu trình duyệt là mất dữ liệu nếu chưa sao lưu.

Ai có link cũng xem được tên, lớp, bài về nhà và lỗi sai của em, nên chỉ gửi riêng cho em. Ghi chú riêng của gia sư không nằm trong link.

## Bật tài khoản đăng nhập (Supabase, gói miễn phí)

Khi bật, trang chỉ còn màn hình đăng nhập. Người dùng đăng ký bằng email và nhận mật khẩu trong hộp thư. **Quản trị viên** duyệt từng tài khoản là giáo viên hay học sinh. Dữ liệu tự đồng bộ giữa các máy. Làm một lần, khoảng 20 phút.

### 1. Tạo máy chủ

1. Nếu đã có dữ liệu, vào **Cài đặt → Tải file sao lưu** trước.
2. Vào https://supabase.com, đăng nhập bằng GitHub, tạo project mới. Chọn vùng Singapore.
3. Mở **SQL Editor**, dán toàn bộ `supabase/schema.sql`, bấm **Run**.
4. Mở **Authentication → Sign In / Providers**, **tắt "Allow new users to sign up"**. Bước này quan trọng: từ đó chỉ hàm máy chủ mới tạo được tài khoản, và mật khẩu luôn đi qua hộp thư.

### 2. Chuẩn bị hộp thư gửi mật khẩu

Nên lập một Gmail riêng cho việc này. Gmail cho gửi khoảng 500 thư mỗi ngày.

1. Bật xác minh 2 bước cho Gmail đó.
2. Mở https://myaccount.google.com/apppasswords, tạo **mật khẩu ứng dụng** tên EasyEng. Google hiện 16 ký tự. Đây không phải mật khẩu Gmail của bạn.

### 3. Cài hàm gửi mail

1. Trong Supabase mở **Edge Functions → Deploy a new function → Via Editor**, đặt tên đúng là `account`, dán toàn bộ `supabase/functions/account/index.ts`, bấm **Deploy**.
2. Vào phần chi tiết của hàm, **tắt "Verify JWT"** (người chưa đăng nhập cũng cần gọi được để đăng ký).
3. Mở **Edge Functions → Secrets**, thêm:

| Tên | Giá trị |
| --- | --- |
| `ADMIN_EMAIL` | Email của quản trị viên. Ai đăng ký bằng email này là admin |
| `SITE_URL` | `https://trunghieu580.github.io/easyeng-10/` |
| `SMTP_USER` | Địa chỉ Gmail dùng để gửi |
| `SMTP_PASS` | Mật khẩu ứng dụng 16 ký tự |

Dùng dịch vụ mail khác thì thêm `SMTP_HOST`, `SMTP_PORT` (465) và `MAIL_FROM`.

### 4. Nối trang web

1. Trong Supabase mở **Project Settings → API Keys**, chép **Project URL** và khoá **publishable** (hoặc **anon**).
2. Trên GitHub mở `config.js`, bấm bút chì, dán hai giá trị, bấm **Commit changes**. Đợi khoảng 1 phút.
3. Mở trang web, bấm **Đăng ký tài khoản** bằng email đã đặt ở `ADMIN_EMAIL`. Lấy mật khẩu trong hộp thư, đăng nhập và đổi mật khẩu.
4. Vào **Cài đặt → Khôi phục từ file** để đưa dữ liệu cũ lên.

Khoá publishable/anon được phép để công khai vì mọi bảng đều có phân quyền theo dòng. **Không bao giờ** dán khoá `secret`, `service_role` hoặc mật khẩu ứng dụng vào `config.js`.

## Quản trị tài khoản

- Có người đăng ký thì admin nhận mail báo. Vào mục **Tài khoản**, bấm **Là học sinh** hoặc **Là giáo viên**.
- Học sinh phải gắn với một giáo viên. Nếu giáo viên đã tạo hồ sơ cho em từ trước, chọn đúng hồ sơ đó để giữ tiến độ.
- Admin cũng dạy được: có đủ các mục của giáo viên. Mỗi giáo viên chỉ thấy học sinh của mình.
- **Khoá** thì người đó mất quyền ngay, dữ liệu còn nguyên. **Xoá** tài khoản học sinh vẫn giữ hồ sơ bên giáo viên.
- Quên mật khẩu: người dùng tự bấm **Quên mật khẩu** ở trang đăng nhập và nhận mã qua email.

Project miễn phí có thể bị Supabase tạm dừng nếu lâu không ai dùng. Khi đó vào trang Supabase bấm khôi phục, dữ liệu vẫn còn.

## Thêm học liệu

- **Từ của bạn:** Lộ trình SGK → chọn Unit → **Dán bảng từ**. Chép nguyên bảng từ Word hoặc Excel.
- **Đề thi có vị trí từ:** **Thêm đề thi**, rồi dán bảng có cột "Vị trí trong đề".
- **Câu ví dụ:** đặt từ trong ngoặc nhọn, ví dụ `The {firefighter} saved a child.` Từ không có câu ví dụ chỉ vào bài nối.

## Giọng đọc

Trang dùng giọng tiếng Anh có sẵn của máy. Nếu không nghe thấy gì: tắt chế độ im lặng, mở bằng Chrome hoặc Safari thay vì trình duyệt trong Zalo.
