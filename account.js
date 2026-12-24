// Đăng nhập, đăng ký, chờ duyệt và trang quản trị tài khoản (chỉ dùng khi đã bật máy chủ)
const pwField = (name, label, auto) => `<label>${label}<input name="${name}" type="password" required minlength="8" autocomplete="${auto}"></label>`;
function login() {
  const g = UI.gate, back = '<p><button class="b txt" data-a="gateTo" data-v="">Quay lại đăng nhập</button></p>', err = '<p id="err" class="red" role="alert"></p>', mail = `<label>Email<input name="email" type="email" required autocomplete="email" value="${esc(UI.mail || '')}"></label>`;
  if (g === 'dk') return shell(`<h1>Đăng ký</h1><form data-f="signup" class="stack"><label>Họ tên<input name="full_name" required minlength="2" maxlength="80" autocomplete="name"></label>${mail}<fieldset class="roles"><legend>Bạn là</legend><label class="chk"><input type="radio" name="wanted" value="student" checked> Học sinh</label><label class="chk"><input type="radio" name="wanted" value="teacher"> Giáo viên</label></fieldset><button class="b main">Đăng ký và nhận mật khẩu qua email</button>${err}</form><p class="muted sm">Quản trị viên sẽ duyệt tài khoản trước khi bạn vào học hoặc dạy.</p>${back}`);
  if (g === 'quen') return shell(`<h1>Quên mật khẩu</h1><form data-f="forgot" class="stack"><p>Nhập email đã đăng ký. Bạn sẽ nhận một mã để đặt mật khẩu mới.</p>${mail}<button class="b main">Gửi mã</button>${err}</form>${back}`);
  if (g === 'ma') return shell(`<h1>Đặt mật khẩu mới</h1><form data-f="reset" class="stack"><p>Nếu <b>${esc(UI.mail)}</b> có tài khoản, mã đã được gửi tới đó. Xem cả mục Thư rác.</p><label>Mã trong email<input name="token" required inputmode="numeric" pattern="\\s*[0-9]{6,10}\\s*" title="Mã gồm 6 đến 10 chữ số" autocomplete="one-time-code" style="font-size:22px;letter-spacing:.12em"></label>${pwField('password', 'Mật khẩu mới, ít nhất 8 ký tự', 'new-password')}<button class="b main">Đổi mật khẩu và đăng nhập</button>${err}</form>${back}`);
  return shell(`<div class="stack"><h1>${g === 'gui' ? 'Mở email để lấy mật khẩu' : 'Tiếng Anh 10, mỗi ngày 5 từ'}</h1><p style="font-size:18px">${g === 'gui' ? `Mật khẩu đã gửi tới <b>${esc(UI.mail)}</b>. Nếu chưa thấy, xem mục Thư rác hoặc đợi vài phút.` : 'Đăng nhập để vào học hoặc quản lý lớp.'}</p></div><form data-f="signin" class="stack">${mail}<label>Mật khẩu<input name="password" type="password" required autocomplete="current-password"></label><button class="b main">Đăng nhập</button>${err}</form><div class="row">${g === 'gui' ? '' : '<button class="b" data-a="gateTo" data-v="dk">Đăng ký tài khoản</button>'}<button class="b txt" data-a="gateTo" data-v="quen">Quên mật khẩu</button></div>`);
}
function waiting() {
  const a = Store.account, lock = Store.role === 'locked';
  return shell(`<div class="stack"><h1>${lock ? 'Tài khoản đang bị khoá' : 'Tài khoản đang chờ duyệt'}</h1><p>${lock ? 'Hãy liên hệ quản trị viên để mở lại.' : `Quản trị viên sẽ xác nhận <b>${esc(a.email)}</b> là học sinh hay giáo viên. Duyệt xong, bấm nút dưới đây để vào.`}</p></div><div class="row">${lock ? '' : '<button class="b main" data-a="recheck">Kiểm tra lại</button>'}<button class="b" data-a="pwOpen">Đổi mật khẩu</button><button class="b txt" data-a="logout">Đăng xuất</button></div>`);
}
function startTab() { UI.tab = Store.role === 'student' ? 'hom-nay' : Store.admin && !T.students().length ? 'tai-khoan' : T.students().length ? 'hoc-sinh' : 'lo-trinh'; }
function askPassword() {
  if (!Store.sb || !Store.account?.must_change || UI.preview) return;
  openDlg(`<form data-f="setpw" class="stack"><h2>Đổi mật khẩu</h2><p>Bạn đang dùng mật khẩu gửi qua email. Đặt mật khẩu riêng để an toàn và dễ nhớ hơn.</p>${pwField('password', 'Mật khẩu mới, ít nhất 8 ký tự', 'new-password')}${pwField('again', 'Nhập lại', 'new-password')}<p id="err2" class="red" role="alert"></p><div class="row"><button class="b main">Đổi mật khẩu</button><button type="button" class="b txt" data-a="close">Để sau</button></div></form>`);
}

