-- EasyEng 10: dán toàn bộ file này vào Supabase → SQL Editor → Run.
-- Chạy lại nhiều lần không mất dữ liệu.
-- Mật khẩu do Supabase Auth giữ, không có bảng nào ở đây lưu mật khẩu.

-- Mỗi tài khoản đăng nhập có một dòng ở đây. Vai trò do quản trị viên quyết định.
create table if not exists public.profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  full_name text not null default '',
  wanted text not null default 'student' check (wanted in ('student','teacher')),
  role text not null default 'pending' check (role in ('pending','student','teacher','admin')),
  locked boolean not null default false,
  must_change boolean not null default true,
  created_at timestamptz not null default now()
);

-- Nhật ký yêu cầu gửi mail, để chặn gửi dồn dập
create table if not exists public.mail_requests (
  id bigint generated always as identity primary key,
  email text not null, ip text not null, at timestamptz not null default now()
);
create index if not exists mail_requests_at on public.mail_requests(at);

create table if not exists public.students (
  teacher_id uuid not null references auth.users(id) on delete cascade,
  id text not null,
  full_name text not null, grade text, school text, level text, goal text,
  current_unit_id text, speaking_theme text, weakness_notes text,
  updated_at timestamptz not null default now(),
  primary key (teacher_id, id)
);

-- Tài khoản học sinh nào gắn với hồ sơ nào của giáo viên nào
create table if not exists public.student_access (
  user_id uuid primary key references auth.users(id) on delete cascade,
  teacher_id uuid not null, student_id text not null,
  created_at timestamptz not null default now(),
  unique (teacher_id, student_id),
  foreign key (teacher_id, student_id) references public.students(teacher_id, id) on delete cascade
);

-- Học liệu: chỉ chứa phần gia sư thêm, sửa, xoá so với bộ có sẵn trong mã nguồn
create table if not exists public.collections (
  teacher_id uuid not null references auth.users(id) on delete cascade, id text not null,
  semester int, order_index int, title text, topic text, type text, grammar_focus text, covers jsonb,
  deleted boolean not null default false, primary key (teacher_id, id));
create table if not exists public.vocabularies (
  teacher_id uuid not null references auth.users(id) on delete cascade, id text not null,
  collection_id text, group_name text, word text, pos text, ipa text, meaning text, memory_tip text,
  is_core boolean, example text, distractor text, exam_location text, sort int,
  deleted boolean not null default false, primary key (teacher_id, id));
create table if not exists public.grammar_questions (
  teacher_id uuid not null references auth.users(id) on delete cascade, id text not null,
  collection_id text, sentence text, options jsonb, explain text,
  deleted boolean not null default false, primary key (teacher_id, id));
create table if not exists public.speaking_topics (
  teacher_id uuid not null references auth.users(id) on delete cascade, id text not null,
  collection_id text, group_name text, topic_number int, title text, title_en text, subject text, base_template text,
  deleted boolean not null default false, primary key (teacher_id, id));
create table if not exists public.speaking_questions (
  teacher_id uuid not null references auth.users(id) on delete cascade, id text not null,
  topic_id text, question_text text, difficulty text check (difficulty in ('easy','hard')), sample_answer text,
  deleted boolean not null default false, primary key (teacher_id, id));
create table if not exists public.mistake_tags (
  teacher_id uuid not null references auth.users(id) on delete cascade, id text not null,
  collection_id text, label text, rule text, wrong text, "right" text,
  deleted boolean not null default false, primary key (teacher_id, id));
create table if not exists public.settings (
  teacher_id uuid not null references auth.users(id) on delete cascade, id text not null,
  templates jsonb, swaps jsonb,
  deleted boolean not null default false, primary key (teacher_id, id));

-- Dữ liệu của từng học sinh
create table if not exists public.lesson_logs (
  teacher_id uuid not null, id text not null, student_id text not null,
  date text, collection_id text, vocab_tested int, vocab_correct int, quick_test_score numeric(4,2),
  mistake_tags jsonb, homework text, praise text, teacher_note text,
  primary key (teacher_id, id), foreign key (teacher_id, student_id) references public.students(teacher_id, id) on delete cascade);
create table if not exists public.student_vocab_progress (
  teacher_id uuid not null, id text not null, student_id text not null,
  vocab_id text not null, status text not null check (status in ('new','learning','mastered')),
  wrong_count int not null default 0, box int not null default 0, introduced_at text, due_at text, last_reviewed_at text,
  primary key (teacher_id, id), foreign key (teacher_id, student_id) references public.students(teacher_id, id) on delete cascade);
