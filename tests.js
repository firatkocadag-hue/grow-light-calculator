'use strict';

const fs = require('fs');
const vm = require('vm');
const path = require('path');
const assert = require('assert');
const calc = require('./calculator.js');

// 1. Kabul testi: 200 PPFD, 16 saat, 55 armatur, 25 W, 52 T/kWh
const acc = calc.evaluateScenario({
  ppfd: '200',
  hours: '16',
  fixtureCount: '55',
  wattsPerFixture: '25',
  tariff: '52'
});
assert.strictEqual(acc.valid, true);
assert.strictEqual(acc.results.dli, 11.52);
assert.strictEqual(acc.results.totalKw, 1.375);
assert.strictEqual(acc.results.dailyKwh, 22);
assert.strictEqual(acc.results.monthlyCost, 34320);
assert.strictEqual(acc.results.yearlyCost, 417560);
assert.strictEqual(acc.results.hasCapex, false);

const accFmt = calc.formatScenarioResults(acc.results);
assert.strictEqual(accFmt.dli, '11,52 mol/m²/gün');
assert.strictEqual(accFmt.totalKw, '1,375 kW');
assert.strictEqual(accFmt.dailyKwh, '22 kWh/gün');
assert.strictEqual(accFmt.monthlyCost, '34.320 ₸/30 gün');
assert.strictEqual(accFmt.yearlyCost, '417.560 ₸/yıl');

const accFmtEn = calc.formatScenarioResults(acc.results, { lang: 'en', currency: 'USD' });
assert.strictEqual(accFmtEn.dli, '11.52 mol/m²/day');
assert.strictEqual(accFmtEn.monthlyCost, '34,320 $/30 days');

// 2. Sifir saat testi
const zeroHours = calc.evaluateScenario({
  ppfd: '200',
  hours: '0',
  fixtureCount: '55',
  wattsPerFixture: '25',
  tariff: '52'
});
assert.strictEqual(zeroHours.valid, true);
assert.strictEqual(zeroHours.results.dli, 0);
assert.strictEqual(zeroHours.results.totalKw, 1.375);
assert.strictEqual(zeroHours.results.dailyKwh, 0);
assert.strictEqual(zeroHours.results.monthlyCost, 0);
assert.strictEqual(zeroHours.results.yearlyCost, 0);

// 3. Gecersiz girisler (TR & EN) + opsiyonel unitPrice dogrulamasi
const empty = calc.evaluateScenario({
  ppfd: '',
  hours: ' ',
  fixtureCount: '',
  wattsPerFixture: '',
  tariff: '',
  unitPrice: ''
});
assert.strictEqual(empty.valid, false);
assert.strictEqual(empty.errors.ppfd, 'Boş bırakılamaz.');
assert.strictEqual(empty.errors.unitPrice, undefined);

const invalidTr = calc.evaluateScenario({
  ppfd: '-10',
  hours: '25',
  fixtureCount: '10,5',
  wattsPerFixture: 'abc',
  tariff: '-5',
  unitPrice: '-100'
});
assert.strictEqual(invalidTr.valid, false);
assert.strictEqual(invalidTr.errors.ppfd, 'Negatif değer girilemez.');
assert.strictEqual(invalidTr.errors.hours, '0 ile 24 arasında olmalıdır.');
assert.strictEqual(invalidTr.errors.fixtureCount, 'Tam sayı olmalıdır.');
assert.strictEqual(invalidTr.errors.wattsPerFixture, 'Geçerli bir sayı girin.');
assert.strictEqual(invalidTr.errors.tariff, 'Negatif değer girilemez.');
assert.strictEqual(invalidTr.errors.unitPrice, 'Negatif değer girilemez.');

const invalidEn = calc.evaluateScenario(
  { ppfd: '-1', hours: '25', fixtureCount: '2.5', wattsPerFixture: 'x', tariff: '' },
  'en'
);
assert.strictEqual(invalidEn.valid, false);
assert.strictEqual(invalidEn.errors.ppfd, 'Negative values are not allowed.');
assert.strictEqual(invalidEn.errors.hours, 'Must be between 0 and 24.');

