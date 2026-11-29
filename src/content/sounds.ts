/**
 * Müzik sekmesindeki sesler. Dosyalar uygulamayla gelir (internet gerekmez).
 * Lisanslar: assets/sounds/LICENSES.json. Yeni ses eklerken oraya da kayıt eklenmeli; test kontrol eder.
 */
import type { SymbolViewProps } from 'expo-symbols';

export type SoundCategory = 'noise' | 'nature' | 'lullaby';

export type Sound = {
  id: string;
  file: string;
  title: string;
  description: string;
  category: SoundCategory;
  icon: SymbolViewProps['name'];
  source: number;
  /** Hakkında > Ses lisansları ekranındaki açıklama */
  credit: string;
};

const OWN = 'Şekerleme için bilgisayarda üretildi; kayıt veya hazır örnek kullanılmadı.';

export const SOUNDS: Sound[] = [
  {
    id: 'beyaz-gurultu',
    file: 'beyaz-gurultu.m4a',
    title: 'Beyaz gürültü',
    description: 'Dengeli, sabit hışırtı',
    category: 'noise',
    icon: { ios: 'waveform', android: 'graphic_eq', web: 'graphic_eq' },
    source: require('../../assets/sounds/beyaz-gurultu.m4a'),
    credit: OWN,
  },
  {
    id: 'pembe-gurultu',
    file: 'pembe-gurultu.m4a',
    title: 'Pembe gürültü',
    description: 'Daha yumuşak, tizleri az',
    category: 'noise',
    icon: { ios: 'waveform', android: 'graphic_eq', web: 'graphic_eq' },
    source: require('../../assets/sounds/pembe-gurultu.m4a'),
    credit: OWN,
  },
  {
    id: 'kahverengi-gurultu',
    file: 'kahverengi-gurultu.m4a',
    title: 'Kahverengi gürültü',
    description: 'Derin, boğuk uğultu',
    category: 'noise',
    icon: { ios: 'waveform', android: 'graphic_eq', web: 'graphic_eq' },
    source: require('../../assets/sounds/kahverengi-gurultu.m4a'),
    credit: OWN,
  },
  {
    id: 'sss',
    file: 'sss.m4a',
    title: 'Şşşş',
    description: 'Ritmik, nefes gibi',
    category: 'noise',
    icon: { ios: 'mouth', android: 'record_voice_over', web: 'record_voice_over' },
    source: require('../../assets/sounds/sss.m4a'),
    credit: OWN,
  },
  {
    id: 'kalp-atisi',
    file: 'kalp-atisi.m4a',
    title: 'Kalp atışı',
    description: 'Anne karnındaki gibi',
    category: 'noise',
    icon: { ios: 'heart', android: 'favorite', web: 'favorite' },
    source: require('../../assets/sounds/kalp-atisi.m4a'),
    credit: OWN,
  },
  {
    id: 'yagmur',
    file: 'yagmur.m4a',
    title: 'Yağmur',
    description: 'Hafif, düzenli yağmur',
    category: 'nature',
    icon: { ios: 'cloud.rain', android: 'water_drop', web: 'water_drop' },
    source: require('../../assets/sounds/yagmur.m4a'),
    credit: OWN,
  },
  {
    id: 'dalgalar',
    file: 'dalgalar.m4a',
    title: 'Dalgalar',
    description: 'Yavaş gelip giden deniz',
    category: 'nature',
    icon: { ios: 'water.waves', android: 'waves', web: 'waves' },
    source: require('../../assets/sounds/dalgalar.m4a'),
    credit: OWN,
  },
  {
    id: 'ninni-brahms',
    file: 'ninni-brahms.m4a',
    title: 'Brahms Ninnisi',
    description: 'Müzik kutusu',
    category: 'lullaby',
    icon: { ios: 'music.note', android: 'music_note', web: 'music_note' },
    source: require('../../assets/sounds/ninni-brahms.m4a'),
    credit: 'Melodi: Johannes Brahms, Wiegenlied (1868), kamu malı. Müzik kutusu düzenlemesi ve kaydı Şekerleme için üretildi.',
  },
  {
    id: 'ninni-yildiz',
    file: 'ninni-yildiz.m4a',
    title: 'Parla Parla Yıldızcık',
    description: 'Müzik kutusu',
    category: 'lullaby',
    icon: { ios: 'star', android: 'star', web: 'star' },
    source: require('../../assets/sounds/ninni-yildiz.m4a'),
    credit: 'Melodi: geleneksel Fransız şarkısı "Ah! vous dirai-je, maman" (18. yüzyıl), kamu malı. Müzik kutusu düzenlemesi ve kaydı Şekerleme için üretildi.',
  },
];

export const SLEEP_TIMER_OPTIONS = [15, 30, 45, 60] as const;
