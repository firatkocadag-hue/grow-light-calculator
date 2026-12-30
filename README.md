# Grow Light Calculator

[![Tests](https://github.com/firatkocadag-hue/grow-light-calculator/actions/workflows/ci.yml/badge.svg)](https://github.com/firatkocadag-hue/grow-light-calculator/actions/workflows/ci.yml)
[![Release](https://img.shields.io/badge/release-v1.0.0-brightgreen.svg)](https://github.com/firatkocadag-hue/grow-light-calculator/releases)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

[English](#english) · [Türkçe](#türkçe)

## English

**Grow Light Calculator** is a free, open-source, offline-first browser tool for comparing two horticultural lighting proposals. It helps growers, facility operators, and equipment buyers compare the daily light received by crops with estimated electricity costs and optional equipment investment.

[**Open the live calculator**](https://firatkocadag-hue.github.io/grow-light-calculator/) · [Download a release](https://github.com/firatkocadag-hue/grow-light-calculator/releases) · [Contribute](CONTRIBUTING.md)

### What it calculates

- Daily Light Integral (DLI), total AC input power, daily kWh, and estimated electricity cost over 30 and 365 days.
- Optional lighting hardware purchase cost (CapEx), estimated one- and three-year total cost of ownership (TCO), and simple payback **only when DLI is equivalent**.
- A reference operating duration to match the DLI of scenario A in scenario B, with a warning if more than 24 hours per day would be required.
- CSV export, shareable comparison URLs, print/PDF view, Turkish and English interfaces, and a choice of four currencies.

### Quick start

1. Open the live demo or download the repository and open `index.html` locally. No installation or package dependencies are required.
2. For each proposal, enter average canopy PPFD (µmol/m²/s), lighting hours per day, fixture count, **driver-inclusive AC input watts per fixture**, and the electricity tariff per kWh.
3. Optionally enter the fixture unit purchase price, using the same currency for both proposals. Compare the DLI values before interpreting costs.
4. Export the comparison as CSV or print it to PDF. Shareable URLs contain the entered comparison inputs: do not share confidential quotes or facility details.

### Worked examples (synthetic inputs)

**Example 1: two layouts at equal daily light**

| Input or output | Scenario A | Scenario B |
|---|---:|---:|
| Average canopy PPFD (hypothetical), µmol/m²/s | 200 | 200 |
| Lighting duration, h/day | 16 | 16 |
| Fixtures | 55 | 44 |
| AC input per fixture, W | 25 | 25 |
| Electricity tariff, KZT/kWh | 52 | 52 |
| DLI, mol/m²/day | 11.52 | 11.52 |
| AC input power, kW | 1.375 | 1.100 |
| Daily electricity, kWh | 22.0 | 17.6 |
| 30-day cost, KZT | 34,320 | 27,456 |

The modeled 30-day difference is **6,864 KZT**, conditional on both scenarios actually delivering the stated average PPFD. These are fabricated inputs for demonstration, not measured performance or a supplier recommendation.

**Example 2: unequal daily light.** If scenario B instead delivers 170 µmol/m²/s for 16 hours, its DLI is 9.792 mol/m²/day. To reach scenario A's 11.52 mol/m²/day, B would need about 18.82 hours per day at that PPFD. Compare costs at equivalent DLI rather than claiming savings from a lower light dose.

### Calculation methodology

| Quantity | Formula |
|---|---|
| DLI (mol/m²/day) | PPFD × lighting hours × 3,600 / 1,000,000 |
| AC input (kW) | Fixture count × AC input W per fixture / 1,000 |
| Electricity (kWh/day) | Total AC input kW × lighting hours |
| Estimated 30-/365-day cost | Daily kWh × days × electricity tariff |
| Lighting CapEx | Fixture count × unit purchase price |
| Estimated 1-/3-year TCO | Lighting CapEx + annual electricity estimate × years |
| Equivalent DLI duration in B (h/day) | DLI A × 1,000,000 / (PPFD B × 3,600) |

Intermediate calculations are unrounded; only displayed values are rounded. These are lighting-only estimates, not a complete facility budget or an electrical design. Actual costs depend on measured AC draw, dimming, tariff structure, taxes, and operating conditions. PPFD must be supplied or measured at the canopy; it is not inferred from watts. Comparable average PPFD does not by itself establish comparable light uniformity.

### Development and contributions

The project contains plain HTML, CSS and JavaScript. Open `index.html` in a browser to run it; use Node.js 18+ to run the unit and DOM integration checks:

```bash
node tests.js
```

Contributions that improve calculation accuracy, documentation, accessibility, usability, or relevant tests are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) and [SECURITY.md](SECURITY.md) before submitting a change. Please use synthetic sample data only. See [CHANGELOG.md](CHANGELOG.md) for release history.

Licensed under [MIT](LICENSE).

## Türkçe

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
