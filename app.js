// Khởi động, điều hướng, đăng nhập
const LS = {get: k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, set: (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }};
function openDlg(html, cls = '') { const d = $('#dlg'); d.className = cls; d.innerHTML = html; if (!d.open) d.showModal(); d.scrollTop = 0; }
function closeDlg() { $('#dlg').close(); }
let toastT; function toast(msg, act, fn) {
  const t = $('#toast'); ($('#dlg').open ? $('#dlg') : document.body).append(t); t.innerHTML = `<span>${esc(msg)}</span>${act ? `<button>${esc(act)}</button>` : ''}`;
  if (act) t.querySelector('button').onclick = () => { t.innerHTML = ''; fn(); }; clearTimeout(toastT); toastT = setTimeout(() => { t.innerHTML = ''; }, act ? 8000 : 4500);
}
async function busy(fn) { toast('Đang tạo file Word…'); try { await fn(); toast('Đã tải file Word về máy.'); } catch (e) { console.error(e); toast(e.message || 'Không tạo được file.'); } }
const TTS = {
  ok: 'speechSynthesis' in window, voice: null,
  load() { const v = speechSynthesis.getVoices().filter(x => /^en[-_]/i.test(x.lang)); TTS.voice = v.find(x => /en[-_]GB/i.test(x.lang) && x.localService) || v.find(x => /en[-_]US/i.test(x.lang)) || v[0] || null; },
  say(text, slow) { if (!TTS.ok) return toast('Trình duyệt này không đọc được tiếng Anh. Hãy mở bằng Chrome hoặc Safari.'); speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); if (TTS.voice) u.voice = TTS.voice; u.lang = TTS.voice?.lang || 'en-GB'; u.rate = slow ? .75 * .85 : .95; speechSynthesis.speak(u); },
  stop() { if (TTS.ok) speechSynthesis.cancel(); },
};
if (TTS.ok) { TTS.load(); speechSynthesis.addEventListener?.('voiceschanged', TTS.load); }

const isStudent = () => Store.role === 'student' || UI.preview;
function go(tab) { if (location.hash === '#' + tab) { UI.tab = tab; render(); } else location.hash = tab; }
function render() {
  const app = $('#app');
  if (!Store.role) { document.body.className = ''; app.innerHTML = gate(); return; }
  const stu = isStudent(), P = stu ? S : T; if (!P.tabs.some(t => t[0] === UI.tab)) UI.tab = P.tabs[0][0];
  if (stu && !S.me()) { Store.role = null; return render(); }
  document.body.className = stu ? 'stu' : '';
  const act = document.activeElement?.id, y = scrollY;
  app.innerHTML = `<header><div class="in"><span class="brand">EasyEng 10</span><nav aria-label="Các mục">${P.tabs.map(([k, n]) => `<a href="#${k}"${UI.tab === k ? ' aria-current="page"' : ''}>${n}</a>`).join('')}</nav><span class="sp1">${UI.preview ? '<button class="b sm" data-a="endPreview">Về trang gia sư</button>' : '<button class="b sm" data-a="menu">Cài đặt</button>'}</span></div></header><main>${UI.preview ? '<p class="sm" style="margin-bottom:12px"><span class="hl">Bạn đang xem thử, thao tác ở đây không được lưu.</span></p>' : ''}${P[UI.tab.replace(/-/g, '')]()}</main>`;
  if (act) { const e = document.getElementById(act); if (e && e !== document.activeElement) e.focus({preventScroll: true}); }
  scrollTo(0, y);
}
function gate() {
  const pic = `<div class="pic"><div class="oly card"><p class="w">firefighter</p><p><span class="muted">(n)</span> <span class="ipa">/ˈfaɪəfaɪtə(r)/</span></p><p class="m">lính cứu hỏa</p><p class="tip"><span class="hl"><b>fire</b> (lửa)</span> + <span class="hl"><b>fighter</b> (người chiến đấu)</span></p></div></div>`;
  const g = UI.gate; let b;
  if (g === 'gv') b = `<h1>Đăng nhập gia sư</h1><form data-f="tlogin" class="stack"><label>Email<input name="email" type="email" required autocomplete="email"></label><label>Mật khẩu<input name="password" type="password" minlength="6" required autocomplete="current-password"></label><div class="row"><button class="b main" name="m" value="in">Đăng nhập</button><button class="b" name="m" value="up">Tạo tài khoản lần đầu</button></div><p id="err" class="red" role="alert"></p></form><p><button class="b txt" data-a="gate" data-v="">Quay lại</button></p>`;
  else if (g === 'hs' && Store.sb) b = `<h1>Nhập mã của em</h1><form data-f="slogin" class="stack"><label>Mã 8 ký tự gia sư gửi<input name="code" required autocomplete="off" autocapitalize="characters" style="font-size:24px;letter-spacing:.1em;text-transform:uppercase"></label><button class="b main">Vào học</button><p id="err" class="red" role="alert"></p></form><p><button class="b txt" data-a="gate" data-v="">Quay lại</button></p>`;
  else if (g === 'hs') { const l = T.students(); b = `<h1>Em là học sinh</h1>${l.length ? `<div class="pick">${l.map(s => `<button data-a="enter" data-id="${esc(s.id)}"><span>${esc(s.full_name)}<small>${esc(T.short(s.current_unit_id))}</small></span></button>`).join('')}</div>` : ''}<p>Nếu gia sư đã gửi link học qua Zalo, em chỉ cần mở link đó. Chưa có link thì điền tên để tự học.</p><form data-f="self" class="stack"><label>Tên của em<input name="full_name" required></label><label>Unit đang học trên lớp<select name="current_unit_id">${T.unitOptions('u6')}</select></label><button class="b main">Bắt đầu học</button></form><p><button class="b txt" data-a="gate" data-v="">Quay lại</button></p>`; }
  else b = `<div class="stack"><h1>Tiếng Anh 10, mỗi ngày 5 từ</h1><p style="font-size:18px">Theo sách Global Success: đủ 10 Unit và 4 bài Review, có bài tập ngắn, luyện nói và phiếu in cho gia sư.</p></div><div class="pick"><button data-a="gate" data-v="hs"><span>Em là học sinh<small>Học từ mới, làm bài, luyện nói</small></span></button><button data-a="gate" data-v="gv"><span>Tôi là gia sư<small>Quản lý học sinh, soạn phiếu, ghi buổi học</small></span></button></div>`;
  return `<div class="gate">${pic}<div class="in">${b}</div></div>`;
}
function setRole(role, sid) { Store.role = role; if (sid) UI.sid = sid; LS.set('easyeng10_role', role ? {role, sid: UI.sid} : null); }

