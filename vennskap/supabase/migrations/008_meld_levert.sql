-- Låneren kan melde at tingen er levert tilbake.
-- Lånet er fortsatt «active» (pågående) til eieren bekrefter med
-- «Levert tilbake». Da regnes tingen som utlånt, og kontoen kan ikke
-- slettes, helt til eieren har bekreftet.

alter table public.loans add column return_reported boolean not null default false;

grant update (return_reported) on public.loans to authenticated;

-- Bare låneren kan melde, bare på et pågående lån, og meldingen kan
-- ikke trekkes tilbake eller kombineres med en statusendring.
create function public.loans_check_return_report()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.return_reported is distinct from old.return_reported then
    if not (
      auth.uid() = old.borrower_id
      and old.status = 'active'
      and new.status = old.status
      and new.return_reported = true
    ) then
      raise exception 'Ugyldig melding om levering';
    end if;
  end if;
  return new;
end;
$$;

create trigger loans_check_return_report
  before update on public.loans
  for each row execute function public.loans_check_return_report();

revoke execute on function public.loans_check_return_report() from public, anon, authenticated;
