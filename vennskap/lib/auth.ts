import * as WebBrowser from 'expo-web-browser';
import { makeRedirectUri } from 'expo-auth-session';
import { supabase } from './supabase';

// Logg inn med Google via Supabase (PKCE: ingen innloggingsnøkler i adressen).
export async function signInWithGoogle() {
  const redirectTo = makeRedirectUri({ scheme: 'vennskap', path: 'auth' });
  console.log('FEILSØKING redirectTo:', redirectTo); // midlertidig – fjernes

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo, skipBrowserRedirect: true },
  });
  if (error) throw error;

  const result = await WebBrowser.openAuthSessionAsync(data.url, redirectTo);
  if (result.type !== 'success') return; // avbrutt av brukeren

  const params = new URL(result.url).searchParams;
  const problem = params.get('error_description');
  if (problem) throw new Error(problem);

  const code = params.get('code');
  if (!code) throw new Error('Fikk ikke innloggingskode tilbake');

  const { error: exchangeError } = await supabase.auth.exchangeCodeForSession(code);
  if (exchangeError) throw exchangeError;
}

export async function signOut() {
  await supabase.auth.signOut();
}
