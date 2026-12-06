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
    title: 'Sandalye (önerilen)',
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
    'Hedefimiz: bebeğin kendi yatağında, sallanmadan uykuya dalsın, gece uyanışları bitsin. Her günün kurallarını o gün oku ve uygula.',
  startCardTitle: 'Gece uyanışlarına veda',
  startCardBody: 'Kendi yatağında, kendi başına uykuya dalmayı gün gün birlikte öğretelim. Her uykuda yanındasın.',
  startCardButton: 'Uyku eğitimine bak',
  startCardDismiss: 'Şimdi değil',
  averageNote: 'Süreler ortalamadır, her bebek farklıdır.',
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
  tonightTitle: 'Bugünün kuralları',
  openProgram: 'Programı aç',
  pause: 'Ara ver',
  pauseHint: 'Hastalık ya da seyahat: plan durur, kaldığı yerden devam eder',
  resume: 'Devam et',
  pausedBanner: 'Programa ara verdin. Hazır olduğunda kaldığın yerden devam edebilirsin.',
  changeMethod: 'Yöntem değiştir',
  changeMethodHint: 'Plan yeni yöntemle 1. günden başlar',
  morningTitle: 'Bu gece nasıl geçti?',
  morningFallAsleep: 'Uykuya dalması ne kadar sürdü?',
  morningSaved: 'Kaydedildi',
  fallAsleepOptions: [
    { value: 5, label: '5 dk' },
    { value: 10, label: '10 dk' },
    { value: 20, label: '20 dk' },
    { value: 30, label: '30+ dk' },
  ],
  reviewTitle: 'Kıyas',
  reviewFirst: 'İlk 3 gece',
  reviewRecent: 'Son 3 gece',
  reviewFallAsleep: (min: number) => `Uykuya dalma ~${min} dk`,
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
 * Sandalye yöntemi, Emre'nin uyku danışmanının gün gün programını kendi sözlerimizle izler:
 * dokunma 1. günden 6. güne her gün azalır, sonra dokunmadan yanında kalınır; sandalye ilk hafta
 * yerinde durur, sonra 3–4 günde bir kapıya doğru kayar. Kısa gündüz uykularında "20/5" uygulanır.
 * Her madde bilgi olarak gösterilir: işaretlenmez, okunup uygulanır.
 */
