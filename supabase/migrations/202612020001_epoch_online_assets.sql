-- Apply once to a dedicated, empty DEV Supabase project first.
-- Auth manages credentials. Browsers can only SELECT their own server assets.
begin;
create schema if not exists epoch_private;
revoke all on schema epoch_private from public, anon, authenticated;

create table public.epoch_wallets (
 owner_id uuid primary key references auth.users(id) on delete cascade,
 currency bigint not null default 0 check(currency between 0 and 9007199254740991)
);
create table public.epoch_assets (
 owner_id uuid not null references public.epoch_wallets(owner_id) on delete cascade,
 item_id text not null check(item_id ~ '^item\.[a-z0-9][a-z0-9_-]{0,79}$'),
 quantity bigint not null check(quantity between 1 and 9007199254740991),
 primary key(owner_id,item_id)
);
alter table public.epoch_wallets enable row level security;
alter table public.epoch_assets enable row level security;
revoke all on public.epoch_wallets, public.epoch_assets from public, anon, authenticated;
grant select on public.epoch_wallets, public.epoch_assets to authenticated;
create policy epoch_read_own_wallet on public.epoch_wallets for select to authenticated using ((select auth.uid())=owner_id);
create policy epoch_read_own_assets on public.epoch_assets for select to authenticated using ((select auth.uid())=owner_id);

create function epoch_private.provision_wallet() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
 insert into public.epoch_wallets(owner_id) values(new.id) on conflict(owner_id) do nothing;
 return new;
end;
$$;
revoke all on function epoch_private.provision_wallet() from public, anon, authenticated;
create trigger epoch_provision_wallet after insert on auth.users for each row execute function epoch_private.provision_wallet();
insert into public.epoch_wallets(owner_id) select id from auth.users on conflict(owner_id) do nothing;
commit;
