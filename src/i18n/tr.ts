/**
 * Arayüz metinleri. Tüm görünen metinler burada durur, ekran kodunda Türkçe metin yazılmaz.
 * Böylece metinler koddan bağımsız gözden geçirilebilir.
 */
export const tr = {
  appName: 'Şekerleme',
  errors: {
    databaseTitle: 'Kayıtlar açılamadı',
    databaseBody: 'Uygulamayı kapatıp yeniden açmayı dene. Sorun sürerse bize yaz.',
  },
  tabs: {
    now: 'Şimdi',
    log: 'Günlük',
    music: 'Müzik',
    guide: 'Rehber',
  },
  now: {
    title: 'Şimdi',
    settings: 'Ayarlar',
    greeting: (name: string) => (name ? `Merhaba ${name}` : 'Merhaba'),
    ageLabel: 'Bebeğin',
    unitMonths: 'aylık',
    unitDays: 'günlük',
    plusDays: (days: number) => `ve ${days} günlük`,
    planChip: (months: number, corrected: boolean) => (corrected ? `Plan: ${months} ay (düzeltilmiş)` : `Plan: ${months} ay`),
    planComingTitle: 'Günün planı yakında',
    planComingBody: 'Bir sonraki adımda bebek uyandığında tek dokunuşla kaydedip günün planını burada göreceksin.',
    morningWoke: 'Sabah uyandı',
  },
  log: {
    title: 'Günlük',
    emptyTitle: 'Bugün henüz kayıt yok',
    emptyBody: 'Bebek uyandığında Şimdi ekranındaki "Sabah uyandı" butonuna bas. Günün özeti burada görünecek.',
  },
  music: {
    title: 'Müzik',
    emptyTitle: 'Uyku sesleri yakında',
    emptyBody: 'Beyaz gürültü, yağmur ve enstrümantal ninniler internetsiz çalacak.',
  },
  guide: {
    title: 'Rehber',
    emptyTitle: 'Makaleler yakında',
    emptyBody: 'Uzman onaylı makaleler ve sık sorulan sorular burada olacak.',
  },
  settings: {
    title: 'Ayarlar',
    appearance: 'Görünüm',
    themeDark: 'Koyu',
    themeLight: 'Açık',
    themeSystem: 'Sistem',
    close: 'Kapat',
    profile: 'Bebek profili',
    editProfile: 'Profili düzenle',
  },
  onboarding: {
    welcomeBody: 'Bebeğinin uykusunu tek dokunuşla kaydet, sıradaki uykunun ne zaman olacağını bil.',
    start: 'Başlayalım',
    back: 'Geri',
    skip: 'Atla',
    continue: 'Devam',
    consentBubble: 'Verilerin sende kalır',
    consentSummary:
      'Kayıtların yalnızca bu telefonda saklanır. Hesap açman gerekmez, verilerini kimseyle paylaşmayız.',
    fullNotice: 'Aydınlatma metninin tamamı',
    readNotice: 'Aydınlatma metnini okudum',
    giveConsent: 'Açık rıza veriyorum',
    nameBubble: 'Bebeğinin adı ne?',
    nameHint: 'İstersen takma ad da yazabilirsin.',
    birthBubble: (name: string) => (name ? `${name} ne zaman doğdu?` : 'Bebeğin ne zaman doğdu?'),
    finish: 'Kaydet ve başla',
  },
  profile: {
    title: 'Bebek profili',
    name: 'Adı veya takma adı (isteğe bağlı)',
    namePlaceholder: 'Ör. Ada',
    birthDate: 'Doğum tarihi',
    pickDate: 'Tarih seç',
    preterm: 'Erken doğdu (prematüre)',
    pretermHint: 'Erken doğan bebeklerde plan, 2 yaşına kadar düzeltilmiş yaşa göre hazırlanır.',
    dueDate: 'Beklenen doğum tarihi',
    save: 'Kaydet',
    saved: 'Kaydedildi',
    ageMonthsDays: (months: number, days: number) =>
      months === 0 ? `${days} günlük` : days === 0 ? `${months} aylık` : `${months} ay ${days} günlük`,
    planAge: (months: number, corrected: boolean) =>
      corrected
        ? `Plan, düzeltilmiş yaşa göre ${months} aylık bir bebek için hazırlanacak.`
        : `Plan, ${months} aylık bir bebek için hazırlanacak.`,
    dateInputHint: 'GG.AA.YYYY',
    errors: {
      birthDateRequired: 'Doğum tarihini seç.',
      birthDateInFuture: 'Doğum tarihi bugünden sonra olamaz.',
      olderThanSupported: 'Şekerleme 0-36 aylık bebekler için hazırlandı.',
      dueDateRequired: 'Beklenen doğum tarihini seç.',
      dueDateNotAfterBirth: 'Beklenen doğum tarihi, doğum tarihinden sonra olmalı.',
      dueDateTooFar: 'Bu tarih doğumdan çok uzak görünüyor, kontrol eder misin?',
      nameTooLong: 'Ad en fazla 40 karakter olabilir.',
      invalidDate: 'Tarihi GG.AA.YYYY biçiminde yaz.',
    },
  },
  months: ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'],
  medicalDisclaimer: 'Bu uygulama tıbbi tavsiye yerine geçmez, doktorunuza danışın.',
} as const;
