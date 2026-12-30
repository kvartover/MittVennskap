import { useColorScheme } from 'react-native';

// Farger fra README (lavendel, dansk preg).
const light = {
  bg: '#F7F5F1',
  surface: '#FFFFFF',
  text: '#2B2A2E',
  muted: '#6B6870',
  border: '#E9E5DF',
  accent: '#6E5F94',
  accentSoft: '#ECE7F4',
  fill: '#D6CDE6',
  onFill: '#2E2840',
  feil: '#B4635E',
  // Dempet salviegrønn for merket «Ledig».
  ledig: '#536C4C',
  ledigBg: '#E4ECDF',
};

const dark: typeof light = {
  bg: '#141316',
  surface: '#1E1C21',
  text: '#EEEAF2',
  muted: '#A6A1AD',
  border: '#2C2930',
  accent: '#B8ABD6',
  accentSoft: '#2A2536',
  fill: '#B8ABD6',
  onFill: '#1C1729',
  feil: '#E39A93',
  ledig: '#A9C4A0',
  ledigBg: '#232B21',
};

export type Theme = typeof light;

export function useTheme(): Theme {
  return useColorScheme() === 'dark' ? dark : light;
}

export const logoFont = 'PalanquinDark_600SemiBold';
