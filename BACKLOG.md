# Backlog

Ting vi skal gjøre senere.

## Funksjoner
- **Profilbilde.** Man kan legge til eget profilbilde, som lagres privat, så bare venner ser det. Vil man ikke ha bilde, velger man blant et knippe egendesignede symboler i samme stil som appen (lavendel, dansk, leken). Databasen har allerede et felt for profilbilde (`profiles.avatar_path`) og privat bildelagring.
- **Invitasjonslenke** for å legge til venner.
- **Engelsk.** Legges til i `vennskap/lib/tekster.ts`. Appen velger språk ut fra telefonens innstilling, trolig med `expo-localization`.
- **Velge mørk eller lys modus.** Brukeren kan velge Lys, Mørk eller Følg telefonen i Innstillinger, og valget huskes. I dag følger appen alltid telefonen.
- **Vennegrupper** (kanskje). I første versjon ser alle venner alt.
- **Abonnement**, for eksempel 5 venner gratis og betaling over det. Ikke i første versjon. Detaljene er ikke avklart.

## Ikke avklart
- **Ansvar ved lån.** Forslaget er at eieren setter vilkår per ting, og at låneren bekrefter dem ved forespørsel.

## Innlogging og oppsett
- **Apple-innlogging.** Krever Apple-utviklerkonto (99 USD/år). Venter til vennene skal teste, eller til lansering.
- **Testversjon for venner.** Expo Go virker bare for utvikleren selv, fordi telefonen og Macen må være logget inn med samme Expo-konto. Venner trenger derfor en ekte testversjon: en development build eller TestFlight. På iPhone krever det Apple-utviklerkonto (henger sammen med Apple-innlogging). For Android kan vi lage en fil som installeres direkte, uten Apple-konto.
- **`npm start` i tunnel-modus.** Skal snarveien alltid starte med `--tunnel`? I dag må man skrive `cd vennskap` og `npx expo start --tunnel`.
- **Pakkeoppdateringer.** `expo-doctor` foreslår små oppdateringer av `expo`, `react-native` og `expo-secure-store`.
- **Sårbarheter.** Sjekk hva `npm audit` melder om pakker med sårbarheter.
- **Gammelt Supabase-prosjekt** med «vennskap-rester». Sjekk det og slett det.

## Før lansering
- **Slette konto (GDPR).** Brukeren skal kunne slette kontoen og alle data, også bilder. Knappen legges i Innstillinger.
- Skriv en personvernerklæring som forklarer hva vi lagrer, hvorfor, hvor (EU) og hvordan man sletter kontoen. Den må være ferdig før Google-appen publiseres.
- Fjern `exp://**` fra Redirect URLs i Supabase. Den brukes bare til testing i Expo Go.
- Google: publiser appen i Google Auth Platform. I dag har den bare testbrukere.
