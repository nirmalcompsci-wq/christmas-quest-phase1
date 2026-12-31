create table if not exists public.game_state (id text primary key, data jsonb not null default '{}'::jsonb, updated_at timestamptz not null default now());
alter table public.game_state enable row level security;
revoke all on public.game_state from anon, authenticated;
insert into public.game_state(id,data) values ('main','{"players":{"MCU":[],"HP":[]},"locations":[],"questions":{"MCU":[],"HP":[]},"scores":{"MCU":0,"HP":0},"turns":{"MCU":0,"HP":0},"collections":[],"settings":{"radiusMeters":15,"maxAccuracyMeters":5,"requiredReadings":3}}'::jsonb) on conflict(id) do nothing;
