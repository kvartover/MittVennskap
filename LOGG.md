# Logg

Nyeste oppføring øverst.

## 2027-01-02
- **Gjort:**
  - **Søkbar profil** (`013_ikke_sokbar.sql`, kjørt og testet). En bryter i Innstillinger. Er den av, finnes man ikke i søk og kan bare legges til via invitasjonslenken eller QR-koden. Personvernerklæringen er oppdatert (sist oppdatert 2. januar 2027).
  - **Aldersgrense 16 år.** Nye brukere krysser av for «Jeg er 16 år eller eldre» på brukernavnsiden. Ingenting lagres. Testet.
  - **Profilbilde i Innstillinger.** Velges i det samme arket som på profilen, så man ikke bytter ved et uhell. Testet.
  - **Velkomstmelding** etter at en ny bruker har valgt brukernavn. Testet. Teksten skal sees over (backlog).
  - **Innlogging:** feilmeldingen er rød, teksten sier «utløpt» i stedet for «for gammel», «Send kode» teller ned i stedet for å vise Supabase sin engelske ventemelding, og «Logg inn» krever alle 8 sifrene.
  - **Sperrede brukernavn** (`014_sperrede_brukernavn.sql`, kjørt og testet). Reserverte navn og stygge ord står i tabellen `sperrede_brukernavn` i Supabase, og der kan listen endres. Et sperret navn gir samme beskjed som et tatt navn.
  - **Venner-siden:** en ✕ tømmer søket, søket tømmes etter en sendt forespørsel, og et treff du allerede har spurt viser «Venn allerede forespurt».
  - **Kan ikke fjerne en venn under et lån** (`015_venn_med_aktivt_lan.sql`, kjørt). Gjelder lån som er godkjent eller pågår. Ikke testet i appen.
  - **TestFlight bygg 7** er bygget og sendt til App Store Connect. Det har alt over, bortsett fra endringene på venner-siden og beskjeden om å fjerne en venn under lån (de kom etter bygget). Regelen i databasen gjelder likevel.
  - **Pakkeoppdatering prøvd og satt tilbake:** `expo` 58.1.5 gjorde at `npm start` krasjet. Vi venter på neste versjon (står i backlog).
  - **Backlog:** ny seksjon «Må testes», varslene er beskrevet (bjelle i appen, push-varsler og påminnelser om retur), og belønning til testere står under «Abonnement».
- **Status:**
  - Alt er pushet.
  - Bygg 7 er ferdig på EAS og sendt til Apple. Bygg 6 trenger ikke gis til testerne.
  - Du og smw er ikke venner nå (du har fjernet smw under testing). Derfor viser lånet ditt «En venn». Forespørselen til smw venter.
- **Neste:**
  - smw godtar venneforespørselen. Test så å fjerne smw mens lånet pågår (står under «Må testes»).
  - Legg bygg 7 til den eksterne gruppen, og test invitasjonslenken med smw.
  - Send testpakken. Bestem først hvor lenge belønningen til testerne skal vare.
  - Neste sak fra backloggen, f.eks. varslene eller at Apple-innloggingen trekkes tilbake når en konto slettes.
- **Åpne spørsmål:**
  - Varsler: tidspunkt på dagen, om «dagen før» skal hoppes over for lån på én dag, og om det skal komme et varsel når en retur er forsinket.
  - Hvor lenge skal belønningen til testerne vare?
  - Skal oppstartspåminnelsen også si «skann den nye QR-koden»?
  - Skal gamle ting med vilkåret «Maks to uker» få maks lånetid 14 dager automatisk (SQL)?

## 2026-12-30 (kveld)
- **Gjort:**
  - **TestFlight bygg 6** er bygget av Claude (EAS, ferdig kl. 16.03) og sendt til App Store Connect. Det inneholder alt fra i dag: invitasjonslenke og QR-kode, profilbilde, versjonslinje, kalender, bekreftelser og mer.
  - `eas.json` har fått app-ID-en (`ascAppId` 6853114900), så innsending virker også uten spørsmål i Terminal.
