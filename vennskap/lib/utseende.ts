import { Appearance } from 'react-native';
import * as SecureStore from 'expo-secure-store';

// Lys/mørk modus. Valget lagres bare på telefonen, ikke hos oss.
export type Utseende = 'auto' | 'light' | 'dark';
const NOKKEL = 'vennskap.utseende';

export async function hentUtseende(): Promise<Utseende> {
  const v = await SecureStore.getItemAsync(NOKKEL);
  return v === 'light' || v === 'dark' ? v : 'auto';
}

export async function settUtseende(v: Utseende) {
  Appearance.setColorScheme(v);
  await SecureStore.setItemAsync(NOKKEL, v);
}

// Kjøres ved oppstart, så appen åpner i valgt modus.
export async function brukLagretUtseende() {
  Appearance.setColorScheme(await hentUtseende());
}
