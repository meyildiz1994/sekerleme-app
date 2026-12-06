/**
 * Ek gıda görsel rehberleri. Listeler Emre'nin çocuk doktorundan geldi ve harfiyen korunur;
 * yalnızca tasarım Şekerleme'nin (renkler, Lokum, çizimler ChatGPT ile üretildi).
 * Premium ile açılır; tam ekran açılır, paylaşılır ya da Fotoğraflar'a kaydedilir.
 * Görseller scripts/food_guides.py ile assets/images/food-guides/ klasörüne kopyalanır.
 */
export type FoodGuide = {
  id: string;
  title: string;
  /** Paylaşırken kullanılan dosya adı */
  fileName: string;
  image: number;
  width: number;
  height: number;
};

export const FOOD_GUIDES: readonly FoodGuide[] = [
  {
    id: '6-12-ay-ne-yedirebilirim',
    title: '6–12 ay: ne yedirebilirim?',
    fileName: 'Sekerleme-6-12-ay-ne-yedirebilirim.jpg',
    image: require('../../../assets/images/food-guides/6-12-ay-ne-yedirebilirim.jpg'),
    width: 1024,
    height: 1536,
  },
  {
    id: '6-12-ay-kivam',
    title: '6–12 ay: kıvam rehberi',
    fileName: 'Sekerleme-6-12-ay-kivam.jpg',
    image: require('../../../assets/images/food-guides/6-12-ay-kivam.jpg'),
    width: 1024,
    height: 1536,
  },
  {
    id: '5-ay-tadim-listesi',
    title: '5. ay: tadım listesi',
    fileName: 'Sekerleme-5-ay-tadim-listesi.jpg',
    image: require('../../../assets/images/food-guides/5-ay-tadim-listesi.jpg'),
    width: 1122,
    height: 1402,
  },
  {
    id: '6-ay-30-gunluk-menu',
    title: '6. ay: 30 günlük menü',
    fileName: 'Sekerleme-6-ay-30-gunluk-menu.jpg',
    image: require('../../../assets/images/food-guides/6-ay-30-gunluk-menu.jpg'),
    width: 1024,
    height: 1536,
  },
  {
    id: '7-ay-30-gunluk-menu',
    title: '7. ay: 30 günlük menü',
    fileName: 'Sekerleme-7-ay-30-gunluk-menu.jpg',
    image: require('../../../assets/images/food-guides/7-ay-30-gunluk-menu.jpg'),
    width: 1024,
    height: 1536,
  },
  {
    id: '8-9-ay-30-gunluk-menu',
    title: '8–9. ay: 30 günlük menü',
    fileName: 'Sekerleme-8-9-ay-30-gunluk-menu.jpg',
    image: require('../../../assets/images/food-guides/8-9-ay-30-gunluk-menu.jpg'),
    width: 1024,
    height: 1536,
  },
  {
    id: '10-12-ay-30-gunluk-menu',
    title: '10–12. ay: 30 günlük menü',
    fileName: 'Sekerleme-10-12-ay-30-gunluk-menu.jpg',
    image: require('../../../assets/images/food-guides/10-12-ay-30-gunluk-menu.jpg'),
    width: 1024,
    height: 1536,
  },
];

export const FOOD_GUIDE_BY_ID: ReadonlyMap<string, FoodGuide> = new Map(FOOD_GUIDES.map((g) => [g.id, g]));
