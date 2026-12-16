# Grow Light Calculator

[![Tests](https://github.com/firatkocadag-hue/grow-light-calculator/actions/workflows/ci.yml/badge.svg)](https://github.com/firatkocadag-hue/grow-light-calculator/actions/workflows/ci.yml)
[![Release](https://img.shields.io/badge/release-v1.0.0-brightgreen.svg)](https://github.com/firatkocadag-hue/grow-light-calculator/releases)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

İki yetiştirme aydınlatması teklifini (Senaryo A ve Senaryo B), verilen ortalama PPFD ve elektrik bilgileriyle günlük ışık miktarı (**DLI**), günlük elektrik tüketimi, **30 / 365 günlük tahmini elektrik maliyeti** ve opsiyonel **yatırım (CapEx) / 1–3 yıllık TCO** açısından karşılaştıran, sıfır bağımlılıklı açık kaynak web aracıdır.

> **English summary:** A zero-dependency, offline-first web tool for comparing two grow-light quotes by Daily Light Integral (DLI), estimated 30-day / 365-day electricity cost, and optional CapEx / 1–3 year TCO with honest payback analysis. Never estimates PPFD from wattage, and explicitly warns when DLI values differ.

**Canlı Demo (Live Demo):** https://firatkocadag-hue.github.io/grow-light-calculator/

## Özellikler (v1.0.0)

- **Tamamen bağımsız:** Kurulum, sunucu veya harici kütüphane gerekmez; `index.html` doğrudan tarayıcıda açılır.
- **Canlı A/B karşılaştırma:** DLI, toplam AC giriş gücü (kW), günlük tüketim (kWh), 30 günlük ve 365 günlük tahmini maliyet farkları + saf CSS görsel karşılaştırma çubukları.
- **Opsiyonel CapEx, TCO ve Basit Geri Ödeme:** Her iki senaryoya armatür birim fiyatı girildiğinde toplam donanım yatırımı, 1 yıllık / 3 yıllık TCO ve **yalnızca eşdeğer DLI durumunda** basit geri ödeme süresi (ay) hesaplanır.
- **Dürüst DLI uyarısı ve Eşdeğer DLI referansı:** İki teklifin DLI değerleri farklıysa düşük maliyeti eşdeğer aydınlatmada tasarruf gibi sunmaz; bunun yerine Senaryo B'nin aynı DLI için günde kaç saat çalışması gerektiğini (ve 24 saat sınırını aşıp aşmadığını) ayrıca gösterir.
- **CSV dışa aktarma, paylaşılabilir URL, `A ↔ B` değiştirme, `A → B` kopyalama ve Yazdır / PDF görünümü.**
- **TR / EN dil desteği, para birimi seçimi (`₸`, `₺`, `$`, `€`) ve Açık / Koyu tema.**

## Nasıl Kullanılır?

1. [Canlı demoyu](https://firatkocadag-hue.github.io/grow-light-calculator/) açın **veya** projeyi indirin (ZIP / `git clone`) ve `index.html` dosyasını tarayıcınızda açın.
2. Sayfa açıldığında sentetik örnek veriler otomatik olarak yüklenir. Dilerseniz opsiyonel armatür birim fiyatlarını da ekleyerek CapEx / TCO karşılaştırmasını açabilir, **CSV İndir** veya **Yazdır / PDF** ile özet alabilirsiniz.

## Dosya Yapısı

- `index.html`: Mobil uyumlu, erişilebilir A/B karşılaştırma arayüzü
- `styles.css`: Açık/koyu tema, karşılaştırma çubukları ve yazdırma (`@media print`) stilleri
- `calculator.js`: Giriş doğrulama, yuvarlamasız hesaplamalar, CapEx/TCO, eşdeğer DLI projeksiyonu, CSV dışa aktarma ve URL durum yönetimi
- `app.js`: Arayüz etkileşimi, TR/EN yerelleştirme ve canlı karşılaştırma
- `tests.js`: Birim ve DOM entegrasyon testleri (`node tests.js`)
- `.github/workflows/ci.yml`: Otomatik test iş akışı (GitHub Actions)
- `LICENSE`, `CONTRIBUTING.md`, `CHANGELOG.md`, `SECURITY.md`

## Kullanılan Formüller

Ara hesaplamalarda yuvarlama yapılmaz; sonuçlar yalnızca ekranda gösterilirken yuvarlanır.

- **DLI (mol/m²/gün)** = `PPFD × saat × 3.600 / 1.000.000`
- **Toplam giriş gücü (kW)** = `armatür adedi × armatür başına AC güç (W) / 1.000`
- **Günlük tüketim (kWh)** = `toplam giriş gücü (kW) × saat`
- **30 günlük maliyet** = `günlük tüketim (kWh) × 30 × elektrik tarifesi`
- **365 günlük maliyet** = `günlük tüketim (kWh) × 365 × elektrik tarifesi`
- **Armatür yatırım maliyeti (CapEx, opsiyonel)** = `armatür adedi × armatür birim fiyatı`
- **1 / 3 yıllık TCO** = `CapEx + (365 günlük elektrik maliyeti × yıl)`
- **Eşdeğer DLI için gereken süre (Senaryo B):** `(DLI_A × 1.000.000) / (PPFD_B × 3.600)` (24 saati aşarsa uygulanamaz olarak belirtilir)

### Örnek Doğrulama

`200` µmol/m²/s PPFD, `16` saat, `55` armatür, armatür başına `25` W ve `52` ₸/kWh girişleriyle:

- **DLI:** `11,52 mol/m²/gün`
- **Toplam giriş gücü:** `1,375 kW`
- **Günlük tüketim:** `22 kWh/gün`
- **30 günlük maliyet:** `34.320 ₸/30 gün`
- **365 günlük maliyet:** `417.560 ₸/yıl`

## Testleri Çalıştırma

Node.js (v18+) ile harici paket kurmadan çalıştırabilirsiniz:

```bash
node tests.js
```

## Önemli Notlar ve Sınırlamalar

- **Ölçüm değil tahmindir:** Hesaplanan elektrik tüketimi ve maliyet değerleri saha ölçümü değil; girilen nominal güç, çalışma süresi ve birim tarife üzerinden yapılan tahmindir. Gerçek fatura; şebeke gerilimi, güç faktörü, sürücü kayıpları, dimleme, tarife kademeleri ve vergilere göre değişebilir.
- **PPFD watt'tan tahmin edilmez:** Araç, armatür elektrik gücünden PPFD üretmez; her teklif için verilen veya ölçülen ortalama PPFD değerinin doğrudan girilmesini bekler.
- **DLI farkı uyarısı:** Senaryo A ve Senaryo B'nin DLI değerleri farklıysa araç bunu açıkça belirtir; düşük maliyeti eşdeğer aydınlatmada tasarruf olarak sunmaz ve geri ödeme süresi hesaplamaz.

## Katkı, Güvenlik ve Lisans

Katkı kuralları için [CONTRIBUTING.md](CONTRIBUTING.md), güvenlik bildirimi için [SECURITY.md](SECURITY.md), sürüm geçmişi için [CHANGELOG.md](CHANGELOG.md) dosyalarına bakabilirsiniz. Bu proje [MIT Lisansı](LICENSE) ile lisanslanmıştır.
