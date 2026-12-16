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
      integerOnly: false,
      min: 0,
      max: null
    },
    hours: {
      integerOnly: false,
      min: 0,
      max: 24
    },
    fixtureCount: {
      integerOnly: true,
      min: 0,
      max: null
    },
    wattsPerFixture: {
      integerOnly: false,
      min: 0,
      max: null
    },
    tariff: {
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

    if (rawValue === null || rawValue === undefined) {
      return { valid: false, value: null, errorCode: 'empty', error: msgs.empty };
    }

    var text = String(rawValue).trim();
    if (text === '') {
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

    return {
      dli: dli,
      totalKw: totalKw,
      dailyKwh: dailyKwh,
      monthlyCost: monthlyCost,
      yearlyCost: yearlyCost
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
        evalA && evalB ? calculateEquivalentDliProjection(evalA, evalB) : null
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
      yearlyCost: formatNumber(results.yearlyCost, 2, lang) + ' ' + currency.symbol + unitYear
    };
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
    compareScenarios: compareScenarios,
    formatNumber: formatNumber,
    formatSignedNumber: formatSignedNumber,
    formatScenarioResults: formatScenarioResults,
    serializeStateToQuery: serializeStateToQuery,
    parseStateFromQuery: parseStateFromQuery
  };
});
