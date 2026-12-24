// Hàm máy chủ "account": đăng ký bằng email và quên mật khẩu.
// Mật khẩu được tạo ở đây và chỉ gửi vào hộp thư, nên ai không mở được email đó thì không vào được.
// Cần đặt trong Edge Functions → Secrets: ADMIN_EMAIL, SITE_URL, SMTP_USER, SMTP_PASS
// (không bắt buộc: SMTP_HOST, SMTP_PORT, MAIL_FROM; mặc định dùng Gmail).
import { createClient } from "npm:@supabase/supabase-js@2.57.4";
import nodemailer from "npm:nodemailer@6.9.16";

const env = (k: string, d = "") => (Deno.env.get(k) ?? d).trim();
const SITE = env("SITE_URL");
const ORIGIN = SITE ? new URL(SITE).origin : "*";
const ADMIN = env("ADMIN_EMAIL").toLowerCase();
const PORT = Number(env("SMTP_PORT", "465"));
const secretKey = () => {
  const old = env("SUPABASE_SERVICE_ROLE_KEY"); if (old) return old;
  const k = JSON.parse(env("SUPABASE_SECRET_KEYS", "{}")); return (k.default ?? Object.values(k)[0]) as string;
};
const db = createClient(env("SUPABASE_URL"), secretKey(), { auth: { persistSession: false, autoRefreshToken: false } });
const mail = nodemailer.createTransport({
  host: env("SMTP_HOST", "smtp.gmail.com"), port: PORT, secure: PORT === 465,
  auth: { user: env("SMTP_USER"), pass: env("SMTP_PASS").replace(/\s+/g, "") },
});
const send = (to: string, subject: string, text: string) =>
  mail.sendMail({ from: env("MAIL_FROM") || `EasyEng 10 <${env("SMTP_USER")}>`, to, subject, text });

const cors = {
  "Access-Control-Allow-Origin": ORIGIN, "Vary": "Origin",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type", "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const reply = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

// 10 ký tự, bỏ các ký tự dễ nhầm như 0/O, 1/l/I
function newPassword() {
  const sets = ["ABCDEFGHJKLMNPQRSTUVWXYZ", "abcdefghijkmnpqrstuvwxyz", "23456789"], all = sets.join("");
  const rnd = (n: number) => { const max = 256 - (256 % n), b = new Uint8Array(1); do crypto.getRandomValues(b); while (b[0] >= max); return b[0] % n; };
  const c = [...sets.map((s) => s[rnd(s.length)]), ...Array.from({ length: 7 }, () => all[rnd(all.length)])];
  for (let i = c.length - 1; i > 0; i--) { const j = rnd(i + 1); [c[i], c[j]] = [c[j], c[i]]; }
  return c.join("");
}

const WAIT: Record<string, string> = {
  wait: "Vừa gửi mail cho địa chỉ này. Hãy đợi 2 phút rồi thử lại.",
  email: "Địa chỉ này đã yêu cầu quá nhiều lần hôm nay. Hãy thử lại vào ngày mai.",
  ip: "Có quá nhiều yêu cầu từ mạng này. Hãy thử lại sau 1 giờ.",
  full: "Hôm nay hệ thống đã gửi hết lượt mail. Hãy thử lại vào ngày mai.",
};

async function register(email: string, name: string, wanted: string) {
  const password = newPassword();
  const { data, error } = await db.auth.admin.createUser({ email, password, email_confirm: true });
  if (error) {
    // Không báo ra màn hình là email đã có tài khoản; chỉ chủ hộp thư mới biết
    if (error.code === "email_exists" || error.code === "user_already_exists") {
      await send(email, "EasyEng 10: email này đã có tài khoản", `Bạn vừa đăng ký EasyEng 10, nhưng email này đã có tài khoản từ trước.\n\nHãy đăng nhập tại ${SITE}\nNếu quên mật khẩu, bấm "Quên mật khẩu" ở trang đăng nhập.\n\nNếu bạn không yêu cầu, hãy bỏ qua mail này.`);
      return;
    }
    throw error;
  }
  const isAdmin = !!ADMIN && email === ADMIN;
  try {
    const r = await db.rpc("add_profile", { p_user: data.user!.id, p_email: email, p_name: name, p_wanted: wanted, p_admin: isAdmin });
    if (r.error) throw r.error;
    await send(email, "Mật khẩu EasyEng 10 của bạn", `Tài khoản EasyEng 10 của bạn đã được tạo.\n\nTrang đăng nhập: ${SITE}\nEmail: ${email}\nMật khẩu: ${password}\n\n${isAdmin ? "Đây là tài khoản quản trị." : "Sau khi đăng nhập, bạn chờ quản trị viên duyệt tài khoản là giáo viên hoặc học sinh."}\nHãy đổi mật khẩu ở lần đăng nhập đầu tiên.\n\nNếu bạn không đăng ký, hãy bỏ qua mail này.`);
  } catch (e) {
    await db.auth.admin.deleteUser(data.user!.id); // không gửi được mật khẩu thì không giữ tài khoản
    throw e;
  }
  if (!isAdmin && ADMIN) {
    try { await send(ADMIN, "EasyEng 10: có tài khoản mới chờ duyệt", `Họ tên: ${name}\nEmail: ${email}\nĐăng ký làm: ${wanted === "teacher" ? "giáo viên" : "học sinh"}\n\nDuyệt tại ${SITE}#tai-khoan`); } catch (e) { console.error("admin mail", e); }
  }
}

async function forgot(email: string) {
  const { data, error } = await db.auth.admin.generateLink({ type: "recovery", email });
  if (error) { if (error.status === 404 || error.code === "user_not_found") return; throw error; }
  await send(email, "Mã đặt lại mật khẩu EasyEng 10", `Mã đặt lại mật khẩu của bạn: ${data.properties!.email_otp}\n\nNhập mã này ở trang ${SITE} để đặt mật khẩu mới. Mã chỉ dùng được một lần và sớm hết hạn.\n\nNếu bạn không yêu cầu, hãy bỏ qua mail này. Mật khẩu cũ vẫn dùng được.`);
}

Deno.serve({ port: Number(env("PORT", "8000")) }, async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
  if (req.method !== "POST") return reply({ error: "Yêu cầu không hợp lệ." }, 405);
  try {
    const b = await req.json();
    const email = String(b.email ?? "").trim().toLowerCase();
    const name = String(b.full_name ?? "").replace(/[\p{Cc}\s]+/gu, " ").trim().slice(0, 80);
    if (email.length > 200 || !/^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;"]+$/.test(email)) return reply({ error: "Email chưa đúng." }, 400);
    if (b.action !== "register" && b.action !== "forgot") return reply({ error: "Yêu cầu không hợp lệ." }, 400);
    if (b.action === "register" && name.length < 2) return reply({ error: "Hãy điền họ tên." }, 400);
    const ip = (req.headers.get("x-forwarded-for") ?? "?").split(",")[0].trim();
    const gate = await db.rpc("mail_gate", { p_email: email, p_ip: ip });
    if (gate.error) throw gate.error;
    if (gate.data !== "ok") return reply({ error: WAIT[gate.data] }, 429);
    if (b.action === "register") await register(email, name, b.wanted === "teacher" ? "teacher" : "student"); else await forgot(email);
    return reply({ ok: true });
  } catch (e) {
    console.error(e);
    return reply({ error: "Chưa gửi được mail. Hãy thử lại sau ít phút." }, 500);
  }
});
