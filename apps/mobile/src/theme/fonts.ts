import { Geist_400Regular, Geist_500Medium, Geist_600SemiBold } from '@expo-google-fonts/geist';
import { LondrinaSolid_400Regular } from '@expo-google-fonts/londrina-solid';
import { useFonts } from 'expo-font';

/**
 * Loads the app fonts. Keys match `tokens.fontFamily` (generated from the Figma tokens),
 * so a text style's `fontFamily` can be used directly.
 * Londrina Solid and Geist are both SIL Open Font License, free to ship in the app.
 */
export function useMoodbaseFonts(): [loaded: boolean, error: Error | null] {
  return useFonts({
    LondrinaSolid_400Regular,
    Geist_400Regular,
    Geist_500Medium,
    Geist_600SemiBold,
  });
}
