/**
 * Müzik sekmesindeki sesler. Dosyalar uygulamayla gelir (internet gerekmez).
 * Lisanslar: assets/sounds/LICENSES.json. Yeni ses eklerken oraya da kayıt eklenmeli; test kontrol eder.
 */
import type { SymbolViewProps } from 'expo-symbols';

/** 'mine': ebeveynin kendi kayıtları (uygulamayla gelmez) */
export type SoundCategory = 'mine' | 'noise' | 'home' | 'nature' | 'lullaby';

export type Sound = {
  id: string;
  file: string;
  title: string;
  description: string;
  category: SoundCategory;
  icon: SymbolViewProps['name'];
  /** Uygulamayla gelen dosya (require) ya da cihazdaki kayıt */
  source: number | { uri: string };
  /** Hakkında > Ses lisansları ekranındaki açıklama */
  credit: string;
};

const OWN = 'Şekerleme için bilgisayarda üretildi; kayıt veya hazır örnek kullanılmadı.';

export const SOUNDS: Sound[] = [
  {
    id: 'beyaz-gurultu',
    file: 'beyaz-gurultu.m4a',
    title: 'Beyaz gürültü',
    description: 'Vantilatör gibi sabit hışırtı, ev seslerini bastırır',
    category: 'noise',
    icon: { ios: 'waveform', android: 'graphic_eq', web: 'graphic_eq' },
    source: require('../../assets/sounds/beyaz-gurultu.m4a'),
    credit: OWN,
  },
  {
    id: 'pembe-gurultu',
    file: 'pembe-gurultu.m4a',
    title: 'Pembe gürültü',
    description: 'Şelale gibi, beyazdan daha yumuşak',
    category: 'noise',
    icon: { ios: 'waveform', android: 'graphic_eq', web: 'graphic_eq' },
    source: require('../../assets/sounds/pembe-gurultu.m4a'),
    credit: OWN,
  },
  {
    id: 'kahverengi-gurultu',
    file: 'kahverengi-gurultu.m4a',
    title: 'Kahverengi gürültü',
    description: 'Uçak içi gibi derin, boğuk uğultu',
    category: 'noise',
    icon: { ios: 'waveform', android: 'graphic_eq', web: 'graphic_eq' },
    source: require('../../assets/sounds/kahverengi-gurultu.m4a'),
    credit: OWN,
  },
  {
    id: 'sss',
    file: 'sss.m4a',
    title: 'Şşşş',
    description: 'Kulağa fısıldanan şşş, ağlarken sakinleştirir',
    category: 'noise',
    icon: { ios: 'mouth', android: 'record_voice_over', web: 'record_voice_over' },
    source: require('../../assets/sounds/sss.m4a'),
    credit: OWN,
  },
  {
    id: 'kalp-atisi',
    file: 'kalp-atisi.m4a',
    title: 'Kalp atışı',
    description: 'Anne karnındaki kalp sesi, yenidoğanlar için',
    category: 'noise',
    icon: { ios: 'heart', android: 'favorite', web: 'favorite' },
    source: require('../../assets/sounds/kalp-atisi.m4a'),
    credit: OWN,
  },
  {
    id: 'sac-kurutma',
    file: 'sac-kurutma.m4a',
    title: 'Saç kurutma makinesi',
    description: 'Sıcak hava hışırtısı, birçok bebeği hemen sakinleştirir',
    category: 'home',
    icon: { ios: 'wind', android: 'air', web: 'air' },
    source: require('../../assets/sounds/sac-kurutma.m4a'),
    credit: OWN,
  },
  {
    id: 'supurge',
    file: 'supurge.m4a',
    title: 'Elektrikli süpürge',
    description: 'Güçlü, sabit emiş sesi, ağlamayı bastırır',
    category: 'home',
    icon: { ios: 'fan', android: 'mode_fan', web: 'mode_fan' },
    source: require('../../assets/sounds/supurge.m4a'),
    credit: OWN,
  },
  {
    id: 'camasir-makinesi',
    file: 'camasir-makinesi.m4a',
    title: 'Çamaşır makinesi',
    description: 'Dönen tamburda çalkalanan su, ritmik ve boğuk',
    category: 'home',
    icon: { ios: 'washer', android: 'local_laundry_service', web: 'local_laundry_service' },
    source: require('../../assets/sounds/camasir-makinesi.m4a'),
    credit: OWN,
  },
  {
    id: 'araba',
    file: 'araba.m4a',
    title: 'Araba yolculuğu',
    description: 'Motorun derin uğultusu ve yolun hışırtısı',
    category: 'home',
    icon: { ios: 'car', android: 'directions_car', web: 'directions_car' },
    source: require('../../assets/sounds/araba.m4a'),
    credit: OWN,
  },
  {
    id: 'yagmur',
    file: 'yagmur.m4a',
    title: 'Yağmur',
    description: 'Pencereye vuran tıpır tıpır damlalar',
    category: 'nature',
    icon: { ios: 'cloud.rain', android: 'water_drop', web: 'water_drop' },
    source: require('../../assets/sounds/yagmur.m4a'),
    credit: OWN,
  },
  {
    id: 'dalgalar',
    file: 'dalgalar.m4a',
    title: 'Dalgalar',
    description: 'Kıyıya vurup çekilen dalgalar, nefes gibi inip çıkar',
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

/** Sakinleştirme sesleri (gürültüler, ev ve doğa sesleri) açılınca varsayılan kapanma süresi (dk) */
export const CALMING_TIMER_MIN = 30;

/** Uyku eğitmenleri bu sesleri uyku boyunca değil, sakinleştirmek için önerir */
export function isCalmingSound(sound: Sound): boolean {
  return sound.category === 'noise' || sound.category === 'home' || sound.category === 'nature';
}
