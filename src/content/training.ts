/**
 * Uyku eğitimi programının metinleri. Kendi sözlerimizle, kabul görmüş davranışsal yöntemlere
 * (sandalye, kademeli bekleme, yanında kalma) dayanır. Garanti vermez; tam görmezden gelme önerilmez.
 * Kaynaklar: AAP / HealthyChildren.org, NHS "Helping your baby to sleep",
 * Sandalye yöntemindeki gün gün dokunma ölçüleri Emre'nin uyku danışmanından aldığı yaklaşıma dayanır.
 * Mindell ve ark. 2006 (Sleep), Gradisar ve ark. 2016 (Pediatrics), Price ve ark. 2012 (Pediatrics).
 */
import type { TrainingMethod } from '@/core';

export type TrainingStep = {
  id: string;
  text: string;
  /** (i) baloncuğunda gösterilen kısa "neden?" */
  why?: string;
  /** Yalnızca bu yöntemlerde gösterilir; yoksa herkese */
  methods?: TrainingMethod[];
  /** Yalnızca bu yaş aralığında gösterilir: [başlangıç, bitiş) ay, küsuratlı olabilir */
  ageMonths?: [number, number];
};

export type TrainingDay = {
  day: number;
  title: string;
  steps: TrainingStep[];
  /** Lokum'un o güne özel notu */
  note?: string;
  /** Sarı uyarı kutusu */
  warning?: string;
  /** Hafta değerlendirmesi: kıyas kartı gösterilir */
  review?: boolean;
};

export const METHOD_INFO: Record<TrainingMethod, { title: string; summary: string; fit: string; duration: string }> = {
  chair: {
    title: 'Sandalye',
    summary:
      'Yatağın hemen yanında oturursun. İlk günler dokunarak destek olursun, dokunuş her gün azalır; bir hafta sonra sandalye yavaş yavaş kapıya kayar.',
    fit: 'Yanında olmak isteyen, ağlarken bebeğini yalnız bırakmak istemeyen aileler için',
    duration: 'İlk hafta en yoğunu, sonrası kendi hızında',
  },
  checkIn: {
    title: 'Kademeli bekleme',
    summary: 'Yatırıp çıkarsın, ağlarsa artan aralıklarla kısa kontrol yaparsın.',
    fit: 'Daha hızlı ilerlemek isteyen aileler, 6 ay üstü bebekler için',
    duration: 'Ortalama 1–2 hafta',
  },
  stayClose: {
    title: 'Yanında kalma',
    summary: 'Odada kalıp elinle ve sesinle sakinleştirirsin, kucakta uyutmayı yavaşça bırakırsın.',
    fit: '4–6 aylık, hassas mizaçlı bebekler ve aynı odada uyuyan aileler için',
    duration: 'Ortalama 2–4 hafta',
  },
};