- **Status:**
  - Alt er pushet.
  - Bygg 6 behandles hos Apple. Det må legges til den eksterne gruppen, med «What to Test».
- **Neste:**
  - Legg bygg 6 til den eksterne gruppen, og test invitasjonslenken med smw.
  - Send testpakken til de første 2–3 vennene.
  - Sjekk om det gamle Supabase-prosjektet finnes.
- **Åpne spørsmål:**
  - Skal oppstartspåminnelsen også si «skann den nye QR-koden»?
  - Skal gamle ting med vilkåret «Maks to uker» få maks lånetid 14 dager automatisk (SQL)?

## 2026-12-30
- **Gjort:**
  - **Nye prosjekter (ikke vennskap):** Laget de private repoene `Korner` (Kōrner, et produkt) og `Appening` (app-idé) på GitHub, med standardoppsett (CLAUDE.md, README, LOGG, BACKLOG). Installerte GitHub-verktøyet `gh` i `~/.local/bin`.
  - **TestFlight:** Bygget fra 29.12 er godkjent av Apple.
  - **Invitasjonslenke og QR-kode** (`010_invitasjon.sql`, kjørt):
    - «Inviter en venn» øverst på «venner», med QR-kode, «Del lenken» og «Lag ny lenke».
    - Lenken går til `mittvennskap.no/v/` (nettsiden `nettside/v/index.html`, lastet opp), som åpner appen.
    - Den som åpner lenken, sender en venneforespørsel som eieren godtar. Lenken er gyldig i 7 dager.
    - Nye pakker: `react-native-qrcode-svg` og `react-native-svg`.
    - Å åpne en lenke kan bare testes i en TestFlight-versjon.
  - **Profilbilde og 7 symboler** (`011_profilbilde.sql`, kjørt). Kan endres i Innstillinger og ved å trykke på profilbildet på profilen, og lagres med en gang. Bildet er privat (bare venner), og gammelt bilde slettes. Støvel-symbolet er tatt ut av utvalget, men tegningen er beholdt.
  - **Brukernavn:**
    - Gamle brukernavn holdes av i 30 dager (`012_brukernavn_holdes_av.sql`, kjørt).
    - Bytte av brukernavn må bekreftes.
    - «Lagre / Forkast endringer» når man går tilbake fra Innstillinger med ulagrede endringer.
    - Testet og virker.
  - **Design:**
    - Salviegrønn «Ledig». Utlånt beholdes grå.
    - Tydeligere kalender: opptatte dager er gjennomstreket, og med maks lånetid vises dagene man kan velge.
    - Egne bekreftelser med v-hjertet fra app-ikonet for lån og legg ut (`Kvittering.tsx`, `VHjerte.tsx`).
    - +-knappen står lenger ned.
    - Trykk på eget navn på profilen åpner Innstillinger.
  - **Personvernerklæringen:** Oppdatert med profilbilde, invitasjonslenke og brukernavn som holdes av (sist oppdatert 30.12.2026).
  - **Backlog:**
    - Aldersgrense satt til 16 år (som i personvernerklæringen).
    - Nytt punkt: velg størrelse på rutene i feeden.
    - Fjernet: profilbilde og grønn «Ledig».
    - Invitasjonspunktet er kortet ned til «‹Ikke søkbar› profil».
- **Status:**
  - Alt er pushet. Endringene er sett i Expo Go og ser bra ut.
  - Ikke testet: å åpne invitasjonslenken (krever nytt TestFlight-bygg).
  - Testerne er ikke invitert ennå. Testpakken ligger klar hos Claude.
- **Neste:**
  - Bygg ny TestFlight-versjon, med invitasjon, profilbilde, versjonslinje og alt fra i dag. Test invitasjonslenken med smw.
  - Send testpakken til de første 2–3 vennene.
  - Sjekk om det gamle Supabase-prosjektet finnes.
