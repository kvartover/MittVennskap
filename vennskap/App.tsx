import { useEffect, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { View } from 'react-native';
import { useFonts, PalanquinDark_600SemiBold } from '@expo-google-fonts/palanquin-dark';
import type { Session } from '@supabase/supabase-js';
import { supabase } from './lib/supabase';
import { useTheme } from './lib/theme';
import LoginScreen from './screens/LoginScreen';
import HomeScreen from './screens/HomeScreen';

export default function App() {
  const t = useTheme();
  const [fontsLoaded] = useFonts({ PalanquinDark_600SemiBold });
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setReady(true);
    });
    const { data } = supabase.auth.onAuthStateChange((_event, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, []);

  if (!fontsLoaded || !ready) {
    return <View style={{ flex: 1, backgroundColor: t.bg }} />;
  }

  return (
    <>
      {session ? <HomeScreen session={session} /> : <LoginScreen />}
      <StatusBar style="auto" />
    </>
  );
}
