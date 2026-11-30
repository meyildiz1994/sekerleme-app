import type { SymbolViewProps } from 'expo-symbols';

import type { MascotMood } from '@/ui';

/** Makale kapağı: Lokum'un hali, süs ikonları ve zemin tonu (renkler tasarım tokenlarından) */
export type ArticleCover = {
  mood: MascotMood;
  icons: SymbolViewProps['name'][];
  tone: 'night' | 'rose' | 'cream';
};

const moon = { ios: 'moon.stars.fill', android: 'bedtime', web: 'bedtime' } as const;
const star = { ios: 'sparkle', android: 'star', web: 'star' } as const;
const sun = { ios: 'sun.max.fill', android: 'light_mode', web: 'light_mode' } as const;
const clock = { ios: 'clock.fill', android: 'schedule', web: 'schedule' } as const;
const heart = { ios: 'heart.fill', android: 'favorite', web: 'favorite' } as const;
const shield = { ios: 'checkmark.shield.fill', android: 'verified_user', web: 'verified_user' } as const;
const bed = { ios: 'bed.double.fill', android: 'bed', web: 'bed' } as const;
const steth = { ios: 'stethoscope', android: 'medical_services', web: 'medical_services' } as const;
const cup = { ios: 'cup.and.saucer.fill', android: 'local_cafe', web: 'local_cafe' } as const;
const bath = { ios: 'drop.fill', android: 'water_drop', web: 'water_drop' } as const;

/** Makale kimliğine göre kapak. Uzaktan gelen yeni makalelerde varsayılan kullanılır. */
export const ARTICLE_COVERS: Record<string, ArticleCover> = {
  'guvenli-uyku': { mood: 'sleeping', icons: [shield, star], tone: 'night' },
  'uyku-ortami': { mood: 'sleeping', icons: [bed, moon], tone: 'night' },
  'yenidogan-uykusu': { mood: 'sleeping', icons: [heart, star], tone: 'rose' },
  'uyaniklik-penceresi': { mood: 'happy', icons: [clock, sun], tone: 'cream' },
  'uyku-isaretleri': { mood: 'yawning', icons: [clock, star], tone: 'rose' },
  'uyku-rutini': { mood: 'yawning', icons: [bath, moon], tone: 'night' },
  'kisa-gunduz-uykulari': { mood: 'happy', icons: [sun, clock], tone: 'cream' },
  'gece-uyanmalari': { mood: 'yawning', icons: [moon, star], tone: 'night' },
  'uyku-duzeni-degisimleri': { mood: 'waving', icons: [clock, sun], tone: 'cream' },
  'kucuk-cocuk-uykusu': { mood: 'happy', icons: [sun, star], tone: 'rose' },
  'yorgun-ebeveyn': { mood: 'waving', icons: [cup, heart], tone: 'cream' },
  'ne-zaman-doktora': { mood: 'happy', icons: [steth, heart], tone: 'rose' },
};

export const DEFAULT_COVER: ArticleCover = { mood: 'happy', icons: [moon, star], tone: 'rose' };

export const coverFor = (id: string): ArticleCover => ARTICLE_COVERS[id] ?? DEFAULT_COVER;