- **Åpne spørsmål:**
  - Skal oppstartspåminnelsen også si «skann den nye QR-koden»?
  - Skal gamle ting med vilkåret «Maks to uker» få maks lånetid 14 dager automatisk (SQL)?

## 2026-12-29 (sen kveld)
- **Gjort:**
  - **Testet og virker i Expo Go:**
    - «Send ny kode» med nedtelling.
    - Brukernavnsiden: rød tekst om navnet er tatt, og «Tilbake» sletter den tomme kontoen.
    - Ny «Tilbake» øverst til venstre i e-post- og kodesteget («Bruk en annen e-post» er fjernet).
  - **Rettet feil med e-postmalen for nye brukere:** Supabase sender malen «Confirm signup» til nye brukere. Den må ha koden (`{{ .Token }}`), ikke lenke. Malen er nå «Velkommen til vennskap – her er koden din». Testet og virker.
  - **Nytt TestFlight-bygg** er ferdig og sendt til test. Det inneholder ikke versjonslinjen.
  - **Versjonslinje nederst i Innstillinger** («vennskap 1.0.0 (bygg X)»), med pakken `expo-application`. Kommer med i neste bygg.
  - **Personvernerklæringen:** Google-navnet «vises ikke for andre, men foreslås hvis du velger å vise fullt navn».
  - **Ukestatistikk på e-post** (`009_ukestatistikk.sql`, kjørt):
    - Hver søndag kl. 09 UTC (kl. 10 vinter, kl. 11 sommer) til `hei@mittvennskap.no`. Bare tall, ingen navn.
    - Bruker `pg_cron` og `pg_net`, og Brevo-nøkkelen `supabase-statistikk` (bare transaksjonell e-post) ligger i Supabase Vault som `brevo_api_key`.
    - Test-e-post sendt og mottatt.
  - **Testpakke:** Nytt spørsmål 14, om aldersgruppe (valgfritt).
  - **Backlog:** Nye punkter «Aldersgrense» (før lansering) og «Forny Brevo-nøkkelen før 29. desember 2027».
  - Testkontoen `kvartoverhalv` er slettet. `smw` er en ekte testbruker og beholdes.
- **Status:**
  - Alt er pushet.
  - Bygget venter på Apple. Det må legges til den eksterne gruppen med «What to Test» hvis det ikke er gjort.
  - Ikke testet: den første automatiske søndagsutsendelsen.
- **Neste:**
  - Send testpakken til de første 2–3 vennene når bygget er godkjent.
  - Sjekk om det gamle Supabase-prosjektet finnes (se prosjektlisten i Supabase), og slett det i så fall.
- **Åpne spørsmål:**
  - Skal oppstartspåminnelsen også si «skann den nye QR-koden»?
  - Skal gamle ting med vilkåret «Maks to uker» få maks lånetid 14 dager automatisk (SQL)?

## 2026-12-29 (kveld)
- **Gjort:**
  - **Brevo:**
    - Databehandleravtalen (DPA) er en del av Brevos vilkår, som ble godtatt da kontoen ble laget. Punktet er fjernet fra backloggen.
    - Sporing kan ikke slås av i gratisplanen. Anonym sporing for transaksjonelle e-poster er slått på (Settings → Automations → Transactional emails → Tracking).
  - **Personvernerklæringen:** Den sier nå at Brevo registrerer åpning og lenketrykk anonymt, at det bare brukes til samlet statistikk, og at vennskap ikke bruker det.
  - **Nettside på mittvennskap.no** (`nettside/index.html`, lastet opp til public_html):
    - Enkel side i appens stil, som viser «E-posten din er bekreftet» når man kommer fra bekreftelseslenken.
    - Henter ingenting utenfra, og fjerner innloggingsdata fra adressen.
    - Erstatter den åpne mappeoversikten. Sjekket at siden ligger ute og er lik filen.
  - **Supabase:** Site URL er endret fra `localhost:3000` til `https://mittvennskap.no`.
  - **Backlog:** Nytt punkt «Vurder ny e-posttjeneste uten sporing». Fjernet DPA og Site URL, som er ferdige.
