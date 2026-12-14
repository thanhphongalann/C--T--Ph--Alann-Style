-- =====================================================================
-- Cờ Tỷ Phú Alann Style — Supabase PostgreSQL Schema
-- Dán toàn bộ đoạn SQL này vào Supabase Dashboard -> SQL Editor -> Run
-- =====================================================================

-- 1. Bảng lưu trạng thái phòng & ván đấu hiện tại (hỗ trợ khôi phục khi restart)
create table if not exists public.rooms (
  code text primary key,
  status text not null check (status in ('lobby', 'playing', 'finished')),
  state jsonb not null,
  decks jsonb not null,
  token_map jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create index if not exists idx_rooms_updated_at
  on public.rooms (updated_at desc);

-- 2. Bảng lưu lịch sử các trận đấu đã hoàn thành
create table if not exists public.match_history (
  id text primary key,
  room_code text not null,
  winner_id text not null,
  winner_name text not null,
  win_condition text not null,
  win_title text not null,
  win_summary text not null,
  total_turns integer not null default 0,
  duration_seconds integer not null default 0,
  built_landmarks_count integer not null default 0,
  rankings jsonb not null default '[]'::jsonb,
  finished_at timestamptz not null default now()
);

create index if not exists idx_match_history_finished_at
  on public.match_history (finished_at desc);

-- 3. Bảng thống kê & xếp hạng người chơi
create table if not exists public.player_stats (
  player_key text primary key,
  display_name text not null,
  avatar text not null default '🧭',
  character jsonb,
  games_played integer not null default 0,
  wins integer not null default 0,
  total_landmarks_built integer not null default 0,
  best_net_worth integer not null default 0,
  last_played_at timestamptz not null default now()
);

create index if not exists idx_player_stats_leaderboard
  on public.player_stats (wins desc, best_net_worth desc);

-- 4. Bảng tài khoản & cấu hình nhân vật tùy chỉnh (10 lựa chọn / bộ phận)
create table if not exists public.accounts (
  username text primary key,
  display_name text not null,
  password_hash text not null,
  character jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_accounts_updated_at
  on public.accounts (updated_at desc);

-- Ghi chú bảo mật:
-- Backend server uses SUPABASE_SECRET_KEY (legacy SUPABASE_SERVICE_ROLE_KEY also works).
-- Service Role tự bỏ qua RLS nên không cần mở policy công khai cho anon.
-- Nếu bạn tạm dùng SUPABASE_ANON_KEY để test nhanh, có thể bật các policy bên dưới:
--
-- alter table public.rooms enable row level security;
-- create policy "allow_all_rooms" on public.rooms for all using (true) with check (true);
-- alter table public.match_history enable row level security;
-- create policy "allow_all_matches" on public.match_history for all using (true) with check (true);
-- alter table public.player_stats enable row level security;
-- create policy "allow_all_stats" on public.player_stats for all using (true) with check (true);
-- alter table public.accounts enable row level security;
-- create policy "allow_all_accounts" on public.accounts for all using (true) with check (true);
