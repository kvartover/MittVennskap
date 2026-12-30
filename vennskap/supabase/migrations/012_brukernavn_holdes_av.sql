-- vennskap – gamle brukernavn holdes av i 30 dager
-- Kjøres én gang i Supabase: SQL Editor → lim inn alt → Run.
--
-- Sikkerhet: Når noen bytter brukernavn, kan ingen andre ta det gamle navnet
-- de neste 30 dagene. Ellers kunne noen ta navnet og utgi seg for å være deg
-- overfor venner som søker på det gamle navnet. Du kan selv ta det tilbake.
-- Sletter du kontoen, slettes også navnene som holdes av (alle data slettes).

create table public.username_holds (
  username   text primary key,
  user_id    uuid not null references public.profiles (id) on delete cascade,
  expires_at timestamptz not null default now() + interval '30 days'
);

-- Ingen kan lese eller endre tabellen fra appen. Den brukes bare av funksjonene under.
alter table public.username_holds enable row level security;
revoke all on public.username_holds from anon, authenticated;

-- Sjekkes hver gang et brukernavn settes eller endres.
create function public.sjekk_brukernavn()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.username is null or new.username is not distinct from old.username then
    return new;
  end if;

  delete from public.username_holds h where h.expires_at <= now();

  -- Holdt av for en annen bruker: oppfør deg som om navnet er tatt.
  if exists (
    select 1 from public.username_holds h
    where h.username = new.username and h.user_id <> new.id
  ) then
    raise exception 'Brukernavnet er holdt av' using errcode = '23505';
  end if;

  -- Tar du tilbake ditt eget gamle navn, slippes det.
  delete from public.username_holds h where h.username = new.username and h.user_id = new.id;

  -- Hold av det gamle navnet.
  if tg_op = 'UPDATE' and old.username is not null then
    insert into public.username_holds (username, user_id)
    values (old.username, new.id)
    on conflict (username) do update set user_id = excluded.user_id, expires_at = excluded.expires_at;
  end if;

  return new;
end;
$$;

create trigger sjekk_brukernavn
  before insert or update of username on public.profiles
  for each row execute function public.sjekk_brukernavn();

-- Er brukernavnet ledig for meg? Tar hensyn til navn som holdes av.
create function public.brukernavn_ledig(p_username text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select auth.uid() is not null
    and not exists (
      select 1 from public.profiles p
      where p.username = lower(trim(p_username)) and p.id <> auth.uid()
    )
    and not exists (
      select 1 from public.username_holds h
      where h.username = lower(trim(p_username)) and h.user_id <> auth.uid() and h.expires_at > now()
    );
$$;

revoke execute on function public.brukernavn_ledig(text) from public, anon;
grant  execute on function public.brukernavn_ledig(text) to authenticated;
