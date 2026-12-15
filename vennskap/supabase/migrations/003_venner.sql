-- vennskap – venneliste og forespørsler
-- Kjøres én gang i Supabase: SQL Editor → lim inn alt → Run.
--
-- Tilgangsreglene lar deg bare se profilen til godkjente venner. For å vise
-- hvem som har sendt deg en forespørsel (og hvem du har spurt), trenger vi
-- brukernavnet deres. Denne funksjonen gir bare det – og bare for vennskap
-- du selv er en del av. Fullt navn vises bare for godkjente venner.

create function public.my_friendships()
returns table (
  id           uuid,
  other_id     uuid,
  username     text,
  display_name text,
  status       text,
  incoming     boolean
)
language sql
stable
security definer
set search_path = ''
as $$
  select
    f.id,
    p.id,
    p.username,
    case when f.status = 'accepted' then p.display_name end,
    f.status,
    f.addressee_id = auth.uid()
  from public.friendships f
  join public.profiles p
    on p.id = case when f.requester_id = auth.uid() then f.addressee_id else f.requester_id end
  where auth.uid() in (f.requester_id, f.addressee_id)
  order by f.created_at desc;
$$;

revoke execute on function public.my_friendships() from public, anon;
grant  execute on function public.my_friendships() to authenticated;
