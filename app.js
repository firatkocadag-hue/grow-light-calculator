(function () {
  'use strict';

  var calc = window.GrowLightCalculator;
  var FIELDS = ['ppfd', 'hours', 'fixtureCount', 'wattsPerFixture', 'tariff', 'unitPrice'];

  var SAMPLE_DATA = {
    a: {
      ppfd: '200',
      hours: '16',
      fixtureCount: '55',
      wattsPerFixture: '25',
      tariff: '52',
      unitPrice: ''
    },
    b: {
      ppfd: '180',
      hours: '16',
      fixtureCount: '48',
      wattsPerFixture: '24',
      tariff: '52',
      unitPrice: ''
    }
  };

  var I18N = {
    tr: {
      title: 'Yetiştirme Aydınlatması Karşılaştırıcı',
      subtitle:
        'İki aydınlatma teklifini verilen PPFD ve elektrik bilgileriyle günlük ışık miktarı (DLI) ve 30 günlük tahmini elektrik maliyeti açısından karşılaştırın.',
      btnLoadSample: 'Örnek Verileri Yükle',
      btnSwapAB: 'A ↔ B Değiştir',
      btnCopyAB: 'A → B Kopyala',
      btnExportCsv: 'CSV İndir',
      btnShare: 'Bağlantıyı Kopyala',
      btnPrint: 'Yazdır / PDF',
      btnClear: 'Temizle',
      copied: 'Bağlantı kopyalandı',
      copyFailed: 'Bağlantı oluşturuldu',
      csvExported: 'CSV indirildi',
      csvInvalid: 'CSV için her iki senaryo geçerli olmalıdır',
      themeDark: 'Koyu Tema',
      themeLight: 'Açık Tema',
      cardA: 'Senaryo A',
      cardB: 'Senaryo B',
      badgeA: 'Teklif A',
      badgeB: 'Teklif B',
      resultsA: 'Senaryo A Sonuçları',
      resultsB: 'Senaryo B Sonuçları',
      lblPpfd: 'Ortalama PPFD',
      lblHours: 'Günlük ışık süresi',
      unitHours: '(saat, 0–24)',
      lblFixtures: 'Armatür adedi',
      unitFixtures: '(tam sayı)',
      lblWatts: 'Armatür başına sürücü dahil AC giriş gücü',
      lblTariff: 'Elektrik tarifesi',
      lblUnitPrice: 'Armatür birim fiyatı',
      optionalWord: 'opsiyonel',
      resTotalKw: 'Toplam giriş gücü',
      resDailyKwh: 'Günlük tüketim',
      resMonthlyCost: '30 günlük tahmini maliyet',
      resYearlyCost: '365 günlük tahmini maliyet',
      resHardwareCost: 'Armatür yatırım maliyeti (CapEx)',
      alertA: 'Senaryo A sonuçlarını hesaplamak için işaretli alanlardaki girişleri düzeltin.',
      alertB: 'Senaryo B sonuçlarını hesaplamak için işaretli alanlardaki girişleri düzeltin.',
      cmpTitle: 'Karşılaştırma (B − A)',
      cmpBadge: 'Fark Özeti',
      cmpUnavailable:
        'Karşılaştırma yapabilmek için hem Senaryo A hem de Senaryo B alanlarını geçerli değerlerle doldurun.',
      cmpDliLbl: 'DLI farkı (B − A)',
      cmpKwhLbl: 'Günlük tüketim farkı (B − A)',
      cmpCostLbl: '30 günlük maliyet farkı (B − A)',
      cmpYearLbl: '365 günlük maliyet farkı (B − A)',
      barDliTitle: 'DLI Karşılaştırması',
      barCostTitle: '30 Günlük Tahmini Maliyet',
      capexTitle: 'Yatırım (CapEx) ve Toplam Sahip Olma Maliyeti (TCO)',
      capexHwLbl: 'Armatür yatırım farkı (B − A)',
      capexTco1Lbl: '1 yıllık TCO farkı (B − A)',
      capexTco3Lbl: '3 yıllık TCO farkı (B − A)',
      refTitle: 'Genel DLI Referans Aralıkları',
      ref1: 'Fide / Çelikleme',
      ref2: 'Yapraklı Yeşillikler / Otlar',
      ref3: 'Meyveli Bitkiler',
      refNote:
        'Bu aralıklar genel literatür referansıdır; hedef DLI çeşide, büyüme evresine ve iklim koşullarına göre değişir.',
      footer1:
        '<strong>Not:</strong> Hesaplanan elektrik tüketimi ve maliyet değerleri saha ölçümü değil, girilen nominal değerlere dayalı tahmindir.',
      footer2:
        'PPFD değeri elektrik gücünden (W) tahmin edilmez; her teklif için verilen veya ölçülen ortalama PPFD doğrudan girilmelidir. Ara hesaplamalar yuvarlanmadan yapılır, yalnızca ekrandaki sonuçlar yuvarlanır.',
      unitDli: 'mol/m²/gün',
      unitKwh: 'kWh/gün',
      unitMonth: '/30 gün',
      unitYear: '/yıl'
    },
    en: {
      title: 'Grow Light Offer Comparator',
      subtitle:
        'Compare two grow light quotes by Daily Light Integral (DLI) and estimated 30-day electricity cost from given PPFD and power specs.',
      btnLoadSample: 'Load Sample Data',
      btnSwapAB: 'Swap A ↔ B',
      btnCopyAB: 'Copy A → B',
      btnExportCsv: 'Export CSV',
      btnShare: 'Copy Share Link',
      btnPrint: 'Print / PDF',
      btnClear: 'Clear',
      copied: 'Link copied',
      copyFailed: 'Share URL ready',
      csvExported: 'CSV downloaded',
      csvInvalid: 'Both scenarios must be valid to export CSV',
      themeDark: 'Dark Mode',
      themeLight: 'Light Mode',
      cardA: 'Scenario A',
      cardB: 'Scenario B',
      badgeA: 'Offer A',
      badgeB: 'Offer B',
      resultsA: 'Scenario A Results',
      resultsB: 'Scenario B Results',
      lblPpfd: 'Average PPFD',
      lblHours: 'Daily photoperiod',
      unitHours: '(hours, 0–24)',
      lblFixtures: 'Fixture count',
      unitFixtures: '(integer)',
      lblWatts: 'AC input power per fixture (incl. driver)',
      lblTariff: 'Electricity tariff',
      lblUnitPrice: 'Fixture unit price',
      optionalWord: 'optional',
      resTotalKw: 'Total input power',
      resDailyKwh: 'Daily consumption',
      resMonthlyCost: '30-day estimated cost',
      resYearlyCost: '365-day estimated cost',
      resHardwareCost: 'Hardware investment (CapEx)',
      alertA: 'Fix the highlighted inputs to calculate Scenario A results.',
      alertB: 'Fix the highlighted inputs to calculate Scenario B results.',
      cmpTitle: 'Comparison (B − A)',
      cmpBadge: 'Difference Summary',
      cmpUnavailable:
        'Enter valid values in both Scenario A and Scenario B to view the comparison.',
      cmpDliLbl: 'DLI difference (B − A)',
      cmpKwhLbl: 'Daily consumption diff (B − A)',
      cmpCostLbl: '30-day cost diff (B − A)',
      cmpYearLbl: '365-day cost diff (B − A)',
      barDliTitle: 'DLI Comparison',
      barCostTitle: '30-Day Estimated Cost',
      capexTitle: 'Hardware Investment (CapEx) & Total Cost of Ownership (TCO)',
      capexHwLbl: 'Hardware cost diff (B − A)',
      capexTco1Lbl: '1-year TCO diff (B − A)',
      capexTco3Lbl: '3-year TCO diff (B − A)',
      refTitle: 'General Reference DLI Ranges',
      ref1: 'Seedlings / Clones',
      ref2: 'Leafy Greens / Herbs',
      ref3: 'Fruiting Crops',
      refNote:
        'General horticultural ranges only; target DLI varies by cultivar, growth stage, and climate.',
      footer1:
        '<strong>Note:</strong> Electricity consumption and cost figures are estimates based on nominal inputs, not field measurements.',
      footer2:
        'PPFD is never estimated from wattage (W); enter the specified or measured average PPFD for each quote. Intermediate calculations remain unrounded; rounding is applied on display only.',
      unitDli: 'mol/m²/day',
      unitKwh: 'kWh/day',
      unitMonth: '/30 days',
      unitYear: '/yr'
    }
  };

  var state = {
    lang: 'tr',
    currency: 'KZT',
    theme: 'light'
  };

  function safeStorageGet(key) {
    try {
      return window.localStorage ? window.localStorage.getItem(key) : null;
    } catch (e) {
      return null;
    }
  }

  function safeStorageSet(key, value) {
    try {
      if (window.localStorage) {
        window.localStorage.setItem(key, value);
      }
    } catch (e) {
      // Ignore storage errors under restricted file:// contexts
    }
  }

  function getFieldInput(scenario, field) {
    return document.getElementById(scenario + '-' + field);
  }

  function getFieldError(scenario, field) {
    return document.getElementById(scenario + '-' + field + '-error');
  }

  function readScenarioInputs(scenario) {
    var data = {};
    FIELDS.forEach(function (field) {
      var input = getFieldInput(scenario, field);
      data[field] = input ? input.value : '';
    });
    return data;
  }

  function setScenarioInputs(scenario, values) {
    FIELDS.forEach(function (field) {
      var input = getFieldInput(scenario, field);
      if (input) {
        input.value = values && values[field] !== undefined ? values[field] : '';
      }
    });
  }

  function showFeedback(msg) {
    var feedbackEl = document.getElementById('share-feedback');
    if (!feedbackEl) return;
    feedbackEl.textContent = msg;
    feedbackEl.classList.remove('hidden');
    if (typeof setTimeout === 'function') {
      setTimeout(function () {
        feedbackEl.classList.add('hidden');
      }, 2500);
    }
  }

  function applyTheme(theme) {
    state.theme = theme === 'dark' ? 'dark' : 'light';
    if (document.documentElement) {
      document.documentElement.setAttribute('data-theme', state.theme);
    }
    var btn = document.getElementById('btn-theme');
    if (btn) {
      var t = I18N[state.lang];
      btn.textContent = state.theme === 'dark' ? t.themeLight : t.themeDark;
    }
    safeStorageSet('glc_theme', state.theme);
  }

  function applyLanguageAndCurrency() {
    var t = I18N[state.lang];
    var cur = calc.CURRENCIES[state.currency] || calc.CURRENCIES.KZT;

    if (document.documentElement) {
      document.documentElement.setAttribute('lang', state.lang);
    }

    var textMap = {
      'txt-title': t.title,
      'txt-subtitle': t.subtitle,
      'btn-load-sample': t.btnLoadSample,
      'btn-swap-ab': t.btnSwapAB,
      'btn-copy-ab': t.btnCopyAB,
      'btn-export-csv': t.btnExportCsv,
      'btn-share': t.btnShare,
      'btn-print': t.btnPrint,
      'btn-clear': t.btnClear,
      'txt-card-a': t.cardA,
      'txt-card-b': t.cardB,
      'txt-badge-a': t.badgeA,
      'txt-badge-b': t.badgeB,
      'txt-results-a': t.resultsA,
      'txt-results-b': t.resultsB,
      'a-alert': t.alertA,
      'b-alert': t.alertB,
      'txt-cmp-title': t.cmpTitle,
      'txt-cmp-badge': t.cmpBadge,
      'comparison-unavailable': t.cmpUnavailable,
      'txt-cmp-dli-lbl': t.cmpDliLbl,
      'txt-cmp-kwh-lbl': t.cmpKwhLbl,
      'txt-cmp-cost-lbl': t.cmpCostLbl,
      'txt-cmp-year-lbl': t.cmpYearLbl,
      'txt-bar-dli-title': t.barDliTitle,
      'txt-bar-cost-title': t.barCostTitle,
      'txt-capex-title': t.capexTitle,
      'txt-capex-hw-lbl': t.capexHwLbl,
      'txt-capex-tco1-lbl': t.capexTco1Lbl,
      'txt-capex-tco3-lbl': t.capexTco3Lbl,
      'txt-ref-title': t.refTitle,
      'txt-ref-1': t.ref1,
      'txt-ref-2': t.ref2,
      'txt-ref-3': t.ref3,
      'txt-ref-note': t.refNote
    };

    Object.keys(textMap).forEach(function (id) {
      var el = document.getElementById(id);
      if (el) {
        el.textContent = textMap[id];
      }
    });

    var f1 = document.getElementById('txt-footer-1');
    var f2 = document.getElementById('txt-footer-2');
    if (f1) f1.innerHTML = t.footer1;
    if (f2) f2.textContent = t.footer2;

    if (document.querySelectorAll) {
      document.querySelectorAll('[data-i18n]').forEach(function (el) {
        var key = el.getAttribute('data-i18n');
        if (t[key]) {
          el.textContent = t[key];
        }
      });

      document.querySelectorAll('[data-currency-unit]').forEach(function (el) {
        el.textContent = '(' + cur.symbol + '/kWh)';
      });

      document.querySelectorAll('[data-currency-price-unit]').forEach(function (el) {
        el.textContent = '(' + cur.symbol + ', ' + t.optionalWord + ')';
      });
    }

    var btnTr = document.getElementById('btn-lang-tr');
    var btnEn = document.getElementById('btn-lang-en');
    if (btnTr) btnTr.classList.toggle('is-active', state.lang === 'tr');
    if (btnEn) btnEn.classList.toggle('is-active', state.lang === 'en');

    var selectCur = document.getElementById('select-currency');
    if (selectCur) {
      selectCur.value = state.currency;
    }

    applyTheme(state.theme);
  }

  function renderScenario(scenario, evaluation) {
    var alertEl = document.getElementById(scenario + '-alert');

    FIELDS.forEach(function (field) {
      var input = getFieldInput(scenario, field);
      var errorEl = getFieldError(scenario, field);
      var errMsg = evaluation.errors[field] || '';

      if (input) {
        input.classList.toggle('is-invalid', Boolean(errMsg));
        input.setAttribute('aria-invalid', errMsg ? 'true' : 'false');
      }
      if (errorEl) {
        errorEl.textContent = errMsg;
      }
    });

    var dliEl = document.getElementById(scenario + '-result-dli');
    var kwEl = document.getElementById(scenario + '-result-totalKw');
    var kwhEl = document.getElementById(scenario + '-result-dailyKwh');
    var costEl = document.getElementById(scenario + '-result-monthlyCost');
    var yearEl = document.getElementById(scenario + '-result-yearlyCost');
    var hwRow = document.getElementById(scenario + '-row-hardware');
    var hwEl = document.getElementById(scenario + '-result-hardwareCost');
    var refBadge = document.getElementById('ref-badge-' + scenario);

    if (!evaluation.valid) {
      alertEl.classList.remove('hidden');
      dliEl.textContent = '—';
      kwEl.textContent = '—';
      kwhEl.textContent = '—';
      costEl.textContent = '—';
      if (yearEl) yearEl.textContent = '—';
      if (hwRow) hwRow.classList.add('hidden');
      if (refBadge) refBadge.textContent = scenario.toUpperCase() + ': —';
      return;
    }

    alertEl.classList.add('hidden');
    var formatted = calc.formatScenarioResults(evaluation.results, {
      lang: state.lang,
      currency: state.currency
    });
    dliEl.textContent = formatted.dli;
    kwEl.textContent = formatted.totalKw;
    kwhEl.textContent = formatted.dailyKwh;
    costEl.textContent = formatted.monthlyCost;
    if (yearEl) yearEl.textContent = formatted.yearlyCost;
    if (refBadge) {
      refBadge.textContent =
        scenario.toUpperCase() + ': ' + calc.formatNumber(evaluation.results.dli, 2, state.lang);
    }

    if (hwRow && hwEl) {
      if (evaluation.results.hasCapex) {
        hwRow.classList.remove('hidden');
        hwEl.textContent = formatted.hardwareCost;
      } else {
        hwRow.classList.add('hidden');
      }
    }
  }

  function setBarWidth(id, value, maxVal) {
    var el = document.getElementById(id);
    if (!el || !el.style) return;
    var pct = maxVal > 0 ? Math.max(2, Math.min(100, (value / maxVal) * 100)) : 0;
    if (value === 0) pct = 0;
    el.style.width = pct.toFixed(1) + '%';
  }

  function renderCapexPanel(cmp, cur) {
    var panel = document.getElementById('capex-panel');
    if (!panel) return;

    if (!cmp.capex || !cmp.capex.available) {
      panel.classList.add('hidden');
      return;
    }

    panel.classList.remove('hidden');
    document.getElementById('cmp-hw-diff').textContent =
      calc.formatSignedNumber(cmp.capex.hardwareDiff, 2, state.lang) + ' ' + cur.symbol;
    document.getElementById('cmp-tco1-diff').textContent =
      calc.formatSignedNumber(cmp.capex.tco1YearDiff, 2, state.lang) + ' ' + cur.symbol;
    document.getElementById('cmp-tco3-diff').textContent =
      calc.formatSignedNumber(cmp.capex.tco3YearDiff, 2, state.lang) + ' ' + cur.symbol;

    var paybackEl = document.getElementById('cmp-payback-note');
    var pb = cmp.capex.payback;
    if (pb.applicable) {
      var monthsStr = calc.formatNumber(pb.months, 1, state.lang);
      paybackEl.textContent =
        state.lang === 'en'
          ? 'At equivalent DLI, Scenario ' +
            pb.lowerOpexScenario +
            ' recovers its higher upfront hardware cost in approximately ' +
            monthsStr +
            ' months (30-day periods) through lower electricity cost.'
          : 'Eşdeğer DLI ile Senaryo ' +
            pb.lowerOpexScenario +
            ', daha yüksek ilk yatırım farkını daha düşük elektrik maliyetiyle yaklaşık ' +
            monthsStr +
            ' ayda (30 günlük dönem) geri öder.';
    } else if (pb.reason === 'different_dli') {
      paybackEl.textContent =
        state.lang === 'en'
          ? 'Simple payback is not shown because Scenario A and Scenario B deliver different DLI.'
          : 'Senaryo A ve Senaryo B farklı DLI sağladığı için basit geri ödeme süresi hesaplanmaz.';
    } else {
      paybackEl.textContent =
        state.lang === 'en'
          ? 'No upfront-vs-electricity payback trade-off between Scenario A and Scenario B.'
          : 'Senaryo A ve Senaryo B arasında ilk yatırım ile elektrik tüketimi arasında geri ödeme dengesi yok.';
    }
  }

  function renderComparison(evalA, evalB) {
    var unavailableEl = document.getElementById('comparison-unavailable');
    var contentEl = document.getElementById('comparison-content');

    if (!evalA.valid || !evalB.valid) {
      unavailableEl.classList.remove('hidden');
      contentEl.classList.add('hidden');
      return;
    }

    unavailableEl.classList.add('hidden');
    contentEl.classList.remove('hidden');

    var t = I18N[state.lang];
    var cur = calc.CURRENCIES[state.currency] || calc.CURRENCIES.KZT;
    var cmp = calc.compareScenarios(evalA.results, evalB.results, evalA, evalB);

    var dliDiffEl = document.getElementById('cmp-dli-diff');
    var dliNoteEl = document.getElementById('cmp-dli-note');
    var kwhDiffEl = document.getElementById('cmp-kwh-diff');
    var kwhNoteEl = document.getElementById('cmp-kwh-note');
    var costDiffEl = document.getElementById('cmp-cost-diff');
    var costNoteEl = document.getElementById('cmp-cost-note');
    var yearDiffEl = document.getElementById('cmp-year-diff');
    var yearNoteEl = document.getElementById('cmp-year-note');
    var bannerEl = document.getElementById('cmp-dli-banner');

    dliDiffEl.textContent = calc.formatSignedNumber(cmp.dliDiff, 2, state.lang) + ' ' + t.unitDli;
    kwhDiffEl.textContent = calc.formatSignedNumber(cmp.dailyKwhDiff, 2, state.lang) + ' ' + t.unitKwh;
    costDiffEl.textContent =
      calc.formatSignedNumber(cmp.monthlyCostDiff, 2, state.lang) + ' ' + cur.symbol + t.unitMonth;
    if (yearDiffEl) {
      yearDiffEl.textContent =
        calc.formatSignedNumber(cmp.yearlyCostDiff, 2, state.lang) + ' ' + cur.symbol + t.unitYear;
    }

    var maxDli = Math.max(evalA.results.dli, evalB.results.dli);
    var maxCost = Math.max(evalA.results.monthlyCost, evalB.results.monthlyCost);
    var fmtA = calc.formatScenarioResults(evalA.results, { lang: state.lang, currency: state.currency });
    var fmtB = calc.formatScenarioResults(evalB.results, { lang: state.lang, currency: state.currency });

    document.getElementById('bar-dli-a-val').textContent = fmtA.dli;
    document.getElementById('bar-dli-b-val').textContent = fmtB.dli;
    document.getElementById('bar-cost-a-val').textContent = fmtA.monthlyCost;
    document.getElementById('bar-cost-b-val').textContent = fmtB.monthlyCost;

    setBarWidth('bar-dli-a', evalA.results.dli, maxDli);
    setBarWidth('bar-dli-b', evalB.results.dli, maxDli);
    setBarWidth('bar-cost-a', evalA.results.monthlyCost, maxCost);
    setBarWidth('bar-cost-b', evalB.results.monthlyCost, maxCost);

    renderCapexPanel(cmp, cur);

    if (state.lang === 'en') {
      dliNoteEl.textContent = cmp.isDliEqual
        ? 'Both scenarios deliver the same DLI.'
        : cmp.dliDiff > 0
          ? 'Scenario B delivers higher DLI.'
          : 'Scenario B delivers lower DLI.';

      kwhNoteEl.textContent =
        Math.abs(cmp.dailyKwhDiff) < 1e-9
          ? 'Daily electricity use is equal.'
          : cmp.dailyKwhDiff < 0
            ? 'Scenario B uses ' + calc.formatNumber(Math.abs(cmp.dailyKwhDiff), 2, 'en') + ' kWh/day less.'
            : 'Scenario B uses ' + calc.formatNumber(cmp.dailyKwhDiff, 2, 'en') + ' kWh/day more.';

      if (Math.abs(cmp.monthlyCostDiff) < 1e-9) {
        costNoteEl.textContent = '30-day estimated cost is equal.';
      } else if (cmp.monthlyCostDiff < 0) {
        costNoteEl.textContent = cmp.isDliEqual
          ? 'At equal DLI, Scenario B costs ' + calc.formatNumber(Math.abs(cmp.monthlyCostDiff), 2, 'en') + ' ' + cur.symbol + ' less per 30 days.'
          : 'Scenario B costs ' + calc.formatNumber(Math.abs(cmp.monthlyCostDiff), 2, 'en') + ' ' + cur.symbol + ' less per 30 days (different DLI).';
      } else {
        costNoteEl.textContent = cmp.isDliEqual
          ? 'At equal DLI, Scenario A costs ' + calc.formatNumber(cmp.monthlyCostDiff, 2, 'en') + ' ' + cur.symbol + ' less per 30 days.'
          : 'Scenario A costs ' + calc.formatNumber(cmp.monthlyCostDiff, 2, 'en') + ' ' + cur.symbol + ' less per 30 days (different DLI).';
      }

      yearNoteEl.textContent = cmp.isDliEqual
        ? 'Annualized estimate (365 days) at equal DLI.'
        : 'Annualized estimate (365 days, different DLI).';
    } else {
      dliNoteEl.textContent = cmp.isDliEqual
        ? 'A ve B aynı günlük ışık miktarını (DLI) sağlıyor.'
        : cmp.dliDiff > 0
          ? 'B senaryosu daha yüksek DLI sağlıyor.'
          : 'B senaryosu daha düşük DLI sağlıyor.';

      kwhNoteEl.textContent =
        Math.abs(cmp.dailyKwhDiff) < 1e-9
          ? 'İki senaryonun günlük elektrik tüketimi eşit.'
          : cmp.dailyKwhDiff < 0
            ? 'B senaryosu günde ' + calc.formatNumber(Math.abs(cmp.dailyKwhDiff), 2, 'tr') + ' kWh daha az tüketiyor.'
            : 'B senaryosu günde ' + calc.formatNumber(cmp.dailyKwhDiff, 2, 'tr') + ' kWh daha fazla tüketiyor.';

      if (Math.abs(cmp.monthlyCostDiff) < 1e-9) {
        costNoteEl.textContent = '30 günlük tahmini elektrik maliyeti eşit.';
      } else if (cmp.monthlyCostDiff < 0) {
        costNoteEl.textContent = cmp.isDliEqual
          ? 'Eşdeğer DLI ile B senaryosu 30 günde ' + calc.formatNumber(Math.abs(cmp.monthlyCostDiff), 2, 'tr') + ' ' + cur.symbol + ' daha düşük maliyetli.'
          : 'B senaryosunun 30 günlük tahmini maliyeti ' + calc.formatNumber(Math.abs(cmp.monthlyCostDiff), 2, 'tr') + ' ' + cur.symbol + ' daha düşük (DLI değerleri farklıdır).';
      } else {
        costNoteEl.textContent = cmp.isDliEqual
          ? 'Eşdeğer DLI ile A senaryosu 30 günde ' + calc.formatNumber(cmp.monthlyCostDiff, 2, 'tr') + ' ' + cur.symbol + ' daha düşük maliyetli.'
          : 'A senaryosunun 30 günlük tahmini maliyeti ' + calc.formatNumber(cmp.monthlyCostDiff, 2, 'tr') + ' ' + cur.symbol + ' daha düşük (DLI değerleri farklıdır).';
      }

      yearNoteEl.textContent = cmp.isDliEqual
        ? 'Eşdeğer DLI ile 365 günlük tahmini fark.'
        : '365 günlük tahmini fark (DLI değerleri farklıdır).';
    }

    bannerEl.classList.remove('banner-warning', 'banner-info');
    if (cmp.isDliEqual) {
      bannerEl.classList.add('banner-info');
      bannerEl.innerHTML =
        state.lang === 'en'
          ? '<strong>Equivalent Daily Light Integral (DLI)</strong>' +
            'Both scenarios deliver ' +
            calc.formatNumber(evalA.results.dli, 2, 'en') +
            ' mol/m²/day. Cost differences reflect equivalent daily light output.'
          : '<strong>Eşdeğer günlük ışık miktarı (DLI)</strong>' +
            'Her iki senaryo da ' +
            calc.formatNumber(evalA.results.dli, 2, 'tr') +
            ' mol/m²/gün DLI sağlıyor. Maliyet farkı eşdeğer günlük ışık miktarı üzerinden karşılaştırılabilir.';
      return;
    }

    bannerEl.classList.add('banner-warning');
    var baseWarning =
      state.lang === 'en'
        ? '<strong>Caution: DLI values differ</strong>' +
          'Scenario A (' +
          calc.formatNumber(evalA.results.dli, 2, 'en') +
          ' mol/m²/day) and Scenario B (' +
          calc.formatNumber(evalB.results.dli, 2, 'en') +
          ' mol/m²/day) do not deliver the same daily light output. Lower electricity cost should not be treated as savings at equivalent lighting.'
        : '<strong>Dikkat: DLI değerleri farklı</strong>' +
          'Senaryo A (' +
          calc.formatNumber(evalA.results.dli, 2, 'tr') +
          ' mol/m²/gün) ve Senaryo B (' +
          calc.formatNumber(evalB.results.dli, 2, 'tr') +
          ' mol/m²/gün) aynı günlük ışık miktarını sağlamıyor. Daha düşük elektrik maliyeti, eşdeğer aydınlatmada tasarruf olarak değerlendirilmemelidir.';

    var proj = cmp.equivalentDliProjection;
    var whatIfHtml = '';
    if (proj && proj.applicable) {
      if (proj.feasible) {
        var reqHrs = calc.formatNumber(proj.requiredHoursForB, 2, state.lang);
        var projCost = calc.formatNumber(proj.projectedMonthlyCost, 2, state.lang) + ' ' + cur.symbol + t.unitMonth;
        var projDiff = calc.formatSignedNumber(proj.projectedMonthlyCostDiff, 2, state.lang) + ' ' + cur.symbol + t.unitMonth;
        whatIfHtml =
          state.lang === 'en'
            ? '<div class="whatif-box"><strong>Equivalent-DLI reference:</strong> To match Scenario A\'s DLI (' +
              calc.formatNumber(proj.targetDli, 2, 'en') +
              ' mol/m²/day), Scenario B would need <strong>' +
              reqHrs +
              ' h/day</strong>, resulting in an estimated 30-day cost of <strong>' +
              projCost +
              '</strong> (' +
              projDiff +
              ' vs A).</div>'
            : '<div class="whatif-box"><strong>Eşdeğer DLI referansı:</strong> Senaryo B\'nin, Senaryo A\'nın DLI değerine (' +
              calc.formatNumber(proj.targetDli, 2, 'tr') +
              ' mol/m²/gün) ulaşması için günde <strong>' +
              reqHrs +
              ' saat</strong> çalışması gerekir; bu durumda 30 günlük tahmini maliyeti <strong>' +
              projCost +
              '</strong> olur (A\'ya göre ' +
              projDiff +
              ').</div>';
      } else if (proj.reason === 'exceeds_24h') {
        var overHrs = calc.formatNumber(proj.requiredHoursForB, 2, state.lang);
        whatIfHtml =
          state.lang === 'en'
            ? '<div class="whatif-box"><strong>Equivalent-DLI reference:</strong> Matching Scenario A\'s DLI with Scenario B\'s PPFD would require <strong>' +
              overHrs +
              ' h/day</strong> (&gt;24 h/day), which is not achievable within a 24-hour day.</div>'
            : '<div class="whatif-box"><strong>Eşdeğer DLI referansı:</strong> Senaryo B\'nin PPFD değeriyle Senaryo A\'nın DLI\'sına ulaşmak için günde <strong>' +
              overHrs +
              ' saat</strong> gerekir (&gt;24 saat); bu 24 saatlik günde mümkün değildir.</div>';
      }
    }

    bannerEl.innerHTML = baseWarning + whatIfHtml;
  }

  function updateAll() {
    var evalA = calc.evaluateScenario(readScenarioInputs('a'), state.lang);
    var evalB = calc.evaluateScenario(readScenarioInputs('b'), state.lang);
    renderScenario('a', evalA);
    renderScenario('b', evalB);
    renderComparison(evalA, evalB);
  }

  function loadSampleData() {
    setScenarioInputs('a', SAMPLE_DATA.a);
    setScenarioInputs('b', SAMPLE_DATA.b);
    updateAll();
  }

  function swapAB() {
    var aData = readScenarioInputs('a');
    var bData = readScenarioInputs('b');
    setScenarioInputs('a', bData);
    setScenarioInputs('b', aData);
    updateAll();
  }

  function copyAToB() {
    setScenarioInputs('b', readScenarioInputs('a'));
    updateAll();
  }

  function clearAll() {
    setScenarioInputs('a', {});
    setScenarioInputs('b', {});
    updateAll();
  }

  function exportCsv() {
    var t = I18N[state.lang];
    var evalA = calc.evaluateScenario(readScenarioInputs('a'), state.lang);
    var evalB = calc.evaluateScenario(readScenarioInputs('b'), state.lang);
    var csv = calc.generateComparisonCsv(evalA, evalB, {
      lang: state.lang,
      currency: state.currency
    });

    if (!csv) {
      showFeedback(t.csvInvalid);
      return;
    }

    if (typeof Blob !== 'undefined' && typeof URL !== 'undefined' && URL.createObjectURL && document.createElement) {
      var blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      var url = URL.createObjectURL(blob);
      var link = document.createElement('a');
      link.setAttribute('href', url);
      link.setAttribute('download', 'grow-light-comparison.csv');
      if (document.body && document.body.appendChild) {
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      }
      URL.revokeObjectURL(url);
    }
    showFeedback(t.csvExported);
  }

  function copyShareLink() {
    var query = calc.serializeStateToQuery({
      lang: state.lang,
      currency: state.currency,
      a: readScenarioInputs('a'),
      b: readScenarioInputs('b')
    });
    var baseUrl = window.location ? window.location.href.split('?')[0] : '';
    var shareUrl = query ? baseUrl + '?' + query : baseUrl;

    if (window.history && window.history.replaceState && window.location && window.location.protocol !== 'file:') {
      try {
        window.history.replaceState(null, '', query ? '?' + query : baseUrl);
      } catch (e) {
        // Ignore history restrictions
      }
    }

    var t = I18N[state.lang];
    if (navigator && navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(shareUrl).then(
        function () {
          showFeedback(t.copied);
        },
        function () {
          showFeedback(t.copyFailed);
        }
      );
    } else {
      showFeedback(t.copyFailed);
    }
  }

  function init() {
    var savedLang = safeStorageGet('glc_lang');
    var savedCur = safeStorageGet('glc_currency');
    var savedTheme = safeStorageGet('glc_theme');

    if (savedLang === 'tr' || savedLang === 'en') state.lang = savedLang;
    if (savedCur && calc.CURRENCIES[savedCur]) state.currency = savedCur;
    if (savedTheme === 'dark' || savedTheme === 'light') state.theme = savedTheme;

    var urlState =
      window.location && window.location.search
        ? calc.parseStateFromQuery(window.location.search)
        : null;

    if (urlState) {
      if (urlState.lang) state.lang = urlState.lang;
      if (urlState.currency) state.currency = urlState.currency;
    }

    ['a', 'b'].forEach(function (scenario) {
      FIELDS.forEach(function (field) {
        var input = getFieldInput(scenario, field);
        if (input) {
          input.addEventListener('input', updateAll);
        }
      });
    });

    document.getElementById('btn-load-sample').addEventListener('click', loadSampleData);
    document.getElementById('btn-swap-ab').addEventListener('click', swapAB);
    document.getElementById('btn-copy-ab').addEventListener('click', copyAToB);
    document.getElementById('btn-export-csv').addEventListener('click', exportCsv);
    document.getElementById('btn-share').addEventListener('click', copyShareLink);
    document.getElementById('btn-print').addEventListener('click', function () {
      if (typeof window.print === 'function') {
        window.print();
      }
    });
    document.getElementById('btn-clear').addEventListener('click', clearAll);

    document.getElementById('btn-lang-tr').addEventListener('click', function () {
      state.lang = 'tr';
      safeStorageSet('glc_lang', 'tr');
      applyLanguageAndCurrency();
      updateAll();
    });
    document.getElementById('btn-lang-en').addEventListener('click', function () {
      state.lang = 'en';
      safeStorageSet('glc_lang', 'en');
      applyLanguageAndCurrency();
      updateAll();
    });

    document.getElementById('select-currency').addEventListener('change', function (ev) {
      var val = ev && ev.target ? ev.target.value : 'KZT';
      if (calc.CURRENCIES[val]) {
        state.currency = val;
        safeStorageSet('glc_currency', val);
        applyLanguageAndCurrency();
        updateAll();
      }
    });

    document.getElementById('btn-theme').addEventListener('click', function () {
      applyTheme(state.theme === 'dark' ? 'light' : 'dark');
    });

    applyLanguageAndCurrency();

    if (urlState) {
      setScenarioInputs('a', urlState.a);
      setScenarioInputs('b', urlState.b);
      updateAll();
    } else {
      loadSampleData();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
