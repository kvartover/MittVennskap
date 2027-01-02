import * as AppleAuthentication from 'expo-apple-authentication';
import * as Crypto from 'expo-crypto';
import * as WebBrowser from 'expo-web-browser';
import { makeRedirectUri } from 'expo-auth-session';
import { supabase } from './supabase';
import { tekst } from './tekster';

// Logg inn med Google via Supabase (PKCE: ingen innloggingsnøkler i adressen).
export async function signInWithGoogle() {
  const redirectTo = makeRedirectUri({ scheme: 'vennskap', path: 'auth' });

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    // select_account: la brukeren alltid velge Google-konto.
    options: { redirectTo, skipBrowserRedirect: true, queryParams: { prompt: 'select_account' } },
  });
  if (error) throw error;

  const result = await WebBrowser.openAuthSessionAsync(data.url, redirectTo);
  if (result.type !== 'success') return; // avbrutt av brukeren

  const params = new URL(result.url).searchParams;
  const problem = params.get('error_description');
  if (problem) throw new Error(problem);

  const code = params.get('code');
  if (!code) throw new Error(tekst.login.ingenKode);

  const { error: exchangeError } = await supabase.auth.exchangeCodeForSession(code);
  if (exchangeError) throw exchangeError;
}

// Logg inn med Apple (bare iPhone). Innebygd i telefonen, uten nettleser.
// Vi ber bare om e-post (som brukeren kan skjule), ikke navn.
// Nonce: hindrer at en gammel innloggingsbillett kan brukes på nytt.
export async function signInWithApple() {
  const nonce = Crypto.randomUUID();
  const nonceHash = await Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, nonce);
  let credential: AppleAuthentication.AppleAuthenticationCredential;
  try {
    credential = await AppleAuthentication.signInAsync({
      requestedScopes: [AppleAuthentication.AppleAuthenticationScope.EMAIL],
      nonce: nonceHash,
    });
  } catch (e) {
    if ((e as { code?: string }).code === 'ERR_REQUEST_CANCELED') return; // avbrutt av brukeren
    throw e;
  }
  if (!credential.identityToken) throw new Error(tekst.login.ingenKode);

  const { error } = await supabase.auth.signInWithIdToken({
    provider: 'apple',
    token: credential.identityToken,
    nonce,
  });
  if (error) throw error;
}

// Logg inn med engangskode på e-post (ingen passord). Steg 1: send koden.
// Supabase sender bare én kode per minutt til samme e-post. Da teller appen ned i stedet for å vise feil.
export class VentMedKode extends Error {
  constructor(public sekunder: number) {
    super('vent');
  }
}

export async function sendEpostKode(epost: string) {
  const { error } = await supabase.auth.signInWithOtp({ email: epost, options: { shouldCreateUser: true } });
  if (error) {
    if (error.status === 429 || error.code === 'over_email_send_rate_limit') {
      const sek = Number(error.message.match(/(\d+) seconds?/)?.[1]);
      throw new VentMedKode(sek > 0 ? sek : 60);
    }
    throw error;
  }
}

// Steg 2: sjekk koden brukeren skrev inn.
export async function bekreftEpostKode(epost: string, kode: string) {
  const { error } = await supabase.auth.verifyOtp({ email: epost, token: kode, type: 'email' });
  if (error) throw error;
}

export async function signOut() {
  await supabase.auth.signOut();
}

// Sletter kontoen og alle data (GDPR). Bildene slettes først, deretter
// kontoen i databasen. Returnerer 'aktive-lan' hvis noe er utlevert.
export async function slettKonto(userId: string): Promise<'ok' | 'aktive-lan'> {
  const { data: aktive, error: lanFeil } = await supabase
    .from('loans')
    .select('id')
    .eq('status', 'active')
    .or(`owner_id.eq.${userId},borrower_id.eq.${userId}`)
    .limit(1);
  if (lanFeil) throw lanFeil;
  if (aktive.length > 0) return 'aktive-lan';

  // Alle bildene ligger i brukerens egen mappe.
  for (;;) {
    const { data: filer, error } = await supabase.storage.from('images').list(userId, { limit: 100 });
    if (error) throw error;
    if (filer.length === 0) break;
    const { error: slettFeil } = await supabase.storage.from('images').remove(filer.map((f) => `${userId}/${f.name}`));
    if (slettFeil) throw slettFeil;
  }

  const { error } = await supabase.rpc('delete_my_account');
  if (error) throw error;
  // Kontoen finnes ikke lenger, så vi logger bare ut på telefonen.
  await supabase.auth.signOut({ scope: 'local' });
  return 'ok';
}
