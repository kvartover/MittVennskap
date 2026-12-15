import { useEffect, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { View } from 'react-native';
import { useFonts, PalanquinDark_600SemiBold } from '@expo-google-fonts/palanquin-dark';
import type { Session } from '@supabase/supabase-js';
import { supabase } from './lib/supabase';
import { useTheme } from './lib/theme';
import LoginScreen from './screens/LoginScreen';
import UsernameScreen from './screens/UsernameScreen';
import HomeScreen from './screens/HomeScreen';

export default function App() {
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

  let screen;
  if (!session) {
    screen = <LoginScreen />;
  } else if (!username) {
    screen = <UsernameScreen userId={session.user.id} onDone={() => loadProfile(session.user.id)} />;
  } else {
    screen = <HomeScreen username={username} />;
  }

  return (
    <>
      {screen}
      <StatusBar style="auto" />
    </>
  );
}
