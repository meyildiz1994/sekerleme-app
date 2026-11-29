/**
 * Şekerleme tasarım tokenları.
 *
 * Kurallar (plan: "Tasarım sistemi kuralları"):
 * - Tek ana renk (sakin lavanta-lacivert), tek birincil buton stili.
 * - Koyu tema varsayılan; gece göz yormaması için saf beyaz metin yok.
 * - Ekranlarda sabit renk kodu yazılmaz, her renk buradan gelir.
 */

export type ColorTokens = {
  /** Ekran zemini */
  background: string;
  /** Kart ve alt sayfa zemini */
  surface: string;
  /** Kart içinde vurgulanan alan, basılı durum */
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
};

export type ThemeName = 'dark' | 'light';

export const colors: Record<ThemeName, ColorTokens> = {
  dark: {
    background: '#0F1220',
    surface: '#181C2E',
    surfaceRaised: '#22273D',
    border: '#2C3250',
    text: '#E6E8F2',
    textSecondary: '#9AA0B8',
    primary: '#9AA8FF',
    onPrimary: '#0F1220',
    primarySoft: '#262C4D',
    positive: '#8FD4B5',
    caution: '#F2C38B',
  },
  light: {
    background: '#F6F5FB',
    surface: '#FFFFFF',
    surfaceRaised: '#EEEDF6',
    border: '#E2E2EE',
    text: '#1B1F33',
    textSecondary: '#5B6180',
    primary: '#4F5BD5',
    onPrimary: '#FFFFFF',
    primarySoft: '#E6E8FB',
    positive: '#2E7D5B',
    caution: '#9A5B12',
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
  md: 12,
  lg: 20,
  pill: 999,
} as const;

/** Karanlıkta tek elle basılabilir minimum yükseklikler (pt) */
export const touch = {
  /** Birincil ve ikincil butonlar */
  button: 56,
  /** Ana ekrandaki tek büyük aksiyon butonu */
  bigAction: 88,
} as const;

export const typography = {
  display: { fontSize: 40, lineHeight: 46, fontWeight: '700' },
  title: { fontSize: 24, lineHeight: 30, fontWeight: '700' },
  heading: { fontSize: 18, lineHeight: 24, fontWeight: '600' },
  body: { fontSize: 16, lineHeight: 22, fontWeight: '400' },
  caption: { fontSize: 13, lineHeight: 18, fontWeight: '400' },
} as const;

export type TypographyVariant = keyof typeof typography;
