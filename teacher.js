// Cổng gia sư
const T = {
  tabs: [['hoc-sinh', 'Học sinh'], ['lo-trinh', 'Lộ trình SGK'], ['speaking', 'Speaking'], ['buoi-hoc', 'Buổi học']],
  students: () => Store.all('students').sort((a, b) => a.full_name.localeCompare(b.full_name, 'vi')),
  cur() { const l = T.students(); if (!l.find(s => s.id === UI.sid)) UI.sid = l[0]?.id || null; return Store.get('students', UI.sid || ''); },
  unitOptions: sel => [1, 2].map(s => `<optgroup label="Học kỳ ${s}">${Q.collections().filter(c => c.semester === s).map(c => `<option value="${esc(c.id)}"${c.id === sel ? ' selected' : ''}>${esc(c.title)}</option>`).join('')}</optgroup>`).join(''),
  short: id => Q.collection(id)?.title.split(':')[0] || '',

  // ===== Học sinh =====
  hocsinh() {
    const st = T.cur(), list = T.students();
    if (!st) return `<div class="empty stack"><h1>Thêm học sinh đầu tiên</h1><p>Mỗi em có Unit đang học, tiến độ từ vựng, bảng lỗi cần tránh và nhật ký buổi học riêng.</p><button class="b main" data-a="stEdit" data-id="">Thêm học sinh</button></div>`;
    const c = Q.collection(st.current_unit_id) || Q.collections()[0], s = Learn.stats(st.id, c.id), re = Learn.recheck(st.id), logs = Q.logs(st.id), hard = Learn.hard(st.id).slice(0, 12);
    const done = (UI.recheck ||= {})[st.id] || {}, reShow = [...new Map([...Object.keys(done).map(id => Store.get('vocabularies', id)).filter(Boolean), ...re].map(v => [v.id, v])).values()].slice(0, 5);
    return `<div class="cols"><aside><div class="side">${list.map(x => `<button data-a="stPick" data-id="${esc(x.id)}" aria-pressed="${x.id === st.id}">${esc(x.full_name)}<small>${esc(T.short(x.current_unit_id))}</small></button>`).join('')}</div><button class="b sm" style="margin-top:12px" data-a="stEdit" data-id="">Thêm học sinh</button></aside>
    <div><div class="row sp"><div><h1>${esc(st.full_name)}</h1><p class="muted">${[st.grade && 'Lớp ' + st.grade, st.school, st.level, st.goal].filter(Boolean).map(esc).join(' · ') || 'Chưa điền trường, lớp'}</p></div>
      <div class="row"><button class="b sm" data-a="stEdit" data-id="${esc(st.id)}">Sửa hồ sơ</button><button class="b sm" data-a="stPreview">Xem như học sinh</button><button class="b sm ink" data-a="stShare">${Store.sb ? 'Mã đăng nhập' : 'Gửi link cho em'}</button></div></div>
    <section class="two"><div class="stack"><label>Unit đang học trên lớp<select id="stUnit" data-c="stUnit">${T.unitOptions(c.id)}</select></label>
      <div><div class="row sp"><b>Từ cốt lõi đã thuộc</b><b>${s.coreDone}/${s.core}</b></div><div class="bar"><i style="width:${s.core ? s.coreDone / s.core * 100 : 0}%"></i></div><p class="sm muted">Cả mục mở rộng: ${s.done}/${s.all} từ. Chuỗi học liên tục: ${Learn.streak(st.id)} ngày.</p></div>
      ${st.speaking_theme ? `<p>Chủ đề tủ khi nói: <span class="hl">${esc(st.speaking_theme)}</span></p>` : ''}${st.weakness_notes ? `<p>Điểm yếu (chỉ gia sư thấy): ${esc(st.weakness_notes)}</p>` : ''}</div>
      <div><h3>Số từ học mới, 14 ngày qua</h3>${T.spark(st.id)}</div></section>
    <section class="sec stack"><div class="row sp"><h2>5 từ cũ cần dò lại đầu buổi</h2></div>${reShow.length ? `<ul class="list">${reShow.map(v => `<li><div><b>${esc(v.word)}</b> <span class="muted">${esc(v.pos)}</span> ${UI.reveal?.[v.id] || done[v.id] ? `– ${esc(v.meaning)}` : ''}</div><div class="row">${done[v.id] ? `<b class="${done[v.id] === 'ok' ? '' : 'red'}">${done[v.id] === 'ok' ? 'Nhớ' : 'Quên'}</b>` : `<button class="b sm txt" data-a="reReveal" data-id="${esc(v.id)}">Xem nghĩa</button><button class="b sm" data-a="reMark" data-id="${esc(v.id)}" data-ok="1">Nhớ</button><button class="b sm" data-a="reMark" data-id="${esc(v.id)}">Quên</button>`}</div></li>`).join('')}</ul>` : `<p class="muted">Chưa có từ cũ nào. Danh sách hiện ra từ hôm sau khi em học những từ đầu tiên.</p>`}</section>
    ${T.mistakeBlock(st, hard)}
    <section class="sec stack"><div class="row sp"><h2>Buổi học gần đây</h2><a class="b sm" href="#buoi-hoc">Ghi buổi học</a></div>${logs.length ? `<ul class="list">${logs.slice(0, 5).map(T.logRow).join('')}</ul>` : '<p class="muted">Chưa ghi buổi nào.</p>'}</section>
    </div></div>`;
  },
  spark(sid) {
    const n = {}; for (const p of Q.progress(sid).values()) if (p.introduced_at) n[p.introduced_at] = (n[p.introduced_at] || 0) + 1;
    const t = dayKey(), d = Array.from({length: 14}, (_, i) => addDays(t, i - 13)), max = Math.max(5, ...d.map(k => n[k] || 0));
    return `<div class="spark">${d.map((k, i) => `<div class="${n[k] ? '' : 'z'}">${n[k] || ''}<i style="height:${(n[k] || 0) / max * 62}px"></i><small>${i % 3 === 0 ? +k.slice(8) + '/' + +k.slice(5, 7) : '&nbsp;'}</small></div>`).join('')}</div>`;
  },
  mistakeList(st) {
    const f = UI.mf || 'all', units = f === 'all' ? null : f[0] === 'k' ? Q.collections().filter(c => c.semester === +f[1]).map(c => c.id) : Q.units(f);
    return Learn.mistakes(st.id).filter(m => !units || units.includes(m.collection_id));
  },
  mistakeBlock(st, hard) {
    const l = T.mistakeList(st);
    return `<section class="sec stack"><div class="row sp"><h2>Bảng lỗi cần tránh</h2><div class="row"><select id="mf" data-c="mf" style="width:auto">${[['all', 'Cả năm'], ['k1', 'Học kỳ 1'], ['k2', 'Học kỳ 2'], ...Q.collections().map(c => [c.id, T.short(c.id)])].map(([v, n]) => `<option value="${esc(v)}"${(UI.mf || 'all') === v ? ' selected' : ''}>${esc(n)}</option>`).join('')}</select>${l.length || hard.length ? `<button class="b sm" data-a="misWord">Xuất Word</button><button class="b sm" data-a="misPrint">In</button>` : ''}</div></div>
    ${l.length ? `<ul class="list">${l.map(m => `<li><div><b>${esc(m.label)}</b> <span class="muted sm">${esc(T.short(m.collection_id))}</span><br>${esc(m.rule)}${m.wrong ? `<br><s class="red">${esc(m.wrong)}</s> → <b>${esc(m.right)}</b>` : ''}</div><b>${m.n} lần</b></li>`).join('')}</ul>` : '<p class="muted">Chưa có lỗi nào được gắn thẻ. Gắn thẻ khi ghi buổi học.</p>'}
    ${hard.length ? `<h3>Từ hay sai</h3><div class="chips">${hard.map(p => `<span class="chip">${esc(p.v.word)} · ${p.wrong_count} lần</span>`).join('')}</div>` : ''}</section>`;
  },

  // ===== Lộ trình SGK =====
  lotrinh() {
    const cs = Q.collections().filter(c => c.semester === UI.sem); if (!cs.find(c => c.id === UI.cid)) UI.cid = (cs[0] || {}).id;
    const c = Q.collection(UI.cid), sub = UI.sub || 'tu';
    return `<div class="row sp"><h1>Lộ trình sách Global Success</h1><button class="b sm" data-a="colEdit" data-id="">Thêm đề thi</button></div>
    <div class="row" style="margin-top:16px"><div class="seg">${[1, 2].map(s => `<button data-a="sem" data-v="${s}" aria-pressed="${UI.sem === s}">Học kỳ ${s}</button>`).join('')}</div><select id="cid" data-c="cid" style="flex:1 1 280px;width:auto">${cs.map(x => `<option value="${esc(x.id)}"${x.id === c.id ? ' selected' : ''}>${esc(x.title)}</option>`).join('')}</select>${c.type === 'exam' ? `<button class="b sm" data-a="colEdit" data-id="${esc(c.id)}">Sửa đề</button>` : ''}</div>
    <p style="margin:12px 0 16px">${esc(c.topic || '')}${c.grammar_focus ? `. Ngữ pháp: <span class="hl">${esc(c.grammar_focus)}</span>` : ''}</p>
    <div class="seg">${[['tu', 'Từ vựng'], ['np', 'Bài tập ngữ pháp'], ['loi', 'Lỗi hay gặp']].map(([k, n]) => `<button data-a="sub" data-v="${k}" aria-pressed="${sub === k}">${n}</button>`).join('')}</div>
    <div style="margin-top:18px">${{tu: T.vocabTab, np: T.grammarTab, loi: T.tagTab}[sub](c)}</div>`;
  },
  filtered(c) {
    const all = Q.vocab(c.id), q = (UI.q || '').toLowerCase().trim(), g = UI.g || 'all';
    return all.filter(v => (g === 'all' || (g === 'core' ? v.is_core : (v.collection_id === c.id ? v.group_name : T.short(v.collection_id)) === g)) && (!q || (v.word + ' ' + v.meaning).toLowerCase().includes(q)));
  },
  vocabTab(c) {
    const all = Q.vocab(c.id), groups = [...new Set(all.map(v => v.collection_id === c.id ? v.group_name : T.short(v.collection_id)))].filter(Boolean), g = UI.g || 'all';
    if (!all.length) return `<div class="empty stack"><h2>Đề này chưa có từ nào</h2><p>Dán cả bảng từ Word hoặc Excel vào, hoặc nhập từng từ.</p><div class="row"><button class="b main" data-a="paste">Dán bảng từ</button><button class="b" data-a="vEdit" data-id="">Thêm từ mới</button></div></div>`;
    return `<div class="row sp"><div class="chips"><button class="chip" data-a="g" data-v="all" aria-pressed="${g === 'all'}">Tất cả (${all.length})</button><button class="chip" data-a="g" data-v="core" aria-pressed="${g === 'core'}">Từ cốt lõi (*) (${all.filter(v => v.is_core).length})</button>${groups.map(x => `<button class="chip" data-a="g" data-v="${esc(x)}" aria-pressed="${g === x}">${esc(x)}</button>`).join('')}</div>
    <div class="row"><input id="vq" type="search" placeholder="Tìm từ hoặc nghĩa" value="${esc(UI.q || '')}" data-i="vq" style="width:190px" aria-label="Tìm từ"><button class="b sm" data-a="vEdit" data-id="">Thêm từ mới</button><button class="b sm" data-a="paste">Dán bảng từ</button></div></div>
    <div id="vtable" style="margin-top:12px">${T.vtable(c)}</div>
    <div class="actions"><div class="row"><button class="b" data-a="xWord">Xuất Word A4 dọc</button><button class="b" data-a="xWordL">Xuất Word A4 ngang, có vị trí đề</button><button class="b" data-a="xPrint">In ngay</button><button class="b main" data-a="sheet">Tạo phiếu bài tập 3 dạng${UI.sel.size ? ` (${UI.sel.size} từ)` : ''}</button></div></div>`;
  },
  vtable(c) {
    const l = T.filtered(c); let g = null, out = '';
    for (const v of l) {
      const n = v.collection_id === c.id ? v.group_name : `${T.short(v.collection_id)} – ${v.group_name}`;
      if (n !== g) { g = n; if (n) out += `<tr class="grp"><td colspan="8">${esc(n)}</td></tr>`; }
      out += `<tr><td><input type="checkbox" data-c="vsel" data-id="${esc(v.id)}"${UI.sel.has(v.id) ? ' checked' : ''} aria-label="Chọn ${esc(v.word)}"></td><td><b>${esc(v.word)}</b>${v.is_core ? ' <b class="red">(*)</b>' : ''} <button class="b sm txt" style="min-height:28px" data-say="${esc(v.word)}" aria-label="Nghe ${esc(v.word)}">${ICON.say}</button></td><td>${esc(v.pos)}</td><td class="ipa">${esc(v.ipa)}</td><td>${esc(v.meaning)}</td><td>${esc(v.memory_tip)}</td><td>${esc(v.exam_location)}</td><td><button class="b sm" data-a="vEdit" data-id="${esc(v.id)}">Sửa</button></td></tr>`;
    }
    return l.length ? `<table class="v"><thead><tr><th style="width:36px"></th><th>Từ vựng</th><th>Loại</th><th>Phiên âm</th><th>Nghĩa</th><th>Mẹo nhớ</th><th>Vị trí trong đề</th><th></th></tr></thead><tbody>${out}</tbody></table>` : '<p class="muted">Không có từ nào khớp.</p>';
  },
  grammarTab(c) {
    const l = Q.grammar(c.id);
    return `<div class="row sp"><p>${l.length} câu. Học sinh làm trong mục Luyện tập, mỗi lượt 5 câu.</p><button class="b sm" data-a="gEdit" data-id="">Thêm câu</button></div><ul class="list">${l.map(g => `<li><div>${esc(g.sentence).replace('___', `<b class="hl">${esc(g.options[0])}</b>`)}<br><span class="muted sm">Phương án sai: ${g.options.slice(1).map(esc).join(', ')}. ${esc(g.explain)}</span></div><button class="b sm" data-a="gEdit" data-id="${esc(g.id)}">Sửa</button></li>`).join('')}</ul>`;
  },
  tagTab(c) {
    const l = Q.tags(c.id);
    return `<div class="row sp"><p>Các thẻ này hiện khi ghi buổi học, và tự gom vào bảng lỗi của từng em.</p><button class="b sm" data-a="tEdit" data-id="">Thêm thẻ lỗi</button></div><ul class="list">${l.map(t => `<li><div><b>${esc(t.label)}</b><br>${esc(t.rule)}${t.wrong ? `<br><s class="red">${esc(t.wrong)}</s> → <b>${esc(t.right)}</b>` : ''}</div><button class="b sm" data-a="tEdit" data-id="${esc(t.id)}">Sửa</button></li>`).join('')}</ul>`;
  },

  // ===== Speaking =====
  speaking() {
    const sub = UI.sp || 'mieng';
    return `<h1>Speaking</h1><div class="seg" style="margin:16px 0 22px">${[['mieng', 'Kiểm tra miệng'], ['de', 'Đề & khung mẫu'], ['sua', 'Sửa bài nói 2 phút'], ['tu', 'Từ thay thế']].map(([k, n]) => `<button data-a="sp" data-v="${k}" aria-pressed="${sub === k}">${n}</button>`).join('')}</div>${{mieng: T.oral, de: T.topicTab, sua: T.draftTab, tu: T.swapTab}[sub]()}`;
  },
  draw() {
    const pool = Q.topics().filter(t => !UI.ou || Q.units(UI.ou).includes(t.collection_id)), t = pick(pool.length > 1 ? pool.filter(x => x.id !== UI.oral?.t) : pool, 1)[0]; if (!t) return UI.oral = null;
    const q = Q.questions(t.id); UI.oral = {t: t.id, q: [...pick(q.filter(x => x.difficulty === 'easy'), 3), ...pick(q.filter(x => x.difficulty === 'hard'), 2)].map(x => x.id), show: {}};
  },
  oral() {
    if (!UI.oral) T.draw(); const o = UI.oral, t = o && Store.get('speaking_topics', o.t);
    return `<div class="row"><select id="ou" data-c="ou" style="width:auto;max-width:100%"><option value="">Mọi đề</option>${Q.collections().map(c => `<option value="${esc(c.id)}"${UI.ou === c.id ? ' selected' : ''}>${esc(T.short(c.id))}</option>`).join('')}</select><button class="b main" data-a="draw">Bốc đề khác</button></div>
    ${t ? `<div class="oly sheet stack" style="margin-top:18px"><p class="muted">Đề ${t.topic_number} · ${esc(GROUP_NAMES[t.group_name] || t.group_name)} · ${esc(t.title)}</p><h2 style="font-size:clamp(22px,3vw,30px)">${esc(t.title_en)}</h2>
    <ul class="list">${o.q.map((id, i) => { const q = Store.get('speaking_questions', id); return q ? `<li><div><b class="${q.difficulty === 'hard' ? 'red' : ''}">${q.difficulty === 'hard' ? 'Khó' : 'Dễ'}</b>&ensp;<span style="font-size:19px">${esc(q.question_text)}</span>${o.show[id] ? `<br><span class="hl">${esc(q.sample_answer)}</span>` : ''}</div><div class="row"><button class="b sm txt" data-say="${esc(q.question_text)}">Đọc câu hỏi</button><button class="b sm" data-a="oShow" data-id="${esc(id)}">${o.show[id] ? 'Ẩn gợi ý' : 'Gợi ý'}</button></div></li>` : ''; }).join('')}</ul></div>` : '<p class="muted" style="margin-top:16px">Unit này chưa có đề nói nào. Chọn Unit khác hoặc thêm đề ở mục bên cạnh.</p>'}`;
  },
  topicTab() {
    const s = Q.settings();
    return `<section><h2>Khung mẫu cho 4 nhóm</h2><p class="muted">[S] là chủ ngữ của từng đề. Từ đặt trong &lt; &gt; là từ học sinh bấm vào để đổi.</p><div class="two" style="margin-top:14px">${Object.entries(GROUP_NAMES).map(([k, n]) => `<label>${esc(n)}<textarea id="tpl-${k}" data-c="tpl" data-k="${k}">${esc(s.templates[k])}</textarea></label>`).join('')}</div></section>
    <section class="sec"><div class="row sp"><h2>${Q.topics().length} đề nói, ${Q.topics().reduce((n, t) => n + Q.questions(t.id).length, 0)} câu hỏi phụ</h2><button class="b sm" data-a="spEdit" data-id="">Thêm đề</button></div><ul class="list">${Q.topics().map(t => `<li><div><b>${t.topic_number}. ${esc(t.title)}</b> <span class="muted sm">${esc(T.short(t.collection_id))} · ${esc(GROUP_NAMES[t.group_name] || '')}</span><br>${esc(t.title_en)}</div><button class="b sm" data-a="spEdit" data-id="${esc(t.id)}">Sửa đề và câu hỏi</button></li>`).join('')}</ul></section>`;
  },
  swapTab() {
    return `<p>Khi học sinh bấm vào từ có trong khung mẫu, các từ thay thế này hiện ra kèm nút nghe. Trình sửa bài nói cũng dùng danh sách này.</p><form class="row" data-f="swapAdd" style="margin:14px 0"><input name="k" placeholder="Từ gốc, VD: nice" required style="flex:1 1 160px;width:auto" aria-label="Từ gốc"><input name="v" placeholder="Từ thay thế, cách nhau bằng dấu phẩy" required style="flex:2 1 240px;width:auto" aria-label="Từ thay thế"><button class="b ink">Lưu</button></form>
    <ul class="list">${Object.entries(Q.settings().swaps).map(([k, v]) => `<li><div><b>${esc(k)}</b> → ${v.map(esc).join(' / ')}</div><button class="b sm" data-a="swapDel" data-k="${esc(k)}">Xoá</button></li>`).join('')}</ul>`;
  },
  draftTab() {
    const d = UI.draft ||= {id: '', student_id: T.cur()?.id || '', title: '', body: '', hard_words: []}, list = Store.all('speech_drafts').filter(x => x.student_id === d.student_id).sort((a, b) => (b.updated_on || '').localeCompare(a.updated_on || ''));
    return `<div class="two"><div class="stack"><div class="g2"><label>Học sinh<select id="dSt" data-c="dSt"><option value="">Chưa chọn</option>${T.students().map(s => `<option value="${esc(s.id)}"${s.id === d.student_id ? ' selected' : ''}>${esc(s.full_name)}</option>`).join('')}</select></label><label>Tên bài<input id="dTitle" data-i="dTitle" value="${esc(d.title)}" placeholder="VD: My mother"></label></div>
      <label>Bài nói của em<textarea id="dBody" data-i="dBody" style="min-height:270px" placeholder="Dán hoặc gõ bài nói tiếng Anh vào đây">${esc(d.body)}</textarea></label>
      <label>Tốc độ nói: <b id="dW">${UI.wpm} từ/phút</b><input type="range" id="dWpm" min="70" max="150" step="5" value="${UI.wpm}" data-i="dWpm"></label>
      <div class="row"><button class="b main" data-a="dSave">Lưu cho em luyện</button><button class="b" data-a="dNew">Bài mới</button>${d.id ? `<button class="b txt" data-a="dDel">Xoá bài</button>` : ''}</div>
      ${list.length ? `<div><h3>Bài đã lưu</h3><div class="chips" style="margin-top:8px">${list.map(x => `<button class="chip" data-a="dOpen" data-id="${esc(x.id)}" aria-pressed="${x.id === d.id}">${esc(x.title || 'Bài chưa đặt tên')}</button>`).join('')}</div></div>` : ''}</div>
      <div id="dOut">${T.draftOut()}</div></div>`;
  },
  draftOut() {
    const d = UI.draft, n = Speech.words(d.body), sec = Math.round(n / UI.wpm * 60), lo = Math.round(UI.wpm * 100 / 60), hi = UI.wpm * 2, sw = Q.settings().swaps, low = d.body.toLowerCase();
    if (!n) return `<div class="empty"><p>Khi có bài, chỗ này hiện thời lượng nói, các từ khó đọc và từ ngắn hơn để thay. Đích là 1 phút 40 giây đến 2 phút, tức ${lo}–${hi} từ ở tốc độ này.</p></div>`;
    const msg = n < lo ? `Thiếu khoảng ${lo - n} từ` : n > hi ? `Thừa khoảng ${n - hi} từ` : 'Vừa đúng thời lượng';
    const found = Object.keys(sw).filter(k => new RegExp(`\\b${k.replace(/[^\w ]/g, '')}\\b`).test(low)), hard = new Set(d.hard_words);
    const longs = [...new Set((low.match(/[a-z']+/g) || []).filter(w => Speech.syllables(w) >= 4 && !hard.has(w)))].slice(0, 12);
    return `<div class="stack"><p style="font-size:32px;font-weight:800;line-height:1.1">${Speech.time(sec)}</p><p><b class="${msg.startsWith('Vừa') ? '' : 'red'}">${msg}</b> · ${n} từ, đích ${lo}–${hi} từ</p>
      <div><h3>Bấm vào từ khó đọc để tô đậm</h3><p class="preview">${d.body.split(/([A-Za-z][A-Za-z'’-]*)/).map((x, i) => i % 2 ? `<span data-a="dHard" data-w="${esc(x.toLowerCase())}" class="${hard.has(x.toLowerCase()) ? 'hardw' : ''}">${esc(x)}</span>` : esc(x).replace(/\n/g, '<br>')).join('')}</p></div>
      ${longs.length ? `<div><h3>Từ dài, nên nghe em đọc thử</h3><div class="chips" style="margin-top:8px">${longs.map(w => `<button class="chip" data-a="dHard" data-w="${esc(w)}">${esc(w)}</button>`).join('')}</div></div>` : ''}
      ${found.length ? `<div><h3>Thay bằng từ ngắn hơn</h3><ul class="list">${found.map(k => `<li><div><b>${esc(k)}</b></div><div class="row">${sw[k].map(v => `<button class="b sm" data-a="dSwap" data-k="${esc(k)}" data-v="${esc(v)}">${esc(v)}</button>`).join('')}</div></li>`).join('')}</ul></div>` : ''}
      <button class="b sm" data-say="${esc(d.body)}">Nghe cả bài</button></div>`;
  },

  // ===== Buổi học =====
  logRow: l => `<li><div><b>${vnDate(l.date)}</b> · ${esc(T.short(l.collection_id))}${l.quick_test_score != null && l.quick_test_score !== '' ? ` · bài 10 phút: <b>${esc(String(l.quick_test_score).replace('.', ','))}</b>` : ''}${l.vocab_tested ? ` · từ vựng ${l.vocab_correct ?? '?'}/${l.vocab_tested}` : ''}<br><span class="muted sm">${(l.mistake_tags || []).map(id => esc(Store.get('mistake_tags', id)?.label || '')).filter(Boolean).join('; ') || 'Không gắn lỗi'}</span></div><div class="row"><button class="b sm" data-a="lEdit" data-id="${esc(l.id)}">Sửa</button><button class="b sm" data-a="zalo" data-id="${esc(l.id)}">Tin nhắn phụ huynh</button></div></li>`,
  newLog() { const st = T.cur(), d = Object.values((UI.recheck || {})[st.id] || {}); return {id: '', student_id: st.id, date: dayKey(), collection_id: st.current_unit_id, vocab_tested: d.length || '', vocab_correct: d.length ? d.filter(x => x === 'ok').length : '', quick_test_score: '', mistake_tags: [], homework: '', praise: '', teacher_note: ''}; },
  buoihoc() {
    const st = T.cur(); if (!st) return T.hocsinh();
    if (!UI.log || UI.log.student_id !== st.id) UI.log = T.newLog();
    const l = UI.log, tags = Q.tags(l.collection_id), extra = l.mistake_tags.filter(id => !tags.some(t => t.id === id)).map(id => Store.get('mistake_tags', id)).filter(Boolean), logs = Q.logs(st.id);
    return `<h1>${l.id ? 'Sửa buổi ' + vnDate(l.date) : 'Ghi buổi học'}</h1><form data-f="log" class="two" style="margin-top:18px"><div class="g2" style="align-content:start">
      <label>Học sinh<select id="lSt" data-c="lSt"${l.id ? ' disabled' : ''}>${T.students().map(s => `<option value="${esc(s.id)}"${s.id === st.id ? ' selected' : ''}>${esc(s.full_name)}</option>`).join('')}</select></label>
      <label>Ngày dạy<input type="date" id="lDate" data-l="date" value="${esc(l.date)}" required></label>
      <label class="full">Bài đang học<select id="lCol" data-l="collection_id">${T.unitOptions(l.collection_id)}</select></label>
      <label>Số từ đã kiểm tra<input id="lVt" type="number" min="0" max="200" inputmode="numeric" data-l="vocab_tested" value="${esc(l.vocab_tested)}"></label>
      <label>Số từ nhớ đúng<input id="lVc" type="number" min="0" max="200" inputmode="numeric" data-l="vocab_correct" value="${esc(l.vocab_correct)}"></label>
      <label class="full">Điểm bài test 10 phút<input id="lSc" type="number" min="0" max="10" step="0.25" inputmode="decimal" data-l="quick_test_score" value="${esc(l.quick_test_score)}" placeholder="0 đến 10"></label>
      <label class="full">Bài tập về nhà<textarea id="lHw" data-l="homework" style="min-height:76px">${esc(l.homework)}</textarea></label>
      <label class="full">Điểm tiến bộ (phụ huynh đọc được)<input id="lPr" data-l="praise" value="${esc(l.praise)}" placeholder="VD: phát âm rõ hơn, thuộc cả 5 từ"></label>
      <label class="full">Ghi chú riêng (chỉ gia sư thấy)<textarea id="lNote" data-l="teacher_note" style="min-height:76px">${esc(l.teacher_note)}</textarea></label></div>
      <div class="stack"><h2>Lỗi sai trong buổi</h2><div class="chips">${[...tags, ...extra].map(t => `<button type="button" class="chip" data-a="lTag" data-id="${esc(t.id)}" aria-pressed="${l.mistake_tags.includes(t.id)}">${esc(t.label)}</button>`).join('')}</div>
      <label>Gắn thêm lỗi của Unit khác<select id="lMore" data-c="lMore"><option value="">Chọn lỗi</option>${Q.collections().filter(c => c.type === 'unit').map(c => `<optgroup label="${esc(T.short(c.id))}">${Q.tags(c.id).map(t => `<option value="${esc(t.id)}">${esc(t.label)}</option>`).join('')}</optgroup>`).join('')}</select></label>
      <button type="button" class="b sm" data-a="tEdit" data-id="">Tạo thẻ lỗi mới</button>
      <div class="row" style="margin-top:22px"><button class="b main">Lưu buổi học</button>${l.id ? `<button type="button" class="b" data-a="lNew">Thôi sửa</button><button type="button" class="b txt" data-a="lDel">Xoá buổi này</button>` : ''}</div></div></form>
      <section class="sec"><h2>Các buổi của ${esc(st.full_name)}</h2>${logs.length ? `<ul class="list">${logs.map(T.logRow).join('')}</ul>` : '<p class="muted">Chưa ghi buổi nào.</p>'}</section>`;
  },
  zalo(l) {
    const st = Store.get('students', l.student_id), s = Learn.stats(st.id, l.collection_id), tags = (l.mistake_tags || []).map(id => Store.get('mistake_tags', id)).filter(Boolean), has = x => x !== null && x !== undefined && x !== '';
    return [`Kính gửi phụ huynh em ${st.full_name},`, `Buổi học ngày ${vnDate(l.date)}, em học ${Q.collection(l.collection_id)?.title || ''}.`,
      has(l.vocab_tested) && +l.vocab_tested ? `- Kiểm tra từ cũ: ${has(l.vocab_correct) ? `nhớ ${l.vocab_correct}/${l.vocab_tested} từ` : `${l.vocab_tested} từ`}` : '',
      has(l.quick_test_score) ? `- Bài test 10 phút: ${String(l.quick_test_score).replace('.', ',')}/10 điểm` : '', s.core ? `- Từ cốt lõi của bài đã thuộc: ${s.coreDone}/${s.core}` : '',
      l.praise ? `- Tiến bộ: ${l.praise}` : '', tags.length ? `- Cần luyện thêm: ${tags.map(t => t.label.replace(/^Nhầm |^Quên |^Dùng /, m => m.toLowerCase())).join('; ')}` : '', l.homework ? `- Bài tập về nhà: ${l.homework}` : '',
      `Nhờ gia đình nhắc em học 5 từ mỗi ngày ạ.`].filter(Boolean).join('\n');
  },
};

// ---------- Hành động ----------
Object.assign(A, {
  stPick: d => { UI.sid = d.id; UI.draft = null; render(); },
  stPreview: () => { UI.preview = true; Store.preview = true; UI.s = null; go('hom-nay'); },
  reReveal: d => { (UI.reveal ||= {})[d.id] = 1; render(); },
  reMark: async d => { const sid = UI.sid; ((UI.recheck ||= {})[sid] ||= {})[d.id] = d.ok ? 'ok' : 'no'; await Learn.review(sid, d.id, !!d.ok); render(); },
  async stShare() {
    const st = T.cur();
    if (Store.sb) return openDlg(`<div class="stack"><h2>Mã đăng nhập của ${esc(st.full_name)}</h2><p style="font-size:38px;font-weight:800;letter-spacing:.06em">${esc(st.access_code)}</p><p>Em mở ${esc(location.origin + location.pathname)}, chọn Học sinh rồi nhập mã này. Chỉ cần nhập một lần trên mỗi máy.</p><div class="row"><button class="b main" data-a="copy" data-t="${esc(`${location.origin}${location.pathname}\nMã đăng nhập: ${st.access_code}`)}">Sao chép link và mã</button><button class="b" data-a="stRecode">Đổi mã khác</button><button class="b txt" data-a="close">Đóng</button></div></div>`);
    const url = `${location.origin}${location.pathname}#nhan=${await Share.pack(Share.forStudent(st.id))}`;
    openDlg(`<div class="stack"><h2>Link học của ${esc(st.full_name)}</h2><p>Gửi link này cho em qua Zalo. Mở link là vào thẳng Unit đang học, có bài về nhà và sổ lỗi của em. Ghi chú riêng của bạn không nằm trong link.</p><textarea readonly id="shareUrl" style="min-height:92px;font-size:13px">${esc(url)}</textarea><p class="muted sm">Sau mỗi buổi học, gửi lại link mới để em nhận bài về nhà và lỗi mới nhất. Tiến độ của em trên điện thoại vẫn giữ nguyên.</p><div class="row"><button class="b main" data-a="copy" data-from="shareUrl">Sao chép link</button><button class="b txt" data-a="close">Đóng</button></div></div>`);
  },
  stRecode: async () => { const st = {...T.cur(), access_code: newCode()}; await Store.put('students', st); closeDlg(); toast('Đã đổi mã. Các máy đang dùng mã cũ phải nhập lại.'); A.stShare(); },
  stEdit(d) {
    const s = Store.get('students', d.id) || {current_unit_id: 'u6', speaking_theme: 'Âm nhạc & Thư giãn'};
    openDlg(`<form data-f="student" data-id="${esc(d.id)}" class="stack"><h2>${d.id ? 'Sửa hồ sơ' : 'Thêm học sinh'}</h2><div class="g2">
    <label class="full">Họ tên<input name="full_name" required value="${esc(s.full_name)}"></label><label>Lớp<input name="grade" value="${esc(s.grade)}" placeholder="10A1"></label><label>Trường<input name="school" value="${esc(s.school)}"></label>
    <label>Trình độ đầu vào<input name="level" list="lv" value="${esc(s.level)}"><datalist id="lv"><option>Mất gốc<option>Yếu từ vựng<option>Trung bình<option>Khá</datalist></label><label>Mục tiêu<input name="goal" list="gl" value="${esc(s.goal)}"><datalist id="gl"><option>Lấy lại gốc<option>Ôn giữa kỳ<option>Ôn HK1<option>Ôn HK2</datalist></label>
    <label class="full">Unit đang học trên lớp<select name="current_unit_id">${T.unitOptions(s.current_unit_id)}</select></label><label class="full">Chủ đề tủ Speaking<input name="speaking_theme" value="${esc(s.speaking_theme)}"></label><label class="full">Ghi chú điểm yếu (chỉ gia sư thấy)<textarea name="weakness_notes" style="min-height:80px">${esc(s.weakness_notes)}</textarea></label></div>
    <div class="row"><button class="b main">Lưu</button><button type="button" class="b txt" data-a="close">Thôi</button>${d.id ? `<button type="button" class="b txt red" data-a="stDel" data-id="${esc(d.id)}">Xoá học sinh</button>` : ''}</div></form>`);
  },
  stDel(d) { const s = Store.get('students', d.id); openDlg(`<div class="stack"><h2>Xoá ${esc(s.full_name)}?</h2><p>Tiến độ, nhật ký buổi học và bài nói của em cũng bị xoá. Không khôi phục được, trừ khi bạn có file sao lưu.</p><div class="row"><button class="b main" data-a="stDel2" data-id="${esc(d.id)}">Xoá hẳn</button><button class="b" data-a="close">Giữ lại</button></div></div>`); },
  stDel2: async d => { await Store.del('students', d.id); UI.sid = null; UI.log = UI.draft = null; closeDlg(); render(); toast('Đã xoá học sinh.'); },
  misWord: () => busy(() => Papers.word(Papers.mistakes(T.cur(), T.mistakeList(T.cur()), Learn.hard(UI.sid).slice(0, 12)))),
  misPrint: () => Papers.print(Papers.mistakes(T.cur(), T.mistakeList(T.cur()), Learn.hard(UI.sid).slice(0, 12))),

  sem: d => { UI.sem = +d.v; UI.cid = null; UI.g = 'all'; UI.sel.clear(); render(); },
  sub: d => { UI.sub = d.v; render(); }, g: d => { UI.g = d.v; render(); }, sp: d => { UI.sp = d.v; render(); },
  colEdit(d) { const c = Q.collection(d.id) || {semester: UI.sem, title: ''}; openDlg(`<form data-f="col" data-id="${esc(d.id)}" class="stack"><h2>${d.id ? 'Sửa đề' : 'Thêm đề thi'}</h2><label>Tên đề<input name="title" required value="${esc(c.title)}" placeholder="VD: Đề HK1 trường A, năm 2025"></label><label>Học kỳ<select name="semester"><option value="1"${c.semester === 1 ? ' selected' : ''}>Học kỳ 1</option><option value="2"${c.semester === 2 ? ' selected' : ''}>Học kỳ 2</option></select></label><label>Trọng tâm ngữ pháp<input name="grammar_focus" value="${esc(c.grammar_focus)}"></label><div class="row"><button class="b main">Lưu</button><button type="button" class="b txt" data-a="close">Thôi</button>${d.id ? `<button type="button" class="b txt red" data-a="del" data-t="collections" data-id="${esc(d.id)}">Xoá đề</button>` : ''}</div></form>`); },
  vEdit(d) {
    const v = Store.get('vocabularies', d.id) || {pos: 'n', is_core: true, group_name: Q.vocab(UI.cid).find(x => x.collection_id === UI.cid)?.group_name || ''};
    openDlg(`<form data-f="vocab" data-id="${esc(d.id)}" class="stack"><h2>${d.id ? 'Sửa từ' : 'Thêm từ vào ' + esc(T.short(UI.cid))}</h2><div class="g2"><label>Từ / cụm từ<input name="word" required value="${esc(v.word)}"></label><label>Nghĩa<input name="meaning" required value="${esc(v.meaning)}"></label>
    <label>Loại từ<select name="pos">${Object.entries(POS).map(([k, n]) => `<option value="${k}"${v.pos === k ? ' selected' : ''}>${k} – ${n}</option>`).join('')}</select></label><label>Phiên âm<input name="ipa" value="${esc(v.ipa)}"></label>
    <label class="full">Mẹo nhớ / cụm hay gặp<input name="memory_tip" value="${esc(v.memory_tip)}" placeholder="fire (lửa) + fighter (người chiến đấu)"></label><label>Nhóm<input name="group_name" list="grp" value="${esc(v.group_name)}"><datalist id="grp">${[...new Set(Q.vocab(UI.cid).filter(x => x.collection_id === UI.cid).map(x => x.group_name))].map(x => `<option>${esc(x)}`).join('')}</datalist></label><label>Vị trí trong đề<input name="exam_location" value="${esc(v.exam_location)}" placeholder="Phát âm câu 3"></label>
    <label class="full">Câu ví dụ, đặt từ trong ngoặc nhọn<input name="example" value="${esc(v.example)}" placeholder="The {firefighter} saved a child."></label><label>Từ sai cho bài khoanh tròn<input name="distractor" value="${esc(v.distractor)}"></label><label class="chk"><input type="checkbox" name="is_core"${v.is_core ? ' checked' : ''}> Từ cốt lõi (*)</label></div>
    <p class="muted sm">Không có câu ví dụ thì từ này chỉ vào bài nối từ.</p><div class="row"><button class="b main">Lưu</button><button type="button" class="b txt" data-a="close">Thôi</button>${d.id ? `<button type="button" class="b txt red" data-a="del" data-t="vocabularies" data-id="${esc(d.id)}">Xoá từ</button>` : ''}</div></form>`);
  },
  paste() {
    openDlg(`<form data-f="paste" class="stack"><h2>Dán bảng từ vào ${esc(T.short(UI.cid))}</h2><p>Chép nguyên bảng trong Word hoặc Excel rồi dán vào đây. Mỗi từ một dòng, các cột lần lượt theo thứ tự bạn chọn.</p><label>Thứ tự cột<select name="order" id="pOrder"><option value="word,pos,ipa,meaning,memory_tip,exam_location,example">Từ, Loại, Phiên âm, Nghĩa, Mẹo nhớ, Vị trí trong đề, Câu ví dụ</option><option value="word,pos,meaning,memory_tip,exam_location,example">Từ, Loại, Nghĩa, Mẹo nhớ, Vị trí trong đề, Câu ví dụ</option><option value="word,meaning,memory_tip">Từ, Nghĩa, Mẹo nhớ</option></select></label><label>Nhóm cho các từ này<input name="group" value="Từ trong đề"></label><label>Nội dung<textarea name="text" required style="min-height:200px" placeholder="surgeon (*)&#9;n&#9;/ˈsɜːdʒən/&#9;bác sĩ phẫu thuật&#9;perform operations&#9;Đọc hiểu đoạn 2"></textarea></label><p class="muted sm">Từ có (*) được đánh dấu cốt lõi. Dòng chỉ có một cột được hiểu là tên nhóm.</p><div class="row"><button class="b main">Thêm vào kho</button><button type="button" class="b txt" data-a="close">Thôi</button></div></form>`, 'wide');
  },
  gEdit(d) { const g = Store.get('grammar_questions', d.id) || {options: ['', '', '']}; openDlg(`<form data-f="gram" data-id="${esc(d.id)}" class="stack"><h2>${d.id ? 'Sửa câu' : 'Thêm câu ngữ pháp'}</h2><label>Câu hỏi, chỗ trống viết ___<input name="sentence" required pattern=".*___.*" title="Câu cần có ___" value="${esc(g.sentence)}"></label><div class="g2"><label class="full">Đáp án đúng<input name="o0" required value="${esc(g.options[0])}"></label><label>Phương án sai 1<input name="o1" required value="${esc(g.options[1])}"></label><label>Phương án sai 2<input name="o2" value="${esc(g.options[2])}"></label></div><label>Giải thích, 1–2 dòng<input name="explain" value="${esc(g.explain)}"></label><div class="row"><button class="b main">Lưu</button><button type="button" class="b txt" data-a="close">Thôi</button>${d.id ? `<button type="button" class="b txt red" data-a="del" data-t="grammar_questions" data-id="${esc(d.id)}">Xoá câu</button>` : ''}</div></form>`); },
  tEdit(d) { const t = Store.get('mistake_tags', d.id) || {collection_id: UI.tab === 'buoi-hoc' ? UI.log.collection_id : UI.cid}; openDlg(`<form data-f="tag" data-id="${esc(d.id)}" class="stack"><h2>${d.id ? 'Sửa thẻ lỗi' : 'Thêm thẻ lỗi'}</h2><label>Tên lỗi<input name="label" required value="${esc(t.label)}" placeholder="Quên avoid + V-ing"></label><label>Cách nhớ<input name="rule" required value="${esc(t.rule)}"></label><div class="g2"><label>Viết sai<input name="wrong" value="${esc(t.wrong)}"></label><label>Viết đúng<input name="right" value="${esc(t.right)}"></label></div><label>Thuộc bài<select name="collection_id">${T.unitOptions(t.collection_id)}</select></label><div class="row"><button class="b main">Lưu</button><button type="button" class="b txt" data-a="close">Thôi</button>${d.id ? `<button type="button" class="b txt red" data-a="del" data-t="mistake_tags" data-id="${esc(d.id)}">Xoá thẻ</button>` : ''}</div></form>`); },
  async del(d) {
    const t = d.t, id = d.id, row = Store.get(t, id); await Store.del(t, id); closeDlg(); if (t === 'collections') UI.cid = null; UI.sel.delete(id); render();
    toast('Đã xoá.', 'Hoàn tác', async () => { await Store.put(t, {...row, deleted: false}); render(); });
  },
  xWord: () => busy(() => Papers.word(Papers.vocab(Q.collection(UI.cid), T.chosen(), false))), xWordL: () => busy(() => Papers.word(Papers.vocab(Q.collection(UI.cid), T.chosen(), true))),
  xPrint: () => Papers.print(Papers.vocab(Q.collection(UI.cid), T.chosen(), Q.collection(UI.cid).type !== 'unit')),
  sheet() {
    const c = Q.collection(UI.cid); let w = UI.sel.size ? Q.vocab(c.id).filter(v => UI.sel.has(v.id)) : T.filtered(c);
    if (w.length < 4) return toast('Chọn ít nhất 4 từ để tạo phiếu.');
    if (!UI.sel.size && w.length > 20) { const core = w.filter(v => v.is_core); w = pick(core.length >= 10 ? core : w, 20); }
    UI.sheet = {words: w.map(v => v.id), key: UI.sheet?.key || 'page', ex: Ex.build(w)}; A.sheetShow();
  },
  sheetShow() {
    const s = UI.sheet; openDlg(`<div class="stack"><div class="row sp"><h2>Phiếu bài tập, ${s.words.length} từ</h2><button class="b sm" data-a="sheetMix">Trộn lại</button></div><div class="seg">${[['page', 'Đáp án trang riêng'], ['box', 'Đáp án cuối trang'], ['none', 'Không in đáp án']].map(([k, n]) => `<button data-a="sheetKey" data-v="${k}" aria-pressed="${s.key === k}">${n}</button>`).join('')}</div><div class="paper">${Papers.html(Papers.sheet(Q.collection(UI.cid), s.ex, s.key))}</div><div class="actions row" style="margin:0"><button class="b main" data-a="sheetWord">Xuất Word</button><button class="b" data-a="sheetPrint">In ngay</button><button class="b txt" data-a="close">Đóng</button></div></div>`, 'wide');
  },
  sheetMix() { UI.sheet.ex = Ex.build(UI.sheet.words.map(id => Store.get('vocabularies', id)).filter(Boolean)); A.sheetShow(); }, sheetKey(d) { UI.sheet.key = d.v; A.sheetShow(); },
  sheetWord: () => busy(() => Papers.word(Papers.sheet(Q.collection(UI.cid), UI.sheet.ex, UI.sheet.key))), sheetPrint: () => Papers.print(Papers.sheet(Q.collection(UI.cid), UI.sheet.ex, UI.sheet.key)),

  draw: () => { T.draw(); render(); }, oShow: d => { UI.oral.show[d.id] = !UI.oral.show[d.id]; render(); },
  spEdit(d) {
    const t = Store.get('speaking_topics', d.id) || {group_name: 'place', collection_id: 'u6', topic_number: Math.max(0, ...Q.topics().map(x => x.topic_number)) + 1}, q = d.id ? Q.questions(d.id) : [];
    const row = (x, i) => `<div class="g2" style="border-top:1px solid var(--line);padding-top:12px"><label>Câu hỏi ${i + 1}<input name="q${i}" value="${esc(x.question_text)}"></label><label>Mức độ<select name="d${i}"><option value="easy">Dễ</option><option value="hard"${x.difficulty === 'hard' ? ' selected' : ''}>Khó</option></select></label><label class="full">Câu phao cứu sinh<input name="a${i}" value="${esc(x.sample_answer)}"></label><input type="hidden" name="i${i}" value="${esc(x.id)}"></div>`;
    const list = [...q]; while (list.length < Math.max(5, q.length + 1)) list.push({difficulty: list.length > 2 ? 'hard' : 'easy'});
    openDlg(`<form data-f="topic" data-id="${esc(d.id)}" data-n="${list.length}" class="stack"><h2>${d.id ? `Đề ${t.topic_number}` : 'Thêm đề nói'}</h2><div class="g2"><label>Tên tiếng Việt<input name="title" required value="${esc(t.title)}"></label><label>Đề tiếng Anh<input name="title_en" required value="${esc(t.title_en)}"></label><label>Chủ ngữ ghép vào khung<input name="subject" required value="${esc(t.subject)}" placeholder="My mother"></label><label>Nhóm<select name="group_name">${Object.entries(GROUP_NAMES).map(([k, n]) => `<option value="${k}"${t.group_name === k ? ' selected' : ''}>${n}</option>`).join('')}</select></label><label class="full">Gắn với bài<select name="collection_id">${T.unitOptions(t.collection_id)}</select></label><label class="full">Khung riêng cho đề này (để trống thì dùng khung của nhóm)<textarea name="base_template">${esc(t.base_template)}</textarea></label></div>${list.map(row).join('')}<p class="muted sm">Xoá trắng câu hỏi nào thì câu đó bị bỏ.</p><div class="row"><button class="b main">Lưu</button><button type="button" class="b txt" data-a="close">Thôi</button>${d.id ? `<button type="button" class="b txt red" data-a="del" data-t="speaking_topics" data-id="${esc(d.id)}">Xoá đề</button>` : ''}</div></form>`, 'wide');
  },
  async swapDel(d) { const s = Q.settings(), sw = {...s.swaps}, old = s.swaps; delete sw[d.k]; await Store.put('settings', {...s, swaps: sw}); render(); toast('Đã xoá.', 'Hoàn tác', async () => { await Store.put('settings', {...Q.settings(), swaps: old}); render(); }); },
  dHard(d) { const h = UI.draft.hard_words; UI.draft.hard_words = h.includes(d.w) ? h.filter(x => x !== d.w) : [...h, d.w]; $('#dOut').innerHTML = T.draftOut(); },
  dSwap(d) { UI.draft.body = UI.draft.body.replace(new RegExp(`\\b${d.k}\\b`, 'gi'), m => m[0] === m[0].toUpperCase() ? d.v[0].toUpperCase() + d.v.slice(1) : d.v); render(); },
  async dSave() { const d = UI.draft; if (!d.student_id) return toast('Chọn học sinh trước khi lưu.'); if (!Speech.words(d.body)) return toast('Bài nói đang trống.'); d.id ||= uid(); d.title ||= 'Bài nói ' + vnDate(dayKey()); d.updated_on = dayKey(); await Store.put('speech_drafts', {...d}); render(); toast('Đã lưu. Em thấy bài này trong mục Luyện nói.'); },
  dNew: () => { UI.draft = {id: '', student_id: UI.draft.student_id, title: '', body: '', hard_words: []}; render(); }, dOpen: d => { UI.draft = {...Store.get('speech_drafts', d.id)}; UI.draft.hard_words ||= []; render(); },
  async dDel() { const old = {...UI.draft}; await Store.del('speech_drafts', old.id); A.dNew(); toast('Đã xoá bài.', 'Hoàn tác', async () => { await Store.put('speech_drafts', old); UI.draft = old; render(); }); },

  lTag: d => { const l = UI.log; l.mistake_tags = l.mistake_tags.includes(d.id) ? l.mistake_tags.filter(x => x !== d.id) : [...l.mistake_tags, d.id]; saveLogDraft(); render(); },
  lNew: () => { UI.log = null; saveLogDraft(); render(); }, lEdit: d => { UI.log = {...Store.get('lesson_logs', d.id)}; UI.log.mistake_tags = [...(UI.log.mistake_tags || [])]; go('buoi-hoc'); render(); scrollTo(0, 0); },
  async lDel() { const old = {...UI.log}; await Store.del('lesson_logs', old.id); UI.log = null; render(); toast('Đã xoá buổi học.', 'Hoàn tác', async () => { await Store.put('lesson_logs', old); render(); }); },
  zalo(d) { openDlg(`<div class="stack"><h2>Tin nhắn gửi phụ huynh</h2><p class="muted">Sửa lại nếu cần, rồi sao chép và dán vào Zalo.</p><textarea id="zaloTxt" style="min-height:270px">${esc(T.zalo(Store.get('lesson_logs', d.id)))}</textarea><div class="row"><button class="b main" data-a="copy" data-from="zaloTxt">Sao chép</button><button class="b txt" data-a="close">Đóng</button></div></div>`); },
});
T.chosen = () => UI.sel.size ? Q.vocab(UI.cid).filter(v => UI.sel.has(v.id)) : T.filtered(Q.collection(UI.cid));
const newCode = () => { const L = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; return Array.from(crypto.getRandomValues(new Uint32Array(8)), x => L[x % L.length]).join(''); };
const saveLogDraft = () => { try { UI.log && !UI.log.id ? localStorage.setItem('easyeng10_log', JSON.stringify(UI.log)) : localStorage.removeItem('easyeng10_log'); } catch (e) {} };

Object.assign(C, {
  stUnit: async el => { await Store.put('students', {...T.cur(), current_unit_id: el.value}); render(); }, mf: el => { UI.mf = el.value; render(); },
  cid: el => { UI.cid = el.value; UI.g = 'all'; UI.q = ''; UI.sel.clear(); render(); },
  vsel: el => { el.checked ? UI.sel.add(el.dataset.id) : UI.sel.delete(el.dataset.id); const b = $('[data-a=sheet]'); b.textContent = `Tạo phiếu bài tập 3 dạng${UI.sel.size ? ` (${UI.sel.size} từ)` : ''}`; },
  ou: el => { UI.ou = el.value; T.draw(); render(); },
  tpl: async el => { const s = Q.settings(); await Store.put('settings', {...s, templates: {...s.templates, [el.dataset.k]: el.value}}); toast('Đã lưu khung mẫu.'); },
  dSt: el => { UI.draft = {id: '', student_id: el.value, title: '', body: UI.draft.id ? '' : UI.draft.body, hard_words: []}; render(); },
  lSt: el => { UI.sid = el.value; UI.log = T.newLog(); render(); }, lMore: el => { if (el.value && !UI.log.mistake_tags.includes(el.value)) UI.log.mistake_tags.push(el.value); saveLogDraft(); render(); },
});
Object.assign(I, {
  vq: el => { UI.q = el.value; $('#vtable').innerHTML = T.vtable(Q.collection(UI.cid)); }, dTitle: el => { UI.draft.title = el.value; }, dBody: el => { UI.draft.body = el.value; $('#dOut').innerHTML = T.draftOut(); },
  dWpm: el => { UI.wpm = +el.value; $('#dW').textContent = UI.wpm + ' từ/phút'; $('#dOut').innerHTML = T.draftOut(); },
});
Object.assign(F, {
  async student(f, el) { const old = Store.get('students', el.dataset.id), s = {...(old || {id: uid(), access_code: newCode()}), ...f}; await Store.put('students', s); UI.sid = s.id; closeDlg(); render(); if (!old) toast('Đã thêm. Bấm "' + (Store.sb ? 'Mã đăng nhập' : 'Gửi link cho em') + '" để em bắt đầu học.'); },
  async col(f, el) { const old = Q.collection(el.dataset.id), sem = +f.semester, c = {...(old || {id: 'x' + uid(), type: 'exam', covers: [], topic: 'Đề ôn thi', order_index: 100 + Q.collections().length}), ...f, semester: sem}; await Store.put('collections', c); UI.sem = sem; UI.cid = c.id; UI.sub = 'tu'; UI.g = 'all'; closeDlg(); render(); },
  async vocab(f, el) { const old = Store.get('vocabularies', el.dataset.id), v = {...(old || {id: 'w' + uid(), collection_id: UI.cid, sort: 500 + Q.vocab(UI.cid).length}), ...f, is_core: !!f.is_core}; await Store.put('vocabularies', v); closeDlg(); render(); toast(`Đã lưu "${v.word}".`); },
  async paste(f) {
    const cols = f.order.split(','), rows = []; let g = f.group.trim(), n = 500 + Q.vocab(UI.cid).length;
    for (const line of f.text.split(/\r?\n/)) {
      if (!line.trim()) continue; const p = line.split(/\t|\s*\|\s*/).map(x => x.trim()); while (p.length && p[0] === '' && p.length > 1) p.shift();
      if (p.filter(Boolean).length === 1) { g = p[0]; continue; }
      if (/^(từ|từ vựng|từ\/cụm từ|word)$/i.test(p[0])) continue;
      const v = {id: 'w' + uid() + rows.length, collection_id: UI.cid, group_name: g, pos: '', ipa: '', memory_tip: '', exam_location: '', example: '', distractor: '', sort: n++}; cols.forEach((c, i) => { if (p[i]) v[c] = p[i]; });
      v.is_core = /\(\*\)/.test(v.word); v.word = v.word.replace(/\s*\(\*\)\s*/, ''); if (!v.word || !v.meaning) continue;
      if (v.example && !v.example.includes('{')) v.example = v.example.replace(new RegExp(`\\b${v.word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i'), m => `{${m}}`); if (!v.example.includes('{')) v.example = '';
      rows.push(['vocabularies', v]);
    }
    if (!rows.length) return toast('Chưa đọc được từ nào. Kiểm tra lại thứ tự cột.');
    await Store.putMany(rows); closeDlg(); UI.g = 'all'; render(); toast(`Đã thêm ${rows.length} từ.`);
  },
  async gram(f, el) { const old = Store.get('grammar_questions', el.dataset.id); await Store.put('grammar_questions', {...(old || {id: 'g' + uid(), collection_id: UI.cid}), sentence: f.sentence, explain: f.explain, options: [f.o0, f.o1, f.o2].map(x => x.trim()).filter(Boolean)}); closeDlg(); render(); },
  async tag(f, el) { const old = Store.get('mistake_tags', el.dataset.id), t = {...(old || {id: 'l' + uid()}), ...f}; await Store.put('mistake_tags', t); if (!old && UI.tab === 'buoi-hoc') UI.log.mistake_tags.push(t.id); closeDlg(); render(); },
  async topic(f, el) {
    const old = Store.get('speaking_topics', el.dataset.id), t = {...(old || {id: 's' + uid(), topic_number: Math.max(0, ...Q.topics().map(x => x.topic_number)) + 1}), title: f.title, title_en: f.title_en, subject: f.subject, group_name: f.group_name, collection_id: f.collection_id, base_template: f.base_template.trim()}, rows = [['speaking_topics', t]], gone = [];
    for (let i = 0; i < +el.dataset.n; i++) { const id = f['i' + i], q = f['q' + i].trim(); if (q) rows.push(['speaking_questions', {id: id || 'q' + uid() + i, topic_id: t.id, question_text: q, difficulty: f['d' + i], sample_answer: f['a' + i].trim()}]); else if (id) gone.push(id); }
    await Store.putMany(rows); for (const id of gone) await Store.del('speaking_questions', id); closeDlg(); render(); toast('Đã lưu đề nói.');
  },
  async swapAdd(f) { const s = Q.settings(); await Store.put('settings', {...s, swaps: {[f.k.trim().toLowerCase()]: f.v.split(',').map(x => x.trim()).filter(Boolean), ...Object.fromEntries(Object.entries(s.swaps).filter(([k]) => k !== f.k.trim().toLowerCase()))}}); render(); },
  async log() {
    const l = {...UI.log}, num = x => x === '' || x == null ? null : +x; if (num(l.vocab_correct) > num(l.vocab_tested)) return toast('Số từ nhớ đúng đang lớn hơn số từ đã kiểm tra.');
    l.id ||= uid(); l.vocab_tested = num(l.vocab_tested); l.vocab_correct = num(l.vocab_correct); l.quick_test_score = num(l.quick_test_score); await Store.put('lesson_logs', l); UI.log = null; if (UI.recheck) delete UI.recheck[l.student_id]; saveLogDraft(); render(); A.zalo({id: l.id});
  },
});
