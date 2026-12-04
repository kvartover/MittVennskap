import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View, useColorScheme } from 'react-native';

export default function App() {
  const dark = useColorScheme() === 'dark';

  return (
    <View style={[styles.container, { backgroundColor: dark ? '#141316' : '#F7F5F1' }]}>
      <Text style={[styles.logo, { color: dark ? '#B8ABD6' : '#6E5F94' }]}>vennskap</Text>
      <StatusBar style="auto" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logo: {
    fontSize: 32,
    fontWeight: '600',
  },
});