// 4. DLI farki ve esdeger DLI projeksiyonu
const diffB = calc.evaluateScenario({
  ppfd: '180',
  hours: '16',
  fixtureCount: '48',
  wattsPerFixture: '24',
  tariff: '52'
});
const cmpDiff = calc.compareScenarios(acc.results, diffB.results, acc, diffB);
assert.strictEqual(cmpDiff.isDliEqual, false);
assert.strictEqual(cmpDiff.equivalentDliProjection.applicable, true);
assert.strictEqual(cmpDiff.equivalentDliProjection.feasible, true);
assert(Math.abs(cmpDiff.equivalentDliProjection.requiredHoursForB - (200 * 16) / 180) < 1e-9);

const lowPpfdB = calc.evaluateScenario({
  ppfd: '100',
  hours: '16',
  fixtureCount: '48',
  wattsPerFixture: '24',
  tariff: '52'
});
const cmpInfeasible = calc.compareScenarios(acc.results, lowPpfdB.results, acc, lowPpfdB);
assert.strictEqual(cmpInfeasible.equivalentDliProjection.feasible, false);
assert.strictEqual(cmpInfeasible.equivalentDliProjection.reason, 'exceeds_24h');

// 5. CapEx / TCO ve Basit Geri Odeme (Payback)
const capexA = calc.evaluateScenario({
  ppfd: '200',
  hours: '16',
  fixtureCount: '50',
  wattsPerFixture: '30',
  tariff: '50',
  unitPrice: '10000'
});
const capexB = calc.evaluateScenario({
  ppfd: '200',
  hours: '16',
  fixtureCount: '50',
  wattsPerFixture: '25',
  tariff: '50',
  unitPrice: '12000'
});
assert.strictEqual(capexA.results.hardwareCost, 500000);
assert.strictEqual(capexB.results.hardwareCost, 600000);
const cmpCapex = calc.compareScenarios(capexA.results, capexB.results, capexA, capexB);
assert.strictEqual(cmpCapex.isDliEqual, true);
assert.strictEqual(cmpCapex.capex.available, true);
assert.strictEqual(cmpCapex.capex.hardwareDiff, 100000);
assert.strictEqual(cmpCapex.capex.payback.applicable, true);
assert.strictEqual(cmpCapex.capex.payback.lowerOpexScenario, 'B');
// Monthly savings: (1.5 - 1.25) * 16 * 30 * 50 = 6000 -> payback = 100000 / 6000 = 16.6667 months
assert(Math.abs(cmpCapex.capex.payback.months - 100000 / 6000) < 1e-9);

// Different DLI must block payback claim
const capexDiffDli = calc.evaluateScenario({
  ppfd: '180',
  hours: '16',
  fixtureCount: '50',
  wattsPerFixture: '25',
  tariff: '50',
  unitPrice: '12000'
});
const cmpCapexDiff = calc.compareScenarios(capexA.results, capexDiffDli.results, capexA, capexDiffDli);
assert.strictEqual(cmpCapexDiff.capex.payback.applicable, false);
assert.strictEqual(cmpCapexDiff.capex.payback.reason, 'different_dli');

// 6. CSV export testi
const csvTr = calc.generateComparisonCsv(capexA, capexB, { lang: 'tr', currency: 'KZT' });
assert(csvTr.startsWith('\uFEFF'));
assert(csvTr.includes('Armatur yatirim maliyeti (CapEx)'));
assert(csvTr.includes('Evet'));

const csvEn = calc.generateComparisonCsv(acc, diffB, { lang: 'en', currency: 'USD' });
assert(csvEn.includes('30-day estimated electricity cost'));
assert(csvEn.includes('No (do not treat lower cost as equivalent-light savings)'));

// 7. URL query state serialization & parsing
const qs = calc.serializeStateToQuery({
  lang: 'en',
  currency: 'EUR',
  a: { ppfd: '200', hours: '16', fixtureCount: '55', wattsPerFixture: '25', tariff: '0.2', unitPrice: '45' },
  b: { ppfd: '220', hours: '14', fixtureCount: '50', wattsPerFixture: '24', tariff: '0.2', unitPrice: '52' }
});
const parsedState = calc.parseStateFromQuery('?' + qs);
assert.strictEqual(parsedState.lang, 'en');
assert.strictEqual(parsedState.currency, 'EUR');
assert.strictEqual(parsedState.a.unitPrice, '45');
assert.strictEqual(parsedState.b.unitPrice, '52');