- **Status:**
  - Alt er pushet.
  - Ikke testet: bekreftelseslenken hele veien til nettsiden, «Send ny kode» med nedtellingen, og brukernavnsiden med live-sjekk og «Tilbake».
  - Testkontoene `kvartoverhalv` og `smw` finnes fortsatt.
- **Neste:**
  - Test det som gjenstår i Expo Go, gjerne med en ny testkonto via e-post (det tester også bekreftelseslenken).
  - Bygg ny TestFlight-versjon, og send testpakken til testerne.
- **Åpne spørsmål:**
  - Skal testkontoene slettes nå, eller beholdes til senere testing?
  - Skal oppstartspåminnelsen også si «skann den nye QR-koden»?
  - Skal gamle ting med vilkåret «Maks to uker» få maks lånetid 14 dager automatisk (SQL)?

## 2026-12-29 (dekker også 27. og 28. desember)
- **Gjort:**
  - **Personvernerklæring i appen** (27.12). Oppdatert med Apple-innlogging, e-postinnlogging og Brevo. Kontaktadressen er nå `hei@mittvennskap.no`, og den er sist oppdatert 29. desember 2026.
  - **Nytt app-ikon** (v-hjerte, offwhite på lavendel). Alle ikonforslagene ligger i `design/ikon-forslag/`.
  - **TestFlight:**
    - Apple-utviklerkonto, app-ID `no.mittvennskap.app`, Expo-prosjekt og `eas.json` er satt opp.
    - Bygg 3 og 4 er lastet opp, og bygg 4 har Apple-innlogging. Det kan ha kommet et bygg 5 til.
    - Den eksterne gruppen med Sindre venter på Apples godkjenning (Beta App Review).
  - **Innlogging:**
    - Logg inn med Apple er testet og virker i TestFlight.
    - Google-knappen ser ut som Apple-knappen.
    - **Logg inn med e-postkode** via Brevo, med avsender `hei@mittvennskap.no` og DNS satt opp hos domene.no. Testet og virker, men e-posten havner i søppelpost. Teksten i appen ber brukeren sjekke søppelposten.
    - «Send ny kode» kan trykkes etter 60 sekunder.
  - **Brukernavnsiden:** Den viser med rød tekst om navnet er tatt mens man skriver. «Tilbake» sletter den tomme kontoen.
  - **Innstillinger:**
    - Bryteren for «vis fullt navn» synes i mørk modus. Testet.
    - «Slett konto» er flyttet opp, så teksten under ikke kuttes. Testet.
  - **E-postmaler i Supabase:** Malene for kode og bekreftelse er på norsk i appens stil.
  - **Testet med tre kontoer i databasen:** Ingen ser andres vennskap eller forespørsler. Ingen ser profiler, ting, lån eller bilder fra noen de ikke er venner med.
  - **Backlog:**
    - Nye punkter:
      - Trygghet: misbruk, bots og ekte venner
      - Flytte kontoer til `hei@` og organisasjonen
      - Trekke tilbake Apple-innlogging ved sletting
      - Eget domene for Google-innloggingen
      - E-postene på engelsk
      - Velkomstmelding første gang man logger inn
      - DPA og sporing i Brevo
      - Site URL i Supabase
    - Fjernet: Apple-innlogging og testversjon for venner, som er ferdige.
  - **Testpakke til testere** (velkomst, 13 spørsmål og en kort personverntekst) er lagret hos Claude. Plan: 2–3 venner som hver sier hvilke venner Hilde skal legge inn. Ingen offentlig lenke.
- **Status:**
  - Alt er pushet.
  - Ikke testet på mobilen: «Send ny kode» med nedtellingen, og brukernavnsiden med live-sjekk og «Tilbake».
  - Testkontoene `kvartoverhalv` og `smw` finnes fortsatt, og det gjør også en ventende forespørsel fra kvartover til kvartoverhalv.