Object.assign(A, {
  close: closeDlg,
  gate: d => { UI.gate = d.v; if (d.v === 'gv' && !Store.sb) { setRole('teacher'); UI.tab = T.students().length ? 'hoc-sinh' : 'lo-trinh'; UI.gate = ''; go(UI.tab); } render(); },
  enter: d => { setRole('student', d.id); UI.gate = ''; go('hom-nay'); render(); },
  endPreview: async () => { UI.preview = false; Store.preview = false; UI.s = UI.deck = null; if (Store.sb) await Store.refresh(); else Store.loadLocal(); go('hoc-sinh'); render(); },
  async copy(d) { const el = d.from && document.getElementById(d.from), t = el ? el.value : d.t; try { await navigator.clipboard.writeText(t); toast('Đã sao chép.'); } catch (e) { if (el) { el.select(); toast(document.execCommand('copy') ? 'Đã sao chép.' : 'Hãy bấm giữ vào ô để sao chép.'); } } },
  menu() {
    const st = Store.role === 'student';
    openDlg(`<div class="stack"><h2>Cài đặt</h2>${st ? (Store.sb ? '' : '<div class="stack"><button class="b" data-a="sendProgress">Gửi tiến độ cho gia sư</button></div>') : Store.sb ? `<p>Đang đồng bộ qua Supabase, tài khoản ${esc(Store.user.email)}.</p>` : `<p>Dữ liệu đang lưu trên trình duyệt của máy này. Hãy tải file sao lưu mỗi tuần, hoặc bật đồng bộ theo HUONG-DAN.md trong kho mã nguồn.</p><form data-f="recv" class="stack"><label>Dán link tiến độ học sinh gửi<textarea name="text" required style="min-height:80px"></textarea></label><button class="b ink">Nhận tiến độ</button></form>`}
      ${st ? '' : `<div class="row"><button class="b" data-a="backup">Tải file sao lưu</button><button class="b" data-a="restorePick">Khôi phục từ file</button><input type="file" id="bk" accept=".json,application/json" hidden data-c="bk"></div>`}
      <div class="row"><button class="b" data-a="logout">${Store.sb ? 'Đăng xuất' : 'Đổi vai trò'}</button><button class="b txt" data-a="close">Đóng</button></div></div>`);
  },
  logout: async () => { closeDlg(); if (Store.sb) await Store.signOut(); setRole(null); UI.gate = ''; UI.s = UI.deck = UI.log = UI.draft = null; history.replaceState(null, '', location.pathname); render(); },
  backup() { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify({easyeng10: 1, saved: dayKey(), data: Store.mem})], {type: 'application/json'})); a.download = `EasyEng10 sao luu ${dayKey()}.json`; a.click(); toast('Đã tải file sao lưu.'); },
  restorePick: () => $('#bk').click(),
});
C.bk = async el => {
  try { const o = JSON.parse(await el.files[0].text()); if (!o.easyeng10 || !o.data) throw 0; const rows = []; for (const t in COLS) for (const r of Object.values(o.data[t] || {})) if (r?.id) rows.push([t, r]); await Store.putMany(rows); closeDlg(); render(); toast(`Đã khôi phục ${rows.length} mục từ bản ngày ${vnDate(o.saved)}.`); }
  catch (e) { toast('File này không phải bản sao lưu của EasyEng 10.'); }
};
const showErr = e => { const x = $('#err'); if (x) x.textContent = e.message; else toast(e.message); };
Object.assign(F, {
  async tlogin(f, el, ev) { try { await Store.teacherAuth(f.email.trim(), f.password, ev.submitter?.value === 'up'); UI.tab = T.students().length ? 'hoc-sinh' : 'lo-trinh'; UI.gate = ''; render(); } catch (e) { showErr(e); } },
  async slogin(f) { try { await Store.studentAuth(f.code); UI.gate = ''; UI.tab = 'hom-nay'; render(); } catch (e) { showErr(e); } },
  async self(f) { const s = {id: uid(), full_name: f.full_name.trim(), current_unit_id: f.current_unit_id, speaking_theme: 'Âm nhạc & Thư giãn'}; await Store.put('students', s); A.enter({id: s.id}); },
  async recv(f) { const m = f.text.match(/#(?:tiendo|nhan)=([\w-]+)/) || f.text.match(/^\s*([\w-]{40,})\s*$/); if (!m) return toast('Không thấy link tiến độ trong đoạn này.'); try { const r = await Share.receive(await Share.unpack(m[1])); UI.sid = r.id; closeDlg(); go('hoc-sinh'); render(); toast(`Đã nhận tiến độ của ${r.name}.`); } catch (e) { toast(e.message.startsWith('Không') ? e.message : 'Link bị cắt mất một đoạn. Nhờ em gửi lại.'); } },
});

document.addEventListener('click', e => {
  const s = e.target.closest('[data-say]'); if (s) return TTS.say(s.dataset.say, s.dataset.slow);
  const b = e.target.closest('[data-a]'); if (b && A[b.dataset.a]) Promise.resolve(A[b.dataset.a]({...b.dataset}, b)).catch(err => { console.error(err); toast('Có lỗi: ' + err.message); });
});
document.addEventListener('change', e => { const el = e.target; if (el.dataset.c) C[el.dataset.c]?.(el); if (el.dataset.l) { UI.log[el.dataset.l] = el.value; saveLogDraft(); if (el.dataset.l === 'collection_id') render(); } });
document.addEventListener('input', e => { const el = e.target; if (el.dataset.i) I[el.dataset.i]?.(el); if (el.dataset.l && el.tagName !== 'SELECT') { UI.log[el.dataset.l] = el.value; saveLogDraft(); } });
document.addEventListener('submit', e => { const f = e.target.closest('[data-f]'); if (!f) return; e.preventDefault(); const b = e.submitter; if (b) b.disabled = true; Promise.resolve(F[f.dataset.f](Object.fromEntries(new FormData(f)), f, e)).catch(err => { console.error(err); toast('Có lỗi: ' + err.message); }).finally(() => { if (b) b.disabled = false; }); });
$('#dlg').addEventListener('close', () => { document.body.append($('#toast')); $('#dlg').innerHTML = ''; });
document.addEventListener('visibilitychange', async () => { if (!document.hidden && Store.sb && Store.user && !UI.s && !UI.deck && !$('#dlg').open && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName)) { try { await Store.refresh(); render(); } catch (e) {} } });

async function route() {
  const h = decodeURIComponent(location.hash.slice(1)), m = h.match(/^(nhan|tiendo)=(.+)$/);
  if (m) {
    history.replaceState(null, '', location.pathname);
    if (Store.sb) toast('Trang này đã bật đồng bộ, không cần link nữa. Hãy đăng nhập.');
    else try {
      const o = await Share.unpack(m[2]), teacher = Store.role === 'teacher', r = await Share.receive(o);
      if (r.kind === 'student') { if (!teacher) { setRole('student', r.id); UI.tab = 'hom-nay'; } toast(teacher ? 'Đây là link dành cho học sinh. Bạn đang ở trang gia sư.' : `Chào ${r.name}! Bài học của em đã sẵn sàng.`); }
      else { setRole('teacher', r.id); UI.tab = 'hoc-sinh'; toast(`Đã nhận tiến độ của ${r.name}.`); }
    } catch (e) { toast(e.message?.startsWith('Không') ? e.message : 'Link bị cắt mất một đoạn. Hãy nhờ gửi lại.'); }
  } else if (h) { if (h !== UI.tab) { TTS.stop(); UI.tab = h; if (UI.s && h !== 'luyen-tap') UI.s = null; } }
  render(); if (!m) scrollTo(0, 0);
}
addEventListener('hashchange', route);
(async () => {
  Store.onError = toast;
  try { await Store.init(); if (!Store.sb) { const r = LS.get('easyeng10_role'); if (r?.role === 'teacher' || (r?.role === 'student' && Store.get('students', r.sid))) { Store.role = r.role; UI.sid = r.sid; } const l = LS.get('easyeng10_log'); if (l && Store.get('students', l.student_id)) UI.log = l; } }
  catch (e) { console.error(e); toast('Không kết nối được máy chủ dữ liệu. Kiểm tra mạng rồi tải lại trang.'); }
  await route();
})();
