import { useCallback, useEffect, useState } from 'react';
import { AppState, StyleSheet, View, type ColorValue } from 'react-native';
import { Text } from '../../components/Tekst';
import { Tabs } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
import { logoFont, useTheme } from '../../lib/theme';
import { tekst } from '../../lib/tekster';
import { supabase } from '../../lib/supabase';
import { useSession } from '../../lib/session';

// vennskap-ikonet: en «v» i logo-fonten.
function vIkon({ color, size }: { color: ColorValue; size: number }) {
  return (
    <View style={[styles.vBoks, { width: size, height: size }]}>
      <Text style={[styles.vBokstav, { color, fontSize: size * 1.1, lineHeight: size * 1.2, transform: [{ translateY: size * 0.15 }] }]}>v</Text>
    </View>
  );
}

type IconName = React.ComponentProps<typeof Ionicons>['name'];

// skala: noen Ionicons-symboler fyller mer av ruten enn andre, så de krympes litt for å se like store ut.
function icon(name: IconName, skala = 1) {
  return ({ color, size }: { color: ColorValue; size: number }) => (
    <View style={[styles.vBoks, { width: size, height: size }]}>
      <Ionicons name={name} color={color as string} size={Math.round(size * skala)} />
    </View>
  );
}

// Navnet under ikonet, med en liten strek under fanen du står på.
function label({ focused, color, children }: { focused: boolean; color: ColorValue; children: string }) {
  return (
    <View style={styles.label}>
      <Text style={[styles.labelTekst, { color }]}>{children}</Text>
      <View style={[styles.strek, { backgroundColor: focused ? color : 'transparent' }]} />
    </View>
  );
}

// Teller ting som venter på deg: venneforespørsler, låneforespørsler
// og lån der vennen sier tingen er levert tilbake.
function useVarsler() {
  const { session } = useSession();
  const myId = session?.user.id;
  const [venner, setVenner] = useState(0);
  const [lan, setLan] = useState(0);

  const hent = useCallback(async () => {
    if (!myId) return;
    const [f, l] = await Promise.all([
      supabase.from('friendships').select('id', { count: 'exact', head: true }).eq('addressee_id', myId).eq('status', 'pending'),
      supabase
        .from('loans')
        .select('id', { count: 'exact', head: true })
        .eq('owner_id', myId)
        .or('status.eq.requested,and(status.eq.active,return_reported.eq.true)'),
    ]);
    setVenner(f.count ?? 0);
    setLan(l.count ?? 0);
  }, [myId]);

  useEffect(() => {
    hent();
    const id = setInterval(hent, 60000);
    const sub = AppState.addEventListener('change', (s) => s === 'active' && hent());
    return () => {
      clearInterval(id);
      sub.remove();
    };
  }, [hent]);

  return { venner, lan, hent };
}

export default function TabsLayout() {
  const t = useTheme();
  const varsler = useVarsler();
  const merke = (n: number) => (n > 0 ? n : undefined);
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: t.accent,
        tabBarInactiveTintColor: t.muted,
        tabBarStyle: { backgroundColor: t.surface, borderTopColor: t.border },
        sceneStyle: { backgroundColor: t.bg },
        tabBarLabel: label,
        tabBarBadgeStyle: { backgroundColor: t.fill, color: t.onFill, fontSize: 11 },
      }}
      screenListeners={{ state: () => varsler.hent() }}
    >
      <Tabs.Screen name="hjem" options={{ title: tekst.faner.hjem, tabBarIcon: vIkon }} />
      <Tabs.Screen name="venner" options={{ title: tekst.faner.venner, tabBarIcon: icon('people-outline'), tabBarBadge: merke(varsler.venner) }} />
      <Tabs.Screen
        name="legg-ut"
        options={{
          title: tekst.faner.leggUt,
          tabBarLabel: () => null,
          tabBarAccessibilityLabel: tekst.faner.leggUt,
          tabBarIcon: () => (
            <View style={[styles.plus, { backgroundColor: t.fill }]}>
              <Ionicons name="add" size={26} color={t.onFill} />
            </View>
          ),
        }}
      />
      <Tabs.Screen name="lan" options={{ title: tekst.faner.lan, tabBarIcon: icon('swap-horizontal-outline', 0.85), tabBarBadge: merke(varsler.lan) }} />
      <Tabs.Screen name="profil" options={{ title: tekst.faner.profil, tabBarIcon: icon('person-outline', 0.85) }} />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  vBoks: { alignItems: 'center', justifyContent: 'center' },
  vBokstav: { fontFamily: logoFont, includeFontPadding: false, textAlign: 'center' },
  label: { alignItems: 'center' },
  labelTekst: { fontSize: 10, fontWeight: '500' },
  strek: { width: 16, height: 2, borderRadius: 1, marginTop: 3 },
  // Flyttet litt ned, så den står midt i fanelinjen (den har ikke navn under seg som de andre).
  plus: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', transform: [{ translateY: 8 }] },
});
