import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { Stack, router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useFonts, PalanquinDark_600SemiBold } from '@expo-google-fonts/palanquin-dark';
import { Nunito_400Regular, Nunito_500Medium, Nunito_600SemiBold, Nunito_700Bold } from '@expo-google-fonts/nunito';
import type { Session } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import { useTheme } from '../lib/theme';
import { SessionContext } from '../lib/session';
import { brukLagretUtseende } from '../lib/utseende';
import LoginScreen from '../screens/LoginScreen';
import UsernameScreen from '../screens/UsernameScreen';
import Kvittering from '../components/Kvittering';
import { tekst } from '../lib/tekster';
import { taVentende, useVentendeInvitasjon } from '../lib/invitasjon';

export default function RootLayout() {
  const t = useTheme();
  const [fontsLoaded] = useFonts({
    PalanquinDark_600SemiBold,
    Nunito_400Regular,
    Nunito_500Medium,
    Nunito_600SemiBold,
    Nunito_700Bold,
  });
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(false);
  // undefined = ikke hentet ennå, null = ikke valgt
  const [username, setUsername] = useState<string | null | undefined>(undefined);
  // Velkomstmelding rett etter at en ny bruker har valgt brukernavn. Vises én gang, ingenting lagres.
  const [velkommen, setVelkommen] = useState(false);

  useEffect(() => {
    Promise.all([supabase.auth.getSession(), brukLagretUtseende().catch(() => {})]).then(([{ data }]) => {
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

  // Åpne en invitasjonslenke når brukeren er logget inn og har brukernavn.
  const ventende = useVentendeInvitasjon();
  const klar = fontsLoaded && ready && !!session && !!username && !velkommen;
  useEffect(() => {
    if (klar && ventende) {
      const kode = taVentende();
      if (kode) router.push(`/invitasjon/${kode}`);
    }
  }, [klar, ventende]);

  if (!fontsLoaded || !ready || (session && username === undefined)) {
    return <View style={{ flex: 1, backgroundColor: t.bg }} />;
  }

  const reloadProfile = async () => {
    if (userId) await loadProfile(userId);
  };

  // Ikke logget inn, eller mangler brukernavn: vis skjermen direkte.
  // Navigasjonen med menyen starter først når begge deler er på plass.
  let innhold;
  if (!session) {
    innhold = <LoginScreen />;
  } else if (!username) {
    innhold = (
      <UsernameScreen
        userId={session.user.id}
        onDone={async () => {
          setVelkommen(true);
          await reloadProfile();
        }}
      />
    );
  } else if (velkommen) {
    innhold = (
      <Kvittering
        tittel={tekst.velkommen.tittel}
        tekst={tekst.velkommen.tekst}
        knapp={tekst.velkommen.knapp}
        onKnapp={() => setVelkommen(false)}
      />
    );
  } else {
    innhold = (
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: t.bg } }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="ting/[id]" />
        <Stack.Screen name="venn/[id]" />
        <Stack.Screen name="lane/[id]" options={{ presentation: 'modal' }} />
        <Stack.Screen name="invitasjon/[token]" />
        <Stack.Screen
          name="inviter"
          options={{
            headerShown: true,
            title: tekst.invitasjon.tittel,
            headerBackButtonDisplayMode: 'minimal',
            headerStyle: { backgroundColor: t.bg },
            headerTintColor: t.text,
            headerTitleStyle: { fontFamily: 'Nunito_700Bold' },
            headerShadowVisible: false,
          }}
        />
        <Stack.Screen
          name="rediger/[id]"
          options={{
            headerShown: true,
            title: tekst.leggUt.endreTittel,
            headerBackButtonDisplayMode: 'minimal',
            headerStyle: { backgroundColor: t.bg },
            headerTintColor: t.text,
            headerTitleStyle: { fontFamily: 'Nunito_700Bold' },
            headerShadowVisible: false,
          }}
        />
        <Stack.Screen
          name="blokker/[id]"
          options={{
            headerShown: true,
            title: tekst.blokker.tittel,
            headerBackButtonDisplayMode: 'minimal',
            headerStyle: { backgroundColor: t.bg },
            headerTintColor: t.text,
            headerTitleStyle: { fontFamily: 'Nunito_700Bold' },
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
            headerTitleStyle: { fontFamily: 'Nunito_700Bold' },
            headerShadowVisible: false,
          }}
        />
      </Stack>
    );
  }

  return (
    <SessionContext value={{ session, username: username ?? null, reloadProfile }}>
      {innhold}
      <StatusBar style="auto" />
    </SessionContext>
  );
}
