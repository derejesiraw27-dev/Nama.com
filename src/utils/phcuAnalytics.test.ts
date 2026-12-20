import test from 'node:test';
import assert from 'node:assert/strict';
import {INITIAL_PHCU_RECORDS} from '../data/phcuData';
import {
  buildPhcuCsv,
  computeCoveragePercent,
  computePhcuTotals,
  computeRemainingGap,
  filterAndSortFacilities,
  getPriorityFacilities,
} from './phcuAnalytics';

test('computePhcuTotals matches exact PDF totals row', () => {
  const totals = computePhcuTotals(INITIAL_PHCU_RECORDS);
  assert.equal(totals.zeroDose.plan, 2130);
  assert.equal(totals.zeroDose.achieved, 662);
  assert.equal(totals.zeroDose.percent, 31.1);
  assert.equal(totals.zeroDose.remainingGap, 1468);

  assert.equal(totals.underVaccinated.plan, 119);
  assert.equal(totals.underVaccinated.achieved, 358);
  assert.equal(totals.underVaccinated.percent, 300.8);

  assert.equal(totals.mcvZeroDose.plan, 119);
  assert.equal(totals.mcvZeroDose.achieved, 965);
  assert.equal(totals.mcvZeroDose.percent, 810.9);
});

test('individual PHCU percentages match PDF table rounding', () => {
  const sodo = INITIAL_PHCU_RECORDS[0];
  assert.equal(computeCoveragePercent(sodo.zeroDose), 47.3);
  assert.equal(computeCoveragePercent(sodo.underVaccinated), 519.0);
  assert.equal(computeCoveragePercent(sodo.mcvZeroDose), 2314.3);

  const delpo = INITIAL_PHCU_RECORDS[5];
  assert.equal(computeCoveragePercent(delpo.zeroDose), 8.8);
  assert.equal(computeRemainingGap(delpo.zeroDose), 83);
});

test('getPriorityFacilities ranks lowest coverage PHCUs first per indicator', () => {
  const zeroDosePriority = getPriorityFacilities(INITIAL_PHCU_RECORDS, 'zeroDose', 3);
  assert.deepEqual(
    zeroDosePriority.map((r) => r.name),
    ['Delpo PHCU', 'Geneme PHCU', 'Gulgula PHCU'],
  );

  const mcvPriority = getPriorityFacilities(INITIAL_PHCU_RECORDS, 'mcvZeroDose', 3);
  assert.deepEqual(
    mcvPriority.map((r) => r.name),
    ['Shamba PHCU', 'Delpo PHCU'],
  );
});

test('filterAndSortFacilities filters by query and sorts ascending by Zero Dose %', () => {
  const searchRes = filterAndSortFacilities(INITIAL_PHCU_RECORDS, {
    query: 'delpo',
    statusFilter: 'all',
    indicatorFocus: 'zeroDose',
    sortField: 'sNo',
    sortDir: 'asc',
  });
  assert.equal(searchRes.length, 1);
  assert.equal(searchRes[0].name, 'Delpo PHCU');

  const sorted = filterAndSortFacilities(INITIAL_PHCU_RECORDS, {
    query: '',
    statusFilter: 'below_target',
    indicatorFocus: 'zeroDose',
    sortField: 'zeroDosePct',
    sortDir: 'asc',
  });
  assert.equal(sorted[0].name, 'Delpo PHCU');
  assert.equal(sorted[sorted.length - 1].name, 'Shola Kodo PHCU');
});

test('buildPhcuCsv emits header, 10 facilities, and totals row', () => {
  const csv = buildPhcuCsv(INITIAL_PHCU_RECORDS);
  const lines = csv.trim().split('\n');
  assert.equal(lines.length, 12);
  assert.match(lines[1], /^1,"Sodo PHCU",634,300,47\.3/);
  assert.match(lines[11], /^11,"Total",2130,662,31\.1,119,358,300\.8,119,965,810\.9$/);
});
