// All tekst i appen samlet på ett sted, så det blir enkelt å legge til engelsk senere.
// Logoen «vennskap» er et navn og står ikke her.
export const tekst = {
  felles: {
    noeGikkGalt: 'Noe gikk galt. Prøv igjen.',
    kommerSnart: 'Kommer snart.',
  },
  login: {
    tagline: 'Lån fine ting av vennene dine',
    google: 'Fortsett med Google',
    privat: 'Profilen din er privat. Bare vennene dine ser den.',
    ingenKode: 'Fikk ikke innloggingskode tilbake',
  },
  brukernavn: {
    tittel: 'Velg et brukernavn',
    hjelp: 'Vennene dine finner deg på dette navnet. Små bokstaver, tall, _ og punktum.',
    plassholder: 'brukernavn',
    tatt: 'Det brukernavnet er tatt. Prøv et annet.',
    knapp: 'Det er meg!',
  },
  hjem: {
    hei: (navn: string) => `Hei, ${navn}!`,
    loggetInn: 'Du er logget inn.',
  },
  profil: {
    privat: 'Bare vennene dine ser profilen din',
    ting: 'ting i skapet',
    venner: 'venner',
    lan: 'lån så langt',
    mittSkap: 'Mitt skap',
    lantUt: 'Lånt ut nå',
    tomtSkap: 'Skapet ditt er tomt ennå. Legg ut noe fint!',
    ingenUtlant: 'Ingenting er lånt ut akkurat nå.',
    innstillinger: 'Innstillinger',
  },
  innstillinger: {
    tittel: 'Innstillinger',
    brukernavn: 'Brukernavn',
    brukernavnHjelp: '3–30 tegn: små bokstaver, tall, _ og punktum.',
    visNavn: 'Vis fullt navn til venner',
    visNavnHjelp: 'Bare vennene dine ser det. Andre ser bare brukernavnet.',
    navn: 'For- og etternavn',
    navnMangler: 'Skriv inn navnet ditt, eller slå av «Vis fullt navn».',
    lagre: 'Lagre',
    lagret: 'Lagret!',
    loggUt: 'Logg ut',
  },
  faner: {
    hjem: 'Hjem',
    venner: 'Venner',
    leggUt: 'Legg ut',
    lan: 'Lån',
    profil: 'Profil',
  },
};
