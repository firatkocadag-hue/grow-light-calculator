'use strict';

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

const accFmt = calc.formatScenarioResults(acc.results);
assert.strictEqual(accFmt.dli, '11,52 mol/m²/gün');
assert.strictEqual(accFmt.totalKw, '1,375 kW');
assert.strictEqual(accFmt.dailyKwh, '22 kWh/gün');
assert.strictEqual(accFmt.monthlyCost, '34.320 ₸/30 gün');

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

// 3. Gecersiz girisler: bos, negatif, >24 saat, ondalikli armatur adedi, metin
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

const invalid = calc.evaluateScenario({
  ppfd: '-10',
  hours: '25',
  fixtureCount: '10,5',
  wattsPerFixture: 'abc',
  tariff: '-5'
});
assert.strictEqual(invalid.valid, false);
assert.strictEqual(invalid.errors.ppfd, 'Negatif değer girilemez.');
assert.strictEqual(invalid.errors.hours, '0 ile 24 arasında olmalıdır.');
assert.strictEqual(invalid.errors.fixtureCount, 'Tam sayı olmalıdır.');
assert.strictEqual(invalid.errors.wattsPerFixture, 'Geçerli bir sayı girin.');
assert.strictEqual(invalid.errors.tariff, 'Negatif değer girilemez.');

// 4. DLI farki ve esdeger DLI karsilastirmasi
const diffB = calc.evaluateScenario({
  ppfd: '180',
  hours: '16',
  fixtureCount: '48',
  wattsPerFixture: '24',
  tariff: '52'
});
const cmpDiff = calc.compareScenarios(acc.results, diffB.results);
assert.strictEqual(cmpDiff.isDliEqual, false);

const eqB = calc.evaluateScenario({
  ppfd: '200',
  hours: '16',
  fixtureCount: '50',
  wattsPerFixture: '25',
  tariff: '52'
});
const cmpEq = calc.compareScenarios(acc.results, eqB.results);
assert.strictEqual(cmpEq.isDliEqual, true);

console.log('Tum hesap testleri gecti:', JSON.stringify(accFmt));
