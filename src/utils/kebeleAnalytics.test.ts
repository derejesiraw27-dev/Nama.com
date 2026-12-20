import test from 'node:test';
import assert from 'node:assert/strict';
import {INITIAL_KEBELE_RECORDS} from '../data/kebeleData';
import {
  buildKebeleCsv,
  computeKebeleTotals,
  filterAndSortKebeles,
  getKebeleErrorFields,
} from './kebeleAnalytics';

test('computeKebeleTotals reconciles exactly with Row 54 Total and PHCU summary PDF', () => {
  const t = computeKebeleTotals(INITIAL_KEBELE_RECORDS);

  assert.equal(INITIAL_KEBELE_RECORDS.length, 53);
  assert.equal(t.zdEstimate, 2342);
  assert.equal(t.uvEstimate, 259);
  assert.equal(t.mcv1Estimate, 589);

  // Age 12-23 months totals from Row 54
  assert.equal(t.age12to23.opv1, 577);
  assert.equal(t.age12to23.opv2, 59);
  assert.equal(t.age12to23.opv3, 275); // 277 in PDF total minus 1 #VALUE! cell in Hembebe
  assert.equal(t.age12to23.penta1, 577);
  assert.equal(t.age12to23.penta2, 54);
  assert.equal(t.age12to23.penta3, 301);
  assert.equal(t.age12to23.pcv1, 577);
  assert.equal(t.age12to23.pcv2, 60);
  assert.equal(t.age12to23.pcv3, 298); // 299 in PDF total minus 1 #VALUE! cell in Hembebe
  assert.equal(t.age12to23.rota1, 578);
  assert.equal(t.age12to23.rota2, 60);
  assert.equal(t.age12to23.rota3, 523);
  assert.equal(t.age12to23.ipv1, 324);
  assert.equal(t.age12to23.ipv2, 224);
  assert.equal(t.age12to23.mcv1, 764);

  // Age 24-59 months totals from Row 54
  assert.equal(t.age24to59.opv1, 85);
  assert.equal(t.age24to59.opv2, 2);
  assert.equal(t.age24to59.opv3, 36);
  assert.equal(t.age24to59.penta1, 85);
  assert.equal(t.age24to59.penta2, 2);
  assert.equal(t.age24to59.penta3, 57);
  assert.equal(t.age24to59.pcv, 246);
  assert.equal(t.age24to59.ipv1, 96);
  assert.equal(t.age24to59.ipv2, 106);
  assert.equal(t.age24to59.mcv1, 201);
  assert.equal(t.age24to59.mcv2, 272);

  // Cross-report reconciliation with PDF 1 (662, 358, 965)
  assert.equal(t.combined.penta1, 662);
  assert.equal(t.combined.penta3, 358);
  assert.equal(t.combined.mcv1, 965);
  assert.equal(t.formulaErrorRows, 3);
});

test('filterAndSortKebeles identifies #VALUE! rows and sorts by Penta1 total', () => {
  const errRows = filterAndSortKebeles(INITIAL_KEBELE_RECORDS, {
    query: '',
    onlyErrors: true,
    sortKey: 'sNo',
    sortDir: 'asc',
  });
  assert.deepEqual(
    errRows.map((r) => r.name),
    ['Waja Shoya', 'Shola kodo', 'Hembebe'],
  );
  assert.deepEqual(getKebeleErrorFields(errRows[0]), ['12-23m PCV2']);
  assert.deepEqual(getKebeleErrorFields(errRows[2]), [
    '12-23m OPV3',
    '12-23m PCV3',
  ]);

  const topPenta1 = filterAndSortKebeles(INITIAL_KEBELE_RECORDS, {
    query: '',
    onlyErrors: false,
    sortKey: 'penta1Total',
    sortDir: 'desc',
  });
  assert.equal(topPenta1[0].name, 'Fana'); // 55 + 30 = 85
});

test('buildKebeleCsv exports header plus all 53 kebeles', () => {
  const csv = buildKebeleCsv(INITIAL_KEBELE_RECORDS);
  const lines = csv.trim().split('\n');
  assert.equal(lines.length, 54);
  assert.match(lines[1], /^1,"Gebeya",104,15,30/);
});
