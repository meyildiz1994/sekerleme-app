# core

Saf TypeScript uyku mantığı. React, Expo veya veritabanı içe aktarılmaz; her şey Jest ile test edilir.

- `age/` — yaş ve düzeltilmiş yaş (adım 2)
- `plan/` — yaşa göre plan seçimi, `config/sleep-plan.json` doğrulaması (adım 2)
- `day/` — gün durum makinesi: sabah uyandı → yatırdım → uyudu → uyandı (adım 2)
- `schedule/` — sıradaki aksiyon ve kurulacak bildirimlerin listesi (adım 2)
- `stats/` — günlük/haftalık toplamlar ve önerilen aralıkla kıyas (adım 8)

Ana ekran ve bildirimler aynı çekirdek çıktısından beslenir; bu yüzden birbirleriyle çelişmezler.
