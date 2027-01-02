-- vennskap – kan ikke fjerne en venn mens dere har et lån
-- Kjøres én gang i Supabase: SQL Editor → lim inn alt → Run.
--
-- Så lenge noe er lånt ut mellom to venner (godkjent eller pågår), kan ingen av
-- dem fjerne vennskapet. Ellers mister eieren oversikten over hvem som har tingen.
-- Ventende forespørsler kan alltid fjernes.
-- Sletter noen kontoen sin, slettes vennskapet som før (profilen finnes da ikke lenger).

create function public.sjekk_fjern_vennskap()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if old.status = 'accepted'
    -- Begge profilene finnes fortsatt (ikke sletting av konto).
    and exists (select 1 from public.profiles p where p.id = old.requester_id)
    and exists (select 1 from public.profiles p where p.id = old.addressee_id)
    and exists (
      select 1 from public.loans l
      where l.status in ('accepted', 'active')
        and ((l.owner_id = old.requester_id and l.borrower_id = old.addressee_id)
          or (l.owner_id = old.addressee_id and l.borrower_id = old.requester_id))
    )
  then
    raise exception 'aktivt_lan';
  end if;
  return old;
end;
$$;

create trigger sjekk_fjern_vennskap
  before delete on public.friendships
  for each row execute function public.sjekk_fjern_vennskap();
