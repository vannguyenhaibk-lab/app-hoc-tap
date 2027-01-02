-- 1. Bảng nhiệm vụ phụ huynh theo ngày & hồ sơ bé
create table if not exists public.htv_parent_missions (
  id bigserial primary key,
  family_code text not null,
  mission_date date not null,
  scope_key text not null,
  missions jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now(),
  constraint htv_parent_missions_unique unique (family_code, mission_date, scope_key)
);

create index if not exists idx_htv_parent_missions_lookup
  on public.htv_parent_missions (family_code, mission_date);

-- 2. (Tuỳ chọn) Bảng đồng bộ toàn bộ hồ sơ bé, nhiệm vụ, TKB, quà đổi sao
create table if not exists public.htv_family_state (
  family_code text primary key,
  payload jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- 3. RLS cơ bản (nếu app dùng anon key trực tiếp; bản thật nên siết theo auth/mã gia đình)
alter table public.htv_parent_missions enable row level security;
alter table public.htv_family_state enable row level security;

drop policy if exists "htv_parent_missions_all_anon" on public.htv_parent_missions;
create policy "htv_parent_missions_all_anon"
  on public.htv_parent_missions
  for all
  to anon, authenticated
  using (true)
  with check (true);

drop policy if exists "htv_family_state_all_anon" on public.htv_family_state;
create policy "htv_family_state_all_anon"
  on public.htv_family_state
  for all
  to anon, authenticated
  using (true)
  with check (true);