- **Neste:**
  - Godta DPA i Brevo, slå av sporing i Brevo og sjekk Site URL i Supabase.
  - Test det som gjenstår i Expo Go, og bygg så en ny TestFlight-versjon.
  - Send testpakken til testerne.
- **Åpne spørsmål:**
  - Skal testkontoene slettes nå (det tester også slettingen), eller beholdes til senere testing?
  - Skal oppstartspåminnelsen også si «skann den nye QR-koden»?
  - Skal gamle ting med vilkåret «Maks to uker» få maks lånetid 14 dager automatisk (SQL)?

## 2026-12-22
- **Gjort:**
  - **Slett konto (GDPR)** (`007_slett_konto.sql`, kjørt). Knappen ligger nederst i Innstillinger og har en «Er du sikker?»-bekreftelse.
    - Sletter bilder, profil, venner, ting og lån.
    - Stoppes hvis brukeren har et pågående lån.
    - Testet: brukeren er borte fra Users, og ingen bilder ligger igjen.
  - **Meld levert tilbake** (`008_meld_levert.sql`, kjørt). Låneren trykker «Jeg har levert den tilbake», og eieren trykker «Bekreft levert». Lånet regnes som pågående til eieren har bekreftet. Testet og virker.
  - **Varselprikker** på fanene «venner» (venneforespørsler) og «lån» (låneforespørsler og «sier den er levert»). «lån» åpner «Låner ut» når noe venter der.
  - **Forsiden:**
    - Sortering: Nyeste, Ledig først og Etter venn.
    - Fanen heter «vennskap» og har en «v» i logo-fonten som ikon.
    - Står det ingenting der, vises «skapet er tomt» midt på skjermen.
  - **Design:**
    - Alle fanenavn og hovedoverskrifter har liten forbokstav.
    - Overskriftene «venner», «lån», «legg ut noe fint» og «min profil» bruker logo-fonten i lavendel.
    - Lån- og profil-ikonene er gjort litt mindre.
  - **Legg ut:**
    - «Hva er det?» er obligatorisk og vises med stjerne og markering hvis det mangler.
    - Klær og sko har faste størrelser med mulighet for flervalg og egendefinert størrelse.
    - «Se hvordan det blir» ligger nederst i skjemaet.
  - **Ting:** Egne utlånte ting viser «Utlånt til X · tilbake dato», og utlånte ting er tonet ned.
  - `npm start` starter nå med tunnel.
  - **Backlog:**
    - Nye punkter: «Nærmest»-sortering (personvern), «Skjul en venns ting fra feeden» og push-varsler (personvern).
    - Invitasjonslenke er slått sammen med «ikke søkbar profil».
    - Slette konto er fjernet fordi den er ferdig.
- **Status:**
  - Alt er pushet.
  - Ikke testet på mobilen: maks lånetid på en ting som er redigert etter endringen, obligatorisk felt, flervalg av størrelser og lys/mørk-valget.
- **Neste:** Velg mellom invitasjonslenke og «ikke søkbar» (personvern), testversjon for Android, eller «Ledig fra …».
- **Åpne spørsmål:**
  - Skal oppstartspåminnelsen også si «skann den nye QR-koden, ikke åpne fra ‹nylig brukt›»?
  - Skal gamle ting med vilkåret «Maks to uker» få maks lånetid 14 dager automatisk (SQL)?

