-- vennskap – noen linjer om deg selv på profilen
-- Kjøres én gang i Supabase: SQL Editor → lim inn alt → Run.
--
-- Synlig for deg og vennene dine (samme tilgangsregler som resten av profilen).

alter table public.profiles
  add column bio text check (char_length(bio) <= 300);

grant update (bio) on public.profiles to authenticated;
