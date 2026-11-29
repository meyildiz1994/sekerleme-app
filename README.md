# Şekerleme

Türkçe bebek uyku takibi ve uyku düzeni uygulaması (0–36 ay). React Native + Expo + TypeScript.

Teknik plan: https://claude.ai/artifact/JfG1eabaBp7XZvfWdah4Mc

## Çalıştırma

```bash
npm install
npm start          # Expo geliştirme sunucusu
npm run check      # tip kontrolü + lint + test
```

Bildirim ve ses gibi native modüller eklendiğinde (adım 6 ve 9) Expo Go yetmeyecek; development build gerekecek:
`npx expo run:ios` / `npx expo run:android` ya da `npx eas-cli@latest build --profile development`.

## Klasörler

| Klasör | İçerik |
| --- | --- |
| `src/app/` | Expo Router ekranları (sadece ekran) |
| `src/core/` | Saf TypeScript uyku mantığı, testli |
| `src/data/` | SQLite + Drizzle |
| `src/services/` | Bildirim, ses, içerik, rıza |
| `src/features/` | Ekranlara özel hook ve bileşenler |
| `src/ui/` | Tasarım sistemi: tokenlar ve temel bileşenler |
| `src/i18n/` | Arayüz metinleri |