export const TRAINING_DAYS: TrainingDay[] = [
  {
    day: 1,
    title: 'İlk akşam',
    steps: [
      {
        id: 'aksamla-basla',
        text: 'Program bu akşamki yatışla başlıyor',
        why: 'Bugünkü gündüz uykularını alıştığın gibi uyutabilirsin, yeter ki saatler plana uysun: uyanıklık süresi dolmadan yatırma, gündüz uykusu verilen süreyi geçerse uyandır. Akşam yatışından önceki uyanıklık süresi tam dolsun; yorulmamış bebek zor dalar.',
        methods: C,
      },
      {
        id: 'ne-kadar',
        text: 'İlk geçiş uzun sürebilir: çoğu bebekte 50 dakika civarı, en fazla 2 saat',
        why: 'Bu akşamı boş tut. Uzun sürmesi yanlış bir şey yaptığın anlamına gelmez; ilk 24 saat en zorudur. Kurallara tam uyarsan yarından sonra hızla kısalır.',
        methods: C,
      },
      {
        id: 'yatmadan-once',
        text: 'Yatmadan önceki yarım saat',
        why: 'Son beslenme yatıştan 30 dakika önce bitsin; uyuyacağı odada değil, başka bir odada ve aydınlıkta, gözünü kapatmasına izin vermeden. Son yarım saat el ve ayaklarını çalıştıracağı hareketli oyun olsun: küçükler oyun halısında, çoğunlukla yüzüstü; emekleyen ve tutunup kalkanlar güvenli, serbest bir alanda. Kucak, puset ya da mama sandalyesinde geçmesin. Banyo yaptıracaksan yatıştan 1 saat önce bitsin.',
        methods: C,
      },
      {
        id: 'rutin',
        text: 'Kısa ve her seferinde aynı rutin',
        why: 'Odaya girer girmez ninniyi aç. Altını değiştir, pijamasını giydir. Pencereden aya, ağaçlara "iyi geceler" de; uyku arkadaşına ve oyuncaklarına da. Sarıl, öp, yatağına bırak. Büyük çocukta tek bir kitap eklenebilir. Sıra hiç değişmesin: bebek uykunun geldiğini bu sıradan anlar.',
        methods: C,
      },
      {
        id: 'sandalye',
        text: 'Sandalye yatağın hemen bitişiğinde',
        why: 'Bebek seni rahatça görebilsin. Oturduğun yerden uzanıp dokun; ayağa kalkıp üstüne eğilme, yoksa kucağa alınacağını sanır ve alınmayınca ağlaması artar. Tutunup ayağa kalkabilen bebekte, seni çekiştiremeyeceği ama ayaktayken sarılabileceğin kadar yakın otur. Sandalye ilk hafta bu yerden hiç kıpırdamayacak.',
        methods: C,
      },
      {
        id: 'dokunma',
        text: 'Bu gece dokunmak neredeyse tamamen serbest',
        why: 'Göz göze ol, iki elinle sev, okşa, el ele tutuş, öp. Sırtüstüyse göğsüne, yüzüstüyse sırtına pışpış yapabilirsin; pışpış yalnızca bu gece var. Emziğini bulamıyorsa ver, uyku arkadaşını yanına yaklaştır. Bebek bu gece yalnız olmadığını bilsin.',
        methods: C,
      },
      {
        id: 'yasak',
        text: 'Yapılmayacaklar',
        why: 'Yataktan çıkarmak, kucağa almak ve konuşarak ikna etmeye çalışmak yok. Bebeği çevirme; nasıl yatıyorsa öyle dokun. Yatakta emeklerse ya da ayağa kalkarsa karışma, yatırmaya veya oturtmaya uğraşma; ayaktaysa ayakta sev, kendisi yatsın.',
        methods: C,
      },
      {
        id: 'gece',
        text: 'Gece uyanınca',
        why: 'Hemen yanına git ve bu gecenin dokunma kurallarıyla yanında kal; yalnız bırakma. İstersen ninniyi çok kısık açabilirsin. Beslenme saati ve kaka dışında yataktan alma. Oda loş olsun, zifiri karanlık değil: birbirinizi usulca görebilmeniz onu rahatlatır. Gece beslenme saatleri aşağıda, "Her gün" bölümünde.',
        methods: C,
      },
      {
        id: 'tam-rutin',
        text: 'Rutini ilk kez tam haliyle uygula',
        why: 'Beslenmeyi yatıştan yarım saat önce bitir; yatağa uyanıkken yatır. Emerek ya da sallanarak uyuyan bebek gece uyanınca aynı şeyi bekler.',
        methods: KY,
      },
      { id: 'kontrol', text: '"İyi geceler" deyip çık. Ağlarsa tablodaki aralıklarla kısa kontrol yap.', methods: K },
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
    title: 'Artık her uykuda',
    steps: [
      {
        id: 'hepsi',
        text: 'Eski yönteme dönüş yok',
        why: 'Bugünden sonra gündüz uykuları dahil her uyku bu düzende. İlk 24 saati kurallara tam uyarak geçirirsen ağlamalar hızla kısalır; çoğu bebek üçüncü gün desteksiz dalmaya başlar. Her uykudan önce kontrol et: son yarım saat hareketli geçti mi, uyanıklık süresi doldu mu, beslenme 30 dakika önce başka odada bitti mi?',
        methods: C,
      },
      {
        id: 'dokunma',
        text: 'Dokunma: ağladığında dakikada bir, 15–20 saniye',
        why: 'Okşa ve elini çek. Dünkü kadar sürekli değil; sarılmayı ve öpmeyi azalt, pışpış artık yok. Emziğini vermek ve uyku arkadaşını yanına yaklaştırmak serbest.',
        methods: C,
      },
      {
        id: 'neden',
        text: 'Dokunmayı neden her gün azaltıyoruz?',
        why: 'Bir bebek ya destekle uyur ya desteksiz. Destek okşamak da olsa, onunla uyuyan bebek kısa uykulardan ve gece uyanışlarından kendi başına çıkamaz. Dokunma 6. güne kadar her gün belirgin azalır, sonra biter.',
        methods: C,
      },
      {
        id: 'ninni',
        text: 'Ninni hep aynı, kısık sesle',
        why: 'Beyaz gürültü, fön ya da aspiratör sesi gibi uğultular değil; yavaş, doğal bir insan sesiyle ninni. Bebek bu sesi duyunca uyku için odaya girildiğini anlar. Uyuduktan 20–25 dakika sonra kapat; evde tadilat ya da kalabalık varsa uyku boyunca kısık açık kalabilir.',
        methods: C,
      },
      {
        id: 'yirmi-bes',
        text: '1 saatten kısa gündüz uykusu: "20/5"',
        why: 'Uyanınca hemen odaya gir ve 20 dakika bugünün kurallarıyla bekle: ağlıyorsa 3–4 dakikada bir 10 saniye okşa. Yeniden uyuyacak gibiyse 30 dakikaya kadar bekleyebilirsin. Uyumadıysa odadan çık, 1–2 dakika dışarıda bekle, sonra girip "günaydın" de ve yataktan al. Yalnızca gündüz uykuları için; gece uygulanmaz.',
        methods: C,
      },
      {
        id: 'aldiktan-sonra',
        text: 'Yataktan aldıktan sonra',
        why: 'Odada besleme ve kendi yatağına alma; odadan çıkıp güne dön. Yataktan aldığın saat uyanma saati sayılır, bir sonraki uykuyu ona göre hesapla.',
        methods: C,
      },
      {
        id: 'gece',
        text: 'Gece uyanışı: ışık ve ninni yok, 3–4 dakikada bir 10 saniye',
        why: 'Beslenme saati dışındaki uyanışlarda ışığı ve ninniyi açma. Yanında kal, ağlarsa 3–4 dakikada bir 10 saniye okşa.',
        methods: C,
      },
      { id: 'tekrar', text: 'Dünkü adımları aynen tekrar et, değişiklik yapma', methods: KY },
      {
        id: 'gece-ky',
        text: 'Gece uyanışlarında da aynı yöntemi uygula',
        why: 'Gece beslenme saati geldiyse besle, sonra uyanıkken yatır.',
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
        id: 'dokunma',
        text: 'Dokunma: ağladığında 5–6 dakikada bir, 10–15 saniye',
        why: 'Okşa ve elini çek. "Okşayarak uyutmak sorun değil" diye devam edersen bir süre sonra okşamak yetmez, daha fazlası gerekir. Az azaltmak, uzun sürmesinden iyidir.',
        methods: C,
      },
      {
        id: 'yirmi-bes',
        text: '"20/5": 6–7 dakikada bir 10 saniye, uyumadıysa 5 dakika dışarıda',
        why: '20 dakika bekle, ağlıyorsa 6–7 dakikada bir 10 saniye okşa; uyuyacak gibiyse 30 dakikaya kadar. Uyumadıysa çık, bu kez 5 dakika dışarıda bekle, sonra gir ve al.',
        methods: C,
      },
      {
        id: 'gece',
        text: 'Gece uyanışı: ışık ve ninni yok, 6–7 dakikada bir 10 saniye',
        methods: C,
      },
      {
        id: 'sandalye',
        text: 'Sandalye yerinde, rutin aynı',
        why: 'Bebek değişmeyen düzene güvenir. Sandalyenin yeri, rutinin sırası ve ninni aynı kaldıkça daha çabuk alışır.',
        methods: C,
      },
      { id: 'bekle', text: 'Gece uyanınca 2–3 dakika bekle, kendi kendine dönebiliyor mu bak', methods: KY },
      { id: 'tekrar', text: 'Rutin ve yatış dünkü gibi', methods: KY },
    ],
  },
  {
    day: 4,
    title: 'Yalnızca gözyaşında',
    steps: [
      {
        id: 'dokunma',
        text: 'Dokunma: yalnızca gözyaşlı ağlamada, 8–9 dakikada bir 10 saniye',
        why: 'Sızlanıyor ya da kendi kendine konuşuyorsa dokunma; o ses uykuya geçişin parçası. Gerçekten ağlıyorsa 10 saniye okşa ve elini çek.',
        methods: C,
      },
      {
        id: 'yirmi-bes',
        text: '"20/5" ve gece uyanışı: 8–9 dakikada bir 10 saniye',
        why: 'Gündüz uykusunda 20 dakikada uyumadıysa çık, 5 dakika dışarıda bekle, gir ve al. Gece ışık ve ninni yok.',
        methods: C,
      },
      { id: 'el', text: 'El koyma süresini kısalt, sakinleşince elini çek', methods: Y },
      { id: 'kontrol', text: 'Kontrollere yeni aralıklarla devam et', methods: K },
      { id: 'tutarli', text: 'Ağlama artsa da aynı adımlarda kal', methods: KY },
    ],
    warning: '3–5. günlerde ağlama geçici olarak artabilir. Bu sık görülür; tutarlı kalmak işe yarar.',
  },
  {
    day: 5,
    title: 'Son dokunuşlar',
    steps: [
      {
        id: 'dokunma',
        text: 'Dokunma: gözyaşlı ağlamada 10 dakikada bir 10 saniye',
        why: 'Ağlamıyorsa dokunma. Yarından itibaren okşama bitiyor; bugün bebeğin elsiz dalmaya hazırlandığı gün.',
        methods: C,
      },
      {
        id: 'gece',
        text: '"20/5" ve gece uyanışı: 10 dakikada bir, yalnızca 1–2 saniye',
        why: 'Kısacık dokun ve elini çek. Gündüz uykusunda 20 dakikada uyumadıysa çık, 5 dakika dışarıda bekle, gir ve al.',
        methods: C,
      },
      { id: 'gunduz', text: 'Aynı yöntemi bugün gündüz uykularında da dene', methods: KY },
      { id: 'otuz', text: '30 dakikada uyumazsa kaldır, bir sonraki pencerede yeniden dene', methods: KY },
    ],
  },
  {
    day: 6,
    title: 'Dokunmadan yanında',
    steps: [
      {
        id: 'dokunma-yok',
        text: 'Bugünden itibaren okşama yok',
        why: 'Sandalyende otur, yanında ol, hiç yalnız bırakma; ama elin uykunun parçası olmasın. Bebek artık kendi başına dalmayı deniyor.',
        methods: C,
      },
      {
        id: 'gece',
        text: '"20/5" ve gece uyanışlarında da dokunmadan bekle',
        why: 'Gündüz uykusunda 20 dakika bekle, uyuyacak gibiyse 30 dakikaya kadar. Uyumadıysa çık, 5 dakika dışarıda bekle, gir ve al. Gece ışık ve ninni yok.',
        methods: C,
      },
      {
        id: 'saatler',
        text: 'Saatlere bir bak',
        why: 'Beslenme yatıştan yarım saat önce, banyo varsa 1 saat önce bitiyor mu? Son yarım saat hareketli mi geçiyor? Uyanıklık süreleri tam doluyor mu? Zorlanan günlerin çoğunda sebep bunlardan biridir.',
      },
      { id: 'tekrar', text: 'Dünkü adımları tekrar et', methods: KY },
    ],
  },
  {
    day: 7,
    title: 'Bir hafta',
    steps: [
      { id: 'kiyas', text: 'Aşağıdaki kıyasa bak: ilk geceler ve son geceler' },
      {
        id: 'bes-dk',
        text: 'Uyanınca artık hemen girme: önce 5 dakika bekle',
        why: 'Gece uyanışlarında ve "20/5"te aynı. 5 dakikada sakinleşmezse gir, konuşmadan ve dokunmadan yanında bekle. Bu bekleme her hafta 5 dakika uzar, en fazla 20 dakikaya kadar; böylece sen gitmeden de uykuya dönmeyi öğrenir.',
        methods: C,
      },
      {
        id: 'sandalye-sabit',
        text: 'Sandalye bugün de aynı yerde',
        why: 'Yarından sonra 3–4 günde bir, azar azar kapıya doğru kayacak.',
        methods: C,
      },
    ],
    review: true,
    note: 'İlk hafta zor geçer; bu beklenen bir şey. Sonraki haftalarda bebek alışır.',
  },
  {
    day: 8,
    title: 'Sandalye kayıyor',
    steps: [
      {
        id: 'sandalye',
        text: 'Sandalyeyi kapıya doğru biraz kaydır',
        why: 'Bebeğe hiç sırtını dönme. Acele yok; az az ama düzenli uzaklaşmak, birden çıkmaktan daha kolay oturur.',
        methods: C,
      },
      {
        id: 'iletisimsiz',
        text: 'Yanındayken sakin, sessiz ve sıkıcı ol',
        why: 'Göz göze sohbet etmek ya da oyun oynamak uykuyu açar. Orada olman yeter.',
        methods: C,
      },
      { id: 'rutin', text: 'Rutin ve yatış aynı, senin varlığın biraz daha azalır', methods: KY },
      { id: 'dolas', text: 'Yatağın yanından kalk, odayı toplar gibi dolaş', methods: Y },
    ],
  },
  {
    day: 9,
    title: 'Bekleme süresi',
    steps: [
      {
        id: 'bekleme',
        text: 'Uyanışlarda 5 dakika bekleme sürüyor',
        why: 'Sakinleşmezse gir, konuşmadan ve dokunmadan bekle. Beslenme saati, kaka ya da hastalık bunun dışında; o zaman hemen git.',
        methods: C,
      },
      {
        id: 'bes',
        text: 'Gece uyanışlarında 5 dakika bekle',
        why: 'Hastalık, bez değişimi ve beslenme saati bunun dışında; o zaman hemen git.',
        methods: KY,
      },
    ],
  },
  {
    day: 10,
    title: 'Kapıya yakın',
    steps: [
      {
        id: 'tutarli',
        text: 'Kurallar esnemesin',
        why: 'Bir gece kucağa almak ya da yatağına götürmek, bebeğe ağlamanın yine işe yaradığını öğretir ve süreci geri sarar.',
        methods: C,
      },
      { id: 'sandalye', text: 'Sandalyeyi kapının yanına taşı', methods: K },
      { id: 'kontrol', text: 'Kontrollere gerek kalmadıysa bırak', methods: K },
      { id: 'yaninda', text: 'Yatırınca birkaç dakika yanında kal, sonra kapıya yakın otur', methods: Y },
    ],
  },
  {
    day: 11,
    title: 'Erken uyanışlar',
    steps: [
      { id: 'sandalye', text: 'Sandalyeyi kapıya doğru bir adım daha kaydır', methods: C },
      {
        id: 'erken',
        text: 'Sabah saatinden önce uyanırsa gece gibi davran',
        why: 'Planlanan sabah saatine kadar aynı kurallarla bekle. Erken yataktan alırsan erken uyanış alışkanlığa döner.',
      },
      { id: 'tekrar', text: 'Dünkü adımları tekrar et', methods: KY },
    ],
  },
  {
    day: 12,
    title: 'Kendi hızında',
    steps: [
      {
        id: 'hazir',
        text: 'Odadan çıkmak zorunda değilsin',
        why: 'Kimi ebeveyn erkenden çıkmak ister, kimi uzun süre odada kalmak. İkisi de olur; önemli olan kuralların esnememesi. Hazır hissettikçe bir adım daha.',
        methods: C,
      },
      { id: 'cik', text: 'Yatırıp birkaç dakika kal, "birazdan geliyorum" deyip kısa süre çık', methods: Y },
      { id: 'tekrar', text: 'Rutin ve yatış aynı', methods: K },
    ],
  },
  {
    day: 13,
    title: 'Kendi başına',
    steps: [
      {
        id: 'kendi',
        text: 'Bebek artık çoğu uykuya kendi başına dalıyor',
        why: 'Gerileme olursa (hastalık, diş, seyahat) aynı kurallara geri dön; yeni bir alışkanlık başlatma.',
        methods: C,
      },
      { id: 'tekrar', text: 'Dünkü adımları tekrar et', methods: KY },
    ],
  },
  {
    day: 14,
    title: 'İki hafta tamam',
    steps: [
      { id: 'kiyas', text: 'Aşağıdaki kıyasa bak' },
      {
        id: 'on-dk',
        text: 'Uyanışlarda bekleme artık 10 dakika',
        why: 'Her hafta 5 dakika daha, en fazla 20 dakika. 20 dakikada sakinleşmezse gir, konuşmadan yanında bekle.',
        methods: C,
      },
      {
        id: 'sandalye',
        text: 'Sandalyeyi bir adım daha kapıya kaydır',
        why: 'Sonrası 3–4 günde bir, hazır hissettikçe.',
        methods: C,
      },
      { id: 'surdurme', text: 'Yarından itibaren yalnızca her gün geçerli kurallar kalıyor' },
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
