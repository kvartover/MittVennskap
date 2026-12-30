import { kodeFraLenke, settVentende } from '../lib/invitasjon';

// Fanger opp invitasjonslenker (vennskap://invitasjon/<kode>).
// Koden tas vare på til brukeren er logget inn, så åpnes invitasjonen.
export function redirectSystemPath({ path }: { path: string; initial: boolean }) {
  try {
    const kode = kodeFraLenke(path);
    if (kode) {
      settVentende(kode);
      return null;
    }
  } catch {
    // Ukjent lenke: gjør som vanlig.
  }
  return path;
}
