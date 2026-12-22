create type public.trade_target_status as enum (
  'watching', 'contacted', 'offer_made', 'acquired', 'passed'
);

create table public.trade_targets (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  mlb_player_id integer,
  player_name text not null,
  current_team text not null,
  position text not null,
  notes text,
  priority integer not null default 3 check (priority between 1 and 5),
  status public.trade_target_status not null default 'watching'
);

alter table public.trade_targets enable row level security;
revoke all on public.trade_targets from anon, authenticated;
grant select on public.trade_targets to anon;
create policy "Read public trade board" on public.trade_targets
  for select to anon using (true);
