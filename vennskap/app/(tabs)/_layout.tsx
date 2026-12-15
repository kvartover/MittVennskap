import type { ColorValue } from 'react-native';
import { Tabs } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useTheme } from '../../lib/theme';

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
      <Tabs.Screen name="hjem" options={{ title: 'Hjem', tabBarIcon: icon('home-outline') }} />
      <Tabs.Screen name="venner" options={{ title: 'Venner', tabBarIcon: icon('people-outline') }} />
      <Tabs.Screen name="legg-ut" options={{ title: 'Legg ut', tabBarIcon: icon('add-circle-outline') }} />
      <Tabs.Screen name="lan" options={{ title: 'Lån', tabBarIcon: icon('swap-horizontal-outline') }} />
      <Tabs.Screen name="profil" options={{ title: 'Profil', tabBarIcon: icon('person-outline') }} />
    </Tabs>
  );
}
