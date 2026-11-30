import type { Recipe } from '@/core';

/**
 * Ek gıda tarifleri. Herkesin bildiği bebek yemekleri; ölçüler ve anlatım Şekerleme'nin kendi metnidir.
 * Tuz, şeker ve bal kullanılmaz. `free: true` olanlar Premium olmadan da açıktır.
 */
export const RECIPES: readonly Recipe[] = [
  // 6. ay
  {
    id: 'havuc-puresi', name: 'Havuç püresi', minMonth: 6, minutes: 20, texture: 'puree', meal: 'main', servings: 4, freezable: true, free: true,
    ingredients: [{ food: 'havuc', amount: '2 orta boy' }, { food: 'zeytinyagi', amount: 'birkaç damla', optional: true }],
    steps: ['Havuçları soyup halka halka doğra.', 'Buharda ya da az suda 15 dakika, çatal kolayca batana kadar pişir.', 'Pişirme suyundan azar azar ekleyerek blenderdan geçir.', 'Ilıyınca birkaç damla zeytinyağı ekle.'],
    tip: 'Buz kalıbında dondurursan her küp yaklaşık bir öğünlük olur.',
  },
  {
    id: 'kabak-patates', name: 'Kabaklı patates ezmesi', minMonth: 6, minutes: 20, texture: 'puree', meal: 'main', servings: 3, freezable: true, free: true,
    ingredients: [{ food: 'kabak', amount: '1 küçük' }, { food: 'patates', amount: '1 küçük' }, { food: 'zeytinyagi', amount: '1 çay kaşığı' }],
    steps: ['Patatesi soy, kabağı kabuğuyla küp küp doğra.', 'Patatesi 5 dakika önden haşla, sonra kabağı ekleyip 10 dakika daha pişir.', 'Süzüp çatalla ez, kıvamı koyuysa pişirme suyuyla aç.', 'Zeytinyağını ekleyip karıştır.'],
  },
  {
    id: 'balkabagi-puresi', name: 'Fırın balkabağı püresi', minMonth: 6, minutes: 35, texture: 'puree', meal: 'main', servings: 4, freezable: true, free: true,
    ingredients: [{ food: 'balkabagi', amount: '1 dilim (yaklaşık 300 g)' }, { food: 'zeytinyagi', amount: 'birkaç damla' }],
    steps: ['Fırını 190 dereceye ısıt.', 'Balkabağını kabuğuyla büyük parçalara böl, yağlı kağıda diz.', '30 dakika, iyice yumuşayana kadar pişir.', 'Kabuğundan sıyırıp ez, zeytinyağı ekle.'],
  },
  {
    id: 'elma-armut', name: 'Elmalı armut püresi', minMonth: 6, minutes: 15, texture: 'puree', meal: 'snack', servings: 3, freezable: true, free: true,
    ingredients: [{ food: 'elma', amount: '1 adet' }, { food: 'armut', amount: '1 adet' }],
    steps: ['Elma ve armudu soyup çekirdeklerini çıkar, doğra.', 'Az suda 8–10 dakika yumuşayana kadar pişir.', 'Pişirme suyuyla birlikte ez.'],
  },
  {
    id: 'muzlu-yogurt', name: 'Muzlu yoğurt kasesi', minMonth: 6, minutes: 3, texture: 'mashed', meal: 'snack', servings: 1, free: true,
    ingredients: [{ food: 'yogurt', amount: '3 yemek kaşığı' }, { food: 'muz', amount: 'yarım' }],
    steps: ['Muzu çatalla iyice ez.', 'Yoğurtla karıştırıp oda sıcaklığında sun.'],
  },
  {
    id: 'avokado-muz', name: 'Avokadolu muz ezmesi', minMonth: 6, minutes: 3, texture: 'mashed', meal: 'snack', servings: 1, free: true,
    ingredients: [{ food: 'avokado', amount: 'çeyrek' }, { food: 'muz', amount: 'yarım' }],
    steps: ['Avokado ve muzu bir kasede çatalla ez.', 'Hemen sun; bekleyince kararır.'],
  },
  {
    id: 'yumurta-sarisi-ezme', name: 'Yoğurtlu yumurta sarısı', minMonth: 6, minutes: 12, texture: 'mashed', meal: 'breakfast', servings: 1, free: true,
    ingredients: [{ food: 'yumurta-sarisi', amount: '1 yumurtanın sarısı (ilk günlerde dörtte biri)' }, { food: 'yogurt', amount: '1 yemek kaşığı' }],
    steps: ['Yumurtayı 10 dakika katı haşla, soğuk suya al.', 'Sarısını ayırıp ez.', 'Yoğurtla açarak kremamsı yap.'],
    tip: 'İlk kez veriyorsan sabah ver ve üç gün başka yeni besin ekleme.',
  },
  {
    id: 'tarhana-corbasi', name: 'Bebek tarhana çorbası', minMonth: 6, minutes: 15, texture: 'puree', meal: 'main', servings: 2,
    ingredients: [{ food: 'tarhana', amount: '1 yemek kaşığı (tuzsuz)' }, { food: 'zeytinyagi', amount: '1 çay kaşığı' }],
    steps: ['Tarhanayı yarım su bardağı soğuk suda erit.', 'Bir su bardağı suyla birlikte kısık ateşte karıştırarak 10 dakika pişir.', 'Ilıyınca zeytinyağı ekle.'],
  },
  {
    id: 'pirinc-lapasi', name: 'Armutlu pirinç lapası', minMonth: 6, minutes: 10, texture: 'puree', meal: 'breakfast', servings: 2,
    ingredients: [{ food: 'pirinc-unu', amount: '1 yemek kaşığı' }, { food: 'armut', amount: 'yarım' }],
    steps: ['Pirinç ununu bir su bardağı suyla topak kalmayacak şekilde çırp.', 'Kısık ateşte karıştırarak koyulaşana kadar pişir.', 'Ezilmiş armudu ekleyip karıştır.'],
  },
  {
    id: 'brokoli-agaclari', name: 'Buharda brokoli ağaçları', minMonth: 6, minutes: 10, texture: 'finger', meal: 'main', servings: 2,
    ingredients: [{ food: 'brokoli', amount: '5–6 çiçek' }, { food: 'zeytinyagi', amount: 'birkaç damla' }],
    steps: ['Brokoliyi sapı tutulacak uzunlukta çiçeklere ayır.', 'Buharda 7–8 dakika, parmakla ezilecek kadar yumuşat.', 'Zeytinyağı gezdirip ılık sun.'],
  },
  {
    id: 'tatli-patates-cubuk', name: 'Fırında tatlı patates çubukları', minMonth: 6, minutes: 30, texture: 'finger', meal: 'snack', servings: 2, free: true,
    ingredients: [{ food: 'tatli-patates', amount: '1 adet' }, { food: 'zeytinyagi', amount: '1 tatlı kaşığı' }],
    steps: ['Fırını 200 dereceye ısıt.', 'Tatlı patatesi soyup parmak kalınlığında çubuklar kes.', 'Zeytinyağıyla harmanlayıp yağlı kağıtta 20–25 dakika pişir.', 'İçi yumuşak olmalı; ılıyınca ver.'],
  },
  // 7. ay
  {
    id: 'havuclu-mercimek', name: 'Havuçlu mercimek çorbası', minMonth: 7, minutes: 25, texture: 'puree', meal: 'main', servings: 4, freezable: true, free: true,
    ingredients: [{ food: 'kirmizi-mercimek', amount: '3 yemek kaşığı' }, { food: 'havuc', amount: '1 küçük' }, { food: 'patates', amount: 'yarım', optional: true }, { food: 'zeytinyagi', amount: '1 tatlı kaşığı' }],
    steps: ['Mercimeği bol suyla yıka.', 'Doğranmış havuç ve patatesle birlikte 2 su bardağı suda 20 dakika pişir.', 'Blenderdan geçir, kıvamını suyla ayarla.', 'Zeytinyağını ekle.'],
  },
  {
    id: 'kiymali-sebze', name: 'Kıymalı sebze püresi', minMonth: 7, minutes: 25, texture: 'mashed', meal: 'main', servings: 3, freezable: true, free: true,
    ingredients: [{ food: 'kiyma', amount: '1 yemek kaşığı' }, { food: 'patates', amount: '1 küçük' }, { food: 'havuc', amount: '1 küçük' }, { food: 'kabak', amount: 'yarım', optional: true }, { food: 'zeytinyagi', amount: '1 çay kaşığı' }],
    steps: ['Sebzeleri küp küp doğra.', 'Kıymayı az suyla tencerede dağıtarak pişirmeye başla.', 'Sebzeleri ve sebzelerin üstünü geçecek kadar su ekle, 20 dakika pişir.', 'Çatalla ya da kısa süre blenderla ez, zeytinyağı ekle.'],
    tip: 'Demir emilimi için yanında C vitamini olan bir sebze ya da meyve iyi gider.',
  },
  {
    id: 'tavuklu-pirinc', name: 'Tavuklu pirinç çorbası', minMonth: 7, minutes: 35, texture: 'mashed', meal: 'main', servings: 4, freezable: true, free: true,
    ingredients: [{ food: 'tavuk', amount: '1 küçük but' }, { food: 'pirinc', amount: '2 yemek kaşığı' }, { food: 'havuc', amount: '1 küçük' }, { food: 'maydanoz', amount: 'birkaç dal', optional: true }],
    steps: ['Tavuğu 3 su bardağı suda 20 dakika haşla, çıkarıp didikle.', 'Suyuna yıkanmış pirinç ve doğranmış havucu ekle, 15 dakika pişir.', 'Tavuğu geri ekle, istersen ince kıyılmış maydanoz kat.', 'Bebeğin ayına göre ez ya da blenderdan geçir.'],
  },
  {
    id: 'yogurtlu-kabak', name: 'Dereotlu yoğurtlu kabak', minMonth: 7, minutes: 15, texture: 'mashed', meal: 'main', servings: 2, free: true,
    ingredients: [{ food: 'kabak', amount: '1 küçük' }, { food: 'yogurt', amount: '2 yemek kaşığı' }, { food: 'dereotu', amount: '1 dal', optional: true }],
    steps: ['Kabağı rendele, az zeytinyağında ya da buharda 5–6 dakika yumuşat.', 'Ilıyınca yoğurt ve ince kıyılmış dereotuyla karıştır.'],
  },
  {
    id: 'bulgurlu-sebze', name: 'Bulgurlu sebze lapası', minMonth: 7, minutes: 25, texture: 'mashed', meal: 'main', servings: 3, freezable: true,
    ingredients: [{ food: 'bulgur', amount: '2 yemek kaşığı (ince)' }, { food: 'havuc', amount: '1 küçük' }, { food: 'kabak', amount: 'yarım' }, { food: 'zeytinyagi', amount: '1 çay kaşığı' }],
    steps: ['Sebzeleri küçük doğrayıp 1,5 su bardağı suda 10 dakika pişir.', 'Bulguru ekle, kısık ateşte 12 dakika daha pişir.', 'Çatalla ez, zeytinyağı ekle.'],
  },
  {
    id: 'ispanakli-patates', name: 'Ispanaklı patates', minMonth: 7, minutes: 20, texture: 'mashed', meal: 'main', servings: 2,
    ingredients: [{ food: 'ispanak', amount: '1 avuç' }, { food: 'patates', amount: '1 orta' }, { food: 'yogurt', amount: '1 yemek kaşığı', optional: true }],
    steps: ['Patatesi haşla.', 'Ispanağı yıkayıp son 3 dakikada tencereye ekle.', 'Süzüp birlikte ez, istersen yoğurtla aç.'],
  },
  {
    id: 'seftali-yulaf', name: 'Şeftalili yulaf lapası', minMonth: 7, minutes: 10, texture: 'mashed', meal: 'breakfast', servings: 2, free: true,
    ingredients: [{ food: 'yulaf', amount: '3 yemek kaşığı (ince)' }, { food: 'seftali', amount: 'yarım' }],
    steps: ['Yulafı bir su bardağı suyla kısık ateşte 5 dakika pişir.', 'Soyulmuş şeftaliyi ezip lapaya karıştır.'],
  },
  {
    id: 'lorlu-omlet', name: 'Lorlu yumuşak omlet', minMonth: 7, minutes: 10, texture: 'finger', meal: 'breakfast', servings: 1,
    ingredients: [{ food: 'yumurta', amount: '1 adet' }, { food: 'lor', amount: '1 yemek kaşığı' }, { food: 'zeytinyagi', amount: 'birkaç damla' }],
    steps: ['Yumurtayı lorla çırp.', 'Yapışmaz tavada kısık ateşte iki yüzünü de iyice pişir.', 'Parmak boyunda şeritler kes.'],
    tip: 'Yumurta beyazını henüz denemediysen önce tek başına, çok az miktarda dene.',
  },
  {
    id: 'erikli-yogurt', name: 'Erikli yoğurt', minMonth: 7, minutes: 10, texture: 'mashed', meal: 'snack', servings: 2,
    ingredients: [{ food: 'erik', amount: '3–4 adet' }, { food: 'yogurt', amount: '3 yemek kaşığı' }],
    steps: ['Erikleri soyup çekirdeklerini çıkar, az suda 5 dakika pişir.', 'Ezip yoğurda karıştır.'],
  },
  // 8. ay
  {
    id: 'kabakli-mucver', name: 'Fırında kabak mücveri', minMonth: 8, minutes: 30, texture: 'finger', meal: 'main', servings: 3, freezable: true, free: true,
    ingredients: [{ food: 'kabak', amount: '1 orta' }, { food: 'yumurta', amount: '1 adet' }, { food: 'lor', amount: '2 yemek kaşığı' }, { food: 'tam-bugday-unu', amount: '2 yemek kaşığı' }, { food: 'dereotu', amount: '2 dal', optional: true }],
    steps: ['Fırını 180 dereceye ısıt.', 'Kabağı rendeleyip suyunu iyice sık.', 'Tüm malzemeyi karıştır, yağlı kağıda kaşıkla küçük yassı kekler halinde dök.', '20 dakika, üstü hafif kızarana kadar pişir.'],
  },
  {
    id: 'somonlu-patates', name: 'Somonlu patates topları', minMonth: 8, minutes: 30, texture: 'finger', meal: 'main', servings: 3, freezable: true,
    ingredients: [{ food: 'somon', amount: '80 g' }, { food: 'patates', amount: '1 orta' }, { food: 'dereotu', amount: '1 dal', optional: true }],
    steps: ['Patatesi haşlayıp ez.', 'Somonu fırında ya da buharda 12 dakika pişir, kılçık kontrolü yapıp pul pul ayır.', 'Patates ve dereotuyla karıştırıp ceviz büyüklüğünde toplar yap.', 'İstersen 180 derece fırında 8 dakika ısıt.'],
    tip: 'Balığı ilk kez veriyorsan önce tek başına bir çay kaşığı kadar dene.',
  },
  {
    id: 'mezgit-sebze', name: 'Sebzeli fırın mezgit', minMonth: 8, minutes: 25, texture: 'mashed', meal: 'main', servings: 2,
    ingredients: [{ food: 'mezgit', amount: '1 fileto' }, { food: 'kabak', amount: 'yarım' }, { food: 'havuc', amount: '1 küçük' }, { food: 'zeytinyagi', amount: '1 tatlı kaşığı' }],
    steps: ['Fırını 190 dereceye ısıt.', 'Sebzeleri ince doğra, balığı üstüne koyup zeytinyağı gezdir.', 'Kağıda sarıp 20 dakika pişir.', 'Kılçıkları ayıklayıp sebzelerle birlikte ez.'],
  },
  {
    id: 'nohut-ezmesi', name: 'Yoğurtlu nohut ezmesi', minMonth: 8, minutes: 10, texture: 'mashed', meal: 'snack', servings: 3,
    ingredients: [{ food: 'nohut', amount: '3 yemek kaşığı (haşlanmış)' }, { food: 'yogurt', amount: '2 yemek kaşığı' }, { food: 'tahin', amount: 'yarım çay kaşığı', optional: true }, { food: 'zeytinyagi', amount: '1 çay kaşığı' }],
    steps: ['Haşlanmış nohutların kabuklarını ayıkla.', 'Yoğurt ve zeytinyağıyla pürüzsüz olana kadar ez.', 'Tahini denediyse az miktar ekle.', 'Kızarmış ekmek şeridine sür ya da kaşıkla ver.'],
  },
  {
    id: 'muzlu-pankek', name: 'İki malzemeli muzlu pankek', minMonth: 8, minutes: 10, texture: 'finger', meal: 'breakfast', servings: 1, free: true,
    ingredients: [{ food: 'muz', amount: '1 olgun' }, { food: 'yumurta', amount: '1 adet' }, { food: 'yulaf', amount: '1 yemek kaşığı', optional: true }],
    steps: ['Muzu ezip yumurtayla çırp, istersen yulaf ekle.', 'Yapışmaz tavaya küçük kaşıklarla dök.', 'Kısık ateşte iki yüzünü de iyice pişir.'],
  },
  {
    id: 'elmali-irmik', name: 'Elmalı irmik lapası', minMonth: 8, minutes: 10, texture: 'mashed', meal: 'breakfast', servings: 2,
    ingredients: [{ food: 'irmik', amount: '1 yemek kaşığı' }, { food: 'elma', amount: 'yarım' }, { food: 'ceviz', amount: 'bir tutam (toz)', optional: true }],
    steps: ['Elmayı rendeleyip bir su bardağı suyla kaynat.', 'İrmiği yavaşça ekleyip karıştırarak 4–5 dakika pişir.', 'İstersen toz ceviz serp.'],
  },
  {
    id: 'hurmali-yulaf', name: 'Hurmalı sütlü yulaf', minMonth: 8, minutes: 10, texture: 'mashed', meal: 'breakfast', servings: 2,
    ingredients: [{ food: 'yulaf', amount: '3 yemek kaşığı' }, { food: 'sut', amount: '1 su bardağı' }, { food: 'hurma', amount: '1 adet' }],
    steps: ['Hurmanın çekirdeğini çıkar, sıcak suda yumuşatıp ez.', 'Yulafı sütle kısık ateşte 5 dakika pişir.', 'Hurmayı karıştır.'],
  },
  {
    id: 'kiymali-makarna', name: 'Kıymalı kabak makarna', minMonth: 8, minutes: 25, texture: 'finger', meal: 'main', servings: 3, freezable: true,
    ingredients: [{ food: 'makarna', amount: '1 avuç (burgu)' }, { food: 'kiyma', amount: '2 yemek kaşığı' }, { food: 'kabak', amount: 'yarım' }, { food: 'zeytinyagi', amount: '1 tatlı kaşığı' }],
    steps: ['Makarnayı tuzsuz suda yumuşayana kadar haşla.', 'Kıymayı zeytinyağında dağıtarak pişir, rendelenmiş kabağı ekle.', 'Az su ekleyip 8 dakika pişir.', 'Makarnayla karıştır.'],
  },
  {
    id: 'yesil-mercimek-pilav', name: 'Yeşil mercimekli bulgur', minMonth: 8, minutes: 35, texture: 'mashed', meal: 'main', servings: 3, freezable: true,
    ingredients: [{ food: 'yesil-mercimek', amount: '2 yemek kaşığı (ıslatılmış)' }, { food: 'bulgur', amount: '2 yemek kaşığı' }, { food: 'sogan', amount: 'çeyrek', optional: true }, { food: 'zeytinyagi', amount: '1 tatlı kaşığı' }],
    steps: ['Mercimeği bol suda 20 dakika haşla.', 'İnce doğranmış soğanı zeytinyağında yumuşat.', 'Bulgur, mercimek ve 1 su bardağı su ekleyip 12 dakika pişir.', 'Çatalla ez.'],
  },
  {
    id: 'pirasa-yemegi', name: 'Pirinçli zeytinyağlı pırasa', minMonth: 8, minutes: 30, texture: 'mashed', meal: 'main', servings: 3,
    ingredients: [{ food: 'pirasa', amount: '1 sap' }, { food: 'havuc', amount: '1 küçük' }, { food: 'pirinc', amount: '1 yemek kaşığı' }, { food: 'zeytinyagi', amount: '1 tatlı kaşığı' }],
    steps: ['Pırasa ve havucu ince doğra.', 'Zeytinyağında birkaç dakika çevir.', 'Pirinç ve 1 su bardağı su ekleyip 20 dakika pişir.', 'Ilıyınca ez.'],
  },
  {
    id: 'labneli-ekmek', name: 'Labneli avokadolu ekmek', minMonth: 8, minutes: 5, texture: 'finger', meal: 'breakfast', servings: 1,
    ingredients: [{ food: 'ekmek', amount: '1 ince dilim' }, { food: 'labne', amount: '1 tatlı kaşığı' }, { food: 'avokado', amount: 'çeyrek' }],
    steps: ['Ekmeği hafif kızart, kenarlarını kes.', 'Labne ve ezilmiş avokadoyu ince sür.', 'Parmak boyunda şeritler halinde kes.'],
  },
  {
    id: 'kinoa-koftesi', name: 'Sebzeli kinoa köftesi', minMonth: 8, minutes: 35, texture: 'finger', meal: 'main', servings: 4, freezable: true,
    ingredients: [{ food: 'kinoa', amount: '3 yemek kaşığı' }, { food: 'havuc', amount: '1 küçük' }, { food: 'yumurta', amount: '1 adet' }, { food: 'yulaf', amount: '2 yemek kaşığı' }, { food: 'maydanoz', amount: 'birkaç dal', optional: true }],
    steps: ['Kinoayı yıkayıp 15 dakika haşla, süz.', 'Havucu ince rendele, tüm malzemeyle yoğur.', 'Küçük yassı köfteler yap.', '190 derece fırında 15 dakika pişir.'],
  },
  {
    id: 'semizotu-yogurt', name: 'Yoğurtlu semizotu', minMonth: 8, minutes: 10, texture: 'mashed', meal: 'main', servings: 2,
    ingredients: [{ food: 'semizotu', amount: '1 avuç' }, { food: 'yogurt', amount: '3 yemek kaşığı' }],
    steps: ['Semizotunu ayıklayıp yıka, 3 dakika buharda yumuşat.', 'İnce kıyıp yoğurtla karıştır.'],
  },
  {
    id: 'tahinli-muz', name: 'Tahinli muzlu yoğurt', minMonth: 8, minutes: 3, texture: 'mashed', meal: 'snack', servings: 1,
    ingredients: [{ food: 'yogurt', amount: '3 yemek kaşığı' }, { food: 'muz', amount: 'yarım' }, { food: 'tahin', amount: 'yarım çay kaşığı' }],
    steps: ['Muzu ez.', 'Tahini yoğurtla iyice karıştırıp muza ekle.'],
    tip: 'Tahini ilk kez veriyorsan çok azla başla ve üç gün gözle.',
  },
  {
    id: 'kuru-fasulye-ezme', name: 'Sebzeli kuru fasulye ezmesi', minMonth: 8, minutes: 20, texture: 'mashed', meal: 'main', servings: 3,
    ingredients: [{ food: 'kuru-fasulye', amount: '3 yemek kaşığı (haşlanmış)' }, { food: 'havuc', amount: '1 küçük' }, { food: 'zeytinyagi', amount: '1 tatlı kaşığı' }],
    steps: ['Havucu küçük doğrayıp az suda pişir.', 'Haşlanmış fasulyeyi ekleyip 5 dakika daha pişir.', 'Kabukları yumuşamış olmalı; iyice ez.'],
  },
  // 9. ay
  {
    id: 'sardalyali-makarna', name: 'Sardalyalı domatesli makarna', minMonth: 9, minutes: 25, texture: 'finger', meal: 'main', servings: 3,
    ingredients: [{ food: 'sardalya', amount: '2 adet (fileto)' }, { food: 'makarna', amount: '1 avuç' }, { food: 'domates', amount: '1 küçük' }, { food: 'zeytinyagi', amount: '1 tatlı kaşığı' }],
    steps: ['Makarnayı yumuşayana kadar haşla.', 'Domatesi soyup rendele, zeytinyağında 5 dakika pişir.', 'Fırında pişmiş, kılçığı ayıklanmış sardalyayı ezip sosa kat.', 'Makarnayla karıştır.'],
  },
  {
    id: 'cilekli-pankek', name: 'Çilekli yulaf pankeki', minMonth: 9, minutes: 15, texture: 'finger', meal: 'breakfast', servings: 2,
    ingredients: [{ food: 'yulaf', amount: '4 yemek kaşığı (öğütülmüş)' }, { food: 'yumurta', amount: '1 adet' }, { food: 'sut', amount: '3 yemek kaşığı' }, { food: 'cilek', amount: '3 adet' }],
    steps: ['Yulaf, yumurta ve sütü çırp.', 'Çilekleri ezip hamura kat.', 'Yapışmaz tavada küçük pankekler pişir.'],
  },
  {
    id: 'fistik-ezmeli-tost', name: 'Fıstık ezmeli muzlu tost', minMonth: 9, minutes: 5, texture: 'finger', meal: 'snack', servings: 1,
    ingredients: [{ food: 'ekmek', amount: '1 ince dilim' }, { food: 'yer-fistigi-ezmesi', amount: '1 çay kaşığı' }, { food: 'muz', amount: 'yarım' }],
    steps: ['Fıstık ezmesini birkaç damla ılık suyla incelt.', 'Kızarmış ekmeğe çok ince sür.', 'Ezilmiş muz ekleyip şeritler kes.'],
    tip: 'Yer fıstığını ilk kez veriyorsan önce yoğurda çok az karıştırarak dene.',
  },
  {
    id: 'tavuk-koftesi', name: 'Sebzeli tavuk köftesi', minMonth: 9, minutes: 30, texture: 'finger', meal: 'main', servings: 4, freezable: true,
    ingredients: [{ food: 'tavuk', amount: '150 g kıyma' }, { food: 'kabak', amount: 'yarım' }, { food: 'yulaf', amount: '2 yemek kaşığı' }, { food: 'maydanoz', amount: 'birkaç dal', optional: true }],
    steps: ['Kabağı rendeleyip suyunu sık.', 'Tüm malzemeyi yoğur, parmak şeklinde köfteler yap.', '190 derece fırında 18–20 dakika, içi iyice pişene kadar pişir.'],
  },
  {
    id: 'kapya-yumurta', name: 'Közlenmiş biberli çırpılmış yumurta', minMonth: 9, minutes: 10, texture: 'finger', meal: 'breakfast', servings: 1,
    ingredients: [{ food: 'yumurta', amount: '1 adet' }, { food: 'kapya-biber', amount: 'çeyrek (közlenmiş)' }, { food: 'tereyagi', amount: 'bir parça' }],
    steps: ['Biberi kabuğundan soyup ince doğra.', 'Tereyağında biberi bir dakika çevir.', 'Yumurtayı ekle, kısık ateşte iyice pişene kadar karıştır.'],
  },
  {
    id: 'meyve-tabagi', name: 'Yaz meyvesi tabağı', minMonth: 9, minutes: 5, texture: 'finger', meal: 'snack', servings: 1,
    ingredients: [{ food: 'karpuz', amount: '1 ince dilim' }, { food: 'kavun', amount: '1 ince dilim' }, { food: 'yaban-mersini', amount: 'birkaç tane', optional: true }],
    steps: ['Karpuzun çekirdeklerini ayıkla.', 'Kavun ve karpuzu tutulabilecek uzunlukta dilimler halinde kes.', 'Yaban mersinlerini parmakla ezip yassılt.'],
  },
  {
    id: 'findikli-elma', name: 'Fındıklı fırın elma', minMonth: 9, minutes: 25, texture: 'mashed', meal: 'snack', servings: 2,
    ingredients: [{ food: 'elma', amount: '1 adet' }, { food: 'findik', amount: '1 çay kaşığı (toz)' }, { food: 'yogurt', amount: '2 yemek kaşığı', optional: true }],
    steps: ['Elmayı ikiye bölüp çekirdeğini çıkar.', '180 derece fırında 20 dakika yumuşayana kadar pişir.', 'Kabuğundan sıyırıp toz fındık serp, istersen yoğurtla sun.'],
  },
  // 10–12. ay
  {
    id: 'etli-turlu', name: 'Etli bebek türlüsü', minMonth: 10, minutes: 40, texture: 'family', meal: 'main', servings: 4, freezable: true,
    ingredients: [{ food: 'kiyma', amount: '3 yemek kaşığı' }, { food: 'patates', amount: '1 küçük' }, { food: 'kabak', amount: 'yarım' }, { food: 'taze-fasulye', amount: '1 avuç' }, { food: 'domates', amount: '1 küçük' }, { food: 'zeytinyagi', amount: '1 tatlı kaşığı' }],
    steps: ['Kıymayı zeytinyağında pişir.', 'Rendelenmiş domatesi ekle.', 'Küçük doğranmış sebzeler ve 1 su bardağı su ekleyip 25 dakika pişir.', 'Ailenin tuzsuz tenceresinden de ayırabilirsin.'],
  },
  {
    id: 'misirli-pankek', name: 'Mısırlı sebze pankeki', minMonth: 10, minutes: 20, texture: 'finger', meal: 'breakfast', servings: 3,
    ingredients: [{ food: 'misir', amount: '2 yemek kaşığı (haşlanmış, ezilmiş)' }, { food: 'yumurta', amount: '1 adet' }, { food: 'tam-bugday-unu', amount: '3 yemek kaşığı' }, { food: 'sut', amount: '3 yemek kaşığı' }, { food: 'ispanak', amount: '1 avuç', optional: true }],
    steps: ['Tüm malzemeyi çırp, ıspanağı ince kıy.', 'Yapışmaz tavada küçük pankekler pişir.', 'İçinin iyice piştiğinden emin ol.'],
  },
  {
    id: 'yogurtlu-salatalik', name: 'Salatalıklı yoğurt ve ekmek', minMonth: 10, minutes: 5, texture: 'family', meal: 'snack', servings: 1,
    ingredients: [{ food: 'salatalik', amount: 'çeyrek' }, { food: 'yogurt', amount: '3 yemek kaşığı' }, { food: 'ekmek', amount: '1 dilim' }],
    steps: ['Salatalığı soyup rendele, suyunu hafifçe sık.', 'Yoğurtla karıştır.', 'Kızarmış ekmek şeritleriyle sun.'],
  },
];
