-- vennskap – «ikke søkbar» profil
-- Kjøres én gang i Supabase: SQL Editor → lim inn alt → Run.
--
-- Personvern: Brukeren kan velge at profilen ikke skal kunne finnes i søk.
-- Da kan man bare bli lagt til via invitasjonslenken eller QR-koden.
-- Standard er søkbar, som før.

alter table public.profiles add column sokbar boolean not null default true;

grant update (sokbar) on public.profiles to authenticated;

-- Søk på brukernavn finner bare søkbare profiler. Har dere allerede et
-- vennskap eller en forespørsel, finnes profilen fortsatt (dere kjenner hverandre).
create or replace function public.find_user(p_username text)
returns table (id uuid, username text)
language sql
stable
security definer
set search_path = ''
as $$
  select p.id, p.username
  from public.profiles p
  where auth.uid() is not null
    and p.username = lower(trim(p_username))
    and (
      p.sokbar
      or p.id = auth.uid()
      or exists (
        select 1 from public.friendships f
        where (f.requester_id = auth.uid() and f.addressee_id = p.id)
           or (f.requester_id = p.id and f.addressee_id = auth.uid())
      )
    );
$$;
