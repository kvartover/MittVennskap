-- vennskap – invitasjonslenke og QR-kode
-- Kjøres én gang i Supabase: SQL Editor → lim inn alt → Run.
--
-- Hver bruker kan ha én invitasjon om gangen. Den virker i 7 dager.
-- Den som åpner lenken, sender en venneforespørsel. Eieren må godta den,
-- så lenken gir ikke vennskap av seg selv om den havner hos feil person.

create table public.invites (
  token      text primary key,
  user_id    uuid not null unique references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default now() + interval '7 days'
);

-- Tilgangsregler: man ser bare sin egen invitasjon. Alt annet går via funksjonene under.
alter table public.invites enable row level security;

create policy "se egen invitasjon" on public.invites
  for select to authenticated
  using (user_id = auth.uid());

revoke all on public.invites from anon;
revoke insert, update, delete on public.invites from authenticated;

-- Lag en ny invitasjon. En eventuell gammel slutter å virke.
create function public.lag_invitasjon()
returns table (token text, expires_at timestamptz)
language plpgsql
security definer
set search_path = ''
as $$
#variable_conflict use_column
declare
  ny text := replace(gen_random_uuid()::text, '-', '') || replace(gen_random_uuid()::text, '-', '');
begin
  if auth.uid() is null then
    raise exception 'Ikke innlogget';
  end if;

  delete from public.invites i where i.user_id = auth.uid();

  return query
    insert into public.invites (token, user_id)
    values (ny, auth.uid())
    returning invites.token, invites.expires_at;
end;
$$;

-- Bruk en invitasjon. Svarer med status og brukernavnet til den som inviterte:
--   'sendt'   = venneforespørsel er sendt
--   'finnes'  = dere er allerede venner, eller en forespørsel venter
--   'egen'    = det er din egen lenke
--   'ugyldig' = lenken finnes ikke eller har gått ut
create function public.bruk_invitasjon(p_token text)
returns table (status text, username text)
language plpgsql
security definer
set search_path = ''
as $$
#variable_conflict use_column
declare
  eier uuid;
  navn text;
begin
  if auth.uid() is null then
    raise exception 'Ikke innlogget';
  end if;

  select i.user_id into eier
  from public.invites i
  where i.token = p_token and i.expires_at > now();

  if eier is null then
    return query select 'ugyldig'::text, null::text;
    return;
  end if;

  select p.username into navn from public.profiles p where p.id = eier;

  if eier = auth.uid() then
    return query select 'egen'::text, navn;
    return;
  end if;

  if exists (
    select 1 from public.friendships f
    where (f.requester_id = auth.uid() and f.addressee_id = eier)
       or (f.requester_id = eier and f.addressee_id = auth.uid())
  ) then
    return query select 'finnes'::text, navn;
    return;
  end if;

  insert into public.friendships (requester_id, addressee_id, status)
  values (auth.uid(), eier, 'pending');

  return query select 'sendt'::text, navn;
end;
$$;

revoke execute on function public.lag_invitasjon() from public, anon;
grant  execute on function public.lag_invitasjon() to authenticated;
revoke execute on function public.bruk_invitasjon(text) from public, anon;
grant  execute on function public.bruk_invitasjon(text) to authenticated;
