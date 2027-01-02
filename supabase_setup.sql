-- 1. Bảng đồng bộ gia đình
create table if not exists public.family_sync (
  family_code text primary key,
  kids jsonb not null default '[]'::jsonb,
  tasks jsonb not null default '[]'::jsonb,
  timetable jsonb not null default '[]'::jsonb,
  updated_at bigint not null default 0
);

alter table public.family_sync
add column if not exists timetable jsonb not null default '[]'::jsonb;

alter table public.family_sync enable row level security;

drop policy if exists "family_sync_anon_all" on public.family_sync;
create policy "family_sync_anon_all"
on public.family_sync
for all
to anon
using (true)
with check (true);

-- 2. Ngân hàng câu hỏi do AI sinh/đánh giá độ khó
create table if not exists public.quiz_questions (
  id text primary key,
  grade int not null check (grade between 1 and 12),
  subject text not null,
  lesson_key text not null default 'general',
  difficulty text not null check (difficulty in ('easy', 'medium', 'hard', 'expert')),
  question text not null,
  options jsonb not null,
  answer_index int not null check (answer_index between 0 and 3),
  explanation text not null default '',
  created_at timestamptz not null default now()
);

alter table public.quiz_questions enable row level security;

drop policy if exists "quiz_questions_anon_read" on public.quiz_questions;
create policy "quiz_questions_anon_read"
on public.quiz_questions
for select
to anon
using (true);
