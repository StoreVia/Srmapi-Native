import { useColorScheme, type StyleSheet } from 'react-native';
import { createStyles } from '../lib/scale';
import { PALETTES, type Colors, type Scheme } from './colors';

type NamedStyles = Parameters<typeof StyleSheet.create>[0];
type Sheets<T> = Record<Scheme, T>;

export function createThemedStyles<T extends NamedStyles>(build: (colors: Colors) => T & NamedStyles): Sheets<T> {
  return { light: createStyles(build(PALETTES.light)) as T, dark: createStyles(build(PALETTES.dark)) as T };
}

export function useScheme(): Scheme {
  return useColorScheme() === 'dark' ? 'dark' : 'light';
}

export function useColors(): Colors {
  return PALETTES[useScheme()];
}

export function useStyles<T>(sheets: Sheets<T>): T {
  return sheets[useScheme()];
}