create table if not exists public.study_days (
  teacher_id uuid not null, id text not null, student_id text not null,
  date text not null, quiz_score int not null default 0, quiz_total int not null default 0,
  primary key (teacher_id, id), foreign key (teacher_id, student_id) references public.students(teacher_id, id) on delete cascade);
create table if not exists public.speech_drafts (
  teacher_id uuid not null, id text not null, student_id text not null,
  title text, body text, hard_words jsonb, updated_on text,
  primary key (teacher_id, id), foreign key (teacher_id, student_id) references public.students(teacher_id, id) on delete cascade);

-- ---------- Hàm kiểm tra quyền ----------
create or replace function public.my_role() returns text
language sql stable security definer set search_path = '' as $$
  select case when locked then 'locked' else role end from public.profiles where user_id = (select auth.uid());
$$;
create or replace function public.is_teacher() returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce(public.my_role() in ('teacher','admin'), false);
$$;
create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce(public.my_role() = 'admin', false);
$$;
create or replace function public.my_student(t uuid, s text) returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce(public.my_role() = 'student', false)
     and exists (select 1 from public.student_access where user_id = (select auth.uid()) and teacher_id = t and student_id = s);
$$;

-- Thông tin tài khoản đang đăng nhập
create or replace function public.me() returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('email', p.email, 'full_name', p.full_name, 'role', public.my_role(), 'must_change', p.must_change)
  from public.profiles p where p.user_id = auth.uid();
$$;
create or replace function public.password_changed() returns void
language sql security definer set search_path = '' as $$
  update public.profiles set must_change = false where user_id = auth.uid();
$$;
-- Giáo viên xem hồ sơ nào của mình đã có tài khoản
create or replace function public.linked_accounts() returns jsonb
language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('student_id', a.student_id, 'email', p.email)), '[]')
  from public.student_access a join public.profiles p using (user_id)
  where a.teacher_id = auth.uid() and public.is_teacher();
$$;

-- ---------- Quản trị tài khoản (chỉ admin gọi được) ----------
create or replace function public.admin_accounts() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'Chỉ quản trị viên dùng được.'; end if;
  return jsonb_build_object(
    'accounts', (select coalesce(jsonb_agg(jsonb_build_object('id', p.user_id, 'email', p.email, 'full_name', p.full_name, 'wanted', p.wanted, 'role', p.role,
        'locked', p.locked, 'created_at', p.created_at, 'signed_in', u.last_sign_in_at is not null, 'teacher_id', a.teacher_id, 'student_id', a.student_id,
        'students', (select count(*) from public.student_access x where x.teacher_id = p.user_id)) order by p.created_at desc), '[]')
      from public.profiles p join auth.users u on u.id = p.user_id left join public.student_access a on a.user_id = p.user_id),
    'records', (select coalesce(jsonb_agg(jsonb_build_object('teacher_id', s.teacher_id, 'id', s.id, 'full_name', s.full_name, 'grade', s.grade) order by s.full_name), '[]')
      from public.students s where not exists (select 1 from public.student_access a where a.teacher_id = s.teacher_id and a.student_id = s.id)));
end $$;

