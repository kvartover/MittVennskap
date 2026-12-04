# MittVennskap

En privat app der venner låner hverandres ting – gratis. Vi har mye i skapene som bare henger der; hvorfor ikke dele?

## Plattform og mål
- iPhone og Android.
- Første versjon: test med venner.

## Teknologi
- App: React Native med Expo (én kode for iPhone og Android).
- Backend: Supabase (innlogging, database, bilder, sanntidschat). Data lagres i EU.

## Sikkerhet og personvern
- Brukernes sikkerhet og personvern (GDPR) er viktigst og skal aldri gå på kompromiss.
- Tilgangsregler i databasen: man ser bare det man har lov til (f.eks. bare venners ting).
- Private bilder – bare venner har tilgang.
- Minst mulig data om brukerne. Brukere kan slette konto og alle data.

## Innlogging
- Logg inn med Apple.
- Logg inn med Google.

## Før lansering (huskeliste)
- Fjern `exp://**` fra Redirect URLs i Supabase (brukes bare til testing i Expo Go).
- Google: publiser appen i Google Auth Platform (i dag bare testbrukere).

## Venner
- Private profiler. Full kontroll over hvem man er venn med.
- Legge til venner via søk + venneforespørsel, eller invitasjonslenke.

## Ting
- Alt mulig: klær, sko, accessories og mer.
- Per ting: bilder, kategori, størrelse, bemerkninger, ledige datoer, og om den er utlånt og hvor lenge.

## Synlighet
- Første versjon: alle venner ser alt.
- Senere (kanskje): vennegrupper.

## Finne ting
- Felles feed med nye ting fra venner.
- Hver venns profil («skap»).
- Søk og filter.

## Låne
- Velg datoer og send forespørsel. Eier godtar eller avslår.
- Chat per lån (f.eks. avtale henting).
- Påminnelse om retur.

## Ansvar
- Vennene avtaler seg imellom. Appen har ingen forpliktelse.

## Betaling
- Ingen betaling mellom brukere. Appen legger ikke opp til utleie mot betaling.
- Abonnement (f.eks. 5 venner gratis, betaling over det) – ikke i første versjon.

## Design
- Svært viktig.
- Moderne, rent og intuitivt. Ikke rotete.
- Mørk og lys modus.
- Designforslag (lerret): https://claude.ai/artifact/FHirFZ7MBHVgNdmyNz57cF

### Navn og logo
- Appen heter **vennskap** – alltid med små bokstaver.
- Logo i skrifttypen Palanquin Dark.

### Stil
- Dansk design: rolig, luftig, varmt og funksjonelt.
- Lav kontrast. Ingenting skal rope.
- Leken stemning («fot-bøyd-bak»): små sprett når man trykker.
- Vennlig, uformell tone, f.eks. «Lån den!», «Ute på eventyr», «Ikke nå».

### Skrift
- Logo: Palanquin Dark.
- Alt annet: Inter. Overskrifter halvfete (600), ikke fete.

### Farger (kan endres)
| | Lys modus | Mørk modus |
|---|---|---|
| Bakgrunn | #F7F5F1 (varm offwhite) | #141316 |
| Flater | #FFFFFF | #1E1C21 |
| Tekst | #2B2A2E | #EEEAF2 |
| Dempet tekst | #6B6870 | #A6A1AD |
| Linjer | #E9E5DF | #2C2930 |
| Knapper (lavendel) | #D6CDE6 med tekst #2E2840 | #B8ABD6 med tekst #1C1729 |
| Aksent i tekst/ikoner | #6E5F94 | #B8ABD6 |
| Lys lavendel (merkelapper) | #ECE7F4 | #2A2536 |

Andre fargeforslag som ble vurdert (ligger på lerretet under «Fargeforslag»): støvrosa, salvie, sand, duskblå. Før det: korall, fiolett, kobolt, bringebær og solgul – forkastet fordi de hadde for mye kontrast.

## Ikke avklart
- Hvordan ansvar løses. Forslag: eierens vilkår per ting, som låner bekrefter ved forespørsel.
- Vennegrupper.
- Detaljer i abonnementet.
