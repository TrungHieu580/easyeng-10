// Kho dữ liệu: giữ mọi thứ trong bộ nhớ, ghi xuống localStorage hoặc Supabase.
// Học liệu có sẵn nằm trong data/*.js; kho chỉ lưu phần gia sư thêm, sửa, xoá.
const COLS = {
  collections: ['semester','order_index','title','topic','type','grammar_focus','covers'],
  vocabularies: ['collection_id','group_name','word','pos','ipa','meaning','memory_tip','is_core','example','distractor','exam_location','sort'],
  grammar_questions: ['collection_id','sentence','options','explain'],
  speaking_topics: ['collection_id','group_name','topic_number','title','title_en','subject','base_template'],
  speaking_questions: ['topic_id','question_text','difficulty','sample_answer'],
  mistake_tags: ['collection_id','label','rule','wrong','right'],
  settings: ['templates','swaps'],
  students: ['full_name','grade','school','level','goal','current_unit_id','speaking_theme','weakness_notes','access_code'],
  lesson_logs: ['student_id','date','collection_id','vocab_tested','vocab_correct','quick_test_score','mistake_tags','homework','praise','teacher_note'],
  student_vocab_progress: ['student_id','vocab_id','status','wrong_count','box','introduced_at','due_at','last_reviewed_at'],
  study_days: ['student_id','date','quiz_score','quiz_total'],
  speech_drafts: ['student_id','title','body','hard_words','updated_on'],
};
const Store = {
  CONTENT: ['collections','vocabularies','grammar_questions','speaking_topics','speaking_questions','mistake_tags','settings'],
  STUDENT_WRITES: ['student_vocab_progress','study_days'],
  mode: 'local', user: null, role: null, teacherId: null, preview: false, sb: null, onError: () => {},
  mem: {}, cache: {},
  KEY: 'easyeng10_v1',

  reset() { this.mem = Object.fromEntries(Object.keys(COLS).map(t => [t, {}])); this.cache = {}; },
  seedMap(t) { return (this._seed ||= {})[t] ||= Object.fromEntries((SEED[t] || []).map(r => [r.id, r])); },
  stored(t) { return Object.values(this.mem[t]); },
  all(t) { return [...(this.cache[t] ||= Object.values({...this.seedMap(t), ...this.mem[t]}).filter(r => !r.deleted))]; },
  get(t, id) { const r = this.mem[t][id] || this.seedMap(t)[id]; return r && !r.deleted ? r : null; },

  async put(t, row) { return this.putMany([[t, row]]); },
  async putMany(rows) {
    for (const [t, r] of rows) { this.mem[t][r.id] = r; this.cache[t] = null; }
    if (this.preview) return;
    await this.write(rows);
  },
  async del(t, id) {
    const seed = this.seedMap(t)[id];
    if (seed) return this.put(t, {...seed, ...this.mem[t][id], deleted: true});
    const row = this.mem[t][id]; delete this.mem[t][id]; this.cache[t] = null;
    const cascade = t === 'students' ? ['lesson_logs','student_vocab_progress','study_days','speech_drafts'] : [];
    for (const c of cascade) { for (const k in this.mem[c]) if (this.mem[c][k].student_id === id) delete this.mem[c][k]; this.cache[c] = null; }
    if (this.preview) return row;
    if (this.sb) await this.remote(() => this.sb.from(t).delete().eq('teacher_id', this.teacherId).eq('id', id));
    else this.saveLocal();
    return row;
  },
  async restore(t, id) { const seed = this.seedMap(t)[id]; if (seed && this.mem[t][id]) return this.put(t, {...this.mem[t][id], deleted: false}); },

  // ----- lưu trên trình duyệt -----
  saveLocal() {
    try { localStorage.setItem(this.KEY, JSON.stringify(this.mem)); }
    catch (e) { this.onError('Trình duyệt không cho lưu dữ liệu. Hãy tắt chế độ ẩn danh hoặc giải phóng bộ nhớ.'); }
  },
  loadLocal() {
    this.reset();
    try { const d = JSON.parse(localStorage.getItem(this.KEY) || '{}'); for (const t in this.mem) if (d[t]) this.mem[t] = d[t]; } catch (e) {}
  },
  async write(rows) {
    if (!this.sb) return this.saveLocal();
    const by = {}; for (const [t, r] of rows) (by[t] ||= []).push(r);
    for (const t in by) {
      const body = by[t].map(r => { const o = {teacher_id: this.teacherId, id: r.id}; for (const c of COLS[t]) o[c] = r[c] === undefined || (r[c] === '' && c === 'quick_test_score') ? null : r[c]; if (this.CONTENT.includes(t)) o.deleted = !!r.deleted; return o; });
      for (let i = 0; i < body.length; i += 200) await this.remote(() => this.sb.from(t).upsert(body.slice(i, i + 200), {onConflict: 'teacher_id,id'}));
    }
  },
  async remote(fn) {
    let res; for (let k = 0; k < 3; k++) { try { res = await fn(); } catch (e) { res = {error: e}; } if (!res.error || res.error.code) break; await new Promise(r => setTimeout(r, 600 * (k + 1))); }
    if (res.error) { console.error(res.error); this.onError('Chưa lưu được lên máy chủ. Kiểm tra mạng rồi thử lại.'); throw new Error(res.error.message || 'Lỗi mạng'); }
    return res.data;
  },

  // ----- Supabase -----
  async init() {
    this.reset(); const c = window.EASYENG || {};
    if (!c.SUPABASE_URL || !c.SUPABASE_KEY) { this.loadLocal(); return; }
    this.mode = 'cloud';
    await loadLib('supabase');
    this.sb = window.supabase.createClient(c.SUPABASE_URL, c.SUPABASE_KEY);
    const {data} = await this.sb.auth.getSession();
    if (data.session) await this.open(data.session.user);
  },
  async open(user) {
    this.user = user; this.reset();
    if (user.is_anonymous) {
      const b = await this.remote(() => this.sb.rpc('student_bundle'));
      if (!b) { this.role = null; return; }
      this.role = 'student'; this.teacherId = b.teacher_id; this.studentId = b.student.id;
      for (const t in this.mem) for (const r of (t === 'students' ? [b.student] : b[t] || [])) this.mem[t][r.id] = r;
    } else {
      const ok = await this.remote(() => this.sb.rpc('become_teacher'));
      if (!ok) { await this.sb.auth.signOut(); throw new Error('Tài khoản này chưa được cấp quyền gia sư.'); }
      this.role = 'teacher'; this.teacherId = user.id;
      await Promise.all(Object.keys(COLS).map(async t => {
        for (let from = 0; ; from += 1000) {
          const rows = await this.remote(() => this.sb.from(t).select('*').order('id').range(from, from + 999));
          for (const r of rows) this.mem[t][r.id] = r;
          if (rows.length < 1000) break;
        }
      }));
    }
  },
  async teacherAuth(email, password, isNew) {
    const {data, error} = await (isNew ? this.sb.auth.signUp({email, password}) : this.sb.auth.signInWithPassword({email, password}));
    if (error) throw new Error({invalid_credentials: 'Email hoặc mật khẩu chưa đúng.', user_already_exists: 'Email này đã có tài khoản. Hãy chọn Đăng nhập.', weak_password: 'Mật khẩu cần ít nhất 6 ký tự.', email_not_confirmed: 'Hãy mở email và bấm link xác nhận trước.'}[error.code] || error.message);
    if (!data.session) throw new Error('Đã tạo tài khoản. Mở email và bấm link xác nhận, sau đó quay lại đăng nhập.');
    await this.open(data.user);
  },
  async studentAuth(code) {
    let {data: {session}} = await this.sb.auth.getSession();
    if (!session) { const r = await this.sb.auth.signInAnonymously(); if (r.error) throw new Error('Máy chủ chưa bật đăng nhập ẩn danh cho học sinh.'); session = r.data.session; }
    const ok = await this.remote(() => this.sb.rpc('claim_student', {code}));
    if (!ok) throw new Error('Mã chưa đúng. Hãy hỏi lại gia sư.');
    await this.open(session.user);
  },
  async signOut() { if (this.sb) await this.sb.auth.signOut(); this.user = this.role = null; this.reset(); },
  async refresh() { if (this.sb && this.user && !this.preview) await this.open(this.user); },
};
