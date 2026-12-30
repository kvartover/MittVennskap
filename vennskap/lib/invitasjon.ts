import { useSyncExternalStore } from 'react';

// Invitasjonslenker ser slik ut: https://mittvennskap.no/v/?t=<kode>
// Nettsiden åpner appen med vennskap://invitasjon/<kode>.
export function lenkeFor(kode: string) {
  return `https://mittvennskap.no/v/?t=${kode}`;
}

const KODE = /invitasjon\/([0-9a-f]{64})/;

export function kodeFraLenke(lenke: string): string | null {
  return lenke.match(KODE)?.[1] ?? null;
}

// En invitasjon som venter på at brukeren er logget inn og har brukernavn.
let ventende: string | null = null;
const lyttere = new Set<() => void>();

export function settVentende(kode: string) {
  ventende = kode;
  lyttere.forEach((l) => l());
}

export function taVentende() {
  const kode = ventende;
  ventende = null;
  lyttere.forEach((l) => l());
  return kode;
}

export function useVentendeInvitasjon() {
  return useSyncExternalStore(
    (l) => {
      lyttere.add(l);
      return () => lyttere.delete(l);
    },
    () => ventende,
  );
}
