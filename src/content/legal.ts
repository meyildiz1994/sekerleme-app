/**
 * KVKK metinleri.
 *
 * TASLAK: Yayından önce bir hukukçu tarafından gözden geçirilmeli. Köşeli parantezli alanlar
 * (veri sorumlusu bilgileri) doldurulmalı.
 *
 * Metin değişince sürümü artır: kullanıcıdan yeni metin için yeniden onay istenir.
 * Reklam adımında reklam ortağı (Google AdMob) ve reklam onayı bu metinlere eklenecek.
 */

export const LEGAL_VERSIONS = {
  privacyNotice: '2026-11-30-taslak',
  healthData: '2026-11-30-taslak',
} as const;

export const CONTROLLER_PLACEHOLDER = '[Veri sorumlusunun adı / unvanı ve iletişim adresi]';

export type LegalSection = { heading: string; body: string };

export const privacyNotice: { title: string; sections: LegalSection[] } = {
  title: 'Kişisel Verilerin Korunması Aydınlatma Metni',
  sections: [
    {
      heading: 'Veri sorumlusu',
      body: `6698 sayılı Kişisel Verilerin Korunması Kanunu ("KVKK") kapsamında veri sorumlusu ${CONTROLLER_PLACEHOLDER}'dır.`,
    },
    {
      heading: 'Hangi verileri işliyoruz?',
      body:
        'Bebeğinizin adı veya takma adı (isteğe bağlı), doğum tarihi, erken doğduysa beklenen doğum tarihi ve ' +
        'girdiğiniz uyku kayıtları (yatırma, uykuya dalma ve uyanma saatleri). Hesap açmanız gerekmez; ' +
        'ad-soyad, telefon, e-posta veya konum istemiyoruz.',
    },
    {
      heading: 'Neden işliyoruz?',
      body:
        'Bebeğinizin yaşına uygun uyku planını hesaplamak, sıradaki uyku ve yatış saatini göstermek, ' +
        'hatırlatma bildirimleri kurmak ve geçmiş kayıtları size özetlemek için.',
    },
    {
      heading: 'Veriler nerede tutuluyor?',
      body:
        'Tüm kayıtlar yalnızca bu cihazda saklanır. Uygulamanın bu sürümü uyku kayıtlarınızı herhangi bir ' +
        'sunucuya göndermez ve üçüncü kişilerle paylaşmaz. Uygulama yalnızca içerik (ör. rehber makaleleri) ' +
        'indirmek için internete bağlanır; bu sırada kişisel veri gönderilmez.',
    },
    {
      heading: 'Hukuki sebep',
      body:
        'Bebeğinizin uyku kayıtları sağlıkla ilgili kabul edilebileceği için bu verileri yalnızca açık rızanıza ' +
        'dayanarak işliyoruz (KVKK md. 6). Rızanızı dilediğiniz zaman geri alabilirsiniz.',
    },
    {
      heading: 'Haklarınız',
      body:
        'KVKK md. 11 uyarınca verilerinizin işlenip işlenmediğini öğrenme, düzeltilmesini ve silinmesini isteme ' +
        'gibi haklara sahipsiniz. Veriler cihazınızda olduğu için Ayarlar > "Tüm verilerimi sil" ile hepsini ' +
        `anında silebilirsiniz. Diğer talepleriniz için: ${CONTROLLER_PLACEHOLDER}.`,
    },
  ],
};

export const healthDataConsent = {
  title: 'Açık rıza',
  body:
    'Bebeğimin doğum tarihi ve uyku kayıtlarının, uyku planı ve hatırlatmalar oluşturmak amacıyla bu cihazda ' +
    'işlenmesine açık rızam ile onay veriyorum. Bu onayı dilediğim zaman geri alabileceğimi biliyorum.',
};
