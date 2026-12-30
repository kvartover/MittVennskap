# Backlog

Ting vi skal gjøre senere.

## Funksjoner
- **Profilbilde.** Man kan legge til eget profilbilde, som lagres privat, så bare venner ser det. Vil man ikke ha bilde, velger man blant et knippe egendesignede symboler i samme stil som appen (lavendel, dansk, leken). Databasen har allerede et felt for profilbilde (`profiles.avatar_path`) og privat bildelagring.
- **Invitasjonslenke og «ikke søkbar» profil.** En lenke man kan dele for å legge til venner. ⚠️ Personvern: brukeren kan også velge at profilen ikke skal kunne finnes i søk (bryter i Innstillinger). Da blir man bare venn via lenken. Lenken bør kunne fornyes, eller slutte å virke etter en tid, så den ikke kan misbrukes hvis den spres.
- **Favoritter.** Et hjerte på ting man vil låne senere, med en egen liste.
- **Søk og filter på Hjem.** Fritekstsøk, størrelse, og «ledig mellom to datoer».
- **Forleng lån.** Låneren kan be om å forlenge et pågående lån, og eieren godkjenner.
- **«Ledig fra …»** på utlånte ting, så man ser når den blir ledig igjen.
- **Passform og tilstand** på tingen, f.eks. «Liten i størrelsen» og «Som ny».
- **Grønn for «Ledig».** Vurder en dempet salviegrønn farge på merket «Ledig», og behold lavendel ellers.
- **Sortering «Nærmest» på Utforsk.** ⚠️ Personvern: krever at brukeren oppgir sted. Det må i så fall være valgfritt, bare by eller postnummer (aldri adresse), og bare synlig for venner. For å regne avstand trengs en oversikt over hvor postnumrene ligger.
- **Engelsk.** Legges til i `vennskap/lib/tekster.ts`. Appen velger språk ut fra telefonens innstilling, trolig med `expo-localization`.
  - **E-postene på engelsk.** Supabase har bare én mal per e-posttype. Appen lagrer brukerens språk (`no`/`en`) på kontoen, og malene viser norsk eller engelsk ut fra det. Test om det også virker i emnefeltet. ⚠️ Personvern: språket er en ekstra opplysning om brukeren og må nevnes i personvernerklæringen.
- **Skjul en venns ting fra feeden.** Man kan skjule en venns ting fra sin egen feed uten å fjerne vennskapet. Vennen ser fortsatt dine ting og får ikke beskjed. Man kan angre når som helst.
- **Push-varsler på telefonen.** Varsel på låseskjermen ved venneforespørsel, låneforespørsel, godkjent lån, «levert tilbake» og påminnelse om retur (se README). Krever ekte testversjon (ikke Expo Go). ⚠️ Personvern: vi må lagre en varslingsnøkkel per telefon, og den må slettes ved utlogging og sletting av konto. Varslene bør ikke vise detaljer på låseskjermen uten at brukeren vil.
- **Vennegrupper** (kanskje). I første versjon ser alle venner alt.
- **«Gis bort» og kanskje «Til salgs»** (langt fram i tid). Egne seksjoner for ting man gir bort eller selger. «Til salgs» bryter med regelen i README om at det ikke skal være betaling mellom brukere, så den må avklares først.
- **Velkomstmelding første gang man logger inn.** Forteller kort om abonnementsløsningen: hva som er gratis, hva som koster og hvor mye. Henger sammen med «Abonnement» under, men kan komme før, f.eks. med «appen er gratis nå».
- **Abonnement**, for eksempel 5 venner gratis og betaling over det. Ikke i første versjon. Detaljene er ikke avklart.

