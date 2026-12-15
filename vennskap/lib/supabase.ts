import 'react-native-url-polyfill/auto';
import { AppState } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import * as Crypto from 'expo-crypto';
import { createClient } from '@supabase/supabase-js';

// Sikkerhet: Supabase trenger WebCrypto for trygg innlogging (PKCE med SHA-256
// og ekte tilfeldige tall). React Native mangler det, så vi bruker expo-crypto.
const g = globalThis as any;
g.crypto ??= {};
g.crypto.getRandomValues ??= Crypto.getRandomValues;
g.crypto.subtle ??= {
  digest: (algorithm: string, data: BufferSource) => {
    if (algorithm !== 'SHA-256') throw new Error('Bare SHA-256 støttes');
    return Crypto.digest(Crypto.CryptoDigestAlgorithm.SHA256, data);
  },
};

const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const key = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

if (!url || !key) {
  throw new Error('Mangler Supabase-adresse eller nøkkel i .env');
}

// Innloggingen lagres kryptert i telefonens nøkkelring (iOS Keychain / Android Keystore),
// ikke i vanlig lagring.
const secureStorage = {
  getItem: (k: string) => SecureStore.getItemAsync(k),
  setItem: (k: string, v: string) => SecureStore.setItemAsync(k, v),
  removeItem: (k: string) => SecureStore.deleteItemAsync(k),
};

export const supabase = createClient(url, key, {
  auth: {
    storage: secureStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
    flowType: 'pkce',
  },
});

// Forny innloggingen bare mens appen er åpen.
AppState.addEventListener('change', (state) => {
  if (state === 'active') {
    supabase.auth.startAutoRefresh();
  } else {
    supabase.auth.stopAutoRefresh();
  }
});