## 2026-12-21
- **Gjort:**
  - **Innlogging:** Login og brukernavn vises nå direkte fra rotoppsettet, og svart skjerm ved utlogging er fikset. Google spør alltid hvilken konto du vil bruke.
  - **Venner og Hjem:** Man kan trykke seg inn på vennens profil og se «Skapet til X». Hjem viser en feed med vennenes ting, med kategorifilter og merkene «Ledig» og «Utlånt».
  - **Lån:**
    - Forespørsel med egen kalender, melding og vilkår (`005_lan.sql`, kjørt).
    - Lån-fanen har «Jeg låner ut» og «Jeg låner».
    - Utleier kan svare med «Godkjenn utlån» og markere «Utlevert».
    - Låners melding vises på alle pågående lån.
  - **Blokkere datoer og maks lånetid** (`006_blokker_og_lanetid.sql`, kjørt).
    - Eieren kan blokkere datoer på tingen eller når den legges ut.
    - Eieren kan velge maks lånetid. Kalenderen stopper ved grensen, og databasen avviser for lange lån.
    - ⚠️ **Personvern:** Bare eieren ser blokkeringene. Venner ser bare at dagene er opptatt.
  - **Design:**
    - Menyen har fått en strek under aktiv fane.
    - Hjem har overskriften «I mine vennskap».
    - Fra- og Til-boksene i låneskjemaet er mindre, og meldingsfeltet ligger nå over kalenderen.
  - **Skrift:** Nunito i hele appen via `components/Tekst.tsx`. Logoen bruker fortsatt Palanquin Dark.
  - **Lys/mørk modus** kan velges under Innstillinger. Valget lagres bare på telefonen.
  - **Backlog:** Lagt til punkter fra det gamle Lovable-prosjektet: favoritter, søk og filter, forleng lån, «Ledig fra …», passform og tilstand, og grønn for «Ledig». «Velge mørk/lys modus» er fjernet fordi den er gjort.
- **Status:**
  - Testet og virker: forespørsel, godkjenning og Utlevert.
  - Ikke testet på mobilen: Levert tilbake, blokkering, maks lånetid, Nunito, lys/mørk-valget og det nye låneskjemaet.
- **Neste:**
  1. Test punktene over, gjerne sammen med en venn.
  2. Lån steg 2: chat per lån.
  3. Lån steg 3: påminnelse om å levere tilbake.
- **Åpne spørsmål:**
  - Når skal vi kjøpe Apple-utviklerkonto, slik at venner kan teste?
  - Skal «Ledig» få grønn farge?

## 2026-12-16
- **Gjort:**
  - Testet Legg ut: tingen vises med bilde i «Mitt skap». ✅
  - ⚠️ **GPS-sjekk bestått:** Opplastet bilde har ingen GPS, telefonmodell eller tidspunkt, og er krympet til 1200×1600. Sjekket på ett bilde fra biblioteket. Kamerabilde er ikke sjekket.
  - **Detaljside** (`app/ting/[id].tsx`): bilder man kan sveipe i, info og vilkår. For egne ting: **Rediger** (`app/rediger/[id].tsx`) og **Slett**, som ikke tillates mens tingen er lånt ut.
  - **Forhåndsvisning** før publisering og ved redigering.
  - **Sveip i bilder** direkte i rutenettet på profilen.
  - **«Om deg»** (maks 300 tegn) i Innstillinger, vist på profilen. Bare venner ser den (`004_bio.sql`, kjørt).
  - Knappen på Legg ut er løftet litt.
  - Prøvde å la en venn teste via Expo Go. **Det går ikke:** Expo Go krever nå at telefonen og Macen er logget inn med samme Expo-konto. Prøvde ngrok og utlogging, så ngrok-pakken ble fjernet igjen. Macen er logget inn på Expo igjen.
  - Backlog: «Testversjon for venner» er lagt til.
- **Status:** Detaljside, redigering, sletting, forhåndsvisning, sveip og «Om deg» er bygget, men ikke testet på mobilen. Venner er ikke testet.
- **Neste:**
  1. Test detaljside, redigering, sletting, forhåndsvisning, sveip og «Om deg».
  2. Test Venner med en annen egen Gmail-konto, lagt inn som testbruker. Logg ut og inn i appen.
  3. Hjem: feed med vennenes ting.
  4. Lån: forespørsel, vilkår, godkjenning, chat og påminnelse.
- **Åpne spørsmål:** Når skal vi kjøpe Apple-utviklerkonto, slik at venner kan teste (se BACKLOG.md)?

