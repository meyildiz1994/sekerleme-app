import type { Food } from '@/core';

/**
 * Ek gıda besinleri. Ay ve sunum bilgileri TÇGHBD Bebek Beslenmesi Rehberi, DSÖ ve ESPGHAN
 * önerilerine dayanır; metinler Şekerleme'nin kendi metnidir. Uzman kontrolü bekler.
 */
export const FOODS: readonly Food[] = [
  // Sebzeler
  { id: 'havuc', name: 'Havuç', group: 'vegetable', fromMonth: 6, serve: 'Yumuşayana kadar buharda pişir, ince püre yap ya da parmak boyunda çubuk olarak ver.', safety: 'Çiğ havuç sert ve boğulma riski taşır; hep pişmiş ver.' },
  { id: 'kabak', name: 'Kabak', group: 'vegetable', fromMonth: 6, serve: 'Kabuğuyla buharda pişir, ez ya da kalın çubuklar halinde sun.' },
  { id: 'patates', name: 'Patates', group: 'vegetable', fromMonth: 6, serve: 'Haşlayıp çatalla ez; biraz anne sütü ya da pişirme suyuyla açabilirsin.' },
  { id: 'balkabagi', name: 'Balkabağı', group: 'vegetable', fromMonth: 6, serve: 'Fırında ya da buharda pişir, tatlı ve yumuşak bir püre olur.' },
  { id: 'tatli-patates', name: 'Tatlı patates', group: 'vegetable', fromMonth: 6, serve: 'Fırında pişirip ez ya da yumuşak dilimler halinde ver.' },
  { id: 'brokoli', name: 'Brokoli', group: 'vegetable', fromMonth: 6, serve: 'Çiçeklerini yumuşayana kadar buharda pişir; sapından tutulabilen "ağaç" iyi bir parmak yiyecektir.' },
  { id: 'karnabahar', name: 'Karnabahar', group: 'vegetable', fromMonth: 6, serve: 'Buharda iyice pişir, ez ya da büyük çiçekler halinde ver.' },
  { id: 'ispanak', name: 'Ispanak', group: 'vegetable', fromMonth: 7, iron: true, serve: 'Yıkayıp pişir, ince doğrayıp yoğurda, omlete ya da çorbaya kat.' },
  { id: 'taze-fasulye', name: 'Taze fasulye', group: 'vegetable', fromMonth: 7, serve: 'İpini alıp iyice pişir; püre yap ya da bütün olarak tutmasına izin ver.' },
  { id: 'bezelye', name: 'Bezelye', group: 'vegetable', fromMonth: 7, serve: 'Pişirip ez. Tanelerini bütün verirken her birini hafifçe bastırıp yassılt.', safety: 'Bütün ve sert tane boğulma riski taşır.' },
  { id: 'pirasa', name: 'Pırasa', group: 'vegetable', fromMonth: 8, serve: 'İnce doğrayıp yumuşayana kadar pişir, sebze yemeklerine ve köftelere kat.' },
  { id: 'sogan', name: 'Soğan', group: 'vegetable', fromMonth: 8, serve: 'Yemeklere tat için az miktarda, iyice pişmiş olarak kat.' },
  { id: 'semizotu', name: 'Semizotu', group: 'vegetable', fromMonth: 8, serve: 'Yapraklarını ayıklayıp pişir, yoğurtla ya da yemek olarak ver.' },
  { id: 'domates', name: 'Domates', group: 'vegetable', fromMonth: 9, serve: 'Kabuğunu soyup yemeklere kat; çiğ veriyorsan çekirdeğini alıp küçük doğra.' },
  { id: 'kapya-biber', name: 'Kapya biber', group: 'vegetable', fromMonth: 9, serve: 'Fırında közleyip kabuğunu soy, yumuşak şeritler halinde ver.' },
  { id: 'salatalik', name: 'Salatalık', group: 'vegetable', fromMonth: 10, serve: 'Kabuğunu soyup çekirdekli ortasını çıkar, uzun çubuklar halinde ver.', safety: 'Küçük sert parçalar halinde verme.' },
  // Meyveler
  { id: 'elma', name: 'Elma', group: 'fruit', fromMonth: 6, serve: 'Haşlayıp ya da fırınlayıp püre yap. Çiğ elmayı ince rendeleyerek ver.', safety: 'Çiğ elma dilimi sert ve boğulma riski taşır.' },
  { id: 'armut', name: 'Armut', group: 'fruit', fromMonth: 6, serve: 'Çok olgunsa çiğ ezilir; değilse kısa süre buharda yumuşat.' },
  { id: 'muz', name: 'Muz', group: 'fruit', fromMonth: 6, serve: 'Çatalla ez ya da kabuğunun bir kısmını bırakarak tutulacak kadar uzun ver.' },
  { id: 'avokado', name: 'Avokado', group: 'fruit', fromMonth: 6, serve: 'Olgun avokadoyu ez ya da kalın dilimler halinde ver; kaymasın diye yulaf ununa bulayabilirsin.' },
  { id: 'seftali', name: 'Şeftali', group: 'fruit', fromMonth: 7, serve: 'Kabuğunu soyup ez ya da olgunsa büyük dilimler halinde ver.' },
  { id: 'kayisi', name: 'Kayısı', group: 'fruit', fromMonth: 7, serve: 'Taze ve olgun kayısıyı soyup ez. Kurusu iyice ıslatılıp püre yapılır.' },
  { id: 'erik', name: 'Erik', group: 'fruit', fromMonth: 7, serve: 'Kabuğunu soyup çekirdeğini çıkar, püre yap. Kabızlığa iyi gelebilir.' },
  { id: 'hurma', name: 'Hurma', group: 'fruit', fromMonth: 8, serve: 'Çekirdeğini çıkarıp sıcak suda yumuşat, ezip lapalara tatlandırıcı olarak kat.', safety: 'Bütün hurma yapışkandır; tek başına verme.' },
  { id: 'cilek', name: 'Çilek', group: 'fruit', fromMonth: 9, serve: 'Büyük çilekleri bütün, küçükleri dörde bölerek ya da ezerek ver.' },
  { id: 'yaban-mersini', name: 'Yaban mersini', group: 'fruit', fromMonth: 9, serve: 'Parmakla ezip yassıltarak ya da pişirip ver.', safety: 'Bütün ve yuvarlak tane boğulma riski taşır.' },
  { id: 'karpuz', name: 'Karpuz', group: 'fruit', fromMonth: 9, serve: 'Çekirdeklerini ayıklayıp tutulabilecek büyüklükte dilimler halinde ver.' },
  { id: 'kavun', name: 'Kavun', group: 'fruit', fromMonth: 9, serve: 'Çok olgun kavunu ince uzun dilimler halinde ya da ezerek ver.' },
  // Protein
  { id: 'yumurta-sarisi', name: 'Yumurta sarısı', group: 'protein', fromMonth: 6, allergen: 'egg', iron: true, serve: 'Katı haşla, sarısını ezip anne sütü ya da yoğurtla aç. Dörtte birle başla.' },
  { id: 'yumurta', name: 'Yumurta (beyazıyla)', group: 'protein', fromMonth: 7, allergen: 'egg', serve: 'Beyazını katı haşlanmış olarak pirinç tanesi kadarla başlat, üç günde yavaşça artır. 8. aydan tam yumurta.', safety: 'Yumurta her zaman iyice pişmiş olmalı.' },
  { id: 'kiyma', name: 'Kıyma', group: 'protein', fromMonth: 7, iron: true, serve: 'Yağsız, iki kez çekilmiş kıymayı sebzeyle iyice pişirip ez. Demirin en iyi kaynaklarından.' },
  { id: 'tavuk', name: 'Tavuk', group: 'protein', fromMonth: 7, iron: true, serve: 'Haşlayıp didikle ya da suyuyla birlikte püre yap. Butu daha yumuşaktır.' },
  { id: 'mezgit', name: 'Mezgit', group: 'protein', fromMonth: 8, allergen: 'fish', serve: 'Buharda ya da fırında pişir, kılçıklarını dikkatle ayıklayıp ez.', safety: 'Kılçık kontrolünü iki kez yap.' },
  { id: 'somon', name: 'Somon', group: 'protein', fromMonth: 8, allergen: 'fish', iron: true, serve: 'Fırında pişirip pul pul ayır; patates ya da yoğurtla karıştır.' },
  { id: 'sardalya', name: 'Sardalya', group: 'protein', fromMonth: 9, allergen: 'fish', iron: true, serve: 'Fırında pişir, kılçığını ayıkla, ezip pilava ya da makarnaya kat.' },
  // Süt ürünleri
  { id: 'yogurt', name: 'Yoğurt', group: 'dairy', fromMonth: 6, allergen: 'milk', serve: 'Ev yapımı, tam yağlı, şekersiz yoğurt. Meyve ya da sebze püresine kat.' },
  { id: 'lor', name: 'Lor', group: 'dairy', fromMonth: 7, allergen: 'milk', serve: 'Tuzsuz ev lorunu ezerek ya da omlete katarak ver.' },
  { id: 'beyaz-peynir', name: 'Beyaz peynir', group: 'dairy', fromMonth: 7, allergen: 'milk', serve: 'Bir gece suda bekletip tuzunu al, ezerek az miktarda ver.' },
  { id: 'labne', name: 'Labne', group: 'dairy', fromMonth: 8, allergen: 'milk', serve: 'Tuzsuz labneyi ekmeğe ince sür ya da sebze püresine kat.' },
  { id: 'kefir', name: 'Kefir', group: 'dairy', fromMonth: 8, allergen: 'milk', serve: 'Şekersiz sade kefiri az miktarda, kaşıkla ya da açık bardaktan ver.' },
  { id: 'sut', name: 'Süt (yemekte)', group: 'dairy', fromMonth: 8, allergen: 'milk', serve: 'Yalnızca lapa, muhallebi ya da pankek gibi yemeklerin içinde. İçecek olarak 12. aydan sonra.' },
  { id: 'tereyagi', name: 'Tereyağı', group: 'fat', fromMonth: 8, allergen: 'milk', serve: 'Tuzsuz tereyağını yemeklere az miktarda kat.' },
  // Tahıllar
  { id: 'pirinc-unu', name: 'Pirinç unu', group: 'grain', fromMonth: 6, serve: 'Suyla ya da anne sütüyle pişirip ince bir lapa yap.' },
  { id: 'tarhana', name: 'Tarhana', group: 'grain', fromMonth: 6, allergen: 'gluten', serve: 'Tuzsuz ev tarhanasını sulu bir çorba olarak, az miktarla başlat.' },
  { id: 'pirinc', name: 'Pirinç', group: 'grain', fromMonth: 7, serve: 'Bol suda yumuşacık pişir, ez ya da çorbaya kat.' },
  { id: 'bulgur', name: 'Bulgur', group: 'grain', fromMonth: 7, allergen: 'gluten', serve: 'İnce bulguru iyice pişirip ez; sebze ve etle iyi gider.' },
  { id: 'yulaf', name: 'Yulaf', group: 'grain', fromMonth: 7, serve: 'İnce yulafı lapa yap ya da öğütüp pankek ve köfteye kat.' },
  { id: 'irmik', name: 'İrmik', group: 'grain', fromMonth: 8, allergen: 'gluten', serve: 'Meyve püresi ya da sütle pişirip lapa yap.' },
  { id: 'makarna', name: 'Makarna', group: 'grain', fromMonth: 8, allergen: 'gluten', serve: 'Yumuşayana kadar pişir; burgu ve kalem makarna tutması kolaydır.' },
  { id: 'sehriye', name: 'Şehriye', group: 'grain', fromMonth: 8, allergen: 'gluten', serve: 'Çorbalara ve pilava kat, iyice pişir.' },
  { id: 'ekmek', name: 'Ekmek', group: 'grain', fromMonth: 8, allergen: 'gluten', serve: 'Tam tahıllı ekmeği hafif kızartıp parmak boyunda şeritler halinde ver.' },
  { id: 'tam-bugday-unu', name: 'Tam buğday unu', group: 'grain', fromMonth: 8, allergen: 'gluten', serve: 'Pankek, muffin ve kek gibi tariflerde kullan.' },
  { id: 'kinoa', name: 'Kinoa', group: 'grain', fromMonth: 8, iron: true, serve: 'İyice yıkayıp bol suda pişir; köfte ve lapalara kat.' },
  { id: 'misir', name: 'Mısır', group: 'grain', fromMonth: 10, serve: 'Haşlanmış koçanı bütün olarak kemirmesine izin ver ya da taneleri ezerek kat.', safety: 'Tek tek sert taneleri verme.' },
  // Baklagiller
  { id: 'kirmizi-mercimek', name: 'Kırmızı mercimek', group: 'legume', fromMonth: 7, iron: true, serve: 'Dağılana kadar pişir; çorba ya da püre olarak ver.' },
  { id: 'yesil-mercimek', name: 'Yeşil mercimek', group: 'legume', fromMonth: 8, iron: true, serve: 'Bir gece ıslatıp iyice pişir, ezerek ver.' },
  { id: 'nohut', name: 'Nohut', group: 'legume', fromMonth: 8, iron: true, serve: 'Bir gece ıslat, iyice pişir, kabuğunu alıp ez. Az miktarla başla, gaz yapabilir.', safety: 'Bütün nohut tanesi verme.' },
  { id: 'kuru-fasulye', name: 'Kuru fasulye', group: 'legume', fromMonth: 8, iron: true, serve: 'Bir gece ıslat, iyice pişirip ez. Az miktarla başla.' },
  // Kuruyemiş ve tohum
  { id: 'tahin', name: 'Tahin', group: 'nut', fromMonth: 8, allergen: 'sesame', serve: 'Bir çay kaşığından azını yoğurda ya da lapaya karıştırarak başlat.' },
  { id: 'ceviz', name: 'Ceviz', group: 'nut', fromMonth: 8, allergen: 'treeNut', serve: 'Toz haline getirip yoğurda, lapaya ya da meyveye serp.', safety: 'Bütün ya da iri parça ceviz verme.' },
  { id: 'findik', name: 'Fındık', group: 'nut', fromMonth: 9, allergen: 'treeNut', serve: 'Toz ya da şekersiz fındık ezmesi olarak, ince sürerek ver.', safety: 'Bütün fındık boğulma riski taşır.' },
  { id: 'yer-fistigi-ezmesi', name: 'Yer fıstığı ezmesi', group: 'nut', fromMonth: 9, allergen: 'peanut', serve: 'Şekersiz ve tuzsuz ezmeyi suyla ya da yoğurtla incelterek az miktarla başlat.', safety: 'Kaşıkla kalın ezme verme; bütün fıstık asla.' },
  // Yağ ve yeşillik
  { id: 'zeytinyagi', name: 'Zeytinyağı', group: 'fat', fromMonth: 6, pantry: true, serve: 'Sebze pürelerine ve yemeklere birkaç damla ekle.' },
  { id: 'maydanoz', name: 'Maydanoz', group: 'herb', fromMonth: 7, serve: 'İnce kıyıp yemeklere ve köftelere kat.' },
  { id: 'dereotu', name: 'Dereotu', group: 'herb', fromMonth: 7, serve: 'İnce kıyıp yoğurtlu sebzelere ve mücvere kat.' },
];

export const FOOD_BY_ID: ReadonlyMap<string, Food> = new Map(FOODS.map((f) => [f.id, f]));

/** Bir yaşından önce verilmeyenler */
export const NOT_BEFORE_ONE: readonly string[] = [
  'Bal',
  'Tuz ve şeker',
  'İnek sütü (içecek olarak)',
  'Çay, bitki çayları, meyve suyu',
  'Salam, sosis, sucuk',
  'Hazır çorba ve konserveler',
];

/** Boğulma riski: bebeklik boyunca bu halde verilmez */
export const CHOKING_RISKS: readonly string[] = [
  'Bütün kuruyemiş ve fıstık',
  'Bütün üzüm, zeytin ve kiraz domates',
  'Çiğ havuç ve sert elma dilimleri',
  'Patlamış mısır, şeker ve sert yuvarlak besinler',
];
