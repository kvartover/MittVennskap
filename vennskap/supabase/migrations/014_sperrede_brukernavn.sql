-- vennskap – brukernavn som ikke godtas
-- Kjøres én gang i Supabase: SQL Editor → lim inn alt → Run.
--
-- Sikkerhet: Stopper navn som kan brukes til å utgi seg for å være appen
-- (f.eks. «vennskap», «admin», «support») og stygge eller krenkende ord.
--
-- Listen kan endres i Supabase: Table Editor → sperrede_brukernavn.
--   ord  = ordet, med små bokstaver (a–z og tall)
--   inni = true:  stoppes også når ordet står inni et lengre navn («xfaenx»)
--          false: stoppes bare når hele navnet er ordet (så «dickens» er lov selv om «dick» er sperret)
-- Før sjekken fjernes _ og . og noen tall byttes med bokstaver (0→o, 1→i, 3→e, 4→a, 5→s, 7→t),
-- så «f_4_e_n» blir «faen».

create table public.sperrede_brukernavn (
  ord  text primary key check (ord ~ '^[a-z0-9]+$'),
  inni boolean not null default true
);

-- Ingen kan lese eller endre listen fra appen. Den brukes bare av funksjonene under.
alter table public.sperrede_brukernavn enable row level security;
revoke all on public.sperrede_brukernavn from anon, authenticated;

insert into public.sperrede_brukernavn (ord, inni) values
  -- Reserverte navn
  ('vennskap', true), ('mittvennskap', true),
  ('admin', false), ('administrator', false), ('support', false), ('hjelp', false),
  ('hei', false), ('info', false), ('kontakt', false), ('moderator', false), ('mod', false),
  ('system', false), ('root', false), ('kundeservice', false), ('offisiell', false),
  ('official', false), ('staff', false), ('team', false), ('personvern', false),
  ('sikkerhet', false), ('security', false), ('privacy', false), ('null', false), ('undefined', false),
  -- Stygge og krenkende ord
  ('faen', true), ('fitte', true), ('kuk', true), ('pikk', true), ('hore', false), ('horunge', true),
  ('jaevl', true), ('helvete', true), ('neger', true), ('nigger', true), ('nigga', true),
  ('fuck', true), ('shit', true), ('cunt', true), ('bitch', true), ('whore', true), ('slut', true),
  ('rape', false), ('voldtekt', true), ('nazi', true), ('hitler', true), ('porn', true), ('porno', true),
  ('sex', false), ('penis', true), ('dick', false), ('cock', false), ('pussy', true),
  ('fag', false), ('faggot', true), ('retard', true), ('mongo', false), ('soper', false);

-- Er brukernavnet sperret? Brukes bare av databasen selv.
create function public.brukernavn_sperret(p_username text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  with n as (
    select translate(lower(trim(p_username)), '013457_.', 'oieast') as navn
  )
  select exists (
    select 1 from public.sperrede_brukernavn s, n
    where (s.inni and n.navn like '%' || s.ord || '%')
       or (not s.inni and n.navn = s.ord)
  );
$$;

revoke execute on function public.brukernavn_sperret(text) from public, anon, authenticated;

-- Sjekken legges inn i den som allerede sjekker brukernavn (fra 012).
-- Sperret navn oppfører seg som et tatt navn, så appen trenger ingen endring.
create or replace function public.sjekk_brukernavn()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.username is null or new.username is not distinct from old.username then
    return new;
  end if;

  if public.brukernavn_sperret(new.username) then
    raise exception 'Brukernavnet er ikke tillatt' using errcode = '23505';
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

-- Live-sjekken i appen sier «tatt» også for sperrede navn.
create or replace function public.brukernavn_ledig(p_username text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select auth.uid() is not null
    and not public.brukernavn_sperret(p_username)
    and not exists (
      select 1 from public.profiles p
      where p.username = lower(trim(p_username)) and p.id <> auth.uid()
    )
    and not exists (
      select 1 from public.username_holds h
      where h.username = lower(trim(p_username)) and h.user_id <> auth.uid() and h.expires_at > now()
    );
$$;

-- Test: skal gi true, true, false, false.
select public.brukernavn_sperret('vennskap_hjelp') as vennskap,
       public.brukernavn_sperret('f_4_e_n') as faen,
       public.brukernavn_sperret('dickens') as dickens,
       public.brukernavn_sperret('kvartover') as kvartover;
