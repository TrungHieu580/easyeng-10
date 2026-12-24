// Hàm dùng chung và phần xử lý học tập (không đụng tới giao diện)
const $ = s => document.querySelector(s);
const UI = {tab: '', sem: new Date().getMonth() >= 7 ? 1 : 2, cid: null, sid: null, sel: new Set(), wpm: 100, gate: ''};
const A = {}, C = {}, I = {}, F = {};   // hành động khi bấm, đổi, gõ, gửi biểu mẫu
const ICON = {say: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z" fill="currentColor"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/></svg>'};
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const pad = n => String(n).padStart(2, '0');
const dayKey = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const addDays = (key, n) => { const [y, m, d] = key.split('-').map(Number); return dayKey(new Date(y, m - 1, d + n)); };
const vnDate = key => key ? key.split('-').reverse().join('/') : '';
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = (a, n) => shuffle(a).slice(0, n);
const POS = {'n':'danh từ','v':'động từ','adj':'tính từ','adv':'trạng từ','n.phr':'cụm danh từ','v.phr':'cụm động từ','phr.v':'cụm động từ','phr':'cụm từ'};

// ---------- Học liệu nạp sẵn ----------
function parseVocab(text, cid) {
  let group = '', i = 0; const out = [];
  for (const line of text.trim().split('\n')) {
    if (line[0] === '#') { group = line.slice(1).trim(); continue; }
    const [word, pos, ipa, meaning, memory_tip, core, example, distractor] = line.split('|');
    out.push({id: `${cid}-${word.toLowerCase().replace(/[^a-z]+/g, '-')}`, collection_id: cid, group_name: group, word, pos, ipa, meaning,
      memory_tip, is_core: core === '*', example, distractor, exam_location: '', sort: i++});
  }
  return out;
}
const SEED = (() => {
  const vocabularies = Object.entries(SEED_VOCAB).flatMap(([c, t]) => parseVocab(t, c));
  const grammar_questions = Object.entries(SEED_GRAMMAR).flatMap(([c, t]) => t.split('\n').map((l, i) => {
    const [sentence, opts, explain] = l.split('|');
    return {id: `${c}-g${i + 1}`, collection_id: c, sentence, options: opts.split('/'), explain};
  }));
  const speaking_topics = [], speaking_questions = [];
  SEED_SPEAKING.trim().split(/\n(?=@)/).forEach((b, i) => {
    const [head, ...qs] = b.split('\n');
    const [group, collection_id, title, title_en, subject, base_template = ''] = head.slice(1).split('|');
    const id = 't' + (i + 1);
    speaking_topics.push({id, topic_number: i + 1, group_name: group, collection_id, title, title_en, subject, base_template});
    qs.forEach((q, j) => { const [question_text, sample_answer] = q.slice(1).split('~');
      speaking_questions.push({id: `${id}-q${j + 1}`, topic_id: id, question_text, sample_answer, difficulty: q[0] === '+' ? 'easy' : 'hard'}); });
  });
  const tags = SEED_TAGS.split('\n').map((l, i) => { const [u, label, rule, wrong, right] = l.split('|'); return {id: 'tag' + (i + 1), collection_id: u, label, rule, wrong, right}; });
  return {collections: SEED_COLLECTIONS, vocabularies, grammar_questions, speaking_topics, speaking_questions, mistake_tags: tags,
    settings: [{id: 'main', templates: SEED_TEMPLATES, swaps: SEED_SWAPS}]};
})();

// ---------- Truy vấn trên dữ liệu đang có trong bộ nhớ ----------
const Q = {
  collections: () => Store.all('collections').sort((a, b) => a.order_index - b.order_index),
  collection: id => Store.get('collections', id),
  settings: () => Store.get('settings', 'main'),
  // Review gồm từ cốt lõi của các Unit nó ôn + từ riêng gia sư thêm vào
  vocab(cid) {
    const c = Q.collection(cid); if (!c) return [];
    const all = Store.all('vocabularies'), own = all.filter(v => v.collection_id === cid);
    const covered = (c.covers || []).flatMap(u => all.filter(v => v.collection_id === u && v.is_core).sort((a, b) => a.sort - b.sort));
    const seen = new Set(own.map(v => v.word.toLowerCase()));
    return [...own.sort((a, b) => (a.sort ?? 1e9) - (b.sort ?? 1e9)), ...covered.filter(v => !seen.has(v.word.toLowerCase()) && seen.add(v.word.toLowerCase()))];
  },
  units: cid => { const c = Q.collection(cid); return c ? [cid, ...(c.covers || [])] : []; },
  grammar: cid => { const u = Q.units(cid); return Store.all('grammar_questions').filter(g => u.includes(g.collection_id)); },
  tags: cid => { const u = Q.units(cid); return Store.all('mistake_tags').filter(t => !cid || u.includes(t.collection_id)); },
  topics: () => Store.all('speaking_topics').sort((a, b) => a.topic_number - b.topic_number),
  questions: tid => Store.all('speaking_questions').filter(q => q.topic_id === tid),
  logs: sid => Store.all('lesson_logs').filter(l => l.student_id === sid).sort((a, b) => b.date.localeCompare(a.date) || (b.id > a.id ? 1 : -1)),
  progress: sid => { const m = new Map(); for (const p of Store.all('student_vocab_progress')) if (p.student_id === sid) m.set(p.vocab_id, p); return m; },
  days: sid => Store.all('study_days').filter(d => d.student_id === sid).sort((a, b) => a.date.localeCompare(b.date)),
};

// ---------- Nhịp học: 5 từ mỗi ngày + ôn ngắt quãng ----------
const Learn = {
  PER_DAY: 5, STEPS: [1, 2, 4, 7, 15, 30],
  blank: (sid, vid) => ({id: `${sid}_${vid}`, student_id: sid, vocab_id: vid, status: 'new', wrong_count: 0, box: 0, introduced_at: '', due_at: '', last_reviewed_at: ''}),
  row: (sid, vid) => Store.get('student_vocab_progress', `${sid}_${vid}`) || Learn.blank(sid, vid),
  // Học sinh tự đánh dấu trên thẻ
  mark(sid, vid, known) {
    const p = {...Learn.row(sid, vid)}, t = dayKey();
    p.introduced_at ||= t; p.status = known ? 'mastered' : 'learning'; p.due_at = addDays(t, 1);
    return Store.put('student_vocab_progress', p);
  },
  // Kiểm tra lại từ cũ: đúng thì giãn ngày ôn, sai thì về đầu
  review(sid, vid, ok) {
    const p = {...Learn.row(sid, vid)}, t = dayKey();
    p.introduced_at ||= t; p.last_reviewed_at = t;
    if (ok) { p.box = Math.min(p.box + 1, Learn.STEPS.length - 1); p.status = 'mastered'; }
    else { p.box = 0; p.wrong_count++; p.status = 'learning'; }
    p.due_at = addDays(t, Learn.STEPS[p.box]);
    return Store.put('student_vocab_progress', p);
  },
  // Từ cũ nên dò lại: tới hạn trước, hay sai trước, lâu chưa ôn trước
  recheck(sid, n = 5) {
    const t = dayKey();
    return [...Q.progress(sid).values()].filter(p => p.introduced_at && p.introduced_at < t && p.last_reviewed_at !== t && Store.get('vocabularies', p.vocab_id))
      .sort((a, b) => (a.due_at > t) - (b.due_at > t) || b.wrong_count - a.wrong_count || a.due_at.localeCompare(b.due_at))
      .slice(0, n).map(p => Store.get('vocabularies', p.vocab_id));
  },
  today(sid, cid) {
    const t = dayKey(), prog = Q.progress(sid), rows = [...prog.values()].filter(p => Store.get('vocabularies', p.vocab_id));
    const introduced = rows.filter(p => p.introduced_at === t), old = rows.filter(p => p.introduced_at && p.introduced_at < t);
    const reviewed = old.filter(p => p.last_reviewed_at === t).length, reviewNeed = Math.min(5, old.length);
    const fresh = Q.vocab(cid).filter(v => !prog.get(v.id)?.introduced_at).sort((a, b) => b.is_core - a.is_core);
    const left = Math.max(0, Learn.PER_DAY - introduced.length);
    return {introduced: introduced.map(p => Store.get('vocabularies', p.vocab_id)), again: introduced.filter(p => p.status !== 'mastered').map(p => Store.get('vocabularies', p.vocab_id)),
      fresh: fresh.slice(0, left), unitDone: fresh.length === 0, reviewed, reviewNeed, reviewDone: reviewed >= reviewNeed,
      newDone: !left || !fresh.length, day: Store.get('study_days', `${sid}_${t}`)};
  },
  stats(sid, cid) {
    const prog = Q.progress(sid), v = Q.vocab(cid), core = v.filter(x => x.is_core), ok = x => prog.get(x.id)?.status === 'mastered';
    return {core: core.length, coreDone: core.filter(ok).length, all: v.length, done: v.filter(ok).length};
  },
  hard: sid => [...Q.progress(sid).values()].filter(p => p.wrong_count > 0 && Store.get('vocabularies', p.vocab_id)).sort((a, b) => b.wrong_count - a.wrong_count)
    .map(p => ({...p, v: Store.get('vocabularies', p.vocab_id)})),
  addDay(sid, patch) {
    const id = `${sid}_${dayKey()}`, d = Store.get('study_days', id) || {id, student_id: sid, date: dayKey(), quiz_score: 0, quiz_total: 0};
    return Store.put('study_days', {...d, ...patch(d)});
  },
  streak(sid) {
    const have = new Set(Q.days(sid).map(d => d.date)); for (const p of Q.progress(sid).values()) { have.add(p.introduced_at); have.add(p.last_reviewed_at); }
    let k = dayKey(), n = 0; if (!have.has(k)) k = addDays(k, -1);
    while (have.has(k)) { n++; k = addDays(k, -1); }
    return n;
  },
  mistakes(sid) {
    const m = new Map();
    for (const l of Q.logs(sid)) for (const id of l.mistake_tags || []) { const x = m.get(id) || {n: 0, last: l.date}; x.n++; m.set(id, x); }
    return [...m].map(([id, x]) => ({...(Store.get('mistake_tags', id) || {id, label: id, rule: ''}), ...x})).sort((a, b) => b.n - a.n || b.last.localeCompare(a.last));
  },
};

// ---------- Sinh bài tập ----------
const Ex = {
  answer: v => v.example?.match(/\{(.+?)\}/)?.[1] || '',
  gap: (v, fill = '__________') => (v.example || '').replace(/\{.+?\}/, fill),
  // 3 dạng: nối, điền, khoanh. Từ thiếu câu ví dụ chỉ vào bài nối.
  build(words, {match = 10, fill = 8, circle = 8} = {}) {
    const m = pick(words, match), withEx = shuffle(words.filter(v => Ex.answer(v)));
    const used = new Set(), f = [];
    for (const v of withEx) { const a = Ex.answer(v).toLowerCase(); if (f.length < fill && !used.has(a)) { used.add(a); f.push(v); } }
    // Ưu tiên từ chưa dùng ở bài 2 để hai bài không trùng câu
    const rest = [...withEx.filter(v => !f.includes(v)), ...shuffle(f)].slice(0, circle);
    return {
      match: {left: m, right: shuffle(m)},
      fill: {items: f, bank: shuffle(f.map(v => Ex.answer(v).toLowerCase()))},
      circle: rest.map(v => { const a = Ex.answer(v), d = v.distractor || Ex.decoy(v, words); return {v, a, opts: Math.random() < .5 ? [a, d] : [d, a]}; }),
    };
  },
  decoy(v, words) { const pool = [...words, ...Store.all('vocabularies')].filter(x => x.word !== v.word && x.meaning !== v.meaning); return (pool.find(x => x.pos === v.pos && x.group_name !== v.group_name) || pool[0] || {word: '…'}).word; },
  meaningOptions(v, pool) {
    const others = shuffle([...new Map([...pool, ...Store.all('vocabularies')].filter(x => x.id !== v.id && x.meaning !== v.meaning).map(x => [x.meaning, x])).values()]);
    const same = others.filter(x => x.pos === v.pos).slice(0, 2);
    return shuffle([v, ...same, ...others.filter(x => !same.includes(x)).slice(0, 2 - same.length)]);
  },
};

// ---------- Bài nói ----------
const Speech = {
  template: t => t.base_template || Q.settings().templates[t.group_name] || '',
  words: s => (s.match(/[A-Za-z0-9]+(?:['’-][A-Za-z0-9]+)*/g) || []).length,
  syllables(w) { w = w.toLowerCase().replace(/[^a-z]/g, ''); if (w.length < 4) return 1; return (w.replace(/(?:[^laeiouy]es|[^td]ed|[^l]e)$/, m => m[0]).match(/[aeiouy]{1,2}/g) || ['']).length; },
  time(sec) { return sec < 60 ? `${sec} giây` : `${Math.floor(sec / 60)} phút ${sec % 60} giây`; },
};

// ---------- Mã chia sẻ qua link (không cần máy chủ) ----------
const Share = {
  async pack(obj) {
    const s = new Blob([JSON.stringify(obj)]).stream().pipeThrough(new CompressionStream('deflate-raw'));
    const b = new Uint8Array(await new Response(s).arrayBuffer()); let t = ''; for (const x of b) t += String.fromCharCode(x);
    return btoa(t).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  },
  async unpack(code) {
    const t = atob(code.trim().replace(/-/g, '+').replace(/_/g, '/')), b = Uint8Array.from(t, c => c.charCodeAt(0));
    const s = new Blob([b]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
    return JSON.parse(await new Response(s).text());
  },
  // Gia sư → học sinh: hồ sơ đã bỏ ghi chú riêng, lỗi sai, bài tập về nhà và phần học liệu gia sư tự sửa
  forStudent(sid) {
    const {weakness_notes, access_code, ...student} = Store.get('students', sid);
    const logs = Q.logs(sid).slice(0, 30).map(({teacher_note, ...l}) => l);
    const own = {}; for (const t of Store.CONTENT) { const r = Store.stored(t); if (r.length) own[t] = r; }
    const p = [...Q.progress(sid).values()].map(Share.pRow);
    return {k: 'hs', student, logs, p, drafts: Store.all('speech_drafts').filter(d => d.student_id === sid), own};
  },
  // Học sinh → gia sư
  progress(sid) {
    return {k: 'td', sid, name: Store.get('students', sid).full_name,
      p: [...Q.progress(sid).values()].map(Share.pRow),
      d: Q.days(sid).slice(-60).map(d => [d.date, d.quiz_score, d.quiz_total])};
  },
  pRow: p => [p.vocab_id, p.status[0], p.wrong_count, p.box, p.introduced_at, p.due_at, p.last_reviewed_at],
  // Hai máy cùng ghi: giữ bản ôn gần nhất
  mergeProgress(sid, list) {
    const S = {m: 'mastered', l: 'learning', n: 'new'};
    return (list || []).map(([v, s, w, box, i, due, last]) => ({id: `${sid}_${v}`, student_id: sid, vocab_id: v, status: S[s] || 'learning', wrong_count: +w || 0, box: +box || 0, introduced_at: i || '', due_at: due || '', last_reviewed_at: last || ''}))
      .filter(n => { const o = Store.get('student_vocab_progress', n.id); return !o || (n.last_reviewed_at || n.introduced_at) >= (o.last_reviewed_at || o.introduced_at); }).map(n => ['student_vocab_progress', n]);
  },
  async receive(o) {
    if (o?.k === 'hs' && o.student?.id) {
      const rows = [['students', {...Store.get('students', o.student.id), ...o.student}], ...(o.logs || []).map(l => ['lesson_logs', {...Store.get('lesson_logs', l.id), ...l}]), ...Share.mergeProgress(o.student.id, o.p), ...(o.drafts || []).map(d => ['speech_drafts', d])];
      for (const t of Store.CONTENT) for (const r of o.own?.[t] || []) rows.push([t, r]);
      await Store.putMany(rows); return {kind: 'student', id: o.student.id, name: o.student.full_name};
    }
    if (o?.k === 'td' && o.sid) {
      if (!Store.get('students', o.sid)) throw new Error('Không tìm thấy học sinh này trên máy của bạn.');
      await Store.putMany([...Share.mergeProgress(o.sid, o.p),
        ...o.d.map(([date, a, b]) => ['study_days', {id: `${o.sid}_${date}`, student_id: o.sid, date, quiz_score: +a || 0, quiz_total: +b || 0}])]);
      return {kind: 'progress', id: o.sid, name: o.name};
    }
    throw new Error('Mã không đúng định dạng.');
  },
};

// ---------- Thư viện ngoài, chỉ tải khi cần ----------
const LIBS = {
  docx: ['https://cdn.jsdelivr.net/npm/docx@9.5.1/dist/index.iife.js', 'sha384-HWC8sFPgg/WYrr43jIR6e0YIKgPkS3VLdteGgh9MFlUet3xdAVEM8YS69xP4Puse'],
  supabase: ['https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.57.4/dist/umd/supabase.js', 'sha384-sLWJsCmP+Z4Qn+HgF7Hi64Djta4fZMu0fcgi3uUL3GFV/ubx2G86LPOuMf7+ZIyX'],
};
function loadLib(name) {
  return new Promise((ok, no) => {
    if (window[name]) return ok(window[name]);
    const s = document.createElement('script'); [s.src, s.integrity] = LIBS[name]; s.crossOrigin = 'anonymous';
    s.onload = () => ok(window[name]); s.onerror = () => { s.remove(); no(new Error('Không tải được thư viện. Kiểm tra mạng rồi thử lại.')); }; document.head.append(s);
  });
}
