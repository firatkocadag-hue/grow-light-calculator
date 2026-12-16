(function () {
  'use strict';

  var calc = window.GrowLightCalculator;
  var FIELDS = ['ppfd', 'hours', 'fixtureCount', 'wattsPerFixture', 'tariff'];

  var SAMPLE_DATA = {
    a: {
      ppfd: '200',
      hours: '16',
      fixtureCount: '55',
      wattsPerFixture: '25',
      tariff: '52'
    },
    b: {
      ppfd: '180',
      hours: '16',
      fixtureCount: '48',
      wattsPerFixture: '24',
      tariff: '52'
    }
  };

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

    if (!evaluation.valid) {
      alertEl.classList.remove('hidden');
      dliEl.textContent = '—';
      kwEl.textContent = '—';
      kwhEl.textContent = '—';
      costEl.textContent = '—';
      return;
    }

    alertEl.classList.add('hidden');
    var formatted = calc.formatScenarioResults(evaluation.results);
    dliEl.textContent = formatted.dli;
    kwEl.textContent = formatted.totalKw;
    kwhEl.textContent = formatted.dailyKwh;
    costEl.textContent = formatted.monthlyCost;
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

    var cmp = calc.compareScenarios(evalA.results, evalB.results);

    var dliDiffEl = document.getElementById('cmp-dli-diff');
    var dliNoteEl = document.getElementById('cmp-dli-note');
    var kwhDiffEl = document.getElementById('cmp-kwh-diff');
    var kwhNoteEl = document.getElementById('cmp-kwh-note');
    var costDiffEl = document.getElementById('cmp-cost-diff');
    var costNoteEl = document.getElementById('cmp-cost-note');
    var bannerEl = document.getElementById('cmp-dli-banner');

    dliDiffEl.textContent = calc.formatSignedNumber(cmp.dliDiff, 2) + ' mol/m²/gün';
    kwhDiffEl.textContent = calc.formatSignedNumber(cmp.dailyKwhDiff, 2) + ' kWh/gün';
    costDiffEl.textContent = calc.formatSignedNumber(cmp.monthlyCostDiff, 2) + ' ₸/30 gün';

    if (cmp.isDliEqual) {
      dliNoteEl.textContent = 'A ve B aynı günlük ışık miktarını (DLI) sağlıyor.';
    } else if (cmp.dliDiff > 0) {
      dliNoteEl.textContent = 'B senaryosu daha yüksek DLI sağlıyor.';
    } else {
      dliNoteEl.textContent = 'B senaryosu daha düşük DLI sağlıyor.';
    }

    if (Math.abs(cmp.dailyKwhDiff) < 1e-9) {
      kwhNoteEl.textContent = 'İki senaryonun günlük elektrik tüketimi eşit.';
    } else if (cmp.dailyKwhDiff < 0) {
      kwhNoteEl.textContent =
        'B senaryosu günde ' +
        calc.formatNumber(Math.abs(cmp.dailyKwhDiff), 2) +
        ' kWh daha az tüketiyor.';
    } else {
      kwhNoteEl.textContent =
        'B senaryosu günde ' +
        calc.formatNumber(cmp.dailyKwhDiff, 2) +
        ' kWh daha fazla tüketiyor.';
    }

    if (Math.abs(cmp.monthlyCostDiff) < 1e-9) {
      costNoteEl.textContent = '30 günlük tahmini elektrik maliyeti eşit.';
    } else if (cmp.monthlyCostDiff < 0) {
      costNoteEl.textContent = cmp.isDliEqual
        ? 'Eşdeğer DLI ile B senaryosu 30 günde ' +
          calc.formatNumber(Math.abs(cmp.monthlyCostDiff), 2) +
          ' ₸ daha düşük maliyetli.'
        : 'B senaryosunun 30 günlük tahmini maliyeti ' +
          calc.formatNumber(Math.abs(cmp.monthlyCostDiff), 2) +
          ' ₸ daha düşük (DLI değerleri farklıdır).';
    } else {
      costNoteEl.textContent = cmp.isDliEqual
        ? 'Eşdeğer DLI ile A senaryosu 30 günde ' +
          calc.formatNumber(cmp.monthlyCostDiff, 2) +
          ' ₸ daha düşük maliyetli.'
        : 'A senaryosunun 30 günlük tahmini maliyeti ' +
          calc.formatNumber(cmp.monthlyCostDiff, 2) +
          ' ₸ daha düşük (DLI değerleri farklıdır).';
    }

    bannerEl.classList.remove('banner-warning', 'banner-info');
    if (cmp.isDliEqual) {
      bannerEl.classList.add('banner-info');
      bannerEl.innerHTML =
        '<strong>Eşdeğer günlük ışık miktarı (DLI)</strong>' +
        'Her iki senaryo da ' +
        calc.formatNumber(evalA.results.dli, 2) +
        ' mol/m²/gün DLI sağlıyor. Maliyet farkı eşdeğer günlük ışık miktarı üzerinden karşılaştırılabilir.';
    } else {
      bannerEl.classList.add('banner-warning');
      bannerEl.innerHTML =
        '<strong>Dikkat: DLI değerleri farklı</strong>' +
        'Senaryo A (' +
        calc.formatNumber(evalA.results.dli, 2) +
        ' mol/m²/gün) ve Senaryo B (' +
        calc.formatNumber(evalB.results.dli, 2) +
        ' mol/m²/gün) aynı günlük ışık miktarını sağlamıyor. Daha düşük elektrik maliyeti, eşdeğer aydınlatmada tasarruf olarak değerlendirilmemelidir.';
    }
  }

  function updateAll() {
    var evalA = calc.evaluateScenario(readScenarioInputs('a'));
    var evalB = calc.evaluateScenario(readScenarioInputs('b'));
    renderScenario('a', evalA);
    renderScenario('b', evalB);
    renderComparison(evalA, evalB);
  }

  function loadSampleData() {
    setScenarioInputs('a', SAMPLE_DATA.a);
    setScenarioInputs('b', SAMPLE_DATA.b);
    updateAll();
  }

  function clearAll() {
    setScenarioInputs('a', {});
    setScenarioInputs('b', {});
    updateAll();
  }

  function init() {
    ['a', 'b'].forEach(function (scenario) {
      FIELDS.forEach(function (field) {
        var input = getFieldInput(scenario, field);
        if (input) {
          input.addEventListener('input', updateAll);
        }
      });
    });

    document.getElementById('btn-load-sample').addEventListener('click', loadSampleData);
    document.getElementById('btn-clear').addEventListener('click', clearAll);

    loadSampleData();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
