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
  var DLI_EPSILON = 1e-9;

  var FIELD_CONFIG = {
    ppfd: {
      label: 'Ortalama PPFD',
      integerOnly: false,
      min: 0,
      max: null
    },
    hours: {
      label: 'Günlük ışık süresi',
      integerOnly: false,
      min: 0,
      max: 24
    },
    fixtureCount: {
      label: 'Armatür adedi',
      integerOnly: true,
      min: 0,
      max: null
    },
    wattsPerFixture: {
      label: 'Armatür başına AC giriş gücü',
      integerOnly: false,
      min: 0,
      max: null
    },
    tariff: {
      label: 'Elektrik tarifesi',
      integerOnly: false,
      min: 0,
      max: null
    }
  };

  var NUMBER_PATTERN = /^[+-]?(?:\d+(?:[.,]\d+)?|[.,]\d+)$/;

  function parseNumericInput(rawValue, options) {
    var opts = options || {};
    if (rawValue === null || rawValue === undefined) {
      return { valid: false, value: null, error: 'Boş bırakılamaz.' };
    }

    var text = String(rawValue).trim();
    if (text === '') {
      return { valid: false, value: null, error: 'Boş bırakılamaz.' };
    }

    if (!NUMBER_PATTERN.test(text)) {
      return { valid: false, value: null, error: 'Geçerli bir sayı girin.' };
    }

    var normalized = text.replace(',', '.');
    var parsed = Number(normalized);

    if (!Number.isFinite(parsed)) {
      return { valid: false, value: null, error: 'Geçerli bir sayı girin.' };
    }

    if (parsed < 0) {
      return { valid: false, value: null, error: 'Negatif değer girilemez.' };
    }

    if (opts.integerOnly && !Number.isInteger(parsed)) {
      return { valid: false, value: null, error: 'Tam sayı olmalıdır.' };
    }

    if (typeof opts.min === 'number' && parsed < opts.min) {
      return {
        valid: false,
        value: null,
        error: 'En az ' + formatNumber(opts.min, 2) + ' olmalıdır.'
      };
    }

    if (typeof opts.max === 'number' && parsed > opts.max) {
      return {
        valid: false,
        value: null,
        error: '0 ile ' + formatNumber(opts.max, 0) + ' arasında olmalıdır.'
      };
    }

    return { valid: true, value: parsed, error: null };
  }

  function validateScenarioInputs(rawInputs) {
    var errors = {};
    var values = {};
    var isValid = true;

    Object.keys(FIELD_CONFIG).forEach(function (field) {
      var result = parseNumericInput(
        rawInputs ? rawInputs[field] : '',
        FIELD_CONFIG[field]
      );
      if (!result.valid) {
        errors[field] = result.error;
        isValid = false;
      } else {
        values[field] = result.value;
      }
    });

    return {
      valid: isValid,
      values: isValid ? values : null,
      errors: errors
    };
  }

  function calculateScenario(inputs) {
    var dli = (inputs.ppfd * inputs.hours * SECONDS_PER_HOUR) / MICROMOL_PER_MOL;
    var totalKw = (inputs.fixtureCount * inputs.wattsPerFixture) / WATTS_PER_KW;
    var dailyKwh = totalKw * inputs.hours;
    var monthlyCost = dailyKwh * DAYS_PER_MONTH * inputs.tariff;

    return {
      dli: dli,
      totalKw: totalKw,
      dailyKwh: dailyKwh,
      monthlyCost: monthlyCost
    };
  }

  function evaluateScenario(rawInputs) {
    var validation = validateScenarioInputs(rawInputs);
    if (!validation.valid) {
      return {
        valid: false,
        errors: validation.errors,
        inputs: null,
        results: null
      };
    }

    return {
      valid: true,
      errors: {},
      inputs: validation.values,
      results: calculateScenario(validation.values)
    };
  }

  function compareScenarios(resultA, resultB) {
    var dliDiff = resultB.dli - resultA.dli;
    var dailyKwhDiff = resultB.dailyKwh - resultA.dailyKwh;
    var monthlyCostDiff = resultB.monthlyCost - resultA.monthlyCost;
    var isDliEqual = Math.abs(dliDiff) < DLI_EPSILON;

    return {
      dliDiff: dliDiff,
      dailyKwhDiff: dailyKwhDiff,
      monthlyCostDiff: monthlyCostDiff,
      isDliEqual: isDliEqual
    };
  }

  function normalizeZero(value, maxFractionDigits) {
    var factor = Math.pow(10, maxFractionDigits);
    var rounded = Math.round(value * factor) / factor;
    return Object.is(rounded, -0) || rounded === 0 ? 0 : value;
  }

  function formatNumber(value, maxFractionDigits) {
    var safeValue = normalizeZero(value, maxFractionDigits);
    return new Intl.NumberFormat('tr-TR', {
      minimumFractionDigits: 0,
      maximumFractionDigits: maxFractionDigits
    }).format(safeValue);
  }

  function formatSignedNumber(value, maxFractionDigits) {
    var safeValue = normalizeZero(value, maxFractionDigits);
    var formatted = formatNumber(Math.abs(safeValue), maxFractionDigits);
    if (safeValue > 0) {
      return '+' + formatted;
    }
    if (safeValue < 0) {
      return '−' + formatted;
    }
    return '0';
  }

  function formatScenarioResults(results) {
    return {
      dli: formatNumber(results.dli, 2) + ' mol/m²/gün',
      totalKw: formatNumber(results.totalKw, 3) + ' kW',
      dailyKwh: formatNumber(results.dailyKwh, 2) + ' kWh/gün',
      monthlyCost: formatNumber(results.monthlyCost, 2) + ' ₸/30 gün'
    };
  }

  return {
    FIELD_CONFIG: FIELD_CONFIG,
    parseNumericInput: parseNumericInput,
    validateScenarioInputs: validateScenarioInputs,
    calculateScenario: calculateScenario,
    evaluateScenario: evaluateScenario,
    compareScenarios: compareScenarios,
    formatNumber: formatNumber,
    formatSignedNumber: formatSignedNumber,
    formatScenarioResults: formatScenarioResults
  };
});
