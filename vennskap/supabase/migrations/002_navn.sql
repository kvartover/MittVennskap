-- vennskap – navn og personvern
-- Kjøres én gang i Supabase: SQL Editor → lim inn alt → Run.
--
-- Brukernavnet er det som vises. Fullt navn (display_name) lagres bare hvis
-- brukeren selv velger å vise det til venner. Tomt felt = ikke vist.

-- 1. Ikke kopier navnet fra Google automatisk lenger. Lagre bare id.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id) values (new.id);
  return new;
end;
$$;

-- 2. Fjern navn som allerede er kopiert fra Google.
update public.profiles set display_name = null;

-- 3. Søk på brukernavn viser bare brukernavnet, ikke fullt navn.
drop function public.find_user(text);

create function public.find_user(p_username text)
returns table (id uuid, username text)
language sql
stable
security definer
set search_path = ''
as $$
  select p.id, p.username
  from public.profiles p
  where auth.uid() is not null
    and p.username = lower(trim(p_username));
$$;

revoke execute on function public.find_user(text) from public, anon;
grant  execute on function public.find_user(text) to authenticated;
