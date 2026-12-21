import { createContext, useContext, type ComponentProps } from 'react';
import {
  StyleSheet,
  Text as RNText,
  TextInput as RNTextInput,
  type TextProps,
  type TextStyle,
} from 'react-native';

// Appens skrift (Nunito). Egne fonter virker ikke med fontWeight på Android,
// så vekten velges ved å bytte til riktig fil. Tekst som har egen fontFamily
// (som logoen) beholder den.
const VEKTER: Record<string, string> = {
  normal: 'Nunito_400Regular',
  '400': 'Nunito_400Regular',
  '500': 'Nunito_500Medium',
  '600': 'Nunito_600SemiBold',
  '700': 'Nunito_700Bold',
  bold: 'Nunito_700Bold',
};

// Tekst inni annen tekst arver skriften, med mindre den har egen vekt.
const IAnnenTekst = createContext(false);

function medSkrift(style: TextProps['style'], inni = false): TextStyle {
  const s = StyleSheet.flatten(style) ?? {};
  if (s.fontFamily || (inni && s.fontWeight == null)) return s;
  const { fontWeight, ...rest } = s;
  return { ...rest, fontFamily: VEKTER[String(fontWeight ?? '400')] ?? VEKTER['400'] };
}

export function Text({ style, ...props }: ComponentProps<typeof RNText>) {
  const inni = useContext(IAnnenTekst);
  return (
    <IAnnenTekst.Provider value>
      <RNText style={medSkrift(style, inni)} {...props} />
    </IAnnenTekst.Provider>
  );
}

export function TextInput({ style, ...props }: ComponentProps<typeof RNTextInput>) {
  return <RNTextInput style={medSkrift(style)} {...props} />;
}