## 2026-12-15 (forts.)
- **Gjort:**
  - **Navn og personvern:** Appen viser brukernavnet, ikke Google-navnet. Google-navnet kopieres ikke lenger inn i profilen, og søk viser bare brukernavn (`002_navn.sql`, kjørt).
  - ⚠️ **Sikkerhet:** Innloggingen bruker nå sterk PKCE (SHA-256) via `expo-crypto`. Feilsøkingslinjen og den gamle IP-adressen i Supabase er fjernet.
  - **Expo Router:** Meny med fem faner (Hjem, Venner, Legg ut, Lån, Profil). Startsiden `app/index.tsx` sender deg til riktig sted. Svart skjerm ved innlogging og utlogging er fikset.
  - **Tekstfil:** All tekst ligger i `vennskap/lib/tekster.ts`, så engelsk kan legges til senere.
  - **Profil og Innstillinger:** Endre brukernavn, vise fullt navn til venner og logge ut. Testet og virker.
  - **BACKLOG.md** er opprettet, og spredte gjøremål er flyttet dit. Nye regler i CLAUDE.md: backlog, og at oppstarten foreslår 3 saker.
  - **Venner:** Søk, forespørsler (godta, avslå, angre) og venneliste med fjerning (`003_venner.sql`, kjørt). Ikke testet med to kontoer.
  - **Legg ut:** Bilder (kamera eller bibliotek, opptil 6), felter, kategori og vilkår. Bildene krympes og lastes opp privat. Profilen viser bilder i «Mitt skap». Nye pakker: `expo-image-picker` og `expo-image-manipulator` (installert med `--legacy-peer-deps` på grunn av en versjonskonflikt i valgfrie nettpakker). Utseendet er rettet og ser bra ut.
- **Status:** Alt over er bygget. Det er ikke bekreftet at det å legge ut en ting med bilde helt til «Mitt skap» virker. Venner er ikke testet med to kontoer.
- **Neste:**
  1. Test Legg ut helt til tingen vises i «Mitt skap».
  2. ⚠️ Sjekk at skjult informasjon (GPS-posisjon) er fjernet fra et opplastet bilde. Last ned bildet fra Supabase Storage og gi det til Claude.
  3. Legg inn en venn som testbruker i Google og test Venner.
  4. Hjem: feed med vennenes ting.
  5. Lån: forespørsel, vilkår, godkjenning, chat og påminnelse.
- **Åpne spørsmål:** Ingen nye. Se BACKLOG.md.

## 2026-12-15
- **Gjort:**
  - **Google-innlogging virker!** Kom fram til «Velg brukernavn»-siden.
  - Årsak til `localhost`-feilen: Supabase godtar aldri returadresser med IP-adresse (f.eks. `exp://192.168.86.103:8081/--/auth`) – et sikkerhetsvalg i Supabase, sett i kildekoden deres. Listen over godkjente adresser hjelper ikke.
  - Løsning ved testing i Expo Go: start med tunnel (`cd vennskap` og `npx expo start --tunnel`). Da får appen en vanlig nettadresse (`exp://….exp.direct`) som godtas via `exp://**`. Den ferdige appen bruker `vennskap://` og har ikke dette problemet.
  - Supabase-prosjektet hadde gått i dvale (gratisprosjekt, feil 526 «hibernation»). Våknet av seg selv etter første forespørsel.
- **Status:** Innlogging virker med tunnel. Brukernavnskjermen er ikke testet ferdig.
- **Neste:**
  1. Test å velge brukernavn.
  2. Fjern feilsøkingslinjen i `lib/auth.ts` og den overflødige adressen `exp://192.168.86.103:8081/--/auth` i Supabase.
  3. ⚠️ Sikkerhet: fiks advarselen «WebCrypto API is not supported» (innloggingen bruker svakere PKCE «plain»). Må fikses før venner tester.
  4. Installer Expo Router (godkjent) og begynn på feeden.
- **Åpne spørsmål:**
  - Skal `npm start` endres til tunnel-modus?
  - Apple-utviklerkonto: venter til vennene skal teste / før lansering.
  - Gammelt Supabase-prosjekt med «vennskap-rester» – sjekk og slett ved anledning.

