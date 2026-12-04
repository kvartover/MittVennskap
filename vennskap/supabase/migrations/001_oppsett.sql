-- vennskap – første databaseoppsett
-- Kjøres én gang i Supabase: SQL Editor → lim inn alt → Run.
--
-- Sikkerhet: Alle tabeller har Row Level Security (RLS). Ingenting er synlig
-- uten innlogging. Man ser bare egne data og data fra godkjente venner.

------------------------------------------------------------
-- 1. Profiler
------------------------------------------------------------
create table public.profiles (
  id           uuid primary key references auth.users (id) on delete cascade,
  username     text unique check (username ~ '^[a-z0-9_.]{3,30}$'),
  display_name text check (char_length(display_name) <= 60),
  avatar_path  text,
  created_at   timestamptz not null default now()
);

-- Lag profil automatisk når noen registrerer seg. Lagrer bare navn (minst mulig data).
create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name)
  values (
    new.id,
    left(coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name'), 60)
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

------------------------------------------------------------
-- 2. Vennskap
------------------------------------------------------------
create table public.friendships (
  id           uuid primary key default gen_random_uuid(),
  requester_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  addressee_id uuid not null references public.profiles (id) on delete cascade,
  status       text not null default 'pending' check (status in ('pending', 'accepted')),
  created_at   timestamptz not null default now(),
  check (requester_id <> addressee_id)
);

-- Bare ett vennskap per par, uansett hvem som spurte.
create unique index friendships_unique_pair
  on public.friendships (least(requester_id, addressee_id), greatest(requester_id, addressee_id));

-- Er innlogget bruker venn med 'other'? Sjekker bare mot deg selv,
-- så ingen kan finne ut hvem andre er venner med.
create function public.is_friend(other uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.friendships f
    where f.status = 'accepted'
      and ((f.requester_id = auth.uid() and f.addressee_id = other)
        or (f.requester_id = other and f.addressee_id = auth.uid()))
  );
$$;

-- Finn en bruker på nøyaktig brukernavn (for venneforespørsel).
-- Ingen søk på deler av navn, så man kan ikke bla gjennom alle brukere.
create function public.find_user(p_username text)
returns table (id uuid, username text, display_name text)
language sql
stable
security definer
set search_path = ''
as $$
  select p.id, p.username, p.display_name
  from public.profiles p
  where auth.uid() is not null
    and p.username = lower(trim(p_username));
$$;

------------------------------------------------------------
-- 3. Ting
------------------------------------------------------------
create table public.items (
  id             uuid primary key default gen_random_uuid(),
  owner_id       uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  title          text not null check (char_length(title) between 1 and 80),
  category       text not null check (category in ('klaer', 'sko', 'accessories', 'annet')),
  size           text check (char_length(size) <= 30),
  brand          text check (char_length(brand) <= 60),
  notes          text check (char_length(notes) <= 1000),
  terms          text[] not null default '{}',
  image_paths    text[] not null default '{}',
  available_from date not null default current_date,
  is_active      boolean not null default true,
  created_at     timestamptz not null default now()
);

create index items_owner_idx on public.items (owner_id);

------------------------------------------------------------
-- 4. Lån
------------------------------------------------------------
create table public.loans (
  id             uuid primary key default gen_random_uuid(),
  item_id        uuid not null references public.items (id) on delete cascade,
  owner_id       uuid not null references public.profiles (id) on delete cascade,
  borrower_id    uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  start_date     date not null,
  end_date       date not null,
  message        text check (char_length(message) <= 1000),
  terms_accepted boolean not null default false,
  status         text not null default 'requested'
                 check (status in ('requested', 'accepted', 'declined', 'active', 'returned', 'cancelled')),
  created_at     timestamptz not null default now(),
  check (end_date >= start_date),
  check (owner_id <> borrower_id)
);

create index loans_owner_idx on public.loans (owner_id);
create index loans_borrower_idx on public.loans (borrower_id);

-- Eier settes alltid fra tingen, aldri fra appen.
create function public.loans_set_owner()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  select i.owner_id into new.owner_id from public.items i where i.id = new.item_id;
  return new;
end;
$$;

create trigger loans_set_owner
  before insert on public.loans
  for each row execute function public.loans_set_owner();

-- Hvem kan endre status til hva.
create function public.loans_check_status()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.status = old.status then
    return new;
  end if;

  if auth.uid() = old.owner_id and (
       (old.status = 'requested' and new.status in ('accepted', 'declined'))
    or (old.status = 'accepted'  and new.status in ('active', 'cancelled'))
    or (old.status = 'active'    and new.status = 'returned')
  ) then
    return new;
  end if;

  if auth.uid() = old.borrower_id
     and old.status in ('requested', 'accepted')
     and new.status = 'cancelled' then
    return new;
  end if;

  raise exception 'Ugyldig statusendring: % → %', old.status, new.status;
end;
$$;

create trigger loans_check_status
  before update on public.loans
  for each row execute function public.loans_check_status();

------------------------------------------------------------
-- 5. Meldinger (chat per lån)
------------------------------------------------------------
create table public.messages (
  id         uuid primary key default gen_random_uuid(),
  loan_id    uuid not null references public.loans (id) on delete cascade,
  sender_id  uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  body       text not null check (char_length(body) between 1 and 2000),
  created_at timestamptz not null default now()
);

create index messages_loan_idx on public.messages (loan_id, created_at);

------------------------------------------------------------
-- 6. Tilgangsregler (Row Level Security)
------------------------------------------------------------
alter table public.profiles    enable row level security;
alter table public.friendships enable row level security;
alter table public.items       enable row level security;
alter table public.loans       enable row level security;
alter table public.messages    enable row level security;

-- Ingen tilgang for ikke-innloggede.
revoke all on public.profiles, public.friendships, public.items, public.loans, public.messages from anon;

-- Begrens hvilke kolonner som kan endres.
revoke update on public.profiles    from authenticated;
grant  update (username, display_name, avatar_path) on public.profiles to authenticated;
revoke update on public.friendships from authenticated;
grant  update (status) on public.friendships to authenticated;
revoke update on public.items       from authenticated;
grant  update (title, category, size, brand, notes, terms, image_paths, available_from, is_active) on public.items to authenticated;
revoke update on public.loans       from authenticated;
grant  update (status) on public.loans to authenticated;
revoke update on public.messages    from authenticated;

-- Funksjoner: bare for innloggede.
revoke execute on function public.is_friend(uuid)   from public, anon;
revoke execute on function public.find_user(text)   from public, anon;
grant  execute on function public.is_friend(uuid)   to authenticated;
grant  execute on function public.find_user(text)   to authenticated;
revoke execute on function public.handle_new_user() from public, anon, authenticated;
revoke execute on function public.loans_set_owner() from public, anon, authenticated;

-- Profiler: se deg selv og vennene dine. Endre bare deg selv.
create policy "se egen og venners profil" on public.profiles
  for select to authenticated
  using (id = auth.uid() or public.is_friend(id));

create policy "endre egen profil" on public.profiles
  for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());

-- Vennskap: se dine egne. Sende forespørsel. Mottaker kan godta. Begge kan fjerne.
create policy "se egne vennskap" on public.friendships
  for select to authenticated
  using (auth.uid() in (requester_id, addressee_id));

create policy "sende venneforespørsel" on public.friendships
  for insert to authenticated
  with check (requester_id = auth.uid() and status = 'pending');

create policy "godta venneforespørsel" on public.friendships
  for update to authenticated
  using (addressee_id = auth.uid() and status = 'pending')
  with check (addressee_id = auth.uid() and status = 'accepted');

create policy "fjerne vennskap" on public.friendships
  for delete to authenticated
  using (auth.uid() in (requester_id, addressee_id));

-- Ting: se egne og venners. Bare eier kan legge til, endre og slette.
create policy "se egne og venners ting" on public.items
  for select to authenticated
  using (owner_id = auth.uid() or public.is_friend(owner_id));

create policy "legge ut ting" on public.items
  for insert to authenticated
  with check (owner_id = auth.uid());

create policy "endre egne ting" on public.items
  for update to authenticated
  using (owner_id = auth.uid()) with check (owner_id = auth.uid());

create policy "slette egne ting" on public.items
  for delete to authenticated
  using (owner_id = auth.uid());

-- Lån: bare eier og låner ser lånet. Låner må være venn og ha godtatt vilkårene.
create policy "se egne lån" on public.loans
  for select to authenticated
  using (auth.uid() in (owner_id, borrower_id));

create policy "spørre om å låne" on public.loans
  for insert to authenticated
  with check (
    borrower_id = auth.uid()
    and status = 'requested'
    and terms_accepted = true
    and public.is_friend(owner_id)
  );

create policy "endre status på eget lån" on public.loans
  for update to authenticated
  using (auth.uid() in (owner_id, borrower_id))
  with check (auth.uid() in (owner_id, borrower_id));

-- Meldinger: bare de to i lånet kan lese og skrive.
create policy "lese meldinger i egne lån" on public.messages
  for select to authenticated
  using (exists (
    select 1 from public.loans l
    where l.id = loan_id and auth.uid() in (l.owner_id, l.borrower_id)
  ));

create policy "skrive meldinger i egne lån" on public.messages
  for insert to authenticated
  with check (
    sender_id = auth.uid()
    and exists (
      select 1 from public.loans l
      where l.id = loan_id and auth.uid() in (l.owner_id, l.borrower_id)
    )
  );

------------------------------------------------------------
-- 7. Bilder (privat lagring)
------------------------------------------------------------
-- Filer lagres som: <bruker-id>/<filnavn>
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('images', 'images', false, 10485760, array['image/jpeg', 'image/png', 'image/webp', 'image/heic']);

create policy "laste opp egne bilder" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'images' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "se egne og venners bilder" on storage.objects
  for select to authenticated
  using (
    bucket_id = 'images'
    and (
      (storage.foldername(name))[1] = auth.uid()::text
      or public.is_friend(((storage.foldername(name))[1])::uuid)
    )
  );

create policy "endre egne bilder" on storage.objects
  for update to authenticated
  using (bucket_id = 'images' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "slette egne bilder" on storage.objects
  for delete to authenticated
  using (bucket_id = 'images' and (storage.foldername(name))[1] = auth.uid()::text);