// ---------- Trang quản trị ----------
const AD = {
  ROLE: {pending: 'Chờ duyệt', student: 'Học sinh', teacher: 'Giáo viên', admin: 'Quản trị viên'},
  get portal() { return {...T, tabs: [...T.tabs, ['tai-khoan', 'Tài khoản']], taikhoan: AD.page}; },
  async load() { UI.acc = await Store.admin_('admin_accounts'); await Store.loadLinks(); },
  teachers: () => UI.acc.accounts.filter(a => a.role === 'teacher' || a.role === 'admin'),
  name: id => UI.acc.accounts.find(a => a.id === id)?.full_name || '',
  page() {
    if (!UI.acc) { if (!UI.accBusy) { UI.accBusy = true; AD.load().catch(e => toast(e.message)).finally(() => { UI.accBusy = false; if (UI.acc && UI.tab === 'tai-khoan') render(); }); } return '<h1>Tài khoản</h1><p class="muted">Đang tải danh sách…</p>'; }
    const all = UI.acc.accounts, f = UI.af || (all.some(a => a.role === 'pending' && !a.locked) ? 'pending' : 'all'), q = (UI.aq || '').toLowerCase();
    const inF = (a, k) => k === 'all' || (k === 'locked' ? a.locked : !a.locked && (a.role === k || (k === 'teacher' && a.role === 'admin')));
    return `<div class="row sp"><h1>Tài khoản</h1><div class="row"><input id="aq" type="search" data-i="aq" value="${esc(UI.aq || '')}" placeholder="Tìm tên hoặc email" aria-label="Tìm tài khoản" style="width:230px"><button class="b sm" data-a="accReload">Tải lại</button></div></div>
    <div class="chips" style="margin:16px 0 8px">${[['pending', 'Chờ duyệt'], ['student', 'Học sinh'], ['teacher', 'Giáo viên'], ['locked', 'Đã khoá'], ['all', 'Tất cả']].map(([k, n]) => `<button class="chip" data-a="af" data-v="${k}" aria-pressed="${f === k}">${n} (${all.filter(a => inF(a, k)).length})</button>`).join('')}</div><div id="accList">${AD.list(all.filter(a => inF(a, f)), q, f)}</div>`;
  },
  list(l, q, f) {
    l = l.filter(a => !q || (a.full_name + ' ' + a.email).toLowerCase().includes(q));
    if (!l.length) return `<p class="muted" style="margin-top:14px">${q ? 'Không có tài khoản nào khớp.' : f === 'pending' ? 'Không còn tài khoản nào chờ duyệt.' : 'Chưa có tài khoản nào ở nhóm này.'}</p>`;
    return `<ul class="list">${l.map(a => `<li><div><b>${esc(a.full_name)}</b> <span class="muted">${esc(a.email)}</span><br><span class="sm">${a.locked ? '<b class="red">Đã khoá</b> · ' : ''}${a.role === 'pending' ? `Đăng ký làm <b>${a.wanted === 'teacher' ? 'giáo viên' : 'học sinh'}</b> ngày ${vnDate(dayKey(new Date(a.created_at)))}${a.signed_in ? '' : ' · chưa đăng nhập lần nào'}` : `<b>${AD.ROLE[a.role]}</b>${a.role === 'student' ? ` của ${esc(AD.name(a.teacher_id))}` : ` · ${a.students} học sinh`}`}</span></div>
      <div class="row">${a.role === 'admin' ? '' : a.role === 'pending' && !a.locked ? `<button class="b sm${a.wanted === 'teacher' ? '' : ' main'}" data-a="accStudent" data-id="${esc(a.id)}">Là học sinh</button><button class="b sm${a.wanted === 'teacher' ? ' main' : ''}" data-a="accTeacher" data-id="${esc(a.id)}">Là giáo viên</button><button class="b sm txt" data-a="accMore" data-id="${esc(a.id)}">Khác</button>` : `<button class="b sm" data-a="accMore" data-id="${esc(a.id)}">Thay đổi</button>`}</div></li>`).join('')}</ul>`;
  },
  records: tid => UI.acc.records.filter(r => r.teacher_id === tid),
  recordOptions: (tid, a) => `<option value="">Tạo hồ sơ mới cho ${esc(a.full_name)}</option>${AD.records(tid).map(r => `<option value="${esc(r.id)}">${esc(r.full_name)}${r.grade ? ' – ' + esc(r.grade) : ''}</option>`).join('')}`,
  async done(msg) { await AD.load(); await Store.refresh(); closeDlg(); render(); toast(msg); },
};
Object.assign(A, {
  gateTo: d => { const e = $('[name=email]'); if (e) UI.mail = e.value; UI.gate = d.v; render(); $('.in input')?.focus(); },
  recheck: async () => { await Store.refresh(); if (Store.role === 'pending') return toast('Vẫn đang chờ duyệt.'); startTab(); render(); },
  pwOpen: () => { openDlg(`<form data-f="setpw" class="stack"><h2>Đổi mật khẩu</h2>${pwField('password', 'Mật khẩu mới, ít nhất 8 ký tự', 'new-password')}${pwField('again', 'Nhập lại', 'new-password')}<p id="err2" class="red" role="alert"></p><div class="row"><button class="b main">Đổi mật khẩu</button><button type="button" class="b txt" data-a="close">Thôi</button></div></form>`); },
  goAcc: () => { closeDlg(); go('tai-khoan'); }, af: d => { UI.af = d.v; render(); }, accReload: async () => { await AD.load(); render(); toast('Đã tải lại.'); },
  accTeacher: async d => { const a = UI.acc.accounts.find(x => x.id === d.id); await Store.admin_('admin_set_role', {target: d.id, new_role: 'teacher'}); await AD.done(`${a.full_name} là giáo viên.`); },
  accStudent(d) {
    const a = UI.acc.accounts.find(x => x.id === d.id), t = a.teacher_id || Store.user.id;
    openDlg(`<form data-f="accStudent" data-id="${esc(a.id)}" class="stack"><h2>${esc(a.full_name)} là học sinh</h2><label>Giáo viên phụ trách<select name="teacher" id="accT" data-c="accT" data-id="${esc(a.id)}">${AD.teachers().map(x => `<option value="${esc(x.id)}"${x.id === t ? ' selected' : ''}>${esc(x.full_name)}${x.role === 'admin' ? ' (quản trị)' : ''}</option>`).join('')}</select></label><label>Hồ sơ học sinh<select name="record" id="accR">${AD.recordOptions(t, a)}</select></label><p class="muted sm">Chọn hồ sơ có sẵn nếu giáo viên đã tạo cho em từ trước, để giữ tiến độ và nhật ký buổi học.</p><div class="row"><button class="b main">Lưu</button><button type="button" class="b txt" data-a="close">Thôi</button></div></form>`);
  },
  accMore(d) {
    const a = UI.acc.accounts.find(x => x.id === d.id);
    openDlg(`<div class="stack"><h2>${esc(a.full_name)}</h2><p>${esc(a.email)}<br><span class="muted">${AD.ROLE[a.role]}${a.locked ? ', đã khoá' : ''}</span></p><div class="row">${a.locked ? '' : `<button class="b" data-a="accStudent" data-id="${esc(a.id)}">${a.role === 'student' ? 'Đổi giáo viên hoặc hồ sơ' : 'Chuyển thành học sinh'}</button>${a.role === 'teacher' ? '' : `<button class="b" data-a="accTeacher" data-id="${esc(a.id)}">Chuyển thành giáo viên</button>`}`}<button class="b" data-a="accLock" data-id="${esc(a.id)}" data-v="${a.locked ? '' : 1}">${a.locked ? 'Mở khoá' : 'Khoá tài khoản'}</button><button class="b txt red" data-a="accDel" data-id="${esc(a.id)}">Xoá tài khoản</button></div><button class="b txt" data-a="close">Đóng</button></div>`);
  },
  accLock: async d => { await Store.admin_('admin_lock', {target: d.id, on_off: !!d.v}); await AD.done(d.v ? 'Đã khoá tài khoản.' : 'Đã mở khoá.'); },
  accDel(d) { const a = UI.acc.accounts.find(x => x.id === d.id); openDlg(`<div class="stack"><h2>Xoá tài khoản ${esc(a.full_name)}?</h2><p>${a.role === 'teacher' ? 'Mọi hồ sơ học sinh, nhật ký và học liệu riêng của giáo viên này cũng bị xoá.' : a.role === 'student' ? 'Em không đăng nhập được nữa. Hồ sơ và tiến độ của em vẫn còn bên giáo viên.' : 'Người này phải đăng ký lại nếu muốn vào.'} Không hoàn tác được.</p><div class="row"><button class="b main" data-a="accDel2" data-id="${esc(a.id)}">Xoá hẳn</button><button class="b" data-a="close">Giữ lại</button></div></div>`); },
  accDel2: async d => { await Store.admin_('admin_delete', {target: d.id}); await AD.done('Đã xoá tài khoản.'); },
});
C.accT = el => { $('#accR').innerHTML = AD.recordOptions(el.value, UI.acc.accounts.find(x => x.id === el.dataset.id)); };
I.aq = el => { UI.aq = el.value; const y = document.createElement('div'); y.innerHTML = AD.page(); $('#accList').innerHTML = y.querySelector('#accList').innerHTML; };
const formErr = (id, e) => { const x = $(id); if (x) x.textContent = e.message; else toast(e.message); };
Object.assign(F, {
  async signin(f) { try { UI.mail = f.email.trim(); await Store.signIn(UI.mail, f.password); UI.gate = ''; startTab(); render(); askPassword(); } catch (e) { formErr('#err', e); } },
  async signup(f) { try { UI.mail = f.email.trim(); await Store.mail({action: 'register', email: UI.mail, full_name: f.full_name, wanted: f.wanted}); UI.gate = 'gui'; render(); } catch (e) { formErr('#err', e); } },
  async forgot(f) { try { UI.mail = f.email.trim(); await Store.mail({action: 'forgot', email: UI.mail}); UI.gate = 'ma'; render(); } catch (e) { formErr('#err', e); } },
  async reset(f) { try { await Store.resetWithCode(UI.mail, f.token.trim(), f.password); UI.gate = ''; startTab(); render(); toast('Đã đổi mật khẩu.'); } catch (e) { formErr('#err', e); } },
  async setpw(f) { if (f.password !== f.again) return formErr('#err2', new Error('Hai lần nhập chưa giống nhau.')); try { await Store.setPassword(f.password); closeDlg(); toast('Đã đổi mật khẩu.'); } catch (e) { formErr('#err2', e); } },
  async accStudent(f, el) { const a = UI.acc.accounts.find(x => x.id === el.dataset.id); await Store.admin_('admin_set_role', {target: a.id, new_role: 'student', teacher: f.teacher, record: f.record || null}); await AD.done(`${a.full_name} là học sinh của ${AD.name(f.teacher)}.`); },
});
