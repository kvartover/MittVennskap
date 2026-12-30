-- vennskap – profilbilde
-- Kjøres én gang i Supabase: SQL Editor → lim inn alt → Run.
--
-- profiles.avatar_path finnes fra før. Den er enten tom, et symbol («symbol:hatt»)
-- eller et bilde i brukerens egen private mappe («<bruker-id>/<fil>.jpg»).
-- Regelen under hindrer at noen peker profilbildet på andres filer.
-- Bildet ligger i den private bøtta, så bare venner kan se det (samme regler som tingene).

update public.profiles set avatar_path = null
where avatar_path is not null
  and avatar_path !~ '^symbol:[a-z]+$'
  and avatar_path not like id::text || '/%';

alter table public.profiles
  add constraint profiles_avatar_path_gyldig check (
    avatar_path is null
    or avatar_path ~ '^symbol:[a-z]+$'
    or avatar_path like id::text || '/%'
  );
