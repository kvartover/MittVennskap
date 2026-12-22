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
