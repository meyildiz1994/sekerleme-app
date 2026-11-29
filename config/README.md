# Yaşa göre uyku planı (`sleep-plan.json`)

Bu dosya uygulamanın kodundan bağımsızdır; uzman değerleri buradan değiştirir. Uygulama ileride bu dosyanın yeni
sürümünü sunucudan indirecek, bozuksa uygulamayla gelen kopyayı kullanmaya devam edecek.

> **Şu anki değerler ÖRNEK VERİDİR.** Genel kabul görmüş aralıklardan derlenmiştir, uzman onayı olmadan yayınlanmaz.
> Uzman onayladığında `isSampleData` → `false`, `reviewedBy` → uzmanın adı, `planVersion` → yeni sürüm yapılır.

## Bir yaş bandındaki alanlar

| Alan | Anlamı | Birim |
| --- | --- | --- |
| `ageMonths.from` / `to` | Bandın kapsadığı yaş. `from` dahil, `to` hariç. Erken doğanlarda düzeltilmiş yaş kullanılır. | ay |
| `morningWake.earliest` / `latest` | Önerilen sabah uyanış aralığı | saat |
| `napCount.min` / `max` | Günlük gündüz uykusu sayısı | adet |
| `wakeWindowsMin` | Her gündüz uykusundan önceki uyanıklık süresi. 1. eleman 1. uyku için. Eleman sayısı `napCount.max` kadar olmalı. | dakika |
| `bedtimeWakeWindowMin` | Son uyanıştan akşam yatışına kadar uyanıklık | dakika |
| `typicalNapMin` | Plan ekranında tahmin için varsayılan uyku süresi | dakika |
| `maxNapMin` | Bu süre dolunca "uyandırma zamanı" bildirimi | dakika |
| `shortNapThresholdMin` | Bundan kısa uyku "kısa uyku" sayılır, bekleme zamanlayıcısı önerilir | dakika |
| `bedtime.earliest` / `latest` | Akşam yatışı hiçbir zaman bu aralığın dışına çıkmaz | saat |
| `totalSleepHours` | 24 saatte önerilen toplam uyku (günlük ekranında kıyas için) | saat |
| `daytimeSleepHours` | Önerilen gündüz uykusu toplamı (bilinmiyorsa `null`) | saat |

## Uygulama bu değerleri nasıl kullanır

1. Son uyanış + uyanıklık süresinin ortası = önerilen yatırma saati (5 dakikaya yuvarlanır). Ekranda aralık da gösterilir.
2. Bir sonraki uyku, akşam yatışını `bedtime.latest` saatinin ötesine itecekse planlanmaz; sıradaki adım akşam yatışı olur.
3. Uyku yapılmazsa akşama kadar uyanıklık `bedtimeWakeWindowMin.max` süresini aşacaksa, 30 dakikalık bir köprü uykusu önerilir.
4. Akşam yatışı = son uyanış + `bedtimeWakeWindowMin` ortası, `bedtime` aralığına sığdırılır. Bu yüzden asla boş kalmaz.

Dosyayı değiştirdikten sonra `npm test` çalıştırılır: testler bantlar arasında boşluk, bozuk saat ve her yaş için
"ideal gün" senaryosunun mantıklı sonuç verdiğini kontrol eder.
