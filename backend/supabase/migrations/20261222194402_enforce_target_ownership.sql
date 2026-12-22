-- Preserve pre-auth targets outside the Data API until their owner signs up.
create schema if not exists private;
create table private.unclaimed_trade_targets as
  select * from public.trade_targets where owner_id is null;
revoke all on private.unclaimed_trade_targets from public, anon, authenticated, service_role;
delete from public.trade_targets where owner_id is null;

drop policy "Users manage their own targets" on public.trade_targets;
alter table public.trade_targets rename column owner_id to user_id;
alter table public.trade_targets alter column user_id set not null;

create policy "Read own targets" on public.trade_targets for select to authenticated
  using (user_id = (select auth.uid()));
create policy "Add own targets" on public.trade_targets for insert to authenticated
  with check (user_id = (select auth.uid()));
create policy "Edit own targets" on public.trade_targets for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "Remove own targets" on public.trade_targets for delete to authenticated
  using (user_id = (select auth.uid()));
