import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import * as Crypto from 'expo-crypto';
import { supabase } from './supabase';

const BUCKET = 'images';

// Gjør bildet mindre og lagrer det på nytt som JPEG før opplasting.
// Det sparer plass og fart. Ny lagring tar trolig også bort skjult
// informasjon i bildet (f.eks. GPS-posisjon) – ikke bekreftet ennå.
async function krymp(uri: string, bredde = 1200) {
  const ctx = ImageManipulator.manipulate(uri).resize({ width: bredde });
  const bilde = await ctx.renderAsync();
  const resultat = await bilde.saveAsync({ compress: 0.7, format: SaveFormat.JPEG, base64: true });
  if (!resultat.base64) throw new Error('Kunne ikke lese bildet');
  return Uint8Array.from(atob(resultat.base64), (c) => c.charCodeAt(0));
}

// Laster opp bildet privat i brukerens egen mappe. Returnerer stien.
export async function lastOppBilde(userId: string, uri: string, bredde?: number) {
  const data = await krymp(uri, bredde);
  const sti = `${userId}/${Crypto.randomUUID()}.jpg`;
  const { error } = await supabase.storage.from(BUCKET).upload(sti, data, { contentType: 'image/jpeg' });
  if (error) throw error;
  return sti;
}

export async function slettBilder(stier: string[]) {
  if (stier.length > 0) await supabase.storage.from(BUCKET).remove(stier);
}

// Bildene er private. Lager midlertidige lenker (1 time) som bare
// fungerer for den som har lov til å se bildet.
export async function bildeLenker(stier: string[]) {
  if (stier.length === 0) return {} as Record<string, string>;
  const { data } = await supabase.storage.from(BUCKET).createSignedUrls(stier, 3600);
  const lenker: Record<string, string> = {};
  for (const d of data ?? []) if (d.path && d.signedUrl) lenker[d.path] = d.signedUrl;
  return lenker;
}