export const TRAINING_TEXT = {
  title: 'Uyku eğitimi',
  intro:
    'Hedefimiz: bebeğin kendi yatağında, sallanmadan uykuya dalsın, gece uyanışları bitsin. Her gün birkaç kısa adım, yaptıkça işaretle.',
  startCardTitle: 'Gece uyanışlarına veda',
  startCardBody: 'Kendi yatağında, kendi başına uykuya dalmayı gün gün birlikte öğretelim. Her uykuda yanındasın.',
  startCardButton: 'Uyku eğitimine bak',
  startCardDismiss: 'Şimdi değil',
  averageNote: 'Süreler ortalamadır, her bebek farklıdır.',
  disclaimer: 'Tıbbi tavsiyenin yerine geçmez. Başlamadan önce çocuk doktoruna danış; sonuç garanti edilmez.',
  tooYoung:
    'Uyku eğitimi 4 aydan önce önerilmez. Bu dönemde düzenli uyanıklık pencereleri ve sakin bir akşam rutini en büyük yardımdır.',
  tooYoungLink: 'Uyanıklık penceresi nedir?',
  needsDoctor:
    '4–6 ay arasında uyku eğitimine çocuk doktorunuzla konuştuktan sonra başlamanızı öneriyoruz. Bu yaşta yalnızca "Yanında kalma" yöntemi açık.',
  doctorConfirm: 'Çocuk doktorumuzla konuştuk',
  prepTitle: 'Başlamadan önce',
  prepQuestionsTitle: 'Şu an başlamak için uygun mu?',
  prepChecklistTitle: 'Hazırlık',
  methodTitle: 'Yöntemini seç',
  start: 'Programı başlat',
  dayLabel: (n: number) => `${n}. gün`,
  maintenanceTitle: 'Sürdürme',
  maintenanceBody:
    'İki haftayı tamamladın. Artık yalnızca her gün tekrar eden adımlar kalıyor. Hastalık, diş ya da seyahatten sonra kısa bir gerileme olursa aynı adımlara dönmek yeter.',
  dailyTitle: 'Her gün',
  tonightTitle: 'Bu geceki adımlar',
  tonightProgress: (done: number, total: number) => `${done}/${total} adım`,
  openProgram: 'Programı aç',
  slowDown: 'Yavaşlat',
  slowDownHint: 'Bu günde 2 gün daha kal',
  pause: 'Ara ver',
  pauseHint: 'Hastalık ya da seyahat: plan durur, kaldığı yerden devam eder',
  resume: 'Devam et',
  pausedBanner: 'Programa ara verdin. Hazır olduğunda kaldığın yerden devam edebilirsin.',
  changeMethod: 'Yöntem değiştir',
  changeMethodHint: 'Plan yeni yöntemle 1. günden başlar',
  morningTitle: 'Bu gece nasıl geçti?',
  morningFallAsleep: 'Uykuya dalması ne kadar sürdü?',
  morningWakings: 'Kaç kez uyandı?',
  morningSaved: 'Kaydedildi',
  fallAsleepOptions: [
    { value: 5, label: '5 dk' },
    { value: 10, label: '10 dk' },
    { value: 20, label: '20 dk' },
    { value: 30, label: '30+ dk' },
  ],
  wakingOptions: [
    { value: 0, label: 'Hiç' },
    { value: 1, label: '1' },
    { value: 2, label: '2' },
    { value: 3, label: '3+' },
  ],
  reviewTitle: 'Kıyas',
  reviewFirst: 'İlk 3 gece',
  reviewRecent: 'Son 3 gece',
  reviewFallAsleep: (min: number) => `Uykuya dalma ~${min} dk`,
  reviewWakings: (n: number) => `${n} uyanış`,
  reviewEmpty: 'Sabah kayıtlarını doldurdukça burada kıyas görünecek.',
  checkInTable: (a: number, b: number, c: number) => `Bu geceki kontrol aralıkları: ${a} dk, ${b} dk, sonra ${c} dk`,
  stopTitle: 'Ne zaman durmalı?',
  why: 'Neden?',
} as const;

export const PREP_QUESTIONS: { id: string; question: string; ifYes: string }[] = [
  {
    id: 'hasta',
    question: 'Şu an hasta mı ya da yeni aşı oldu mu?',
    ifYes: 'İyileşince başlayın.',
  },
  {
    id: 'kilo',
    question: 'Doktorun kilo ya da beslenme için endişeli mi?',
    ifYes: 'Önce doktorunuzla konuşun.',
  },
  {
    id: 'degisiklik',
    question: '2 hafta içinde seyahat ya da taşınma var mı?',
    ifYes: 'Sonrasına ertelemek daha kolay olur.',
  },
];

