-- vennskap – lån: opptatte datoer, «utlånt nå» og sjekk av datoer
-- Kjøres én gang i Supabase: SQL Editor → lim inn alt → Run.
--
-- Personvern: venner får se HVILKE DATOER en ting er opptatt, men ikke
-- hvem som låner den. Bare eier og låner ser selve lånet.

-- 1. Opptatte datoer for én ting (for kalenderen).
create function public.item_busy_dates(p_item uuid)
returns table (start_date date, end_date date)
language sql
stable
security definer
set search_path = ''
as $$
  select l.start_date, l.end_date
  from public.loans l
  join public.items i on i.id = l.item_id
  where l.item_id = p_item
    and l.status in ('accepted', 'active')
    and l.end_date >= current_date
    and (i.owner_id = auth.uid() or public.is_friend(i.owner_id));
$$;

-- 2. Hvilke av disse tingene er utlånt akkurat nå (for merket «Utlånt»).
create function public.items_lent_now(p_items uuid[])
returns table (item_id uuid, end_date date)
language sql
stable
security definer
set search_path = ''
as $$
  select l.item_id, l.end_date
  from public.loans l
  join public.items i on i.id = l.item_id
  where l.item_id = any (p_items)
    and l.status = 'active'
    and (i.owner_id = auth.uid() or public.is_friend(i.owner_id));
$$;

-- 3. Sjekk datoer: ikke bakover i tid, og ingen dobbeltbooking.
create function public.loans_check_dates()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' and new.start_date < current_date then
    raise exception 'Startdatoen kan ikke være i fortiden';
  end if;

  if (tg_op = 'INSERT' or (new.status = 'accepted' and old.status <> 'accepted'))
     and exists (
       select 1 from public.loans l
       where l.item_id = new.item_id
         and l.id <> new.id
         and l.status in ('accepted', 'active')
         and l.start_date <= new.end_date
         and l.end_date >= new.start_date
     ) then
    raise exception 'Tingen er opptatt i denne perioden';
  end if;

  return new;
end;
$$;

create trigger loans_check_dates
  before insert or update on public.loans
  for each row execute function public.loans_check_dates();

revoke execute on function public.item_busy_dates(uuid)    from public, anon;
revoke execute on function public.items_lent_now(uuid[])   from public, anon;
revoke execute on function public.loans_check_dates()      from public, anon, authenticated;
grant  execute on function public.item_busy_dates(uuid)    to authenticated;
grant  execute on function public.items_lent_now(uuid[])   to authenticated;
