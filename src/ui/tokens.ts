/**
 * Şekerleme tasarım tokenları. Renkler logodan gelir (maskot Lokum):
 * krem zemin ve yazı, gece moru, lokum pembesi, fıstık yeşili ve fıstık turuncusu.
 *
 * Kurallar:
 * - Tek ana renk (gece moru; koyu temada lokum pembesi), tek birincil buton stili.
 * - Açık tema varsayılan. Koyu tema gece kullanımı için; orada saf beyaz metin yok, krem kullanılır.
 * - Ekranlarda sabit renk kodu yazılmaz, her renk buradan gelir.
 */

export type ColorTokens = {
  /** Ekran zemini (degradenin alt rengi) */
  background: string;
  /** Ekran degradesinin üst rengi */
  backgroundTop: string;
  /** Kart, seçenek ve alan zemini */
  surface: string;
  /** Seçili seçenek, konuşma balonu, vurgulu kart */
  surfaceRaised: string;
  /** İnce ayırıcı çizgi ve kenarlık */
  border: string;
  /** Ana metin */
  text: string;
  /** İkincil metin (açıklama, saat etiketi) */
  textSecondary: string;
  /** Tek ana renk: birincil buton, seçili sekme */
  primary: string;
  /** Ana rengin üzerindeki metin */
  onPrimary: string;
  /** Ana rengin hafif zemin tonu (seçili satır, rozet) */
  primarySoft: string;
  /** Olumlu durum: önerilen aralığın içinde */
  positive: string;
  /** Dikkat: önerilen aralığın dışında (alarm rengi değil, yumuşak) */
  caution: string;
  /** Lokum pembesi: süs ve vurgu (nokta, ilerleme çubuğu). Metin rengi olarak kullanılmaz. */
  accent: string;
};

export type ThemeName = 'dark' | 'light';

export const colors: Record<ThemeName, ColorTokens> = {
  light: {
    background: '#FDF8F3',
    backgroundTop: '#FBE3DA',
    surface: '#FFFFFF',
    surfaceRaised: '#FBE4DF',
    border: '#F1E5DF',
    text: '#2A1B3D',
    textSecondary: '#6A5A7A',
    primary: '#2A1B3D',
    onPrimary: '#FDF8F3',
    primarySoft: '#FBE4DF',
    positive: '#55701F',
    caution: '#9A5413',
    accent: '#E98E91',
  },
  dark: {
    background: '#170E29',
    backgroundTop: '#2A1A40',
    surface: '#231738',
    surfaceRaised: '#33234B',
    border: '#3B2D55',
    text: '#FCF3E4',
    textSecondary: '#BCAECB',
    primary: '#EEA4A3',
    onPrimary: '#170E29',
    primarySoft: '#3A2440',
    positive: '#C3C76A',
    caution: '#F4C388',
    accent: '#EEA4A3',
  },
};

/** 4'ün katları: tutarlı boşluklar */
export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
} as const;

export const radius = {
  md: 16,
  lg: 24,
  xl: 32,
  pill: 999,
} as const;

/** Karanlıkta tek elle basılabilir minimum yükseklikler (pt) */
export const touch = {
  /** Birincil ve ikincil butonlar */
  button: 56,
  /** Ana ekrandaki tek büyük aksiyon butonu */
  bigAction: 72,
} as const;

/** Yuvarlak, sıcak yazı tipi (Nunito, SIL Open Font License). Logodaki yuvarlak harflerle uyumlu. */
export const fonts = {
  regular: 'Nunito_500Medium',
  semibold: 'Nunito_700Bold',
  bold: 'Nunito_800ExtraBold',
  black: 'Nunito_900Black',
} as const;

export const typography = {
  /** Ana ekrandaki büyük sayı */
  /** Satır yüksekliği yazı boyunun ~1,2 katı: iOS'ta Nunito Black'in üstü kırpılmasın */
  hero: { fontSize: 104, lineHeight: 126, fontFamily: fonts.black, letterSpacing: -3 },
  display: { fontSize: 30, lineHeight: 36, fontFamily: fonts.black, letterSpacing: -0.5 },
  title: { fontSize: 24, lineHeight: 30, fontFamily: fonts.black },
  heading: { fontSize: 18, lineHeight: 24, fontFamily: fonts.bold },
  label: { fontSize: 17, lineHeight: 22, fontFamily: fonts.bold },
  body: { fontSize: 16, lineHeight: 23, fontFamily: fonts.regular },
  caption: { fontSize: 13, lineHeight: 18, fontFamily: fonts.semibold },
} as const;

export type TypographyVariant = keyof typeof typography;