export const PREP_CHECKLIST: TrainingStep[] = [
  {
    id: 'guvenli',
    text: 'Güvenli uyku alanı: sırtüstü, düz ve sert yatak, boş beşik',
    why: 'Yastık ve battaniye boğulma riskini artırır. Yatakta yalnızca güvenli uyku arkadaşı kalabilir.',
  },
  {
    id: 'oda',
    text: 'Oda loş, serin ve sessiz; zifiri karanlık değil',
    why: 'Yer hizasında çok hafif bir gece lambası, aralık kapıdan gelen koridor ışığı ya da perde aralığı yeter. Gece uyandığında seni usulca görebilmesi onu rahatlatır.',
  },
  { id: 'plan', text: 'Gündüz uykuları ve yatma saati Şekerleme planına göre' },
  {
    id: 'rutin',
    text: 'Her uykuda aynı sırayla yapılacak kısa bir rutin seçildi',
    why: 'Örnek: odaya girince ninni, alt ve pijama, pencereden aya ve ağaçlara "iyi geceler", oyuncaklara "iyi geceler", sarıl, öp, yatağa bırak. Büyük çocukta tek bir kitap eklenebilir.',
  },
  {
    id: 'ninni',
    text: 'Her uykuda çalacağın tek bir ninni seçildi',
    why: 'Ninni doğal bir insan sesi olsun, yapay ses değil: kendin söyle ya da Müzik\'teki "Benim sesim" ile bir kez kaydet. Beyaz gürültü ve uğultu uyku için uygun değil. Bebek bu sesi uykuyla eşleştirir; bir alışkanlık değil, "uyku vakti" işaretidir.',
  },
  {
    id: 'sandalye',
    text: 'Yatağın hemen yanına sığan, rahat oturabileceğin bir sandalye hazır',
    why: 'İlk hafta sandalye yerinden kıpırdamayacak; uzun süre oturacaksın.',
  },
  {
    id: 'arkadas',
    text: 'Tek ve güvenli bir uyku arkadaşı seçildi',
    why: 'Bebeğe zarar vermeyecek bir oyuncak olsun: ipi, düğmesi ya da kopabilecek küçük parçası olmasın. Gündüz de yatağında kalır.',
  },
  {
    id: 'ilk-aksam',
    text: 'İlk akşam için 2 saat ayır, o akşama başka plan koyma',
    why: 'Program bir akşam yatışıyla başlar; ilk geçiş uzun sürebilir.',
  },
  {
    id: 'esler',
    text: 'Evdeki diğer yetişkin de aynı adımları izleyecek',
    why: 'Tutarlılık en önemli parça.',
  },
];

const NIGHT_FEED_WHY =
  'Saatinden en erken 30 dakika önce uyanıp ağlarsa besleyebilirsin. Daha erkense saat gelene kadar emzik ve kısık ninniyle sakinleştir. Saate 30 dakikadan çok varken uzun süre ağlarsa besleyen kişi bir süre odanın dışında beklesin, sonra beslenme saati gelmiş gibi girip beslesin. Sağlıkla ilgili bir sorun varsa doktoruna danış.';

export const DAILY_STEPS: TrainingStep[] = [
  {
    id: 'sabah',
    text: 'Sabah en geç planlanan saatte uyandır',
    why: 'Planlanan saat en geç uyanma saatidir; daha erken uyanabilir ama daha geç uyumasın. Sabit sabah saati gün içi ritmi oturtur.',
  },
  {
    id: 'pencere',
    text: 'Uyanıklık süresi kısalmasın, gerekirse 20–30 dakika uzasın',
    why: 'Erken yatırılan bebek yeterince yorulmadığı için zor uyur ve uykusu kısa olur.',
  },
  {
    id: 'gunduz-sure',
    text: 'Gündüz uykusu verilen süreyi geçmesin, kısa olabilir',
    why: 'Uzayan gündüz uykusu akşam yatışını zorlaştırır. Süre dolunca uyandır. Akşam yatışı geç kalacak gibiyse gündüz uykusunu kısalt, uyanıklık süresini değil.',
  },
  {
    id: 'gunduz-beslenme',
    text: 'Gündüz beslenmesi uyuduğu odada değil; aydınlıkta ve uyuklatmadan',
    why: 'Emerken gözleri kapanırsa beslenme ile uyku yeniden birbirine bağlanır.',
  },
  {
    id: 'rutin',
    text: 'Aynı sırayla kısa rutin: ninni, alt ve pijama, "iyi geceler", sarıl, öp, yatağa bırak',
  },
  {
    id: 'banyo',
    text: 'Banyo rutinin parçası değil; yapacaksan yatıştan 1 saat önce bitsin',
    why: 'Banyo büyük çocuklarda uykuyu açabilir, küçüklerde uyku getirebilir. Bu yüzden rutinden ayrı ve yatıştan uzak tutulur.',
  },
  {
    id: 'beslenme',
    text: 'Son beslenme yatıştan yarım saat önce bitsin, son yarım saat hareketli oyun',
    why: "Örnek akşam: 18:30 banyo, 18:50 pijama, 19:30'a kadar beslenme, 20:00'a kadar hareket, 20:00 yatış. Emekleme, ayağa kalkma, oyun halısında yüzüstü oyun gibi el ve ayakların çalıştığı hareketlerle fazla enerji atılır; puset, mama sandalyesi ya da kucakta değil. Beslenme ile uyku arasındaki bağ da kopar.",
  },
  {
    id: 'ninni',
    text: 'Odaya girer girmez hep aynı ninniyi kısık sesle aç, uyuduktan 20–30 dakika sonra kapat',
    why: 'Evde tadilat ya da kalabalık varsa uyku boyunca kısık sesle açık kalabilir.',
  },
  {
    id: 'uyanik',
    text: 'Uykulu ama uyanık yatır',
    why: 'Bebek uykuya kendi yatağında dalmayı ancak uyanıkken yatırılırsa öğrenir.',
  },
  {
    id: 'gece-iki',
    text: 'Gece iki beslenme: 23:30 ve 03:30',
    why: NIGHT_FEED_WHY,
    ageMonths: [6, 8.5],
  },
  {
    id: 'gece-tek',
    text: 'Gece tek beslenme: 02:00',
    why: NIGHT_FEED_WHY,
    ageMonths: [8.5, 12],
  },
  {
    id: 'gece-beslenme',
    text: 'Gece beslenmesi her gece aynı saatte, mümkünse uykulu haliyle',
    why: 'Gece beslenmesinde memede uyuyabilir. Beslenme bittikten sonra ağlıyor diye yeniden memeye alma, o günün adımlarıyla bekle. Sağlıkla ilgili bir sorun varsa doktoruna danış.',
  },
];

