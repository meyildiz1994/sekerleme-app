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
    noProfileTitle: 'Henüz bebek profili yok',
    noProfileBody: 'Profil ekranı 4. adımda gelecek. Sonra bebek uyandığında tek dokunuşla kaydedebileceksin.',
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
  },
  medicalDisclaimer: 'Bu uygulama tıbbi tavsiye yerine geçmez, doktorunuza danışın.',
} as const;
