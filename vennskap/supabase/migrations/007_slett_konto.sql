-- Slette konto (GDPR).
-- Brukeren sletter sin egen konto. Alt annet (profil, venner, ting,
-- blokkeringer, lån, meldinger) forsvinner automatisk fordi tabellene
-- henger sammen med «on delete cascade».
-- Bildene slettes av appen først. Funksjonen nekter hvis det fortsatt
-- ligger bilder igjen, så ingen bilder blir liggende foreldreløse.

create function public.delete_my_account()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
begin
  if uid is null then
    raise exception 'ikke innlogget';
  end if;

  -- Ikke slett mens en ting er utlevert og ikke levert tilbake.
  if exists (
    select 1 from public.loans l
    where l.status = 'active' and (l.owner_id = uid or l.borrower_id = uid)
  ) then
    raise exception 'aktive lån';
  end if;

  if exists (
    select 1 from storage.objects o
    where o.bucket_id = 'images' and (storage.foldername(o.name))[1] = uid::text
  ) then
    raise exception 'bilder igjen';
  end if;

  delete from auth.users where id = uid;
end;
$$;

revoke execute on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
