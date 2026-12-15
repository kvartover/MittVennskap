import { StyleSheet, View, type ColorValue } from 'react-native';
import { Tabs } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useTheme } from '../../lib/theme';
import { tekst } from '../../lib/tekster';

type IconName = React.ComponentProps<typeof Ionicons>['name'];

function icon(name: IconName) {
  return ({ color, size }: { color: ColorValue; size: number }) => (
    <Ionicons name={name} color={color as string} size={size} />
  );
}

export default function TabsLayout() {
  const t = useTheme();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: t.accent,
        tabBarInactiveTintColor: t.muted,
        tabBarStyle: { backgroundColor: t.surface, borderTopColor: t.border },
        sceneStyle: { backgroundColor: t.bg },
      }}
    >
      <Tabs.Screen name="hjem" options={{ title: tekst.faner.hjem, tabBarIcon: icon('home-outline') }} />
      <Tabs.Screen name="venner" options={{ title: tekst.faner.venner, tabBarIcon: icon('people-outline') }} />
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
      <Tabs.Screen name="lan" options={{ title: tekst.faner.lan, tabBarIcon: icon('swap-horizontal-outline') }} />
      <Tabs.Screen name="profil" options={{ title: tekst.faner.profil, tabBarIcon: icon('person-outline') }} />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  plus: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
});