## Trygghet
- **Hindre misbruk og «shady» bruk.** Appen skal ikke kunne brukes til noe annet enn utlån mellom venner. Bilder må kunne sjekkes (verifisering av bilder). Hvordan er ikke avklart, for eksempel melde fra om bilder eller ting, og/eller automatisk sjekk av bilder. ⚠️ Personvern: automatisk sjekk betyr at bildene sendes til en tjeneste. Den må i så fall ligge i EU og stå i personvernerklæringen.
- **Hindre bots.** Falske kontoer og automatiserte innlogginger skal ikke slippe inn. Hvordan er ikke avklart.
- **Ekte venner, ingen popularitet.** Folk skal være trygge på at de er venner med egne venner. Det skal ikke bli en «popularitetsgreie»: ingen kan se andres venner, og det skal ikke vises antall venner eller noen rangering. At venner ikke ser hverandres venner er ordnet i databasen, og det er testet med tre kontoer 29. desember 2026 (også at man ikke ser profiler, ting, lån eller bilder fra ikke-venner). Henger sammen med «Invitasjonslenke og «ikke søkbar» profil».

## Ikke avklart
- **Ansvar ved lån.** Forslaget er at eieren setter vilkår per ting, og at låneren bekrefter dem ved forespørsel. Mulig tekst i vilkårene (fra det gamle prosjektet): avtalen er mellom de to vennene, og appen er ikke ansvarlig for skade, tap eller uenighet.

## Innlogging og oppsett
- **Vurder ny e-posttjeneste uten sporing.** Brevo sporer åpning og lenketrykk i e-postene, og det kan ikke slås av i gratisplanen (bare for Enterprise). Sporingen er satt til anonym (29.12.2026), og det står i personvernerklæringen. Finn en tjeneste i EU der sporing kan slås av, før lansering. ⚠️ Personvern: vi skal ikke spore brukerne.
- **Pakkeoppdateringer.** `expo-doctor` foreslår små oppdateringer av `expo`, `react-native` og `expo-secure-store`.
- **Sårbarheter.** Sjekk hva `npm audit` melder om pakker med sårbarheter.
- **Forny Brevo-nøkkelen for ukestatistikken før 29. desember 2027.** Nøkkelen `supabase-statistikk` (bare «Transactional email») utløper da. Lag en ny i Brevo og bytt verdien til `brevo_api_key` i Supabase Vault. Den utløper også etter 90 dager uten bruk.
- **Gammelt Supabase-prosjekt** med «vennskap-rester». Sjekk det og slett det.

## Før lansering
- **Aldersgrense: 16 år.** Brukeren bekrefter «Jeg er 16 år eller eldre» når kontoen lages. Det står allerede i personvernerklæringen. 16 er strengere enn grensen for å samtykke selv i Norge (13), så vi trenger aldri samtykke fra foreldre. App Store og Google Play krever også en aldersgrense. ⚠️ Personvern: alderen trenger ikke lagres, bare bekreftelsen.
- **Personvernerklæring:** den ligger i appen (`personvern` i `vennskap/lib/tekster.ts`). Gjenstår:
  - Bytt «vennskap» som ansvarlig til organisasjonsnavnet når det finnes.
  - Legg den på en offentlig nettside (f.eks. mittvennskap.no/personvern). App Store og Google krever en lenke.
  - Sjekk om Supabase har sikkerhetskopier som kan inneholde slettede data en kort tid, og skriv det i så fall inn.
- Fjern `exp://**` fra Redirect URLs i Supabase. Den brukes bare til testing i Expo Go.
- **Flytt kontoene til mittvennskap.no / organisasjonen.** Flere tjenester er satt opp med privat e-post eller privatperson. Bruk `hei@mittvennskap.no` (finnes og er i bruk). Gjelder:
  - Brevo (laget med privat e-post).
  - Apple-utviklerkontoen (registrert på privatperson, så navnet vises i TestFlight og App Store).
  - Sjekk også Expo, Supabase og Google.
- **Trekk tilbake Apple-innlogging ved sletting av konto.** Apple krever at appen sier fra til Apple når noen med Apple-innlogging sletter kontoen. ⚠️ Sikkerhet: det krever en hemmelig nøkkel fra Apple, som må ligge på serveren (Supabase), aldri i appen eller på GitHub.
- **Google-innloggingen:**
  - Publiser appen i Google Auth Platform. I dag har den bare testbrukere, så bare de kan logge inn.
  - Innloggingen viser nå Supabase-adressen (xxxx.supabase.co), og det ser suspekt ut. Bytt til eget domene, f.eks. auth.mittvennskap.no (koster ekstra hos Supabase), og sett opp navn og logo i Google Auth Platform.
