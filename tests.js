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

// 3. Gecersiz girisler (TR & EN)
const empty = calc.evaluateScenario({
  ppfd: '',
  hours: ' ',
  fixtureCount: '',
  wattsPerFixture: '',
  tariff: ''
});
assert.strictEqual(empty.valid, false);
assert.strictEqual(empty.errors.ppfd, 'Boş bırakılamaz.');
assert.strictEqual(empty.errors.hours, 'Boş bırakılamaz.');

const invalidTr = calc.evaluateScenario({
  ppfd: '-10',
  hours: '25',
  fixtureCount: '10,5',
  wattsPerFixture: 'abc',
  tariff: '-5'
});
assert.strictEqual(invalidTr.valid, false);
assert.strictEqual(invalidTr.errors.ppfd, 'Negatif değer girilemez.');
assert.strictEqual(invalidTr.errors.hours, '0 ile 24 arasında olmalıdır.');
assert.strictEqual(invalidTr.errors.fixtureCount, 'Tam sayı olmalıdır.');
assert.strictEqual(invalidTr.errors.wattsPerFixture, 'Geçerli bir sayı girin.');
assert.strictEqual(invalidTr.errors.tariff, 'Negatif değer girilemez.');

const invalidEn = calc.evaluateScenario(
  { ppfd: '-1', hours: '25', fixtureCount: '2.5', wattsPerFixture: 'x', tariff: '' },
  'en'
);
assert.strictEqual(invalidEn.valid, false);
assert.strictEqual(invalidEn.errors.ppfd, 'Negative values are not allowed.');
assert.strictEqual(invalidEn.errors.hours, 'Must be between 0 and 24.');
assert.strictEqual(invalidEn.errors.fixtureCount, 'Must be a whole number.');
assert.strictEqual(invalidEn.errors.wattsPerFixture, 'Enter a valid number.');
assert.strictEqual(invalidEn.errors.tariff, 'Required field.');

// 4. DLI farki, esdeger DLI karsilastirmasi ve esdeger DLI projeksiyonu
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
// 200 * 16 / 180 = 17.7777... hours
assert(Math.abs(cmpDiff.equivalentDliProjection.requiredHoursForB - (200 * 16) / 180) < 1e-9);

// Infeasible (>24h) equivalent DLI case
const lowPpfdB = calc.evaluateScenario({
  ppfd: '100',
  hours: '16',
  fixtureCount: '48',
  wattsPerFixture: '24',
  tariff: '52'
});
const cmpInfeasible = calc.compareScenarios(acc.results, lowPpfdB.results, acc, lowPpfdB);
assert.strictEqual(cmpInfeasible.equivalentDliProjection.applicable, true);
assert.strictEqual(cmpInfeasible.equivalentDliProjection.feasible, false);
assert.strictEqual(cmpInfeasible.equivalentDliProjection.reason, 'exceeds_24h');

// Equal DLI case
const eqB = calc.evaluateScenario({
  ppfd: '200',
  hours: '16',
  fixtureCount: '50',
  wattsPerFixture: '25',
  tariff: '52'
});
const cmpEq = calc.compareScenarios(acc.results, eqB.results, acc, eqB);
assert.strictEqual(cmpEq.isDliEqual, true);
assert.strictEqual(cmpEq.equivalentDliProjection.applicable, false);

// 5. URL query state serialization & parsing
const qs = calc.serializeStateToQuery({
  lang: 'en',
  currency: 'EUR',
  a: { ppfd: '200', hours: '16', fixtureCount: '55', wattsPerFixture: '25', tariff: '0.2' },
  b: { ppfd: '220', hours: '14', fixtureCount: '50', wattsPerFixture: '24', tariff: '0.2' }
});
const parsedState = calc.parseStateFromQuery('?' + qs);
assert.strictEqual(parsedState.lang, 'en');
assert.strictEqual(parsedState.currency, 'EUR');
assert.strictEqual(parsedState.a.ppfd, '200');
assert.strictEqual(parsedState.b.fixtureCount, '50');
assert.strictEqual(calc.parseStateFromQuery(''), null);

// 6. DOM entegrasyon testi (index.html + app.js)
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
assert.strictEqual(elements['cmp-dli-banner'].classList.contains('banner-warning'), true);
assert(elements['cmp-dli-banner'].innerHTML.includes('Eşdeğer DLI referansı'));
assert.strictEqual(elements['bar-dli-a'].style.width, '100.0%');

// Copy A -> B makes DLI equal
elements['btn-copy-ab'].dispatch('click');
assert.strictEqual(elements['cmp-dli-banner'].classList.contains('banner-info'), true);
assert.strictEqual(elements['cmp-cost-diff'].textContent, '0 ₸/30 gün');

// Switch to EN and USD
elements['btn-lang-en'].dispatch('click');
elements['select-currency'].dispatch('change', { target: { value: 'USD' } });
assert.strictEqual(docAttrs.lang, 'en');
assert.strictEqual(elements['a-result-monthlyCost'].textContent, '34,320 $/30 days');

// Switch back to TR and KZT, test zero hours
elements['btn-lang-tr'].dispatch('click');
elements['select-currency'].dispatch('change', { target: { value: 'KZT' } });
elements['a-hours'].value = '0';
elements['a-hours'].dispatch('input');
assert.strictEqual(elements['a-result-dli'].textContent, '0 mol/m²/gün');
assert.strictEqual(elements['a-result-dailyKwh'].textContent, '0 kWh/gün');

// Clear triggers validation errors and hides comparison
elements['btn-clear'].dispatch('click');
assert.strictEqual(elements['a-ppfd-error'].textContent, 'Boş bırakılamaz.');
assert.strictEqual(elements['comparison-content'].classList.contains('hidden'), true);

// Reload sample restores acceptance values
elements['btn-load-sample'].dispatch('click');
assert.strictEqual(elements['a-result-monthlyCost'].textContent, '34.320 ₸/30 gün');

console.log('Tum birim ve DOM entegrasyon testleri gecti:', JSON.stringify(accFmt));
