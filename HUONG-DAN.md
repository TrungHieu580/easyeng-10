# Hướng dẫn EasyEng 10

## Dùng ngay, không cần tài khoản

Dữ liệu lưu trên trình duyệt của từng máy. Gia sư và học sinh trao đổi bằng link qua Zalo.

1. Mở trang web, chọn **Tôi là gia sư**, vào **Học sinh** và thêm học sinh.
2. Bấm **Gửi link cho em**, dán vào Zalo. Em mở link là vào thẳng Unit đang học.
3. Học xong, em bấm **Gửi tiến độ cho gia sư** và gửi link lại cho bạn.
4. Bạn mở link đó trên máy của mình, hoặc dán vào **Cài đặt → Nhận tiến độ**.
5. Sau mỗi buổi dạy, ghi buổi học rồi gửi link mới để em nhận bài về nhà và lỗi mới.

Tải **file sao lưu** trong Cài đặt mỗi tuần. Xoá dữ liệu trình duyệt là mất dữ liệu nếu chưa sao lưu.

Ai có link cũng xem được tên, lớp, bài về nhà và lỗi sai của em, nên chỉ gửi riêng cho em. Ghi chú riêng của gia sư không nằm trong link.

## Bật đồng bộ tự động (Supabase, gói miễn phí)

Khi bật, tiến độ của học sinh tự hiện trên máy gia sư, không cần gửi link. Làm một lần, khoảng 10 phút.

1. **Trước tiên tải file sao lưu** trong Cài đặt nếu đã có dữ liệu.
2. Vào https://supabase.com, đăng nhập bằng GitHub, tạo project mới. Chọn vùng Singapore cho gần Việt Nam.
3. Mở **SQL Editor**, dán toàn bộ `supabase/schema.sql`, bấm **Run**.
4. Mở phần **Authentication → Sign In / Providers**, bật **Allow anonymous sign-ins** (để học sinh vào bằng mã, không cần email).
5. Mở **Authentication → URL Configuration**, điền địa chỉ trang web vào **Site URL**.
6. Mở **Project Settings → API**, chép **Project URL** và khoá **publishable** (hoặc **anon**).
7. Trên GitHub, mở `config.js`, bấm bút chì, dán hai giá trị vào, bấm **Commit changes**. Đợi khoảng 1 phút.
8. Mở trang web, chọn gia sư, bấm **Tạo tài khoản lần đầu**. Tài khoản đầu tiên là gia sư, nên hãy làm bước này ngay.
9. Vào **Cài đặt → Khôi phục từ file** để đưa dữ liệu cũ lên.

Từ đó mỗi học sinh có một **mã đăng nhập** 8 ký tự. Lộ mã thì bấm **Đổi mã khác**, máy cũ mất quyền ngay.

Khoá publishable/anon được phép để công khai vì mọi bảng đều có phân quyền theo dòng. **Không bao giờ** dán khoá `secret` hoặc `service_role` vào `config.js`.

Project miễn phí có thể bị Supabase tạm dừng nếu lâu không ai dùng. Khi đó vào trang Supabase bấm khôi phục, dữ liệu vẫn còn.

## Thêm học liệu

- **Từ của bạn:** Lộ trình SGK → chọn Unit → **Dán bảng từ**. Chép nguyên bảng từ Word hoặc Excel.
- **Đề thi có vị trí từ:** **Thêm đề thi**, rồi dán bảng có cột "Vị trí trong đề".
- **Câu ví dụ:** đặt từ trong ngoặc nhọn, ví dụ `The {firefighter} saved a child.` Từ không có câu ví dụ chỉ vào bài nối.

## Giọng đọc

Trang dùng giọng tiếng Anh có sẵn của máy. Nếu không nghe thấy gì: tắt chế độ im lặng, mở bằng Chrome hoặc Safari thay vì trình duyệt trong Zalo.
