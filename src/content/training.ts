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
    summary:
      'Beşiğin yanında bir sandalyede oturursun. Birkaç günde bir sandalye kapıya doğru gider, sonunda odadan çıkarsın.',
    fit: 'Yanında olmak isteyen, ağlamaya daha az dayanabilen aileler için',
    duration: 'Ortalama 2–3 hafta',
  },
  checkIn: {
    title: 'Kademeli bekleme',
    summary:
      'Yatırıp odadan çıkarsın. Ağlarsa artan aralıklarla kısa kontrol yaparsın: en fazla 1 dakika, kucağa almadan.',
    fit: 'Daha hızlı ilerlemek isteyen aileler, 6 ay üstü bebekler için',
    duration: 'Ortalama 1–2 hafta',
  },
  stayClose: {
    title: 'Yanında kalma',
    summary:
      'Odada kalır, el koyarak ve sesinle sakinleştirirsin. Kucakta ya da emzirerek uyutmayı yavaş yavaş bırakırsın.',
    fit: '4–6 aylık, hassas mizaçlı bebekler ve aynı odada uyuyan aileler için',
    duration: 'Ortalama 2–4 hafta',
  },
};

export const TRAINING_TEXT = {
  title: 'Uyku eğitimi',
  intro:
    'Bebeğinin sallanmadan, beslenmeden kendi yatağında uykuya dalmayı öğrenmesi için gün gün ilerleyen bir plan. Her gün birkaç kısa adım var; yaptıkça işaretle.',
  averageNote: 'Süreler ortalamadır, her bebek farklıdır.',
  disclaimer:
    'Şekerleme bilgi amaçlıdır, tıbbi tavsiyenin yerine geçmez. Uyku eğitimine başlamadan önce çocuk doktorunuza danışın. Sonuç ve süre garanti edilmez.',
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
  lockedTitle: 'Programın devamı Premium ile açılır',
  lockedBody: '2. günden itibaren gün gün adımlar, sabah kaydı ve kıyas Premium ile.',
  previewBadge: 'Önizleme',
  why: 'Neden?',
} as const;

export const PREP_QUESTIONS: { id: string; question: string; ifYes: string }[] = [
  {
    id: 'hasta',
    question: 'Bebeğin şu an hasta mı, ateşi ya da yeni bir aşısı var mı?',
    ifYes: 'İyileşince başlayın.',
  },
  {
    id: 'kilo',
    question: 'Kilo alımı ya da beslenme konusunda doktorunuzun bir endişesi var mı?',
    ifYes: 'Önce doktorunuzla konuşun.',
  },
  {
    id: 'degisiklik',
    question: 'Önümüzdeki 2 haftada taşınma, seyahat ya da bakıcı değişikliği var mı?',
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
  { id: 'rutin', text: 'Her gece aynı sırayla yapılacak 20–30 dakikalık rutin seçildi' },
  { id: 'esler', text: 'Evdeki diğer yetişkin de aynı adımları izleyecek', why: 'Tutarlılık en önemli parça.' },
];

export const DAILY_STEPS: TrainingStep[] = [
  { id: 'sabah', text: 'Sabah uyanma saatini sabitle (±30 dk)', why: 'Sabit sabah saati gün içi ritmi oturtur.' },
  { id: 'pencere', text: 'Gündüz uykularını uyanıklık penceresine göre ver' },
  {
    id: 'beslenme',
    text: 'Yatmadan 1 saat önce son beslenme, sonra hareketli oyun',
    why: 'Beslenme ile uyku arasındaki bağı koparır.',
  },
  { id: 'rutin', text: 'Aynı sırayla rutin: banyo, pijama, kitap, ninni, "iyi geceler"' },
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
        text: 'Beslenmeyi rutinin başına al; yatağa uyanıkken yatır',
        why: 'Emerek ya da sallanarak uyuyan bebek gece uyanınca aynı şeyi bekler.',
      },
      {
        id: 'sandalye-yan',
        text: 'Sandalyen beşiğin hemen yanında. Gerekirse elini üzerine koy, kısa ve sakin konuş.',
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
      { id: 'dokunma', text: 'Dokunmayı azalt: el koymak yerine sesinle destek ol', methods: C },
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
      { id: 'sure', text: 'Rutinin süresine bak: 30 dakikayı geçiyorsa kısalt' },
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
      { id: 'sandalye', text: 'Sandalyeyi kaldır; yatırıp çık, gerekirse kapıdan sesinle destek ol', methods: C },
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
  'Ateş, kusma, ishal ya da kulak ağrısı belirtisi varsa',
  'Beslenme ya da kilo alımı azalıyorsa',
  'Uykuda hırıltı, uzun nefes duraksaması ya da horlama varsa',
  'Ağlama alışılmadık derecede tiz ya da uzunsa',
  'Sen kendini çok zorlanmış hissediyorsan: "Ara ver" her zaman bir seçenek',
];

/** Seçilen yönteme göre o günün adımları */
export function stepsFor(day: TrainingDay, method: TrainingMethod): TrainingStep[] {
  return day.steps.filter((s) => !s.methods || s.methods.includes(method));
}

export function trainingDay(n: number): TrainingDay | null {
  return TRAINING_DAYS.find((d) => d.day === n) ?? null;
}
