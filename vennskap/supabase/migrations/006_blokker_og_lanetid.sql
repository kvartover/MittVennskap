-- vennskap – blokkerte datoer og maks lånetid
-- Kjøres én gang i Supabase: SQL Editor → lim inn alt → Run.
--
-- Personvern: venner ser bare AT dagene er opptatt (via item_busy_dates),
-- ikke om det er et lån eller en blokkering. Bare eier ser blokkeringene.

-- 1. Maks lånetid i dager (tom = ingen grense).
alter table public.items
  add column max_days integer check (max_days between 1 and 365);

grant update (max_days) on public.items to authenticated;

-- 2. Blokkerte perioder.
create table public.item_blocks (
  id         uuid primary key default gen_random_uuid(),
  item_id    uuid not null references public.items (id) on delete cascade,
  start_date date not null,
  end_date   date not null,
  created_at timestamptz not null default now(),
  check (end_date >= start_date)
);

create index item_blocks_item_idx on public.item_blocks (item_id);

alter table public.item_blocks enable row level security;
revoke all on public.item_blocks from anon;
revoke update on public.item_blocks from authenticated;

create policy "se egne blokkeringer" on public.item_blocks
  for select to authenticated
  using (exists (select 1 from public.items i where i.id = item_id and i.owner_id = auth.uid()));

create policy "blokkere egne ting" on public.item_blocks
  for insert to authenticated
  with check (exists (select 1 from public.items i where i.id = item_id and i.owner_id = auth.uid()));

create policy "fjerne egne blokkeringer" on public.item_blocks
  for delete to authenticated
  using (exists (select 1 from public.items i where i.id = item_id and i.owner_id = auth.uid()));

-- 3. Opptatte datoer tar nå med blokkeringer.
create or replace function public.item_busy_dates(p_item uuid)
returns table (start_date date, end_date date)
language sql
stable
security definer
set search_path = ''
as $$
  select d.start_date, d.end_date
  from (
    select l.item_id, l.start_date, l.end_date
    from public.loans l
    where l.status in ('accepted', 'active')
    union all
    select b.item_id, b.start_date, b.end_date
    from public.item_blocks b
  ) d
  join public.items i on i.id = d.item_id
  where d.item_id = p_item
    and d.end_date >= current_date
    and (i.owner_id = auth.uid() or public.is_friend(i.owner_id));
$$;

-- 4. Sjekk av lån: også blokkerte dager og maks lånetid.
create or replace function public.loans_check_dates()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  maks integer;
begin
  if tg_op = 'INSERT' and new.start_date < current_date then
    raise exception 'Startdatoen kan ikke være i fortiden';
  end if;

  if tg_op = 'INSERT' then
    select max_days into maks from public.items where id = new.item_id;
    if maks is not null and (new.end_date - new.start_date + 1) > maks then
      raise exception 'Lånet er lenger enn maks lånetid';
    end if;
  end if;

  if (tg_op = 'INSERT' or (new.status = 'accepted' and old.status <> 'accepted'))
     and (
       exists (
         select 1 from public.loans l
         where l.item_id = new.item_id
           and l.id <> new.id
           and l.status in ('accepted', 'active')
           and l.start_date <= new.end_date
           and l.end_date >= new.start_date
       )
       or exists (
         select 1 from public.item_blocks b
         where b.item_id = new.item_id
           and b.start_date <= new.end_date
           and b.end_date >= new.start_date
       )
     ) then
    raise exception 'Tingen er opptatt i denne perioden';
  end if;

  return new;
end;
$$;