const C: TrainingMethod[] = ['chair'];
const K: TrainingMethod[] = ['checkIn'];
const Y: TrainingMethod[] = ['stayClose'];
const KY: TrainingMethod[] = ['checkIn', 'stayClose'];

/**
 * Sandalye yöntemi, Emre'nin uyku danışmanının yaklaşımını kendi sözlerimizle izler:
 * ilk 6 gün dokunma her gün azalır, 6. günden sonra dokunmadan yanında kalınır;
 * sandalye ilk 7 gün yerinde durur, sonra 3–4 günde bir kapıya doğru biraz kayar.
 * Kısa gündüz uykuları için "20/5", gece uyanışları için o günün dokunma ölçüsü geçerlidir.
 */
export const TRAINING_DAYS: TrainingDay[] = [
  {
    day: 1,
    title: 'İlk akşam',
    steps: [
      {
        id: 'tam-rutin',
        text: 'Rutini ilk kez tam haliyle uygula, süresini not et',
      },
      {
        id: 'eski-aliskanlik',
        text: 'Beslenmeyi yatıştan yarım saat önce bitir; yatağa uyanıkken yatır',
        why: 'Emerek ya da sallanarak uyuyan bebek gece uyanınca aynı şeyi bekler.',
      },
      {
        id: 'aksamla-basla',
        text: 'Program bu akşamki yatışla başlar. Bugünkü gündüz uykuları alıştığın gibi olabilir, yeter ki saatleri plana uysun',
        why: 'Uyanıklık süresi dolmadan yatırma, gündüz uykusu verilen süreyi geçerse uyandır. Akşam yatışından önceki uyanıklık süresi de tam dolsun.',
        methods: C,
      },
      {
        id: 'sandalye-yan',
        text: 'Sandalyeni yatağın hemen bitişiğine koy, bebeğin seni görebilsin. Oturduğun yerden uzan, ayağa kalkıp üstüne eğilme',
        why: 'Ayağa kalkıp eğildiğinde bebek kucağa alınacağını sanır; alınmayınca ağlaması artar. Ayağa kalkabilen bebekte, seni çekiştiremeyeceği ama ayaktayken sarılabileceğin kadar yakın otur.',
        methods: C,
      },
      {
        id: 'dokun-serbest',
        text: 'Bu gece dokunmak serbest: göz göze ol, sev, okşa, el ele tutuş, göğsüne ya da sırtına pışpış yap, öp',
        why: 'İlk gece bebek yalnız olmadığını bilsin. Emziğini düşürdüyse geri ver. Bebeği hiç çevirme; nasıl yatıyorsa öyle dokun. Pışpış yalnızca bu gece var, yarından sonra sadece okşama.',
        methods: C,
      },
      {
        id: 'uc-yasak',
        text: 'Üç şey yok: yataktan çıkarmak, kucağa almak, konuşup ikna etmeye çalışmak',
        why: 'Konuşmak bebeği uyarır ve sohbet bekletir. Kucağa almak da "ağlarsam çıkarım" demek olur.',
        methods: C,
      },
      {
        id: 'ayakta',
        text: 'Yatakta emekler ya da ayağa kalkarsa karışma; yatırmaya, oturtmaya uğraşma, nasıl duruyorsa öyle sev',
        methods: C,
      },
      {
        id: 'iki-saat',
        text: 'İlk akşam uykuya geçiş uzun sürebilir: çoğu bebekte 50 dakika civarı, en fazla 2 saat',
        why: 'Uzun sürmesi yanlış bir şey yaptığın anlamına gelmez. Yarından sonra hızla kısalır.',
        methods: C,
      },
      {
        id: 'gece-ayni',
        text: 'Gece uyanınca hemen yanına git; aynı kurallar geçerli, istersen ninniyi çok kısık aç',
        methods: C,
      },
      {
        id: 'kontrol',
        text: '"İyi geceler" deyip çık. Ağlarsa tablodaki aralıklarla kısa kontrol yap.',
        methods: K,
      },
      {
        id: 'yaninda',
        text: 'Odada kal, el koy ve şşş de. Çok ağlarsa kucağa al, sakinleşince uyanıkken geri yatır.',
        methods: Y,
      },
    ],
    note: 'Bu gece en zoru. Yanındasın, hiç yalnız kalmıyor; bunu bil, yeter.',
  },
  {
    day: 2,
    title: 'Bütün uykular yeni düzende',
    steps: [
      {
        id: 'hepsi',
        text: 'Bugünden sonra gündüz uykuları da dahil her uykuda aynı adımlar; eski yönteme dönüş yok',
        methods: C,
      },
      {
        id: 'dokun-dakika',
        text: 'Ağladığında dakikada bir 15–20 saniye okşa, sonra elini çek. Sarılma ve öpmeyi azalt, pışpışı bırak',
        why: 'Dokunma her gün biraz azalır ve 6. günden sonra biter. Destek ne olursa olsun, onunla uyuyan bebek kısa uykulardan ve gece uyanışlarından kendi başına çıkamaz.',
        methods: C,
      },
      {
        id: 'yirmi-bes',
        text: '1 saatten kısa gündüz uykusunda "20/5": hemen yanına git, 20 dakika bugünün kurallarıyla bekle',
        why: 'Uyuyacak gibiyse 30 dakikaya kadar bekleyebilirsin. Uyumadıysa odadan çık, 1–2 dakika dışarıda bekle, sonra gir ve "günaydın" deyip al. Yalnızca gündüz uykuları için, gece değil.',
        methods: C,
      },
      {
        id: 'aldiktan-sonra',
        text: 'Yataktan aldıktan sonra odada besleme, kendi yatağına da alma; odadan çıkıp güne dön',
        why: 'Yataktan aldığın saat uyanma saati sayılır. Bir sonraki uyku saatini ona göre hesapla.',
        methods: C,
      },
      {
        id: 'gece-sessiz',
        text: 'Beslenme dışındaki gece uyanışlarında ışık ve ninni açma; ağlarsa 3–4 dakikada bir 10 saniye okşa',
        methods: C,
      },
      {
        id: 'tekrar',
        text: 'Dünkü adımları aynen tekrar et, değişiklik yapma',
        methods: KY,
      },
      {
        id: 'gece',
        text: 'Gece uyanışlarında da aynı yöntemi uygula',
        why: 'Doktorun gece beslenmesini sürdürmeni istiyorsa besle, sonra uyanıkken yatır.',
        methods: KY,
      },
    ],
    note: 'İlk 24 saati geçtin. Kurallar aynı kaldıkça ağlama her gün biraz daha kısalır.',
  },
  {
    day: 3,
    title: 'Dokunma seyreliyor',
    steps: [
      {
        id: 'dokun-bes',
        text: 'Ağladığında 5–6 dakikada bir 10–15 saniye okşa, sonra elini çek',
        why: 'Okşamayı azaltmazsan bir süre sonra okşamak da yetmez, daha fazlası gerekir. Az azaltmak, uzun sürmesinden iyidir.',
        methods: C,
      },
      {
        id: 'yirmi-bes',
        text: '"20/5"te ve gece uyanışlarında 6–7 dakikada bir 10 saniye okşa',
        why: 'Gündüz uykusunda 20 dakikada uyumadıysa çık, bu kez 5 dakika dışarıda bekle, sonra gir ve al.',
        methods: C,
      },
      {
        id: 'bekle',
        text: 'Gece uyanınca 2–3 dakika bekle, kendi kendine dönebiliyor mu bak',
        methods: KY,
      },
      { id: 'tekrar', text: 'Rutin ve yatış dünkü gibi' },
    ],
  },
  {
    day: 4,
    title: 'Biraz geri çekil',
    steps: [
      {
        id: 'dokun-sekiz',
        text: 'Yalnızca gözyaşlı ağlamada, 8–9 dakikada bir 10 saniye okşa. Sızlanıyorsa dokunma',
        methods: C,
      },
      {
        id: 'gece-sekiz',
        text: '"20/5"te ve gece uyanışlarında da 8–9 dakikada bir 10 saniye',
        methods: C,
      },
      {
        id: 'el',
        text: 'El koyma süresini kısalt, sakinleşince elini çek',
        methods: Y,
      },
      {
        id: 'kontrol',
        text: 'Kontrollere yeni aralıklarla devam et',
        methods: K,
      },
      { id: 'tutarli', text: 'Ağlama artsa da aynı adımlarda kal' },
    ],
    warning: '3–5. günlerde ağlama geçici olarak artabilir. Bu sık görülür; tutarlı kalmak işe yarar.',
  },
  {
    day: 5,
    title: 'Son dokunuşlar',
    steps: [
      {
        id: 'dokun-on',
        text: 'Gözyaşlı ağlamada 10 dakikada bir 10 saniye okşa; ağlamıyorsa dokunma',
        methods: C,
      },
      {
        id: 'gece-on',
        text: '"20/5"te ve gece uyanışlarında 10 dakikada bir, yalnızca 1–2 saniye dokunup elini çek',
        methods: C,
      },
      {
        id: 'gunduz',
        text: 'Aynı yöntemi bugün gündüz uykularında da dene',
        methods: KY,
      },
      {
        id: 'otuz',
        text: '30 dakikada uyumazsa kaldır, bir sonraki pencerede yeniden dene',
        methods: KY,
      },
    ],
  },
  {
    day: 6,
    title: 'Dokunmadan yanında',
    steps: [
      {
        id: 'dokunma-yok',
        text: 'Bugünden itibaren okşama yok. Sandalyende otur, yanında ol, yalnız bırakma',
        why: 'Elin uykunun parçası olmasın. Yanında olman yeter; bebek artık kendi başına dalmayı deniyor.',
        methods: C,
      },
      {
        id: 'gece-yok',
        text: '"20/5"te ve gece uyanışlarında da dokunmadan bekle',
        methods: C,
      },
      { id: 'tekrar', text: 'Dünkü adımları tekrar et', methods: KY },
      {
        id: 'sure',
        text: 'Saatlere bak: beslenme yarım saat önce, banyo varsa 1 saat önce bitiyor mu?',
      },
    ],
  },
  {
    day: 7,
    title: 'Hafta değerlendirmesi',
    steps: [
      { id: 'kiyas', text: 'Aşağıdaki kıyasa bak: ilk geceler ve son geceler' },
      {
        id: 'bes-dk',
        text: 'Uyanınca artık hemen girme: 5 dakika bekle, sakinleşmezse gir ve konuşmadan, dokunmadan yanında bekle',
        why: 'Gece uyanışlarında ve "20/5"te aynı. Bu bekleme her hafta 5 dakika uzar, en fazla 20 dakikaya kadar; böylece sen gitmeden de uykuya dönmeyi öğrenir.',
        methods: C,
      },
      {
        id: 'sandalye-sabit',
        text: 'Sandalye bugün de aynı yerde; yarından sonra kıpırdamaya başlayacak',
        methods: C,
      },
      {
        id: 'tekrar',
        text: 'Zor geldiyse "Yavaşlat" ile bu günde 2 gün daha kal',
      },
    ],
    review: true,
    note: 'Bir haftayı bitirdin. Küçük ilerlemeler de ilerlemedir.',
  },
  {
    day: 8,
    title: 'Sandalye biraz kayıyor',
    steps: [
      {
        id: 'sandalye',
        text: 'Sandalyeyi kapıya doğru biraz kaydır; bebeğe hiç sırtını dönme',
        why: 'Acele yok. Az az ama düzenli uzaklaşmak, birden çıkmaktan daha kolay oturur.',
        methods: C,
      },
      {
        id: 'rutin',
        text: 'Rutin ve yatış aynı, senin varlığın biraz daha azalır',
        methods: KY,
      },
      {
        id: 'dolas',
        text: 'Yatağın yanından kalk, odayı toplar gibi dolaş',
        methods: Y,
      },
    ],
  },
  {
    day: 9,
    title: 'Bekleme süresi',
    steps: [
      {
        id: 'iletisimsiz',
        text: 'Yanındayken göz göze sohbet yok; sakin, sessiz ve sıkıcı ol',
        methods: C,
      },
      {
        id: 'bes',
        text: 'Gece uyanışlarında 5 dakika bekle',
        why: 'Hastalık, bez değişimi ve açlık bunun dışında; o zaman hemen git.',
        methods: KY,
      },
    ],
  },
  {
    day: 10,
    title: 'Kapıya yakın',
    steps: [
      { id: 'tekrar', text: 'Dünkü adımları tekrar et', methods: C },
      { id: 'kontrol', text: 'Kontrollere gerek kalmadıysa bırak', methods: K },
      {
        id: 'yaninda',
        text: 'Yatırınca birkaç dakika yanında kal, sonra kapıya yakın otur',
        methods: Y,
      },
    ],
  },
  {
    day: 11,
    title: 'Erken uyanışlar',
    steps: [
      {
        id: 'sandalye',
        text: 'Sandalyeyi kapıya doğru bir adım daha kaydır',
        methods: C,
      },
      { id: 'tekrar', text: 'Dünkü adımları tekrar et', methods: KY },
      {
        id: 'erken',
        text: 'Sabah 06:00 öncesi uyanırsa sabah saatine kadar aynı yöntemi uygula',
      },
    ],
  },
  {
    day: 12,
    title: 'Kendi hızında',
    steps: [
      {
        id: 'hazir',
        text: 'Odadan çıkmak zorunda değilsin. Ne zaman hazır hissedersen o zaman bir adım daha',
        why: 'Kimi ebeveyn erkenden çıkmak ister, kimi uzun süre odada kalmak. İkisi de olur; önemli olan kuralların esnememesi.',
        methods: C,
      },
      {
        id: 'cik',
        text: 'Yatırıp birkaç dakika kal, "birazdan geliyorum" deyip kısa süre çık',
        methods: Y,
      },
      { id: 'tekrar', text: 'Rutin ve yatış aynı', methods: K },
    ],
  },
  {
    day: 13,
    title: 'Kendi başına',
    steps: [
      {
        id: 'tekrar',
        text: 'Dünkü adımları tekrar et',
        methods: [...C, ...K, ...Y],
      },
    ],
  },
  {
    day: 14,
    title: 'İki hafta tamam',
    steps: [
      { id: 'kiyas', text: 'Aşağıdaki kıyasa bak' },
      {
        id: 'on-dk',
        text: 'Uyanınca bekleme süren bu haftadan sonra 10 dakika; her hafta 5 dakika daha, en fazla 20',
        methods: C,
      },
      {
        id: 'sandalye',
        text: 'Sandalyeyi bir adım daha kapıya kaydır; sonrası 3–4 günde bir, hazır hissettikçe',
        methods: C,
      },
      {
        id: 'surdurme',
        text: 'Yarından itibaren yalnızca her gün tekrar eden adımlar kalıyor',
      },
    ],
    review: true,
    note: 'Buraya kadar geldin. Gerileme olursa aynı adımlara dönmek yeter.',
  },
];

export const STOP_SIGNS: string[] = [
  'Ateş, kusma ya da ishal varsa',
  'Beslenme ya da kilo alımı azaldıysa',
  'Uykuda hırıltı ya da nefes duraksaması varsa',
  'Ağlama alışılmadık derecede tiz ya da uzunsa',
  'Sen çok zorlandıysan: "Ara ver" her zaman var',
];

/** Bebeğin yaşına (küsuratlı ay) uyan her gün adımları */
export function dailyStepsFor(ageMonths: number): TrainingStep[] {
  return DAILY_STEPS.filter((s) => !s.ageMonths || (ageMonths >= s.ageMonths[0] && ageMonths < s.ageMonths[1]));
}

/** Seçilen yönteme göre o günün adımları */
export function stepsFor(day: TrainingDay, method: TrainingMethod): TrainingStep[] {
  return day.steps.filter((s) => !s.methods || s.methods.includes(method));
}

export function trainingDay(n: number): TrainingDay | null {
  return TRAINING_DAYS.find((d) => d.day === n) ?? null;
}
