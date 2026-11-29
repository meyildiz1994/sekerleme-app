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
    planChip: (months: number, corrected: boolean) => (corrected ? `Plan: ${months} ay (düzeltilmiş)` : `Plan: ${months} ay`),
    sampleChip: 'Örnek plan',
    actions: {
      morningWoke: 'Sabah uyandı',
      putDownNap: 'Yatırdım',
      putDownNight: 'Gece için yatırdım',
      fellAsleep: 'Uyudu',
      wokeUp: 'Uyandı',
      cancelPutDown: 'Uyumadı, kalktı',
      resumeNap: 'Tekrar uyudu',
      endShortNapWait: 'Uyumadı, kaldırdım',
    },
    status: {
      morningTitle: 'Günaydın!',
      morningBody: 'Bebek uyandığında kaydet, günün uyku planını hazırlayalım.',
      napIn: (n: number) => `${n}. uykuya`,
      napNow: (n: number) => `${n}. uyku zamanı`,
      catnapIn: 'Kısa uykuya',
      bedtimeIn: 'Gece yatışına',
      bedtimeNow: 'Gece yatışı zamanı',
      dueNowHero: 'Şimdi',
      dueNowBody: 'Uyku işaretlerini izle; esniyor, gözlerini ovuşturuyorsa yatırabilirsin.',
      window: (target: string, start: string, end: string) =>
        start === end ? `Önerilen ${target}` : `Önerilen ${target} · ${start}–${end} arası`,
      settling: 'Uykuya dalıyor',
      settlingNight: 'Gece için yatırıldı',
      napping: (n: number) => `${n}. uyku`,
      wakeBy: (time: string) => `En geç uyandırma: ${time}`,
      night: 'İyi geceler',
      nightBody: (time: string) => `Uyku başlangıcı ${time}. Sabah uyanınca kaydet.`,
      unitMinutes: 'dakika',
      unitHours: 'saat',
      unitMinutesElapsed: 'dakikadır',
      unitHoursElapsed: 'saattir',
      shortNapWait: 'Kısa uyku · biraz bekle',
      shortNapWaitBody: (minutes: number, until: string) =>
        `${minutes < 1 ? 'Çok kısa bir uykuydu' : `${minutes} dakikalık kısa bir uykuydu`}. Saat ${until} olana kadar kaldırmadan bekle; kendi kendine tekrar dalabilir.`,
    },
    saved: (label: string, time: string) => `${label} · ${time}`,
    changeTime: 'Saati değiştir',
    undo: 'Geri al',
    timeline: 'Bugün',
    morningWake: 'Sabah uyanışı',
    napRow: (n: number) => `${n}. uyku`,
    catnapRow: 'Kısa uyku',
    nightRow: 'Gece uykusu',
    bedtimeRow: 'Gece yatışı',
    planned: (time: string) => `~${time}`,
    ongoing: (start: string) => `${start} – şimdi`,
    retimeTitle: 'Saati değiştir',
    retimeSave: 'Kaydet',
    cancel: 'Vazgeç',
    errors: {
      timeBeforePrevious: 'Bu saat bir önceki kayıttan önce olamaz.',
      invalidTransition: 'Bu kayıt şu an yapılamaz.',
      future: 'İleri bir saat seçilemez.',
    },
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
  notifications: {
    channelName: 'Uyku hatırlatmaları',
    channelDescription: 'Yatırma, uyandırma ve gece yatışı hatırlatmaları',
    content: {
      putDownSoon: (p: { napIndex?: number; target: Date }) => ({
        title: 'Uyku vakti yaklaşıyor',
        body: `${p.napIndex ?? ''}. gündüz uykusu için önerilen saat ${tr.clock(p.target)}. Uyku işaretlerini izle.`,
      }),
      wakeUpDue: (p: { napIndex?: number; target: Date }) => ({
        title: 'Uyandırma saati',
        body: `${p.napIndex ?? ''}. uyku plandaki en uzun süresine ulaştı. Gece uykusunu korumak için nazikçe uyandırabilirsin.`,
      }),
      bedtimeSoon: (p: { target: Date }) => ({
        title: 'Gece yatışı yaklaşıyor',
        body: `Önerilen yatış ${tr.clock(p.target)}. Akşam rutinine başlayabilirsin.`,
      }),
      shortNapRetry: (_p: { target: Date }) => ({
        title: 'Bekleme süresi doldu',
        body: 'Tekrar dalmadıysa artık kaldırabilirsin. Dalarsa uygulamada "Tekrar uyudu"ya dokun.',
      }),
    },
    // Ayarlar ekranı
    section: 'Bildirimler',
    kinds: {
      putDownSoon: 'Gündüz uykusu öncesi',
      wakeUpDue: 'Uyandırma saati',
      bedtimeSoon: 'Gece yatışı öncesi',
      shortNapRetry: 'Kısa uykudan sonra bekleme bitti',
    },
    leadTime: (minutes: number) => `${minutes} dk önce`,
    // Kısa uyku bekleme süresi (Ayarlar)
    shortNapSection: 'Kısa uyku',
    shortNapWaitLabel: 'Kısa uykudan sonra kaldırmadan önce bekle',
    shortNapWaitOption: (minutes: number) => `${minutes} dk`,
    // Bildirim sağlığı
    health: {
      needsPermission: {
        title: 'Hatırlatmaları aç',
        body: 'Uyku ve yatış saatinden önce haber verebilmemiz için bildirim izni gerekiyor.',
        action: 'İzin ver',
      },
      blocked: {
        title: 'Bildirimler kapalı',
        body: 'Hatırlatmalar gelmeyecek. Telefonun ayarlarından Şekerleme için bildirimleri açabilirsin.',
        action: 'Ayarları aç',
      },
      mayBeLate: {
        title: 'Hatırlatmalar gecikebilir',
        body: 'Telefonun pil tasarrufu bildirimleri birkaç dakika geciktirebilir. Tam saatinde gelmesi için "Alarm ve hatırlatıcılar" iznini aç.',
        action: 'İzni aç',
      },
      ok: 'Hatırlatmalar açık ve zamanında gelecek.',
      off: 'Tüm hatırlatmalar kapalı.',
      unsupported: 'Bildirimler telefonda çalışır, web önizlemesinde gösterilmez.',
      dismiss: 'Şimdi değil',
    },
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
  clock: (date: Date) => `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`,
  duration: (minutes: number) => {
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    return h === 0 ? `${m} dk` : m === 0 ? `${h} sa` : `${h} sa ${m} dk`;
  },
  medicalDisclaimer: 'Bu uygulama tıbbi tavsiye yerine geçmez, doktorunuza danışın.',
} as const;
