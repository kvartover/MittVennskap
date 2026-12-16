import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useFonts, PalanquinDark_600SemiBold } from '@expo-google-fonts/palanquin-dark';
import type { Session } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import { useTheme } from '../lib/theme';
import { SessionContext } from '../lib/session';
import { tekst } from '../lib/tekster';

// Når en skjerm ikke lenger er tillatt (f.eks. etter utlogging), gå hit.
// Startsiden sender deg videre til riktig sted.
export const unstable_settings = { anchor: 'index' };

export default function RootLayout() {
  const t = useTheme();
  const [fontsLoaded] = useFonts({ PalanquinDark_600SemiBold });
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(false);
  // undefined = ikke hentet ennå, null = ikke valgt
  const [username, setUsername] = useState<string | null | undefined>(undefined);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setReady(true);
    });
    const { data } = supabase.auth.onAuthStateChange((_event, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, []);

  const userId = session?.user.id;

  async function loadProfile(id: string) {
    const { data } = await supabase.from('profiles').select('username').eq('id', id).single();
    setUsername(data?.username ?? null);
  }

  useEffect(() => {
    setUsername(undefined);
    if (userId) loadProfile(userId);
  }, [userId]);


  if (!fontsLoaded || !ready || (session && username === undefined)) {
    return <View style={{ flex: 1, backgroundColor: t.bg }} />;
  }

  const reloadProfile = async () => {
    if (userId) await loadProfile(userId);
  };

  return (
    <SessionContext value={{ session, username: username ?? null, reloadProfile }}>
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: t.bg } }}>
        <Stack.Screen name="index" />
        <Stack.Protected guard={!session} redirectTo="index">
          <Stack.Screen name="login" />
        </Stack.Protected>
        <Stack.Protected guard={!!session && !username} redirectTo="index">
          <Stack.Screen name="brukernavn" />
        </Stack.Protected>
        <Stack.Protected guard={!!session && !!username} redirectTo="index">
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="ting/[id]" />
          <Stack.Screen
            name="rediger/[id]"
            options={{
              headerShown: true,
              title: tekst.leggUt.endreTittel,
              headerBackButtonDisplayMode: 'minimal',
              headerStyle: { backgroundColor: t.bg },
              headerTintColor: t.text,
              headerShadowVisible: false,
            }}
          />
          <Stack.Screen
            name="innstillinger"
            options={{
              headerShown: true,
              title: tekst.innstillinger.tittel,
              headerBackButtonDisplayMode: 'minimal',
              headerStyle: { backgroundColor: t.bg },
              headerTintColor: t.text,
              headerShadowVisible: false,
            }}
          />
        </Stack.Protected>
      </Stack>
      <StatusBar style="auto" />
    </SessionContext>
  );
}
