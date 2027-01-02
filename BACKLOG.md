# Backlog

Ting vi skal gjøre senere.

## Må testes
- **Fjerne venn under lån.** Prøv å fjerne en venn mens dere har et lån som pågår eller er godkjent. Da skal det komme «Dere har et lån som pågår», og vennskapet skal bli stående (laget 2.1.2027, SQL kjørt). Krever at smw først godtar venneforespørselen.

## Funksjoner
- **Favoritter.** Et hjerte på ting man vil låne senere, med en egen liste.
- **Velg størrelse på rutene på «vennskap» (feeden).** Brukeren kan bytte mellom større og mindre ruter. To ruter i bredden er standard. Valget lagres på telefonen og huskes til neste gang.
- **Søk og filter på Hjem.** Fritekstsøk, størrelse, og «ledig mellom to datoer».
- **Forleng lån.** Låneren kan be om å forlenge et pågående lån, og eieren godkjenner.
- **«Ledig fra …»** på utlånte ting, så man ser når den blir ledig igjen.
- **Passform og tilstand** på tingen, f.eks. «Liten i størrelsen» og «Som ny».
- **Sortering «Nærmest» på Utforsk.** ⚠️ Personvern: krever at brukeren oppgir sted. Det må i så fall være valgfritt, bare by eller postnummer (aldri adresse), og bare synlig for venner. For å regne avstand trengs en oversikt over hvor postnumrene ligger.
- **Engelsk.** Legges til i `vennskap/lib/tekster.ts`. Appen velger språk ut fra telefonens innstilling, trolig med `expo-localization`.
  - **E-postene på engelsk.** Supabase har bare én mal per e-posttype. Appen lagrer brukerens språk (`no`/`en`) på kontoen, og malene viser norsk eller engelsk ut fra det. Test om det også virker i emnefeltet. ⚠️ Personvern: språket er en ekstra opplysning om brukeren og må nevnes i personvernerklæringen.
- **Skjul en venns ting fra feeden.** Man kan skjule en venns ting fra sin egen feed uten å fjerne vennskapet. Vennen ser fortsatt dine ting og får ikke beskjed. Man kan angre når som helst.
- **Varsler: bjelle i appen og push-varsler på telefonen.**
  - **Bjelle i appen.** Et bjelle-ikon med en liste over varslene. Den kan ikke slås av, så ingen går glipp av en påminnelse.
  - **Push-varsler** på låseskjermen ved venneforespørsel, låneforespørsel, godkjent lån og «levert tilbake» (se README). Krever ekte testversjon (ikke Expo Go).
  - **Påminnelser om retur:**
    - Utlåner, dagen før: tingen skal leveres tilbake i morgen.
    - Utlåner, samme dag: «Husk å merke utlånet som levert».
    - Låner, dagen før: tingen skal leveres tilbake i morgen.
    - Låner, samme dag: «Husk å levere tilbake».
  - **Varslingsinnstillinger.** Push-varslene kan slås av og på i Innstillinger. Bjellevarslene kan ikke slås av.
  - **Ikke avklart:** tidspunkt på dagen (f.eks. kl. 09). Hopp over «dagen før» når lånet bare varer én dag? Varsel dagen etter hvis tingen ikke er merket som levert?
  - ⚠️ Personvern: vi må lagre en varslingsnøkkel per telefon, og den må slettes ved utlogging og sletting av konto. Skal stå i personvernerklæringen. Varslene bør ikke vise detaljer på låseskjermen uten at brukeren vil.
- **Vennegrupper** (kanskje). I første versjon ser alle venner alt.
- **«Gis bort» og kanskje «Til salgs»** (langt fram i tid). Egne seksjoner for ting man gir bort eller selger. «Til salgs» bryter med regelen i README om at det ikke skal være betaling mellom brukere, så den må avklares først.
- **Abonnement**, for eksempel 5 venner gratis og betaling over det. Ikke i første versjon. Detaljene er ikke avklart.
  - **Belønning til testere.** Takk for hjelpen, f.eks. gratis abonnement. Ikke avklart hvor lenge (en periode eller «livet ut»). Skal også stå i testpakken.
- **Se over teksten i velkomstmeldingen før testing.** Meldingen vises etter at en ny bruker har valgt brukernavn (laget 2.1.2027). Teksten ligger under `velkommen` i `vennskap/lib/tekster.ts`. Senere kan den også fortelle om abonnementet (se under).

## Trygghet
- **Hindre misbruk og «shady» bruk.** Appen skal ikke kunne brukes til noe annet enn utlån mellom venner. Bilder må kunne sjekkes (verifisering av bilder). Hvordan er ikke avklart, for eksempel melde fra om bilder eller ting, og/eller automatisk sjekk av bilder. ⚠️ Personvern: automatisk sjekk betyr at bildene sendes til en tjeneste. Den må i så fall ligge i EU og stå i personvernerklæringen.
- **Hindre bots.** Falske kontoer og automatiserte innlogginger skal ikke slippe inn. Hvordan er ikke avklart.
- **Ekte venner, ingen popularitet.** Folk skal være trygge på at de er venner med egne venner. Det skal ikke bli en «popularitetsgreie»: ingen kan se andres venner, og det skal ikke vises antall venner eller noen rangering. At venner ikke ser hverandres venner er ordnet i databasen, og det er testet med tre kontoer 29. desember 2026 (også at man ikke ser profiler, ting, lån eller bilder fra ikke-venner). «Søkbar profil» kan slås av i Innstillinger (laget 2.1.2027).

## Ikke avklart
- **Ansvar ved lån.** Forslaget er at eieren setter vilkår per ting, og at låneren bekrefter dem ved forespørsel. Mulig tekst i vilkårene (fra det gamle prosjektet): avtalen er mellom de to vennene, og appen er ikke ansvarlig for skade, tap eller uenighet.

## Innlogging og oppsett
- **Vurder ny e-posttjeneste uten sporing.** Brevo sporer åpning og lenketrykk i e-postene, og det kan ikke slås av i gratisplanen (bare for Enterprise). Sporingen er satt til anonym (29.12.2026), og det står i personvernerklæringen. Finn en tjeneste i EU der sporing kan slås av, før lansering. ⚠️ Personvern: vi skal ikke spore brukerne.
- **Pakkeoppdateringer.** Expo foreslår små oppdateringer av `expo` (58.1.5), `expo-router`, `react-native` og noen flere. Prøvd 2.1.2027: med `expo` 58.1.5 krasjer `npm start` («WebSocket is not a constructor» i `@expo/ws-tunnel`), så alt ble satt tilbake. Vent på neste versjon av `expo` og prøv igjen med `npx expo install --fix`. Virker ikke `npm start`, sett tilbake med `git checkout package.json package-lock.json` og `npm ci`.
- **Sårbarheter.** Sjekk hva `npm audit` melder om pakker med sårbarheter.
- **Forny Brevo-nøkkelen for ukestatistikken før 29. desember 2027.** Nøkkelen `supabase-statistikk` (bare «Transactional email») utløper da. Lag en ny i Brevo og bytt verdien til `brevo_api_key` i Supabase Vault. Den utløper også etter 90 dager uten bruk.
- **Gammelt Supabase-prosjekt** med «vennskap-rester». Sjekk det og slett det.

## Før lansering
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
