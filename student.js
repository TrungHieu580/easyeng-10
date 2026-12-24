// Cổng học sinh
const S = {
  tabs: [['hom-nay', 'Hôm nay'], ['luyen-tap', 'Luyện tập'], ['luyen-noi', 'Luyện nói'], ['loi-sai', 'Lỗi của em']],
  me: () => Store.get('students', Store.studentId || UI.sid || ''),
  unit: () => Q.collection(S.me().current_unit_id) || Q.collections()[0],
  firstName: () => S.me().full_name.trim().split(/\s+/).pop(),
  tip: s => { const m = esc(s).replace(/([A-Za-z][A-Za-z'’ -]*?) \(([^)]+)\)/g, '<span class="hl"><b>$1</b> ($2)</span>'); return `<p class="tip">${m}</p>`; },

  // ===== Hôm nay =====
  homnay() {
    const c = S.unit(), d = Learn.today(S.me().id, c.id), st = Learn.stats(S.me().id, c.id), quiz = !!d.day?.quiz_total, hw = Q.logs(S.me().id).find(l => l.homework);
    const step = UI.s?.kind ? UI.s.kind : !d.reviewDone ? 'on' : (!d.newDone || (d.again.length && !UI.skipAgain)) ? 'moi' : !quiz && d.introduced.length ? 'bai' : 'xong';
    const ok = {on: d.reviewDone, moi: d.newDone && !(d.again.length && !UI.skipAgain), bai: quiz};
    return `<h1>Chào ${esc(S.firstName())}!</h1><p>Đang học: <b>${esc(c.title)}</b></p>
      <div style="margin-top:12px"><div class="row sp" style="font-size:16px"><span>Từ cốt lõi đã thuộc</span><b>${st.coreDone}/${st.core}</b></div><div class="bar"><i style="width:${st.core ? st.coreDone / st.core * 100 : 0}%"></i></div></div>
      <div class="steps">${[['on', d.reviewNeed ? `Ôn ${d.reviewNeed} từ cũ` : 'Ôn từ cũ'], ['moi', 'Học 5 từ mới'], ['bai', 'Làm 5 câu']].map(([k, n]) => `<div class="${step === k ? 'on' : ok[k] ? 'ok' : ''}">${n}${ok[k] && step !== k ? '<br>Xong' : ''}</div>`).join('')}</div>
      <div id="stage">${S.stage(step, d, c)}</div>
      ${hw && step !== 'bai' ? `<section class="sec"><h2>Bài về nhà (${vnDate(hw.date)})</h2><p style="white-space:pre-line">${esc(hw.homework)}</p></section>` : ''}`;
  },
  stage(step, d, c) {
    if (step === 'xong') return S.doneCard(d, c);
    if (step === 'moi') return S.flash(d);
    if (!UI.s) UI.s = step === 'on' ? S.newQuiz('on', S.reviewItems(Learn.recheck(S.me().id, d.reviewNeed - d.reviewed))) : S.newQuiz('bai', S.miniItems(d.introduced, c));
    return S.quiz();
  },
  flash(d) {
    if (!UI.deck || !UI.deck.ids.length) UI.deck = {ids: [...d.again, ...d.fresh].map(v => v.id), i: 0, open: false, round: new Set()};
    const k = UI.deck, v = Store.get('vocabularies', k.ids[k.i]);
    if (!v) { UI.deck = null; return S.doneCard(d, S.unit()); }
    const at = d.introduced.findIndex(x => x.id === v.id), repeat = at >= 0, no = repeat ? at + 1 : d.introduced.length + 1;
    return `<p class="muted" style="margin-bottom:8px">Thẻ ${no}/${Math.min(5, d.introduced.length + d.fresh.length)}${repeat ? ', xem lại' : ''}</p><div class="oly card"><p class="w">${esc(v.word)}</p><p><span class="muted">(${esc(v.pos)})</span> <span class="ipa">${esc(v.ipa)}</span></p>
      <div class="row" style="justify-content:center"><button class="b" data-say="${esc(v.word)}">${ICON.say} Nghe</button><button class="b" data-say="${esc(v.word)}" data-slow="1">Nghe chậm</button></div>
      ${k.open ? `<p class="m">${esc(v.meaning)}</p>${S.tip(v.memory_tip)}${v.example ? `<p>${esc(v.example).replace(/\{(.+?)\}/, '<b>$1</b>')} <button class="b sm txt" data-say="${esc(v.example.replace(/[{}]/g, ''))}" aria-label="Nghe câu ví dụ">${ICON.say}</button></p>` : ''}` : '<p>Nghe rồi đọc to 3 lần nhé.</p>'}</div>
      ${k.open ? `<div class="pair"><button class="b" data-a="know">Chưa nhớ</button><button class="b main" data-a="know" data-ok="1">Đã thuộc ☑</button></div>` : `<div class="pair" style="grid-template-columns:1fr"><button class="b main" data-a="flip">Em đọc rồi, xem nghĩa</button></div>`}
      ${k.round.size && d.newDone ? `<p style="margin-top:14px;text-align:center"><button class="b txt" data-a="skipAgain">Để mai học tiếp các từ này</button></p>` : ''}`;
  },
  doneCard(d, c) {
    const q = d.day, n = d.introduced.length;
    if (!n && !d.reviewed) return `<div class="oly sheet stack"><h2>Em đã học hết từ của ${esc(T.short(c.id))}</h2><p>Hôm nay chưa có từ nào tới hạn ôn. Em có thể luyện tập thêm hoặc luyện nói.</p><div class="row"><a class="b main" href="#luyen-tap">Luyện tập</a><a class="b" href="#luyen-noi">Luyện nói</a></div></div>`;
    return `<div class="oly sheet stack"><h2 style="font-size:28px">Xong bài hôm nay rồi!</h2><p>${n ? `Em học ${n} từ mới` : 'Em đã ôn từ cũ'}${d.reviewed ? `${n ? ', ' : ': '}ôn ${d.reviewed} từ` : ''}${q?.quiz_total ? `, đúng ${q.quiz_score}/${q.quiz_total} câu` : ''}. Chuỗi học: <b>${Learn.streak(S.me().id)} ngày</b>.</p>${n ? `<p class="tip">${d.introduced.map(v => `<span class="hl">${esc(v.word)}</span>`).join('  ')}</p>` : ''}
      <div class="row">${!Store.sb && !UI.preview ? '<button class="b main" data-a="sendProgress">Gửi tiến độ cho gia sư</button>' : ''}<a class="b" href="#luyen-noi">Luyện nói 3 phút</a></div></div>`;
  },

  // ===== Bộ câu hỏi =====
  newQuiz: (kind, items, opt = {}) => ({kind, items, i: 0, score: 0, picked: null, ...opt}),
  reviewItems(words) {
    return words.map((v, i) => {
      if (i % 2 && TTS.ok) { const o = Ex.meaningOptions(v, Q.vocab(v.collection_id)); return {vid: v.id, listen: v.word, ask: 'Nghe rồi chọn từ em nghe được.', opts: o.map(x => x.word), ans: o.indexOf(v), why: `${v.word}: ${v.meaning}.`, review: true}; }
      const o = Ex.meaningOptions(v, Q.vocab(v.collection_id)); return {vid: v.id, say: v.word, big: v.word, ask: 'nghĩa là gì?', opts: o.map(x => x.meaning), ans: o.indexOf(v), why: `${v.word}: ${v.meaning}. ${v.memory_tip || ''}`, review: true};
    });
  },
  circleItem(v) { const a = Ex.answer(v), d = v.distractor || Ex.decoy(v, []), o = shuffle([a, d]); return {vid: v.id, text: Ex.gap(v, '______'), full: v.example.replace(/[{}]/g, ''), ask: 'Chọn từ đúng.', opts: o, ans: o.indexOf(a), why: `${v.word}: ${v.meaning}. ${v.memory_tip || ''}`}; },
  fillItems(words) { const w = words.filter(v => Ex.answer(v)), bank = shuffle(w.map(v => Ex.answer(v).toLowerCase())); return w.map(v => ({vid: v.id, text: Ex.gap(v, '______'), full: v.example.replace(/[{}]/g, ''), ask: 'Chọn từ trong khung điền vào chỗ trống.', opts: bank, bank: true, ans: bank.indexOf(Ex.answer(v).toLowerCase()), why: `${v.word}: ${v.meaning}. ${v.memory_tip || ''}`})); },
  grammarItem(g) { const o = shuffle(g.options); return {text: g.sentence.replace('___', '______'), full: g.sentence.replace('___', g.options[0]), ask: 'Chọn đáp án đúng.', opts: o, ans: o.indexOf(g.options[0]), why: g.explain, gid: g.collection_id}; },
  miniItems(words, c) {
    const w = shuffle(words), ex = w.filter(v => Ex.answer(v)), out = [...ex.slice(0, 3).map(S.circleItem), ...S.reviewItems(w.filter(v => !ex.slice(0, 3).includes(v)).slice(0, 2)).map(x => ({...x, review: false}))];
    const g = pick(Q.grammar(c.id), 5 - out.length).map(S.grammarItem); return [...out, ...g];
  },
  quiz() {
    const s = UI.s; if (!s.items.length) { UI.s = null; return ''; }
    if (s.kind === 'noi') return S.match();
    if (s.i >= s.items.length) return S.result();
    const q = s.items[s.i], p = s.picked, done = p !== null;
    return `<p class="muted" style="margin-bottom:8px">Câu ${s.i + 1}/${s.items.length}</p><div class="oly sheet">${q.listen ? `<div class="row"><button class="b ink" data-say="${esc(q.listen)}">${ICON.say} Nghe từ</button><button class="b" data-say="${esc(q.listen)}" data-slow="1">Nghe chậm</button></div>` : ''}${q.big ? `<p class="q" style="font-size:34px;font-weight:800">${esc(q.big)} <button class="b sm txt" data-say="${esc(q.say)}" aria-label="Nghe">${ICON.say}</button></p>` : ''}${q.text ? `<p class="q">${esc(q.text)}</p>` : ''}<p class="muted" style="margin-top:6px">${esc(q.ask)}</p></div>
      <div class="opts"${q.bank ? ' style="grid-template-columns:repeat(auto-fit,minmax(150px,1fr))"' : ''}>${q.opts.map((o, i) => `<button class="b ${done ? (i === q.ans ? 'good' : i === p ? 'bad' : '') : ''}" data-a="answer" data-i="${i}"${done ? ' disabled' : ''}>${esc(o)}</button>`).join('')}</div>
      ${done ? `<div class="fb ${p === q.ans ? '' : 'no'}" role="status"><b>${p === q.ans ? 'Đúng rồi!' : 'Chưa đúng.'}</b> ${esc(q.why)}${q.full ? ` <button class="b sm txt" data-say="${esc(q.full)}">Nghe cả câu</button>` : ''}</div><div class="pair" style="grid-template-columns:1fr"><button class="b main" data-a="next">${s.i + 1 < s.items.length ? 'Câu tiếp' : 'Xem kết quả'}</button></div>` : ''}`;
  },
  result() {
    const s = UI.s, n = s.items.length, wrong = s.items.filter(q => q.bad);
    return `<div class="oly sheet stack"><h2 style="font-size:30px">Đúng ${s.score}/${n} câu</h2>${wrong.length ? `<p>Xem lại trước khi làm tiếp:</p><ul class="list">${wrong.map(q => `<li><div>${q.full ? `<b>${esc(q.full)}</b><br>` : ''}${esc(q.why)}</div></li>`).join('')}</ul>` : '<p>Em làm đúng hết. Giỏi lắm!</p>'}</div><div class="pair" style="grid-template-columns:1fr"><button class="b main" data-a="finish">${s.kind === 'on' ? 'Sang bước 2: 5 từ mới' : s.kind === 'bai' ? 'Xong' : 'Quay lại Luyện tập'}</button></div>`;
  },
  match() {
    const s = UI.s, m = s.items[0], left = m.left.length - m.done.length;
    if (!left) return `<div class="oly sheet stack"><h2 style="font-size:30px">Nối đúng cả ${m.left.length} cặp!</h2><p>${m.miss ? `Em nhầm ${m.miss} lần. Làm lại lần nữa sẽ nhớ hơn.` : 'Không nhầm lần nào.'}</p></div><div class="pair"><button class="b" data-a="finish">Quay lại</button><button class="b main" data-a="drill" data-k="noi">Nối bộ khác</button></div>`;
    const btn = (id, side, txt) => `<button class="b ${m.done.includes(id) ? 'done' : m.sel?.side === side && m.sel.id === id ? 'sel' : m.err?.[side] === id ? 'miss' : ''}" data-a="mt" data-side="${side}" data-id="${esc(id)}"${m.done.includes(id) ? ' disabled' : ''}>${esc(txt)}</button>`;
    return `<p>Bấm một từ tiếng Anh, rồi bấm nghĩa của nó.</p><div class="mt"><div>${m.left.map(id => btn(id, 'l', Store.get('vocabularies', id).word)).join('')}</div><div>${m.right.map(id => btn(id, 'r', Store.get('vocabularies', id).meaning)).join('')}</div></div>`;
  },

  // ===== Luyện tập =====
  luyentap() {
    if (UI.s && UI.s.kind !== 'on' && UI.s.kind !== 'bai') return `<p><button class="b sm" data-a="finish">Thoát bài này</button></p><div style="margin-top:14px" id="stage">${S.quiz()}</div>`;
    const c = Q.collection(UI.pc) || S.unit(), n = S.pool(c).length;
    return `<h1>Luyện tập</h1><label style="margin:14px 0 18px">Bài<select id="pc" data-c="pc">${T.unitOptions(c.id)}</select></label><div class="pick">
      <button data-a="drill" data-k="noi"><span>Nối từ<small>5 cặp từ và nghĩa</small></span></button><button data-a="drill" data-k="dien"><span>Điền từ có khung<small>5 câu, chọn từ trong khung</small></span></button><button data-a="drill" data-k="khoanh"><span>Chọn từ đúng<small>5 câu, 2 lựa chọn</small></span></button>
      ${Q.grammar(c.id).length ? `<button data-a="drill" data-k="np"><span>Ngữ pháp<small>${esc(c.grammar_focus)}</small></span></button>` : ''}</div><p class="muted sm" style="margin-top:14px">${n >= 5 ? 'Bài tập lấy từ những từ em đã học.' : 'Em mới học ít từ của bài này nên bài tập lấy từ các từ cốt lõi.'}</p>`;
  },
  pool(c) { const p = Q.progress(S.me().id); return Q.vocab(c.id).filter(v => p.get(v.id)?.introduced_at); },

  // ===== Luyện nói =====
  luyennoi() {
    const sub = UI.ln || 'khung', drafts = Store.all('speech_drafts').filter(d => d.student_id === S.me().id);
    return `<h1>Luyện nói</h1><div class="seg" style="margin:14px 0 20px">${[['khung', 'Khung câu tủ'], ['px', 'Phản xạ 3 giây'], ...(drafts.length ? [['bai', 'Bài của em']] : [])].map(([k, n]) => `<button data-a="ln" data-v="${k}" aria-pressed="${sub === k}">${n}</button>`).join('')}</div>${sub === 'px' ? S.reflex() : sub === 'bai' && drafts.length ? S.drafts(drafts) : S.frame()}`;
  },
  topic() { const l = Q.topics(), u = S.unit().id; if (!UI.tp || !Store.get('speaking_topics', UI.tp)) UI.tp = (l.find(t => Q.units(u).includes(t.collection_id)) || l[0]).id; return Store.get('speaking_topics', UI.tp); },
  frame() {
    const t = S.topic(), l = Q.topics(), i = l.findIndex(x => x.id === t.id), sw = Q.settings().swaps, ch = UI.swap ||= {};
    let n = 0; const plain = [];
    const html = Speech.template(t).split(/(\[S\]|<[^<>]+>)/).filter(Boolean).map(x => {
      if (x === '[S]') { plain.push(t.subject); return `<button class="subj" data-a="subj">${UI.hideS ? '[Chủ ngữ]' : esc(t.subject)}</button>`; }
      if (x[0] === '<') { const w = x.slice(1, -1), k = t.id + ':' + n++, v = ch[k] || w; plain.push(v); return sw[w] ? `<button data-a="swap" data-k="${esc(k)}" data-w="${esc(w)}">${esc(v)}</button>` : esc(v); }
      plain.push(x); return esc(x);
    }).join('');
    UI.said = plain.join('');
    return `<label>Chọn đề<select id="tp" data-c="tp">${Object.entries(GROUP_NAMES).map(([k, n]) => `<optgroup label="${n}">${l.filter(x => x.group_name === k).map(x => `<option value="${esc(x.id)}"${x.id === t.id ? ' selected' : ''}>${x.topic_number}. ${esc(x.title)}</option>`).join('')}</optgroup>`).join('')}</select></label>
      <div class="oly sheet stack" style="margin-top:16px"><p class="muted">${esc(t.title_en)}</p><p class="say">${html}</p></div>
      <p class="muted sm" style="margin-top:8px">Bấm từ có gạch chấm đỏ để đổi cho đỡ lặp. Bấm chủ ngữ tô vàng để che đi và tự ghép.</p>
      <div class="row" style="margin-top:14px"><button class="b main" data-a="sayFrame">${ICON.say} Nghe cả đoạn</button><button class="b" data-a="sayFrame" data-slow="1">Nghe chậm</button><button class="b" data-a="tpGo" data-v="${esc(l[(i + 1) % l.length].id)}">Đề tiếp theo</button></div>`;
  },
  reflex() {
    if (!UI.rx) S.nextReflex(); const q = Store.get('speaking_questions', UI.rx.id), t = Store.get('speaking_topics', q.topic_id);
    return `<div class="seg" style="margin-bottom:14px">${[['', 'Trộn'], ['easy', 'Dễ'], ['hard', 'Khó']].map(([k, n]) => `<button data-a="rxLv" data-v="${k}" aria-pressed="${(UI.rxLv || '') === k}">${n}</button>`).join('')}</div><div class="oly sheet stack"><p class="muted">${esc(t.title)} · ${q.difficulty === 'hard' ? 'Khó' : 'Dễ'}</p><p class="q">${esc(q.question_text)}</p><button class="b sm" data-say="${esc(q.question_text)}">${ICON.say} Nghe câu hỏi</button>${UI.rx.help ? `<p class="tip"><span class="hl">${esc(q.sample_answer)}</span></p><button class="b sm" data-say="${esc(q.sample_answer)}">${ICON.say} Nghe câu trả lời</button>` : ''}</div>
      ${UI.rx.go && !UI.rx.help ? '<div class="count"><i></i></div><p class="muted sm" style="margin-top:6px">Trả lời thành tiếng trong 3 giây.</p>' : ''}<div class="pair"><button class="b" data-a="rxHelp"${UI.rx.help ? ' disabled' : ''}>Câu phao cứu sinh</button><button class="b main" data-a="rxNext">Câu khác</button></div>`;
  },
  nextReflex() { const ok = new Set(Q.topics().map(t => t.id)), all = Store.all('speaking_questions').filter(q => ok.has(q.topic_id) && (!UI.rxLv || q.difficulty === UI.rxLv) && q.id !== UI.rx?.id); UI.rx = {id: pick(all, 1)[0].id, help: false, go: true}; },
  drafts(l) { return l.map(d => { const h = new Set(d.hard_words || []); return `<section class="oly sheet stack"><h2>${esc(d.title)}</h2><p style="font-size:20px;line-height:1.9">${d.body.split(/([A-Za-z][A-Za-z'’-]*)/).map((x, i) => i % 2 && h.has(x.toLowerCase()) ? `<b class="hl">${esc(x)}</b>` : esc(x).replace(/\n/g, '<br>')).join('')}</p>${h.size ? `<p>Từ cần đọc kỹ: ${[...h].map(w => `<button class="chip" data-say="${esc(w)}" data-slow="1">${esc(w)}</button>`).join(' ')}</p>` : ''}<div class="row"><button class="b main" data-say="${esc(d.body)}">Nghe cả bài</button><button class="b" data-say="${esc(d.body)}" data-slow="1">Nghe chậm</button></div></section>`; }).join(''); },

  // ===== Lỗi của em =====
  loisai() {
    const f = UI.lf || 'all', all = Learn.mistakes(S.me().id), sem = id => Q.collection(id)?.semester, l = all.filter(m => f === 'all' || sem(m.collection_id) === +f), hard = Learn.hard(S.me().id).slice(0, 10);
    if (!all.length && !hard.length) return `<h1>Lỗi của em</h1><div class="oly sheet stack" style="margin-top:16px"><p>Chưa có lỗi nào. Khi gia sư gắn thẻ lỗi hoặc em trả lời sai khi ôn từ, chúng hiện ở đây để em xem lại trước giờ kiểm tra.</p></div>`;
    return `<h1>Lỗi của em</h1><p>Đọc lại trong 10 phút trước giờ kiểm tra.</p><div class="row" style="margin:14px 0 18px"><div class="seg">${[['all', 'Cả năm'], ['1', 'Học kỳ 1'], ['2', 'Học kỳ 2']].map(([k, n]) => `<button data-a="lf" data-v="${k}" aria-pressed="${f === k}">${n}</button>`).join('')}</div><button class="b main" data-a="fixQuiz">Làm 10 câu ôn lỗi</button></div>
      ${l.length ? `<ul class="list">${l.map(m => `<li><div><b>${esc(m.label)}</b> <span class="muted sm">${esc(T.short(m.collection_id))}</span><br>${esc(m.rule)}${m.wrong ? `<br><s class="red">${esc(m.wrong)}</s><br><span class="hl"><b>${esc(m.right)}</b></span>` : ''}</div></li>`).join('')}</ul>` : ''}
      ${hard.length ? `<section class="sec"><h2>Từ em hay sai</h2><ul class="list">${hard.map(p => `<li><div><b>${esc(p.v.word)}</b> – ${esc(p.v.meaning)}<br><span class="muted">${esc(p.v.memory_tip)}</span></div><button class="b sm" data-say="${esc(p.v.word)}">${ICON.say} Nghe</button></li>`).join('')}</ul></section>` : ''}`;
  },
};

Object.assign(A, {
  flip: () => { UI.deck.open = true; render(); },
  async know(d) {
    const k = UI.deck, id = k.ids[k.i], ok = !!d.ok; k.round.add(id); k.i++; k.open = false; if (!ok) k.ids.push(id);
    const saving = Learn.mark(S.me().id, id, ok);
    if (k.i >= k.ids.length) UI.deck = null; else if (ok) k.ids = k.ids.filter((x, j) => j < k.i || x !== id);
    if (UI.deck && k.i >= k.ids.length) UI.deck = null; render(); await saving;
  },
  skipAgain: () => { UI.skipAgain = true; UI.deck = null; render(); },
  async answer(d) {
    let saving;
    const s = UI.s, q = s.items[s.i]; if (s.picked !== null) return; s.picked = +d.i; const ok = s.picked === q.ans; if (ok) s.score++; else q.bad = true;
    if (q.vid && (q.review || (!ok && Learn.row(S.me().id, q.vid).introduced_at))) saving = Learn.review(S.me().id, q.vid, ok);
    render(); $('.fb')?.scrollIntoView({block: 'nearest'}); await saving;
  },
  next: () => { UI.s.i++; UI.s.picked = null; render(); const q = UI.s.items[UI.s.i]; if (q?.listen) TTS.say(q.listen); scrollTo(0, 0); },
  async finish() { let saving; const s = UI.s; UI.s = null; if (s && s.kind !== 'on' && s.i >= s.items.length && s.kind !== 'noi') saving = Learn.addDay(S.me().id, x => ({quiz_score: x.quiz_score + s.score, quiz_total: x.quiz_total + s.items.length})); render(); scrollTo(0, 0); await saving; },
  drill(d) {
    const c = Q.collection(UI.pc) || S.unit(), p = S.pool(c), src = p.length >= 5 ? p : Q.vocab(c.id).filter(v => v.is_core).length >= 5 ? Q.vocab(c.id).filter(v => v.is_core) : Q.vocab(c.id), ex = src.filter(v => Ex.answer(v));
    if (d.k !== 'np' && (d.k === 'noi' ? src : ex).length < 3) return toast('Bài này chưa đủ từ để luyện.');
    const w = pick(d.k === 'noi' ? src : ex, 5);
    UI.s = d.k === 'noi' ? S.newQuiz('noi', [{left: w.map(v => v.id), right: shuffle(w.map(v => v.id)), done: [], sel: null, err: null, miss: 0}]) : S.newQuiz(d.k, d.k === 'dien' ? S.fillItems(w) : d.k === 'khoanh' ? w.map(S.circleItem) : pick(Q.grammar(c.id), 5).map(S.grammarItem)); render(); scrollTo(0, 0);
  },
  mt(d) {
    const m = UI.s.items[0]; m.err = null; if (d.side === 'l') TTS.say(Store.get('vocabularies', d.id).word);
    if (!m.sel || m.sel.side === d.side) { m.sel = {side: d.side, id: d.id}; return render(); }
    if (m.sel.id === d.id) { m.done.push(d.id); } else { m.miss++; m.err = {[m.sel.side]: m.sel.id, [d.side]: d.id}; }
    m.sel = null; render();
  },
  fixQuiz() {
    const f = UI.lf || 'all', u = new Set(Learn.mistakes(S.me().id).filter(m => f === 'all' || Q.collection(m.collection_id)?.semester === +f).map(m => m.collection_id)), words = Learn.hard(S.me().id).slice(0, 4).map(p => p.v);
    const it = S.reviewItems(words).map(x => ({...x, review: false})), g = pick(Store.all('grammar_questions').filter(x => u.has(x.collection_id)), 10 - it.length).map(S.grammarItem); if (!it.length && !g.length) return toast('Học kỳ này chưa có lỗi để ôn.');
    UI.s = S.newQuiz('loi', shuffle([...it, ...g])); go('luyen-tap');
  },
  ln: d => { UI.ln = d.v; TTS.stop(); render(); }, subj: () => { UI.hideS = !UI.hideS; render(); }, tpGo: d => { UI.tp = d.v; TTS.stop(); render(); }, sayFrame: d => TTS.say(UI.said, d.slow),
  swap(d) { const l = [d.w, ...Q.settings().swaps[d.w]]; openDlg(`<div class="stack"><h2>Đổi từ "${esc(d.w)}"</h2><ul class="list">${l.map(w => `<li><div style="font-size:21px;font-weight:700">${esc(w)}</div><div class="row"><button class="b sm" data-say="${esc(w)}">${ICON.say} Nghe</button><button class="b sm main" data-a="swapTo" data-k="${esc(d.k)}" data-w="${esc(w)}">Dùng từ này</button></div></li>`).join('')}</ul><button class="b txt" data-a="close">Đóng</button></div>`); },
  swapTo: d => { UI.swap[d.k] = d.w; closeDlg(); render(); },
  rxHelp: () => { UI.rx.help = true; render(); }, rxNext: () => { S.nextReflex(); render(); }, rxLv: d => { UI.rxLv = d.v; S.nextReflex(); render(); },
  lf: d => { UI.lf = d.v; render(); },
  async sendProgress() { const u = `${location.origin}${location.pathname}#tiendo=${await Share.pack(Share.progress(S.me().id))}`; openDlg(`<div class="stack"><h2>Gửi tiến độ cho gia sư</h2><p>Sao chép link này rồi dán vào Zalo gửi gia sư.</p><textarea readonly id="pgUrl" style="min-height:92px;font-size:13px">${esc(`Tiến độ của ${S.me().full_name}, ngày ${vnDate(dayKey())}: ${u}`)}</textarea><div class="row"><button class="b main" data-a="copy" data-from="pgUrl">Sao chép</button><button class="b txt" data-a="close">Đóng</button></div></div>`); },
});
Object.assign(C, {pc: el => { UI.pc = el.value; render(); }, tp: el => { UI.tp = el.value; render(); }});