// 8. DOM entegrasyon testi (index.html + app.js)
const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
const appSrc = fs.readFileSync(path.join(__dirname, 'app.js'), 'utf8');

const ids = new Set();
for (const m of html.matchAll(/id="([^"]+)"/g)) {
  ids.add(m[1]);
}

const elements = {};
for (const id of ids) {
  const classes = new Set();
  const attrs = {};
  const listeners = {};
  elements[id] = {
    id,
    value: '',
    textContent: '',
    innerHTML: '',
    style: {},
    classList: {
      add: (...c) => c.forEach((x) => classes.add(x)),
      remove: (...c) => c.forEach((x) => classes.delete(x)),
      toggle: (c, force) => (force ? classes.add(c) : classes.delete(c)),
      contains: (c) => classes.has(c)
    },
    setAttribute: (k, v) => {
      attrs[k] = v;
    },
    getAttribute: (k) => attrs[k],
    addEventListener: (ev, fn) => {
      (listeners[ev] = listeners[ev] || []).push(fn);
    },
    dispatch: (ev, eventObj) => {
      (listeners[ev] || []).forEach((fn) => fn(eventObj));
    }
  };
}

const docAttrs = {};
const sandbox = {
  window: {
    GrowLightCalculator: calc,
    location: { href: 'https://example.test/', search: '', protocol: 'https:' },
    localStorage: null
  },
  navigator: {},
  document: {
    readyState: 'complete',
    documentElement: {
      setAttribute: (k, v) => {
        docAttrs[k] = v;
      }
    },
    getElementById: (id) => {
      if (!elements[id]) throw new Error('index.html icinde eksik element ID: ' + id);
      return elements[id];
    },
    querySelectorAll: () => [],
    addEventListener: () => {}
  },
  setTimeout: () => {}
};

vm.runInNewContext(appSrc, sandbox);

// Initial load acceptance check
assert.strictEqual(elements['a-result-dli'].textContent, '11,52 mol/m²/gün');
assert.strictEqual(elements['a-result-totalKw'].textContent, '1,375 kW');
assert.strictEqual(elements['a-result-dailyKwh'].textContent, '22 kWh/gün');
assert.strictEqual(elements['a-result-monthlyCost'].textContent, '34.320 ₸/30 gün');
assert.strictEqual(elements['a-result-yearlyCost'].textContent, '417.560 ₸/yıl');
assert.strictEqual(elements['capex-panel'].classList.contains('hidden'), true);
assert.strictEqual(elements['ref-badge-a'].textContent, 'A: 11,52');

// Swap A <-> B
elements['btn-swap-ab'].dispatch('click');
assert.strictEqual(elements['b-result-monthlyCost'].textContent, '34.320 ₸/30 gün');
elements['btn-swap-ab'].dispatch('click');
assert.strictEqual(elements['a-result-monthlyCost'].textContent, '34.320 ₸/30 gün');

// CapEx panel shows when both unit prices entered
elements['a-unitPrice'].value = '10000';
elements['b-unitPrice'].value = '12000';
elements['a-unitPrice'].dispatch('input');
assert.strictEqual(elements['capex-panel'].classList.contains('hidden'), false);
assert(elements['cmp-payback-note'].textContent.includes('farklı DLI'));

// Copy A -> B makes DLI equal
elements['btn-copy-ab'].dispatch('click');
assert.strictEqual(elements['cmp-dli-banner'].classList.contains('banner-info'), true);
assert.strictEqual(elements['cmp-cost-diff'].textContent, '0 ₸/30 gün');

// Switch to EN and USD
elements['btn-lang-en'].dispatch('click');
elements['select-currency'].dispatch('change', { target: { value: 'USD' } });
assert.strictEqual(docAttrs.lang, 'en');
assert.strictEqual(elements['a-result-monthlyCost'].textContent, '34,320 $/30 days');

// Clear & reload sample
elements['btn-lang-tr'].dispatch('click');
elements['select-currency'].dispatch('change', { target: { value: 'KZT' } });
elements['btn-clear'].dispatch('click');
assert.strictEqual(elements['comparison-content'].classList.contains('hidden'), true);
elements['btn-load-sample'].dispatch('click');
assert.strictEqual(elements['a-result-monthlyCost'].textContent, '34.320 ₸/30 gün');

console.log('Tum v1.0.0 birim ve DOM entegrasyon testleri gecti:', JSON.stringify(accFmt));
