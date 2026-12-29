-- Ukestatistikk på e-post til hei@mittvennskap.no hver søndag.
-- Bare tall: ingen navn, e-postadresser eller annet om enkeltbrukere.
--
-- Før denne kjøres:
--   1. Slå på utvidelsene pg_cron og pg_net (Database → Extensions).
--   2. Legg Brevo-nøkkelen i Vault med navnet brevo_api_key.
--      Nøkkelen skal aldri stå i denne filen, i appen eller på GitHub.

-- Eget skjema som ikke er tilgjengelig fra appen.
create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

create or replace function private.send_ukestatistikk()
returns void
language plpgsql
set search_path = ''
as $$
declare
  nokkel text;
  rader  text;
begin
  select decrypted_secret into nokkel
  from vault.decrypted_secrets
  where name = 'brevo_api_key';

  if nokkel is null then
    raise exception 'Fant ikke brevo_api_key i Vault';
  end if;

  select string_agg(
           '<tr><td style="padding:6px 24px 6px 0;">' || hva || '</td>'
           || '<td style="padding:6px 0;text-align:right;font-weight:700;">' || antall || '</td></tr>',
           '' order by nr, hva)
  into rader
  from (
    select 1 as nr, 'Brukere' as hva, count(*) as antall from public.profiles
    union all select 2, 'Nye brukere siste 7 dager', count(*) from public.profiles
      where created_at > now() - interval '7 days'
    union all select 3, 'Vennskap (godtatt)', count(*) from public.friendships where status = 'accepted'
    union all select 4, 'Venneforespørsler (venter)', count(*) from public.friendships where status = 'pending'
    union all select 5, 'Ting lagt ut', count(*) from public.items
    union all select 6, 'Nye ting siste 7 dager', count(*) from public.items
      where created_at > now() - interval '7 days'
    union all select 7, 'Lån totalt', count(*) from public.loans
    union all select 8, 'Nye låneforespørsler siste 7 dager', count(*) from public.loans
      where created_at > now() - interval '7 days'
    union all select 9, 'Lån: ' || case status
        when 'requested' then 'forespurt'
        when 'accepted'  then 'godtatt'
        when 'declined'  then 'avslått'
        when 'active'    then 'pågår'
        when 'returned'  then 'levert tilbake'
        when 'cancelled' then 'avbrutt'
        else status end,
      count(*) from public.loans group by status
    union all select 10, 'Meldinger', count(*) from public.messages
  ) as tall;

  perform net.http_post(
    url := 'https://api.brevo.com/v3/smtp/email',
    headers := jsonb_build_object(
      'api-key', nokkel,
      'content-type', 'application/json',
      'accept', 'application/json'
    ),
    body := jsonb_build_object(
      'sender', jsonb_build_object('name', 'vennskap', 'email', 'hei@mittvennskap.no'),
      'to', jsonb_build_array(jsonb_build_object('email', 'hei@mittvennskap.no')),
      'subject', 'vennskap – ukestatistikk ' || to_char(now() at time zone 'Europe/Oslo', 'DD.MM.YYYY'),
      'htmlContent',
        '<div style="background:#F7F5F1;padding:32px 16px;font-family:Nunito,''Helvetica Neue'',Arial,sans-serif;color:#2B2A2E;">'
        || '<div style="max-width:420px;margin:0 auto;background:#FFFFFF;border-radius:20px;padding:28px;">'
        || '<div style="font-family:''Palanquin Dark'',''Helvetica Neue'',Arial,sans-serif;font-weight:700;font-size:26px;color:#6E5F94;margin-bottom:16px;">vennskap</div>'
        || '<p style="margin:0 0 16px;font-size:15px;">Ukestatistikk</p>'
        || '<table style="width:100%;font-size:15px;border-collapse:collapse;">' || rader || '</table>'
        || '</div></div>'
    )
  );
end;
$$;

revoke all on function private.send_ukestatistikk() from public, anon, authenticated;

-- Hver søndag kl. 09:00 UTC = kl. 10 norsk vintertid (kl. 11 sommertid).
select cron.schedule('ukestatistikk', '0 9 * * 0', 'select private.send_ukestatistikk()');
