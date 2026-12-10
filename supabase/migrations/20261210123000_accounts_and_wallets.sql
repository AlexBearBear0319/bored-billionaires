create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  role text not null check (role in ('billionaire', 'broke')),
  display_name text not null check (char_length(display_name) between 1 and 40),
  balance bigint not null check (balance >= 0),
  created_at timestamptz not null default now()
);
alter table public.profiles enable row level security;
grant select on public.profiles to authenticated;
create policy "Users read their own profile" on public.profiles
  for select to authenticated using ((select auth.uid()) = id);

-- Every new sign-up gets a profile; billionaires start with a billion.
create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  new_role text := case when new.raw_user_meta_data ->> 'role' = 'broke' then 'broke' else 'billionaire' end;
begin
  insert into public.profiles (id, role, display_name, balance)
  values (
    new.id,
    new_role,
    left(coalesce(nullif(trim(new.raw_user_meta_data ->> 'display_name'), ''), 'Mystery Towkay'), 40),
    case when new_role = 'billionaire' then 1000000000 else 0 end
  );
  return new;
end $$;
revoke execute on function public.handle_new_user() from public, anon, authenticated;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- Takes the money from the signed-in user's own wallet and records the payment.
create function public.pay_bill(p_bill_id uuid) returns bigint
language plpgsql security definer set search_path = '' as $$
declare
  cost integer;
  payer_name text;
  left_over bigint;
begin
  select amount into cost from public.bills where id = p_bill_id;
  if cost is null then raise exception 'Bill not found'; end if;
  update public.profiles set balance = balance - cost
    where id = (select auth.uid()) and role = 'billionaire' and balance >= cost
    returning balance, display_name into left_over, payer_name;
  if left_over is null then raise exception 'Your wallet cannot pay this'; end if;
  insert into public.payments (bill_id, payer) values (p_bill_id, payer_name);
  return left_over;
end $$;
revoke execute on function public.pay_bill(uuid) from public, anon;
grant execute on function public.pay_bill(uuid) to authenticated;
