-- Leave the original shared rows unassigned until the owner confirms their account.
alter table public.trade_targets
  add column owner_id uuid references auth.users(id) on delete cascade;
alter table public.trade_targets alter column owner_id set default auth.uid();
create index trade_targets_owner_idx on public.trade_targets (owner_id);

alter table public.trade_targets enable row level security;
drop policy "Read public trade board" on public.trade_targets;
revoke all on public.trade_targets from public, anon, authenticated, service_role;
grant select, delete on public.trade_targets to authenticated;
grant insert (mlb_player_id, player_name, current_team, position, notes, priority, status)
  on public.trade_targets to authenticated;
grant update (current_team, position, notes, priority, status)
  on public.trade_targets to authenticated;

create policy "Users manage their own targets"
on public.trade_targets for all to authenticated
using (owner_id = (select auth.uid()))
with check (owner_id = (select auth.uid()));
