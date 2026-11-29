import {
  Nunito_500Medium,
  Nunito_700Bold,
  Nunito_800ExtraBold,
  Nunito_900Black,
  useFonts,
} from '@expo-google-fonts/nunito';

/** Yazı tipleri uygulamayla birlikte paketlenir, internet gerekmez. */
export function useAppFonts(): boolean {
  const [loaded, error] = useFonts({ Nunito_500Medium, Nunito_700Bold, Nunito_800ExtraBold, Nunito_900Black });
  // Yüklenemezse sistem yazı tipiyle devam edilir
  return loaded || !!error;
}
