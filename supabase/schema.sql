-- EasyEng 10: dán toàn bộ file này vào Supabase → SQL Editor → Run.
-- Chạy lại nhiều lần không mất dữ liệu.
-- Mật khẩu do Supabase Auth giữ, không có bảng nào ở đây lưu mật khẩu.

create table if not exists public.teachers (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.students (
  teacher_id uuid not null references auth.users(id) on delete cascade,
  id text not null,
  full_name text not null, grade text, school text, level text, goal text,
  current_unit_id text, speaking_theme text, weakness_notes text,
  access_code text unique check (length(access_code) >= 8),
  updated_at timestamptz not null default now(),
  primary key (teacher_id, id)
);

-- Máy nào (tài khoản ẩn danh nào) được vào hồ sơ học sinh nào
create table if not exists public.student_access (
  user_id uuid primary key references auth.users(id) on delete cascade,
  teacher_id uuid not null, student_id text not null,
  created_at timestamptz not null default now(),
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
create or replace function public.is_teacher() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.teachers where user_id = (select auth.uid()));
$$;

-- Tài khoản email đầu tiên trở thành gia sư. Muốn thêm gia sư khác: insert vào bảng teachers.
create or replace function public.become_teacher() returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null or coalesce((auth.jwt() ->> 'is_anonymous')::boolean, false) then return false; end if;
  lock table public.teachers in share row exclusive mode;
  insert into public.teachers(user_id) select auth.uid() where not exists (select 1 from public.teachers);
  return exists (select 1 from public.teachers where user_id = auth.uid());
end $$;

create or replace function public.my_student(t uuid, s text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.student_access where user_id = (select auth.uid()) and teacher_id = t and student_id = s);
$$;

create or replace function public.claim_student(code text) returns boolean
language plpgsql security definer set search_path = '' as $$
declare s record;
begin
  if auth.uid() is null or not coalesce((auth.jwt() ->> 'is_anonymous')::boolean, false) then return false; end if;
  select teacher_id, id into s from public.students
    where access_code = upper(regexp_replace(code, '[^A-Za-z0-9]', '', 'g'));
  if not found then return false; end if;
  insert into public.student_access(user_id, teacher_id, student_id) values (auth.uid(), s.teacher_id, s.id)
    on conflict (user_id) do update set teacher_id = excluded.teacher_id, student_id = excluded.student_id;
  return true;
end $$;

-- Đổi mã thì các máy cũ mất quyền
create or replace function public.revoke_old_devices() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.access_code is distinct from old.access_code then
    delete from public.student_access where teacher_id = new.teacher_id and student_id = new.id;
  end if;
  return new;
end $$;
drop trigger if exists students_code_changed on public.students;
create trigger students_code_changed after update on public.students for each row execute function public.revoke_old_devices();

-- Học sinh không đọc thẳng bảng students và lesson_logs, vì trong đó có ghi chú riêng của gia sư.
-- Hàm này trả về đúng phần em được xem.
create or replace function public.student_bundle() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare a record; r jsonb;
begin
  select teacher_id, student_id into a from public.student_access where user_id = auth.uid();
  if not found then return null; end if;
  select jsonb_build_object(
    'teacher_id', a.teacher_id,
    'student', (select to_jsonb(x) - 'weakness_notes' - 'access_code' - 'teacher_id' from public.students x where x.teacher_id = a.teacher_id and x.id = a.student_id),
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
alter table public.teachers enable row level security;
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
revoke all on public.teachers, public.student_access from anon, authenticated;

revoke execute on function public.is_teacher(), public.become_teacher(), public.my_student(uuid, text), public.claim_student(text), public.student_bundle(), public.revoke_old_devices() from public, anon;
grant execute on function public.is_teacher(), public.become_teacher(), public.my_student(uuid, text), public.claim_student(text), public.student_bundle() to authenticated;
