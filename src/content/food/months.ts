import type { MonthCard } from '@/core';

/** Ay kartları: öğün sayısı, porsiyon, doku ve bu ayın yenilikleri. Kaynak: TÇGHBD, DSÖ, ESPGHAN. */
export const MONTH_CARDS: readonly MonthCard[] = [
  {
    month: 6,
    meals: 'Günde 1 öğünle başla, ay ortasında 2 öğüne çık.',
    portion: 'Her öğün 1–2 tatlı kaşığı. Acele yok, amaç tanışmak.',
    texture: 'Tek malzemeli ince püre ya da yumuşak parmak yiyecekler.',
    news: [
      'Ana besin hâlâ anne sütü ya da mama.',
      'Sebze ve meyvede günde bir yeni besin deneyebilirsin.',
      'Yumurta sarısını dörtte birle başlat, üç gün başka yeni besin ekleme.',
    ],
  },
  {
    month: 7,
    meals: 'Günde 2 öğün.',
    portion: 'Her öğün 2–3 tatlı kaşığından başlayıp bebeğin isteğine göre artır.',
    texture: 'Karışık, çatalla ezilmiş, hafif pütürlü.',
    news: [
      'Demir için kıyma ve tavuk zamanı.',
      'Kırmızı mercimek, pirinç ve bulgur eklenir.',
      'Yumurta beyazını pirinç tanesi kadarla başlat.',
    ],
  },
  {
    month: 8,
    meals: 'Günde 2–3 öğün.',
    portion: 'Her öğün 3–5 tatlı kaşığı, bebek istedikçe.',
    texture: 'Çatalla ezilmiş, minik yumuşak parçalar, parmak yiyecekler.',
    news: [
      'Tam yumurta, balık, nohut ve kuru fasulye eklenebilir.',
      'Tahin ve toz cevizi çok azla, tek tek başlat.',
      'Kefir ve labne az miktarda; süt yalnızca yemeğin içinde.',
    ],
  },
  {
    month: 9,
    meals: '3 ana öğün ve 1 ara öğün.',
    portion: 'Bebeğin açlık ve tokluk işaretlerini izle; zorlamadan sun.',
    texture: 'Minik yumuşak parçalar; kendi yemesini destekle.',
    news: [
      'Tuzsuz ve baharatsız aile yemeğinden bebeğe ayır.',
      'Fındık ve yer fıstığı ezmesini inceltip çok azla başlat.',
      'Çilek, yaban mersini, kavun ve karpuz eklenir.',
    ],
  },
  {
    month: 10,
    meals: '3 ana öğün ve 1–2 ara öğün.',
    portion: 'Aile sofrasında, kendi tabağından.',
    texture: 'Küçük doğranmış aile yemekleri.',
    news: [
      'Ev yemeklerinin tuzsuz halini paylaşabilir.',
      'Bardaktan su içmeyi deneyebilir.',
      'İnek sütü içecek olarak 12. aydan sonra.',
    ],
  },
];

export const FOOD_SOURCES: readonly { title: string; url?: string }[] = [
  { title: 'Türk Çocuk Gastroenteroloji, Hepatoloji ve Beslenme Derneği: Bebek Beslenmesi Rehberi' },
  { title: 'Dünya Sağlık Örgütü: Tamamlayıcı beslenme', url: 'https://www.who.int/health-topics/complementary-feeding' },
  { title: 'ESPGHAN: Tamamlayıcı beslenme görüşü', url: 'https://www.espghan.org' },
];
