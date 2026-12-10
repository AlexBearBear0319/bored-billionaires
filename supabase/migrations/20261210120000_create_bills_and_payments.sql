create table public.bills (
  id uuid primary key default gen_random_uuid(),
  nick text not null check (char_length(nick) between 1 and 30),
  title text not null check (char_length(title) between 1 and 60),
  amount integer not null check (amount between 1 and 1000000),
  excuse text not null check (char_length(excuse) between 1 and 160),
  thanks text not null default 'Someone actually paid it?! I am telling my mum about you. Thank you, truly.' check (char_length(thanks) between 1 and 220),
  before_text text not null default 'Staring at the bill and sighing.' check (char_length(before_text) <= 160),
  after_text text not null default 'Dancing in the kitchen.' check (char_length(after_text) <= 160),
  bonus text not null default 'Their mum would like to invite you to dinner.' check (char_length(bonus) <= 160),
  created_at timestamptz not null default now()
);

create table public.payments (
  id uuid primary key default gen_random_uuid(),
  bill_id uuid not null references public.bills (id) on delete cascade,
  payer text not null check (char_length(payer) between 1 and 40),
  created_at timestamptz not null default now()
);
create index payments_bill_id_idx on public.payments (bill_id);
create index payments_created_at_idx on public.payments (created_at desc);

alter table public.bills enable row level security;
alter table public.payments enable row level security;

grant select, insert on public.bills to anon, authenticated;
grant select, insert on public.payments to anon, authenticated;

create policy "Anyone can read bills" on public.bills for select to anon, authenticated using (true);
create policy "Anyone can post a bill" on public.bills for insert to anon, authenticated with check (true);
create policy "Anyone can read payments" on public.payments for select to anon, authenticated using (true);
create policy "Anyone can pay a bill" on public.payments for insert to anon, authenticated with check (true);

-- Realtime: new bills and payments appear on every open screen
alter publication supabase_realtime add table public.bills, public.payments;