## 2026-12-05
- **Gjort:**
  - Google slått på i Supabase (var ikke lagret). E-postinnlogging slått av – bare Google er på.
  - Ny regel i CLAUDE.md: «Lagre» = commit og push.
  - Skjerm for å velge brukernavn etter første innlogging (`vennskap/screens/UsernameScreen.tsx`). Ikke testet på mobil.
  - Feilsøking av Google-innlogging: etter Google sendes man til `localhost` (Supabase godtar ikke returadressen fra appen). Redirect URLs `vennskap://**` og `exp://**` er lagt inn og ser riktige ut.
  - Lagt inn midlertidig utskrift i `vennskap/lib/auth.ts` («FEILSØKING redirectTo») for å se hvilken returadresse appen sender.
  - Stoppet to gamle Expo-prosesser fra i går som forvirret mobilen.
- **Status:** Google-innlogging stopper på `localhost`-feil. Expo måtte startes på nytt (QR-koden kom ikke) – ikke bekreftet at den kjører nå.
- **Neste:**
  1. Start appen med `npm start` (sjekk at bare én Expo kjører) og skann QR-koden.
  2. Trykk «Fortsett med Google» og kopier linjen `FEILSØKING redirectTo:` fra terminalen.
  3. Fiks returadressen, test innlogging og brukernavn.
  4. Fjern feilsøkingslinjen i `lib/auth.ts`.
  5. Installer Expo Router (godkjent) og begynn på feeden.
- **Åpne spørsmål:**
  - Apple-utviklerkonto: venter til vennene skal teste / før lansering.
  - Gammelt Supabase-prosjekt med «vennskap-rester» – sjekk og slett ved anledning.

## 2026-12-04 (kveld)
- **Gjort:**
  - Intervju om appen. Beskrivelse og designvalg skrevet i README. Appen heter **vennskap** (små bokstaver).
  - Designforslag på lerret: https://claude.ai/artifact/FHirFZ7MBHVgNdmyNz57cF (feed, ting, låneforespørsel, lån, legg ut, profil, venner, chat + fargeforslag). Valgt: lavendel, dansk preg, Palanquin Dark i logo, Inter ellers.
  - Valgt teknologi: React Native med Expo + Supabase (EU). Sikkerhet og GDPR lagt inn som øverste regel i CLAUDE.md.
  - Expo-prosjekt i `vennskap/`. Appen kjører på mobilen via Expo Go.
  - Supabase-prosjekt opprettet (EU). Databasen satt opp med tilgangsregler (`vennskap/supabase/migrations/001_oppsett.sql`) – testet at ikke-innloggede blokkeres.
  - Google-innlogging: satt opp i Google Cloud og Supabase. Kode for innloggingsskjerm og midlertidig hjemskjerm skrevet.
  - Snarvei: `npm start` fra MittVennskap-mappen.
- **Status:** Innloggingsskjermen vises på mobilen. Google-innlogging er **ikke testet ennå**.
- **Neste:**
  1. Sjekk at Redirect URLs (`vennskap://**` og `exp://**`) er lagt inn i Supabase → Authentication → URL Configuration.
  2. Test «Fortsett med Google» på mobilen.
  3. Apple-innlogging (krever Apple-utviklerkonto, 99 USD/år).
  4. Begynne å bygge feeden.
- **Åpne spørsmål:**
  - Har du (eller skal du kjøpe) Apple-utviklerkonto?
  - Et gammelt Supabase-prosjekt med «vennskap-rester» finnes – sjekk og slett ved anledning.

## 2026-12-04
- **Gjort:** Koblet prosjektet til GitHub (kvartover/MittVennskap). Laget CLAUDE.md med arbeidsregler, oppstartsrutine og avslutningsrutine. Opprettet LOGG.md (nye oppføringer legges øverst, gamle beholdes).
- **Status:** Bare oppsett er på plass. Ingen kode ennå.
- **Neste:** Bestemme hva MittVennskap skal være og starte på det.
- **Åpne spørsmål:** Ingen.
