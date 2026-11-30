/**
 * KVKK metinleri.
 *
 * TASLAK: Yayından önce bir hukukçu tarafından gözden geçirilmeli.
 *
 * Metin değişince sürümü artır: kullanıcıdan yeni metin için yeniden onay istenir.
 */

export const LEGAL_VERSIONS = {
  privacyNotice: '2026-11-30-taslak-3',
  healthData: '2026-11-30-taslak',
} as const;

/** Web sitesindeki gizlilik politikasıyla aynı: https://meyildiz.net/apps/sekerleme/privacy */
export const CONTROLLER_NAME = 'Mehmed Emre Yıldız';
export const CONTROLLER_CONTACT = 'Gun Sazak cad, Gulsima Apt no 85, 38000 Kayseri · hello@meyildiz.net';
export const PRIVACY_POLICY_URL = 'https://meyildiz.net/apps/sekerleme/privacy';
export const SUPPORT_URL = 'https://meyildiz.net/apps/sekerleme/support';

export type LegalSection = { heading: string; body: string };

export const privacyNotice: { title: string; sections: LegalSection[] } = {
  title: 'Kişisel Verilerin Korunması Aydınlatma Metni',
  sections: [
    {
      heading: 'Veri sorumlusu',
      body: `6698 sayılı Kişisel Verilerin Korunması Kanunu ("KVKK") kapsamında veri sorumlusu ${CONTROLLER_NAME}'dır. İletişim: ${CONTROLLER_CONTACT}.`,
    },
    {
      heading: 'Hangi verileri işliyoruz?',
      body:
        'Bebeğinizin adı veya takma adı (isteğe bağlı), doğum tarihi, erken doğduysa beklenen doğum tarihi ve ' +
        'girdiğiniz uyku kayıtları (yatırma, uykuya dalma ve uyanma saatleri, uyuduğu yer ve hastalık gibi notlar), ' +
        'uyku eğitimi programındaki işaretleriniz, ek gıda tadım günlüğü (denenen besinler, tarihleri ve sevdi, ' +
        'sevmedi ya da reaksiyon gibi notlarınız), haftalık menü seçimleriniz ve isterseniz kendi sesinizle ' +
        'yaptığınız ninni kayıtları. ' +
        'Hesap açmanız gerekmez; ' +
        'ad-soyad, telefon, e-posta veya konum istemiyoruz.',
    },
    {
      heading: 'Neden işliyoruz?',
      body:
        'Bebeğinizin yaşına uygun uyku planını hesaplamak, sıradaki uyku ve yatış saatini göstermek, ' +
        'hatırlatma bildirimleri kurmak, ayına uygun ek gıda önerileri ve menü hazırlamak, reaksiyon işaretlediğiniz ' +
        'besinleri önerilerden çıkarmak ve geçmiş kayıtları size özetlemek için.',
    },
    {
      heading: 'Veriler nerede tutuluyor?',
      body:
        'Tüm kayıtlar yalnızca bu cihazda saklanır. Uygulamanın bu sürümü uyku kayıtlarınızı herhangi bir ' +
        'sunucuya göndermez ve üçüncü kişilerle paylaşmaz. Mikrofon yalnızca "Sesimi kaydet" dediğinizde kullanılır; ' +
        'ses kayıtları bu cihazda kalır ve hiçbir yere yüklenmez. Uygulama internete yalnızca içerik (ör. rehber ' +
        'makaleleri) indirmek, reklam göstermek ve satın almayı doğrulamak için bağlanır.',
    },
    {
      heading: 'Reklamlar ve satın alma',
      body:
        'Uygulama ücretsizdir ve Google AdMob üzerinden tam ekran reklam gösterir. Reklamlar için Google, cihaz ' +
        've reklam tanımlayıcısı gibi bilgileri kendi politikası çerçevesinde işleyebilir; bunun için ayrıca ' +
        "reklam izni sorulur, iOS'ta izleme izni de istenir. İzin vermezsen daha az kişiselleştirilmiş reklam " +
        'görürsün; uygulamanın tamamı yine çalışır. Bebeğinin adı, doğum tarihi, uyku ve tadım kayıtları reklam ' +
        'ortağına hiçbir zaman gönderilmez. Şekerleme Premium (reklamsız kullanım ve ek özellikler) tek seferlik ' +
        'bir ödemedir, abonelik değildir; ödeme Apple ya da Google üzerinden alınır, ödeme bilgilerin bize ulaşmaz.',
    },
    {
      heading: 'Hukuki sebep',
      body:
        'Bebeğinizin uyku kayıtları ve besin reaksiyonu notları sağlıkla ilgili kabul edilebileceği için bu verileri yalnızca açık rızanıza ' +
        'dayanarak işliyoruz (KVKK md. 6). Rızanızı dilediğiniz zaman geri alabilirsiniz.',
    },
    {
      heading: 'Haklarınız',
      body:
        'KVKK md. 11 uyarınca verilerinizin işlenip işlenmediğini öğrenme, düzeltilmesini ve silinmesini isteme ' +
        'gibi haklara sahipsiniz. Veriler cihazınızda olduğu için Profil > Veriler > "Tüm verilerimi sil" ile hepsini ' +
        `anında silebilirsiniz. Diğer talepleriniz için: hello@meyildiz.net. Ayrıntılı gizlilik politikası: ${PRIVACY_POLICY_URL}`,
    },
  ],
};

export const healthDataConsent = {
  title: 'Açık rıza',
  body:
    'Bebeğimin doğum tarihi, uyku kayıtları ve ek gıda tadım günlüğünün; uyku planı, hatırlatmalar ve ek gıda ' +
    'önerileri oluşturmak amacıyla bu cihazda ' +
    'işlenmesine açık rızam ile onay veriyorum. Bu onayı dilediğim zaman geri alabileceğimi biliyorum.',
};
