-- DEV only; run after migration in a privileged SQL editor. All fixtures rolled back.
begin;
insert into auth.users(id,email) values
 ('f0530000-0000-4000-8000-000000000001','epoch-test-a@invalid.example'),
 ('f0530000-0000-4000-8000-000000000002','epoch-test-b@invalid.example');
update public.epoch_wallets set currency=7 where owner_id='f0530000-0000-4000-8000-000000000001';
insert into public.epoch_assets(owner_id,item_id,quantity) values
 ('f0530000-0000-4000-8000-000000000001','item.stone',3),
 ('f0530000-0000-4000-8000-000000000002','item.wood',8);
set local role authenticated;
select set_config('request.jwt.claim.sub','f0530000-0000-4000-8000-000000000001',true);
select set_config('request.jwt.claims','{"sub":"f0530000-0000-4000-8000-000000000001","role":"authenticated"}',true);
do $$
begin
 if (select count(*) from public.epoch_wallets)<>1 or (select currency from public.epoch_wallets)<>7 then
  raise exception 'wallet RLS failed';
 end if;
 if (select count(*) from public.epoch_assets)<>1 or not exists(select 1 from public.epoch_assets where item_id='item.stone' and quantity=3) then
  raise exception 'asset RLS failed';
 end if;
 if has_table_privilege(current_user,'public.epoch_assets','INSERT,UPDATE,DELETE') or
    has_table_privilege(current_user,'public.epoch_wallets','INSERT,UPDATE,DELETE') then
  raise exception 'client write privileges must be absent';
 end if;
 begin
  update public.epoch_wallets set currency=999;
  raise exception 'unexpected client wallet write';
 exception when insufficient_privilege then null;
 end;
end $$;
select set_config('request.jwt.claim.sub','f0530000-0000-4000-8000-000000000002',true);
select set_config('request.jwt.claims','{"sub":"f0530000-0000-4000-8000-000000000002","role":"authenticated"}',true);
do $$
begin
 if (select count(*) from public.epoch_wallets)<>1 or (select currency from public.epoch_wallets)<>0 or
    (select count(*) from public.epoch_assets)<>1 or not exists(select 1 from public.epoch_assets where item_id='item.wood' and quantity=8) then
  raise exception 'second account isolation failed';
 end if;
end $$;
reset role;
set local role anon;
do $$
begin
 if has_table_privilege(current_user,'public.epoch_wallets','SELECT,INSERT,UPDATE,DELETE') or
    has_table_privilege(current_user,'public.epoch_assets','SELECT,INSERT,UPDATE,DELETE') then
  raise exception 'anonymous asset privileges must be absent';
 end if;
end $$;
reset role;
rollback;
