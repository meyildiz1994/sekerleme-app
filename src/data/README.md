# data

Cihazdaki veriler. Ekranlar veritabanına doğrudan dokunmaz, buradaki fonksiyonları kullanır.

- `schema.ts`: SQLite tabloları (Drizzle). Bebek, günler, uyku kayıtları, onay (KVKK) kayıtları.
- `repositories/`: okuma/yazma fonksiyonları. Hepsi `AppDatabase` alır; uygulamada expo-sqlite,
  testlerde bellek içi sql.js kullanılır, ikisi de aynı migration'larla kurulur.
- `settings.ts`: tema gibi küçük ayarlar (expo-sqlite kv-store, senkron).
- `DatabaseProvider.tsx`: veritabanını açar, migration'ları çalıştırır, `useData()` sağlar.

## Şema değişikliği

1. `schema.ts` dosyasını değiştir.
2. `npm run db:generate -- --name kisa_aciklama` ile `drizzle/` altına yeni migration üret.
3. Üretilen SQL'i gözden geçir ve commit'le. Uygulama açılışta migration'ı kendisi uygular.

Yayınlanmış bir migration dosyası değiştirilmez; her değişiklik yeni bir migration'dır.