-- Đặt vai trò. Với học sinh: gắn vào giáo viên, dùng hồ sơ có sẵn (record) hoặc tạo hồ sơ mới.
create or replace function public.admin_set_role(target uuid, new_role text, teacher uuid default null, record text default null) returns void
language plpgsql security definer set search_path = '' as $$
declare p record; rid text;
begin
  if not public.is_admin() then raise exception 'Chỉ quản trị viên dùng được.'; end if;
  select * into p from public.profiles where user_id = target for update;
  if not found then raise exception 'Không tìm thấy tài khoản.'; end if;
  if p.role = 'admin' then raise exception 'Không đổi được vai trò của quản trị viên.'; end if;
  if new_role is null or new_role not in ('pending','student','teacher') then raise exception 'Vai trò không hợp lệ.'; end if;
  if new_role <> 'teacher' and exists (select 1 from public.student_access where teacher_id = target) then
    raise exception 'Giáo viên này đang có học sinh. Hãy chuyển các em sang giáo viên khác trước.';
  end if;
  if new_role = 'student' then
    if not exists (select 1 from public.profiles where user_id = teacher and role in ('teacher','admin')) then raise exception 'Hãy chọn giáo viên cho học sinh này.'; end if;
    if record is null then
      select student_id into rid from public.student_access where user_id = target and teacher_id = teacher;
      if rid is null then
        rid := 's' || replace(gen_random_uuid()::text, '-', '');
        insert into public.students(teacher_id, id, full_name, current_unit_id, speaking_theme) values (teacher, rid, coalesce(nullif(p.full_name, ''), p.email), 'u1', 'Âm nhạc & Thư giãn');
      end if;
    else
      if not exists (select 1 from public.students where teacher_id = teacher and id = record) then raise exception 'Không tìm thấy hồ sơ học sinh.'; end if;
      if exists (select 1 from public.student_access where teacher_id = teacher and student_id = record and user_id <> target) then raise exception 'Hồ sơ này đã gắn với tài khoản khác.'; end if;
      rid := record;
    end if;
    insert into public.student_access(user_id, teacher_id, student_id) values (target, teacher, rid)
      on conflict (user_id) do update set teacher_id = excluded.teacher_id, student_id = excluded.student_id;
  else
    delete from public.student_access where user_id = target;
  end if;
  update public.profiles set role = new_role where user_id = target;
end $$;

create or replace function public.admin_lock(target uuid, on_off boolean) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'Chỉ quản trị viên dùng được.'; end if;
  update public.profiles set locked = on_off where user_id = target and role <> 'admin';
  if not found then raise exception 'Không khoá được tài khoản này.'; end if;
end $$;

