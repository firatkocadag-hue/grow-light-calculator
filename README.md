# Grow Light Calculator v0.1

İki yetiştirme aydınlatması teklifini (Senaryo A ve Senaryo B), verilen ortalama PPFD ve elektrik bilgileriyle günlük ışık miktarı (DLI) ve 30 günlük elektrik maliyeti açısından karşılaştıran bağımsız web aracıdır.

## Nasıl Açılır?

Herhangi bir kurulum, sunucu veya internet bağlantısı gerekmez:

1. Projeyi indirin (ZIP olarak veya `git clone` ile) ve `index.html` dosyasını tarayıcınızda açın.
2. Sayfa açıldığında sentetik örnek veriler otomatik olarak yüklenir. Dilerseniz alanları doğrudan düzenleyebilir, **Örnek Verileri Yükle** veya **Temizle** düğmelerini kullanabilirsiniz.

## Dosyalar

- `index.html`: Türkçe, sade ve mobil uyumlu arayüz
- `styles.css`: Arayüz stilleri
- `calculator.js`: Giriş doğrulama, hesaplama ve biçimlendirme mantığı
- `app.js`: Arayüz etkileşimi ve canlı karşılaştırma
- `README.md`: Kullanım ve formül dokümantasyonu
- `tests.js`: Hesaplama ve doğrulama testleri (`node tests.js`)
- `LICENSE`: MIT açık kaynak lisansı

## Kullanılan Formüller

Ara hesaplamalarda yuvarlama yapılmaz; sonuçlar yalnızca ekranda gösterilirken yuvarlanır.

- **DLI (mol/m²/gün)** = `PPFD × saat × 3.600 / 1.000.000`
- **Toplam giriş gücü (kW)** = `armatür adedi × armatür başına AC güç (W) / 1.000`
- **Günlük tüketim (kWh)** = `toplam giriş gücü (kW) × saat`
- **30 günlük maliyet (₸)** = `günlük tüketim (kWh) × 30 × elektrik tarifesi (₸/kWh)`
- **Karşılaştırma farkları (B − A)**:
  - `DLI farkı = DLI_B − DLI_A`
  - `Günlük tüketim farkı = Günlük_kWh_B − Günlük_kWh_A`
  - `30 günlük maliyet farkı = Maliyet_30g_B − Maliyet_30g_A`

### Örnek Hesap

`200` µmol/m²/s PPFD, `16` saat, `55` armatür, armatür başına `25` W ve `52` ₸/kWh girişleriyle:

- **DLI:** `11,52 mol/m²/gün`
- **Toplam giriş gücü:** `1,375 kW`
- **Günlük tüketim:** `22 kWh/gün`
- **30 günlük maliyet:** `34.320 ₸/30 gün`

## Önemli Notlar ve Sınırlamalar

- **Ölçüm değil tahmindir:** Hesaplanan elektrik tüketimi ve 30 günlük maliyet değerleri saha ölçümü değil; girilen nominal güç, çalışma süresi ve birim tarife üzerinden yapılan tahmindir. Gerçek fatura; şebeke gerilimi, güç faktörü, sürücü kayıpları, dimleme, tarife kademeleri ve vergilere göre değişebilir.
- **PPFD watt'tan tahmin edilmez:** Araç, armatür elektrik gücünden PPFD üretmez; her teklif için verilen veya ölçülen ortalama PPFD değerinin doğrudan girilmesini bekler.
- **DLI farkı uyarısı:** Senaryo A ve Senaryo B'nin DLI değerleri farklıysa araç bunu açıkça belirtir ve daha düşük elektrik maliyetini eşdeğer aydınlatmada tasarruf olarak sunmaz.

## Lisans

Bu proje [MIT Lisansı](LICENSE) ile lisanslanmıştır.
