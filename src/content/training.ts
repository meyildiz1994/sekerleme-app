/**
 * Uyku eğitimi programının metinleri. Kendi sözlerimizle, kabul görmüş davranışsal yöntemlere
 * (sandalye, kademeli bekleme, yanında kalma) dayanır. Garanti vermez; tam görmezden gelme önerilmez.
 * Kaynaklar: AAP / HealthyChildren.org, NHS "Helping your baby to sleep",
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
    summary: 'Beşiğin yanında oturursun, birkaç günde bir kapıya doğru uzaklaşırsın.',
    fit: 'Yanında olmak isteyen, ağlamaya daha az dayanabilen aileler için',
    duration: 'Ortalama 2–3 hafta',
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
  intro: 'Bebeğin kendi yatağında, sallanmadan uyumayı öğrensin. Her gün birkaç kısa adım, yaptıkça işaretle.',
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
    why: 'Yastık, battaniye ve oyuncak boğulma riskini artırır.',
  },
  { id: 'oda', text: 'Oda karanlık, serin ve sessiz; istersen beyaz gürültü' },
  { id: 'plan', text: 'Gündüz uykuları ve yatma saati Şekerleme planına göre' },
  { id: 'rutin', text: 'Her gece aynı sırayla yapılacak akşam rutini seçildi: pijama, son beslenme, hareketli oyun, ninni' },
  {
    id: 'ninni',
    text: 'Yatağa koyarken çalacağın tek bir ninni seçildi',
    why: 'Her gece aynı ninni, kısık sesle: bebek bu sesi uykuyla eşleştirir.',
  },
  { id: 'esler', text: 'Evdeki diğer yetişkin de aynı adımları izleyecek', why: 'Tutarlılık en önemli parça.' },
];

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
    why: 'Uzayan gündüz uykusu akşam yatışını zorlaştırır. Süre dolunca uyandır.',
  },
  {
    id: 'rutin',
    text: 'Aynı sırayla rutin: pijama, son beslenme, hareketli oyun, ninni, "iyi geceler"',
  },
  {
    id: 'banyo',
    text: 'Banyo rutinin parçası değil; yapacaksan yatıştan 1 saat önce bitsin',
    why: 'Banyo büyük çocuklarda uykuyu açabilir, küçüklerde uyku getirebilir. Bu yüzden rutinden ayrı ve yatıştan uzak tutulur.',
  },
  {
    id: 'beslenme',
    text: 'Son beslenme yatıştan yarım saat önce bitsin, son yarım saat hareketli oyun',
    why: 'Örnek akşam: 18:30 banyo, 18:50 pijama, 19:30\'a kadar beslenme, 20:00\'a kadar hareket, 20:00 yatış. Emekleme, ayağa kalkma, oyun halısı gibi el ve ayakların çalıştığı hareketlerle fazla enerji atılır; puset, mama sandalyesi ya da kucakta değil. Beslenme ile uyku arasındaki bağ da kopar.',
  },
  { id: 'ninni', text: 'Yatağa koyarken hep aynı ninniyi kısık sesle çal' },
  {
    id: 'uyanik',
    text: 'Uykulu ama uyanık yatır',
    why: 'Bebek uykuya kendi yatağında dalmayı ancak uyanıkken yatırılırsa öğrenir.',
  },
];

const C: TrainingMethod[] = ['chair'];
const K: TrainingMethod[] = ['checkIn'];
const Y: TrainingMethod[] = ['stayClose'];

export const TRAINING_DAYS: TrainingDay[] = [
  {
    day: 1,
    title: 'Başlıyoruz',
    steps: [
      { id: 'tam-rutin', text: 'Rutini ilk kez tam haliyle uygula, süresini not et' },
      {
        id: 'eski-aliskanlik',
        text: 'Beslenmeyi yatıştan yarım saat önce bitir; yatağa uyanıkken yatır',
        why: 'Emerek ya da sallanarak uyuyan bebek gece uyanınca aynı şeyi bekler.',
      },
      {
        id: 'sandalye-yan',
        text: 'Sandalyen beşiğin hemen yanında. Yatağa koyduktan sonra konuşma; gerekirse elini üzerine koy ya da pışpışla.',
        why: 'Konuşmak bebeği uyarır ve sohbet bekletir. Dokunmak ve pışpışlamak sakinleştirir.',
        methods: C,
      },
      { id: 'kontrol', text: '"İyi geceler" deyip çık. Ağlarsa tablodaki aralıklarla kısa kontrol yap.', methods: K },
      {
        id: 'yaninda',
        text: 'Odada kal, el koy ve şşş de. Çok ağlarsa kucağa al, sakinleşince uyanıkken geri yatır.',
        methods: Y,
      },
    ],
    note: 'İlk gece en zoru. Tutarlı olman, ne kadar sürdüğünden daha önemli.',
  },
  {
    day: 2,
    title: 'Aynı adımlar',
    steps: [
      { id: 'tekrar', text: 'Dünkü adımları aynen tekrar et, değişiklik yapma' },
      {
        id: 'gece',
        text: 'Gece uyanışlarında da aynı yöntemi uygula',
        why: 'Doktorun gece beslenmesini sürdürmeni istiyorsa besle, sonra uyanıkken yatır.',
      },
    ],
  },
  {
    day: 3,
    title: 'Gece uyanışları',
    steps: [
      { id: 'bekle', text: 'Gece uyanınca 2–3 dakika bekle, kendi kendine dönebiliyor mu bak' },
      { id: 'dokunma', text: 'Dokunmayı azalt: sürekli el koymak yerine ara ara pışpışla, yine konuşma', methods: C },
      { id: 'tekrar', text: 'Rutin ve yatış dünkü gibi' },
    ],
  },
  {
    day: 4,
    title: 'Biraz geri çekil',
    steps: [
      { id: 'sandalye', text: 'Sandalyeyi beşikten yarım metre uzağa taşı', methods: C },
      { id: 'el', text: 'El koyma süresini kısalt, sakinleşince elini çek', methods: Y },
      { id: 'kontrol', text: 'Kontrollere yeni aralıklarla devam et', methods: K },
      { id: 'tutarli', text: 'Ağlama artsa da aynı adımlarda kal' },
    ],
    warning: '3–5. günlerde ağlama geçici olarak artabilir. Bu sık görülür; tutarlı kalmak işe yarar.',
  },
  {
    day: 5,
    title: 'Gündüz uykuları',
    steps: [
      { id: 'gunduz', text: 'Aynı yöntemi bugün gündüz uykularında da dene' },
      { id: 'otuz', text: '30 dakikada uyumazsa kaldır, bir sonraki pencerede yeniden dene' },
    ],
  },
  {
    day: 6,
    title: 'Tekrar',
    steps: [
      { id: 'tekrar', text: 'Dünkü adımları tekrar et' },
      { id: 'sure', text: 'Saatlere bak: beslenme yarım saat önce, banyo varsa 1 saat önce bitiyor mu?' },
    ],
  },
  {
    day: 7,
    title: 'Hafta değerlendirmesi',
    steps: [
      { id: 'kiyas', text: 'Aşağıdaki kıyasa bak: ilk geceler ve son geceler' },
      { id: 'sandalye', text: 'Sandalyeyi odanın ortasına taşı', methods: C },
      { id: 'tekrar', text: 'Zor geldiyse "Yavaşlat" ile bu günde 2 gün daha kal' },
    ],
    review: true,
    note: 'Bir haftayı bitirdin. Küçük ilerlemeler de ilerlemedir.',
  },
  {
    day: 8,
    title: 'Biraz daha uzak',
    steps: [
      { id: 'rutin', text: 'Rutin ve yatış aynı, senin varlığın biraz daha azalır' },
      { id: 'dolas', text: 'Yatağın yanından kalk, odayı toplar gibi dolaş', methods: Y },
    ],
  },
  {
    day: 9,
    title: 'Bekleme süresi',
    steps: [
      {
        id: 'bes',
        text: 'Gece uyanışlarında 5 dakika bekle',
        why: 'Hastalık, bez değişimi ve açlık bunun dışında; o zaman hemen git.',
      },
    ],
  },
  {
    day: 10,
    title: 'Kapıya yakın',
    steps: [
      { id: 'sandalye', text: 'Sandalyeyi kapının yanına taşı', methods: C },
      { id: 'kontrol', text: 'Kontrollere gerek kalmadıysa bırak', methods: K },
      { id: 'yaninda', text: 'Yatırınca birkaç dakika yanında kal, sonra kapıya yakın otur', methods: Y },
    ],
  },
  {
    day: 11,
    title: 'Erken uyanışlar',
    steps: [
      { id: 'tekrar', text: 'Dünkü adımları tekrar et' },
      { id: 'erken', text: 'Sabah 06:00 öncesi uyanırsa sabah saatine kadar aynı yöntemi uygula' },
    ],
  },
  {
    day: 12,
    title: 'Kapının dışında',
    steps: [
      { id: 'sandalye', text: 'Kapının dışında, bebeğin seni görebileceği yerde otur', methods: C },
      { id: 'cik', text: 'Yatırıp birkaç dakika kal, "birazdan geliyorum" deyip kısa süre çık', methods: Y },
      { id: 'tekrar', text: 'Rutin ve yatış aynı', methods: K },
    ],
  },
  {
    day: 13,
    title: 'Kendi başına',
    steps: [
      {
        id: 'sandalye',
        text: 'Sandalyeyi kaldır; yatırıp çık. Gerekirse sessizce gir, kısa pışpışla, konuşmadan çık',
        methods: C,
      },
      { id: 'tekrar', text: 'Dünkü adımları tekrar et', methods: [...K, ...Y] },
    ],
  },
  {
    day: 14,
    title: 'İki hafta tamam',
    steps: [
      { id: 'kiyas', text: 'Aşağıdaki kıyasa bak' },
      { id: 'surdurme', text: 'Yarından itibaren yalnızca her gün tekrar eden adımlar kalıyor' },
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

/** Seçilen yönteme göre o günün adımları */
export function stepsFor(day: TrainingDay, method: TrainingMethod): TrainingStep[] {
  return day.steps.filter((s) => !s.methods || s.methods.includes(method));
}

export function trainingDay(n: number): TrainingDay | null {
  return TRAINING_DAYS.find((d) => d.day === n) ?? null;
}