-- Xoá tài khoản. Hồ sơ học sinh vẫn ở lại với giáo viên; xoá giáo viên thì mất dữ liệu của giáo viên đó.
create or replace function public.admin_delete(target uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'Chỉ quản trị viên dùng được.'; end if;
  if exists (select 1 from public.profiles where user_id = target and role = 'admin') then raise exception 'Không xoá được quản trị viên.'; end if;
  if exists (select 1 from public.student_access where teacher_id = target) then raise exception 'Giáo viên này đang có học sinh. Hãy chuyển các em sang giáo viên khác trước.'; end if;
  delete from auth.users where id = target;
end $$;

-- ---------- Chỉ hàm máy chủ "account" gọi được ----------
-- Trả về 'ok' nếu còn được gửi mail, ngược lại là lý do
create or replace function public.mail_gate(p_email text, p_ip text) returns text
language plpgsql security definer set search_path = '' as $$
begin
  lock table public.mail_requests in share row exclusive mode;
  delete from public.mail_requests where at < now() - interval '2 days';
  if exists (select 1 from public.mail_requests where email = p_email and at > now() - interval '2 minutes') then return 'wait'; end if;
  if (select count(*) from public.mail_requests where email = p_email and at > now() - interval '1 day') >= 5 then return 'email'; end if;
  if (select count(*) from public.mail_requests where ip = p_ip and at > now() - interval '1 hour') >= 20 then return 'ip'; end if;
  if (select count(*) from public.mail_requests where at > now() - interval '1 day') >= 200 then return 'full'; end if;
  insert into public.mail_requests(email, ip) values (p_email, p_ip);
  return 'ok';
end $$;
create or replace function public.add_profile(p_user uuid, p_email text, p_name text, p_wanted text, p_admin boolean) returns void
language sql security definer set search_path = '' as $$
  insert into public.profiles(user_id, email, full_name, wanted, role)
  values (p_user, p_email, p_name, p_wanted, case when p_admin then 'admin' else 'pending' end);
$$;

-- Học sinh không đọc thẳng bảng students và lesson_logs, vì trong đó có ghi chú riêng của gia sư.
-- Hàm này trả về đúng phần em được xem.
create or replace function public.student_bundle() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare a record; r jsonb;
begin
  select teacher_id, student_id into a from public.student_access where user_id = auth.uid();
  if not found or not public.my_student(a.teacher_id, a.student_id) then return null; end if;
  select jsonb_build_object(
    'teacher_id', a.teacher_id,
    'student', (select to_jsonb(x) - 'weakness_notes' - 'teacher_id' from public.students x where x.teacher_id = a.teacher_id and x.id = a.student_id),
    'lesson_logs', (select coalesce(jsonb_agg(to_jsonb(x) - 'teacher_note' - 'teacher_id'), '[]') from public.lesson_logs x where x.teacher_id = a.teacher_id and x.student_id = a.student_id),
    'student_vocab_progress', (select coalesce(jsonb_agg(to_jsonb(x) - 'teacher_id'), '[]') from public.student_vocab_progress x where x.teacher_id = a.teacher_id and x.student_id = a.student_id),
    'study_days', (select coalesce(jsonb_agg(to_jsonb(x) - 'teacher_id'), '[]') from public.study_days x where x.teacher_id = a.teacher_id and x.student_id = a.student_id),
    'speech_drafts', (select coalesce(jsonb_agg(to_jsonb(x) - 'teacher_id'), '[]') from public.speech_drafts x where x.teacher_id = a.teacher_id and x.student_id = a.student_id),
    'collections', (select coalesce(jsonb_agg(to_jsonb(x) - 'teacher_id'), '[]') from public.collections x where x.teacher_id = a.teacher_id),
    'vocabularies', (select coalesce(jsonb_agg(to_jsonb(x) - 'teacher_id'), '[]') from public.vocabularies x where x.teacher_id = a.teacher_id),
    'grammar_questions', (select coalesce(jsonb_agg(to_jsonb(x) - 'teacher_id'), '[]') from public.grammar_questions x where x.teacher_id = a.teacher_id),
    'speaking_topics', (select coalesce(jsonb_agg(to_jsonb(x) - 'teacher_id'), '[]') from public.speaking_topics x where x.teacher_id = a.teacher_id),
    'speaking_questions', (select coalesce(jsonb_agg(to_jsonb(x) - 'teacher_id'), '[]') from public.speaking_questions x where x.teacher_id = a.teacher_id),
    'mistake_tags', (select coalesce(jsonb_agg(to_jsonb(x) - 'teacher_id'), '[]') from public.mistake_tags x where x.teacher_id = a.teacher_id),
    'settings', (select coalesce(jsonb_agg(to_jsonb(x) - 'teacher_id'), '[]') from public.settings x where x.teacher_id = a.teacher_id)
  ) into r;
  return r;
end $$;

-- ---------- Phân quyền từng dòng (RLS) ----------
alter table public.profiles enable row level security;
alter table public.mail_requests enable row level security;
alter table public.student_access enable row level security;
do $$
declare t text;
begin
  foreach t in array array['students','collections','vocabularies','grammar_questions','speaking_topics','speaking_questions','mistake_tags','settings','lesson_logs','student_vocab_progress','study_days','speech_drafts'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists teacher_all on public.%I', t);
    execute format('create policy teacher_all on public.%I for all to authenticated using (teacher_id = (select auth.uid()) and (select public.is_teacher())) with check (teacher_id = (select auth.uid()) and (select public.is_teacher()))', t);
    execute format('revoke all on public.%I from anon', t);
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
  end loop;
  -- Học sinh chỉ ghi được tiến độ và ngày học của chính mình, không xoá được
  foreach t in array array['student_vocab_progress','study_days'] loop
    execute format('drop policy if exists student_read on public.%I', t);
    execute format('drop policy if exists student_add on public.%I', t);
    execute format('drop policy if exists student_edit on public.%I', t);
    execute format('create policy student_read on public.%I for select to authenticated using (public.my_student(teacher_id, student_id))', t);
    execute format('create policy student_add on public.%I for insert to authenticated with check (public.my_student(teacher_id, student_id))', t);
    execute format('create policy student_edit on public.%I for update to authenticated using (public.my_student(teacher_id, student_id)) with check (public.my_student(teacher_id, student_id))', t);
  end loop;
end $$;
revoke all on public.profiles, public.student_access, public.mail_requests from anon, authenticated;

do $$
declare f text;
begin
  foreach f in array array['my_role()','is_teacher()','is_admin()','my_student(uuid,text)','me()','password_changed()','linked_accounts()','student_bundle()',
    'admin_accounts()','admin_set_role(uuid,text,uuid,text)','admin_lock(uuid,boolean)','admin_delete(uuid)'] loop
    execute 'revoke execute on function public.' || f || ' from public, anon';
    execute 'grant execute on function public.' || f || ' to authenticated';
  end loop;
  foreach f in array array['mail_gate(text,text)','add_profile(uuid,text,text,text,boolean)'] loop
    execute 'revoke execute on function public.' || f || ' from public, anon, authenticated';
    execute 'grant execute on function public.' || f || ' to service_role';
  end loop;
end $$;
