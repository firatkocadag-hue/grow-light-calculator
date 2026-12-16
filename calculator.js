(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.GrowLightCalculator = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var SECONDS_PER_HOUR = 3600;
  var MICROMOL_PER_MOL = 1000000;
  var WATTS_PER_KW = 1000;
  var DAYS_PER_MONTH = 30;
  var DAYS_PER_YEAR = 365;
  var DLI_EPSILON = 1e-9;

  var CURRENCIES = {
    KZT: { code: 'KZT', symbol: '₸', labelTr: '₸ (Tenge)', labelEn: '₸ (KZT)' },
    TRY: { code: 'TRY', symbol: '₺', labelTr: '₺ (TL)', labelEn: '₺ (TRY)' },
    USD: { code: 'USD', symbol: '$', labelTr: '$ (USD)', labelEn: '$ (USD)' },
    EUR: { code: 'EUR', symbol: '€', labelTr: '€ (EUR)', labelEn: '€ (EUR)' }
  };

  var ERROR_MESSAGES = {
    tr: {
      empty: 'Boş bırakılamaz.',
      invalid: 'Geçerli bir sayı girin.',
      negative: 'Negatif değer girilemez.',
      integer: 'Tam sayı olmalıdır.',
      maxHours: '0 ile 24 arasında olmalıdır.'
    },
    en: {
      empty: 'Required field.',
      invalid: 'Enter a valid number.',
      negative: 'Negative values are not allowed.',
      integer: 'Must be a whole number.',
      maxHours: 'Must be between 0 and 24.'
    }
  };

  var FIELD_CONFIG = {
    ppfd: {
      required: true,
      integerOnly: false,
      min: 0,
      max: null
    },
    hours: {
      required: true,
      integerOnly: false,
      min: 0,
      max: 24
    },
    fixtureCount: {
      required: true,
      integerOnly: true,
      min: 0,
      max: null
    },
    wattsPerFixture: {
      required: true,
      integerOnly: false,
      min: 0,
      max: null
    },
    tariff: {
      required: true,
      integerOnly: false,
      min: 0,
      max: null
    },
    unitPrice: {
      required: false,
      integerOnly: false,
      min: 0,
      max: null
    }
  };

  var NUMBER_PATTERN = /^[+-]?(?:\d+(?:[.,]\d+)?|[.,]\d+)$/;

  function getLang(lang) {
    return lang === 'en' ? 'en' : 'tr';
  }

  function getLocale(lang) {
    return getLang(lang) === 'en' ? 'en-US' : 'tr-TR';
  }

  function getCurrency(code) {
    return CURRENCIES[code] || CURRENCIES.KZT;
  }

  function parseNumericInput(rawValue, options, lang) {
    var opts = options || {};
    var msgs = ERROR_MESSAGES[getLang(lang)];
    var isRequired = opts.required !== false;

    if (rawValue === null || rawValue === undefined) {
      if (!isRequired) {
        return { valid: true, value: null, errorCode: null, error: null };
      }
      return { valid: false, value: null, errorCode: 'empty', error: msgs.empty };
    }

    var text = String(rawValue).trim();
    if (text === '') {
      if (!isRequired) {
        return { valid: true, value: null, errorCode: null, error: null };
      }
      return { valid: false, value: null, errorCode: 'empty', error: msgs.empty };
    }

    if (!NUMBER_PATTERN.test(text)) {
      return { valid: false, value: null, errorCode: 'invalid', error: msgs.invalid };
    }

    var normalized = text.replace(',', '.');
    var parsed = Number(normalized);

    if (!Number.isFinite(parsed)) {
      return { valid: false, value: null, errorCode: 'invalid', error: msgs.invalid };
    }

    if (parsed < 0) {
      return { valid: false, value: null, errorCode: 'negative', error: msgs.negative };
    }

    if (opts.integerOnly && !Number.isInteger(parsed)) {
      return { valid: false, value: null, errorCode: 'integer', error: msgs.integer };
    }

    if (typeof opts.max === 'number' && parsed > opts.max) {
      return { valid: false, value: null, errorCode: 'maxHours', error: msgs.maxHours };
    }

    return { valid: true, value: parsed, errorCode: null, error: null };
  }

  function validateScenarioInputs(rawInputs, lang) {
    var errors = {};
    var errorCodes = {};
    var values = {};
    var isValid = true;

    Object.keys(FIELD_CONFIG).forEach(function (field) {
      var result = parseNumericInput(
        rawInputs ? rawInputs[field] : '',
        FIELD_CONFIG[field],
        lang
      );
      if (!result.valid) {
        errors[field] = result.error;
        errorCodes[field] = result.errorCode;
        isValid = false;
      } else {
        values[field] = result.value;
      }
    });

    return {
      valid: isValid,
      values: isValid ? values : null,
      errors: errors,
      errorCodes: errorCodes
    };
  }

  function calculateScenario(inputs) {
    var dli = (inputs.ppfd * inputs.hours * SECONDS_PER_HOUR) / MICROMOL_PER_MOL;
    var totalKw = (inputs.fixtureCount * inputs.wattsPerFixture) / WATTS_PER_KW;
    var dailyKwh = totalKw * inputs.hours;
    var monthlyCost = dailyKwh * DAYS_PER_MONTH * inputs.tariff;
    var yearlyCost = dailyKwh * DAYS_PER_YEAR * inputs.tariff;

    var hasCapex = typeof inputs.unitPrice === 'number' && Number.isFinite(inputs.unitPrice);
    var hardwareCost = hasCapex ? inputs.fixtureCount * inputs.unitPrice : null;
    var tco1Year = hasCapex ? hardwareCost + yearlyCost : null;
    var tco3Year = hasCapex ? hardwareCost + yearlyCost * 3 : null;

    return {
      dli: dli,
      totalKw: totalKw,
      dailyKwh: dailyKwh,
      monthlyCost: monthlyCost,
      yearlyCost: yearlyCost,
      hasCapex: hasCapex,
      hardwareCost: hardwareCost,
      tco1Year: tco1Year,
      tco3Year: tco3Year
    };
  }

  function evaluateScenario(rawInputs, lang) {
    var validation = validateScenarioInputs(rawInputs, lang);
    if (!validation.valid) {
      return {
        valid: false,
        errors: validation.errors,
        errorCodes: validation.errorCodes,
        inputs: null,
        results: null
      };
    }

    return {
      valid: true,
      errors: {},
      errorCodes: {},
      inputs: validation.values,
      results: calculateScenario(validation.values)
    };
  }

  function calculateEquivalentDliProjection(evalA, evalB) {
    if (!evalA || !evalB || !evalA.valid || !evalB.valid) {
      return null;
    }

    var dliA = evalA.results.dli;
    var dliB = evalB.results.dli;

    if (Math.abs(dliB - dliA) < DLI_EPSILON) {
      return { applicable: false, reason: 'equal_dli' };
    }

    if (dliA <= 0 || evalB.inputs.ppfd <= 0) {
      return { applicable: false, reason: 'zero_ppfd_or_dli' };
    }

    var requiredHoursForB = (dliA * MICROMOL_PER_MOL) / (evalB.inputs.ppfd * SECONDS_PER_HOUR);
    var feasible = requiredHoursForB <= 24 + DLI_EPSILON;

    if (!feasible) {
      return {
        applicable: true,
        feasible: false,
        reason: 'exceeds_24h',
        targetDli: dliA,
        requiredHoursForB: requiredHoursForB
      };
    }

    var projectedDailyKwh = evalB.results.totalKw * requiredHoursForB;
    var projectedMonthlyCost = projectedDailyKwh * DAYS_PER_MONTH * evalB.inputs.tariff;
    var projectedMonthlyCostDiff = projectedMonthlyCost - evalA.results.monthlyCost;

    return {
      applicable: true,
      feasible: true,
      reason: null,
      targetDli: dliA,
      requiredHoursForB: requiredHoursForB,
      projectedDailyKwh: projectedDailyKwh,
      projectedMonthlyCost: projectedMonthlyCost,
      projectedMonthlyCostDiff: projectedMonthlyCostDiff
    };
  }

  function calculateCapexComparison(resultA, resultB, isDliEqual) {
    if (!resultA.hasCapex || !resultB.hasCapex) {
      return { available: false };
    }

    var hardwareDiff = resultB.hardwareCost - resultA.hardwareCost;
    var tco1YearDiff = resultB.tco1Year - resultA.tco1Year;
    var tco3YearDiff = resultB.tco3Year - resultA.tco3Year;
    var monthlyCostDiff = resultB.monthlyCost - resultA.monthlyCost;

    var payback = { applicable: false, reason: 'no_tradeoff', months: null, lowerOpexScenario: null };

    if (!isDliEqual) {
      payback = { applicable: false, reason: 'different_dli', months: null, lowerOpexScenario: null };
    } else if (hardwareDiff > DLI_EPSILON && monthlyCostDiff < -DLI_EPSILON) {
      payback = {
        applicable: true,
        reason: null,
        months: hardwareDiff / Math.abs(monthlyCostDiff),
        lowerOpexScenario: 'B'
      };
    } else if (hardwareDiff < -DLI_EPSILON && monthlyCostDiff > DLI_EPSILON) {
      payback = {
        applicable: true,
        reason: null,
        months: Math.abs(hardwareDiff) / monthlyCostDiff,
        lowerOpexScenario: 'A'
      };
    }

    return {
      available: true,
      hardwareDiff: hardwareDiff,
      tco1YearDiff: tco1YearDiff,
      tco3YearDiff: tco3YearDiff,
      payback: payback
    };
  }

  function compareScenarios(resultA, resultB, evalA, evalB) {
    var dliDiff = resultB.dli - resultA.dli;
    var dailyKwhDiff = resultB.dailyKwh - resultA.dailyKwh;
    var monthlyCostDiff = resultB.monthlyCost - resultA.monthlyCost;
    var yearlyCostDiff = resultB.yearlyCost - resultA.yearlyCost;
    var isDliEqual = Math.abs(dliDiff) < DLI_EPSILON;

    return {
      dliDiff: dliDiff,
      dailyKwhDiff: dailyKwhDiff,
      monthlyCostDiff: monthlyCostDiff,
      yearlyCostDiff: yearlyCostDiff,
      isDliEqual: isDliEqual,
      equivalentDliProjection:
        evalA && evalB ? calculateEquivalentDliProjection(evalA, evalB) : null,
      capex: calculateCapexComparison(resultA, resultB, isDliEqual)
    };
  }

  function normalizeZero(value, maxFractionDigits) {
    var factor = Math.pow(10, maxFractionDigits);
    var rounded = Math.round(value * factor) / factor;
    return Object.is(rounded, -0) || rounded === 0 ? 0 : value;
  }

  function formatNumber(value, maxFractionDigits, lang) {
    var safeValue = normalizeZero(value, maxFractionDigits);
    return new Intl.NumberFormat(getLocale(lang), {
      minimumFractionDigits: 0,
      maximumFractionDigits: maxFractionDigits
    }).format(safeValue);
  }

  function formatSignedNumber(value, maxFractionDigits, lang) {
    var safeValue = normalizeZero(value, maxFractionDigits);
    var formatted = formatNumber(Math.abs(safeValue), maxFractionDigits, lang);
    if (safeValue > 0) {
      return '+' + formatted;
    }
    if (safeValue < 0) {
      return '−' + formatted;
    }
    return '0';
  }

  function formatScenarioResults(results, options) {
    var opts = options || {};
    var lang = getLang(opts.lang);
    var currency = getCurrency(opts.currency);
    var unitDli = lang === 'en' ? 'mol/m²/day' : 'mol/m²/gün';
    var unitKwh = lang === 'en' ? 'kWh/day' : 'kWh/gün';
    var unitMonth = lang === 'en' ? '/30 days' : '/30 gün';
    var unitYear = lang === 'en' ? '/yr' : '/yıl';

    return {
      dli: formatNumber(results.dli, 2, lang) + ' ' + unitDli,
      totalKw: formatNumber(results.totalKw, 3, lang) + ' kW',
      dailyKwh: formatNumber(results.dailyKwh, 2, lang) + ' ' + unitKwh,
      monthlyCost: formatNumber(results.monthlyCost, 2, lang) + ' ' + currency.symbol + unitMonth,
      yearlyCost: formatNumber(results.yearlyCost, 2, lang) + ' ' + currency.symbol + unitYear,
      hardwareCost: results.hasCapex
        ? formatNumber(results.hardwareCost, 2, lang) + ' ' + currency.symbol
        : '—',
      tco1Year: results.hasCapex
        ? formatNumber(results.tco1Year, 2, lang) + ' ' + currency.symbol
        : '—',
      tco3Year: results.hasCapex
        ? formatNumber(results.tco3Year, 2, lang) + ' ' + currency.symbol
        : '—'
    };
  }

  function csvEscape(cell) {
    var str = cell === null || cell === undefined ? '' : String(cell);
    if (/[",\r\n]/.test(str)) {
      return '"' + str.replace(/"/g, '""') + '"';
    }
    return str;
  }

  function generateComparisonCsv(evalA, evalB, options) {
    if (!evalA || !evalB || !evalA.valid || !evalB.valid) {
      return null;
    }

    var opts = options || {};
    var lang = getLang(opts.lang);
    var cur = getCurrency(opts.currency);
    var cmp = compareScenarios(evalA.results, evalB.results, evalA, evalB);

    var rows = [];
    if (lang === 'en') {
      rows.push(['Metric', 'Unit', 'Scenario A', 'Scenario B', 'Difference (B - A)']);
      rows.push(['Average PPFD', 'umol/m2/s', evalA.inputs.ppfd, evalB.inputs.ppfd, evalB.inputs.ppfd - evalA.inputs.ppfd]);
      rows.push(['Daily photoperiod', 'h/day', evalA.inputs.hours, evalB.inputs.hours, evalB.inputs.hours - evalA.inputs.hours]);
      rows.push(['Fixture count', 'units', evalA.inputs.fixtureCount, evalB.inputs.fixtureCount, evalB.inputs.fixtureCount - evalA.inputs.fixtureCount]);
      rows.push(['AC input power per fixture', 'W', evalA.inputs.wattsPerFixture, evalB.inputs.wattsPerFixture, evalB.inputs.wattsPerFixture - evalA.inputs.wattsPerFixture]);
      rows.push(['Electricity tariff', cur.code + '/kWh', evalA.inputs.tariff, evalB.inputs.tariff, evalB.inputs.tariff - evalA.inputs.tariff]);
      rows.push(['DLI', 'mol/m2/day', evalA.results.dli, evalB.results.dli, cmp.dliDiff]);
      rows.push(['Total input power', 'kW', evalA.results.totalKw, evalB.results.totalKw, evalB.results.totalKw - evalA.results.totalKw]);
      rows.push(['Daily electricity consumption', 'kWh/day', evalA.results.dailyKwh, evalB.results.dailyKwh, cmp.dailyKwhDiff]);
      rows.push(['30-day estimated electricity cost', cur.code, evalA.results.monthlyCost, evalB.results.monthlyCost, cmp.monthlyCostDiff]);
      rows.push(['365-day estimated electricity cost', cur.code, evalA.results.yearlyCost, evalB.results.yearlyCost, cmp.yearlyCostDiff]);
      if (cmp.capex.available) {
        rows.push(['Hardware cost (CapEx)', cur.code, evalA.results.hardwareCost, evalB.results.hardwareCost, cmp.capex.hardwareDiff]);
        rows.push(['1-year TCO (Hardware + Electricity)', cur.code, evalA.results.tco1Year, evalB.results.tco1Year, cmp.capex.tco1YearDiff]);
        rows.push(['3-year TCO (Hardware + Electricity)', cur.code, evalA.results.tco3Year, evalB.results.tco3Year, cmp.capex.tco3YearDiff]);
      }
      rows.push(['DLI Equivalent?', '', cmp.isDliEqual ? 'Yes' : 'No (do not treat lower cost as equivalent-light savings)', '', '']);
    } else {
      rows.push(['Metrik', 'Birim', 'Senaryo A', 'Senaryo B', 'Fark (B - A)']);
      rows.push(['Ortalama PPFD', 'umol/m2/s', evalA.inputs.ppfd, evalB.inputs.ppfd, evalB.inputs.ppfd - evalA.inputs.ppfd]);
      rows.push(['Gunluk isik suresi', 'saat/gun', evalA.inputs.hours, evalB.inputs.hours, evalB.inputs.hours - evalA.inputs.hours]);
      rows.push(['Armatur adedi', 'adet', evalA.inputs.fixtureCount, evalB.inputs.fixtureCount, evalB.inputs.fixtureCount - evalA.inputs.fixtureCount]);
      rows.push(['Armatur basina AC guc', 'W', evalA.inputs.wattsPerFixture, evalB.inputs.wattsPerFixture, evalB.inputs.wattsPerFixture - evalA.inputs.wattsPerFixture]);
      rows.push(['Elektrik tarifesi', cur.code + '/kWh', evalA.inputs.tariff, evalB.inputs.tariff, evalB.inputs.tariff - evalA.inputs.tariff]);
      rows.push(['DLI', 'mol/m2/gun', evalA.results.dli, evalB.results.dli, cmp.dliDiff]);
      rows.push(['Toplam giris gucu', 'kW', evalA.results.totalKw, evalB.results.totalKw, evalB.results.totalKw - evalA.results.totalKw]);
      rows.push(['Gunluk elektrik tuketimi', 'kWh/gun', evalA.results.dailyKwh, evalB.results.dailyKwh, cmp.dailyKwhDiff]);
      rows.push(['30 gunluk tahmini elektrik maliyeti', cur.code, evalA.results.monthlyCost, evalB.results.monthlyCost, cmp.monthlyCostDiff]);
      rows.push(['365 gunluk tahmini elektrik maliyeti', cur.code, evalA.results.yearlyCost, evalB.results.yearlyCost, cmp.yearlyCostDiff]);
      if (cmp.capex.available) {
        rows.push(['Armatur yatirim maliyeti (CapEx)', cur.code, evalA.results.hardwareCost, evalB.results.hardwareCost, cmp.capex.hardwareDiff]);
        rows.push(['1 yillik toplam maliyet (TCO)', cur.code, evalA.results.tco1Year, evalB.results.tco1Year, cmp.capex.tco1YearDiff]);
        rows.push(['3 yillik toplam maliyet (TCO)', cur.code, evalA.results.tco3Year, evalB.results.tco3Year, cmp.capex.tco3YearDiff]);
      }
      rows.push(['DLI Esdeger mi?', '', cmp.isDliEqual ? 'Evet' : 'Hayir (dusuk maliyet esdeger aydinlatmada tasarruf degildir)', '', '']);
    }

    return '\uFEFF' + rows.map(function (r) {
      return r.map(csvEscape).join(',');
    }).join('\r\n');
  }

  function serializeStateToQuery(state) {
    var params = new URLSearchParams();
    if (state.lang && (state.lang === 'tr' || state.lang === 'en')) {
      params.set('lang', state.lang);
    }
    if (state.currency && CURRENCIES[state.currency]) {
      params.set('cur', state.currency);
    }
    ['a', 'b'].forEach(function (scenario) {
      var data = state[scenario] || {};
      Object.keys(FIELD_CONFIG).forEach(function (field) {
        if (data[field] !== undefined && String(data[field]).trim() !== '') {
          params.set(scenario + '_' + field, String(data[field]).trim());
        }
      });
    });
    return params.toString();
  }

  function parseStateFromQuery(queryString) {
    if (!queryString) {
      return null;
    }
    var params = new URLSearchParams(queryString.replace(/^\?/, ''));
    var hasScenarioData = false;
    var state = { a: {}, b: {} };

    var lang = params.get('lang');
    if (lang === 'tr' || lang === 'en') {
      state.lang = lang;
    }
    var cur = params.get('cur');
    if (cur && CURRENCIES[cur]) {
      state.currency = cur;
    }

    ['a', 'b'].forEach(function (scenario) {
      Object.keys(FIELD_CONFIG).forEach(function (field) {
        var val = params.get(scenario + '_' + field);
        if (val !== null) {
          state[scenario][field] = val;
          hasScenarioData = true;
        }
      });
    });

    return hasScenarioData ? state : null;
  }

  return {
    CURRENCIES: CURRENCIES,
    FIELD_CONFIG: FIELD_CONFIG,
    parseNumericInput: parseNumericInput,
    validateScenarioInputs: validateScenarioInputs,
    calculateScenario: calculateScenario,
    evaluateScenario: evaluateScenario,
    calculateEquivalentDliProjection: calculateEquivalentDliProjection,
    calculateCapexComparison: calculateCapexComparison,
    compareScenarios: compareScenarios,
    formatNumber: formatNumber,
    formatSignedNumber: formatSignedNumber,
    formatScenarioResults: formatScenarioResults,
    generateComparisonCsv: generateComparisonCsv,
    serializeStateToQuery: serializeStateToQuery,
    parseStateFromQuery: parseStateFromQuery
  };
});
