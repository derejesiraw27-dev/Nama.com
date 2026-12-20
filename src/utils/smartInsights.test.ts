import assert from 'node:assert/strict';
import test from 'node:test';
import {INITIAL_KEBELE_RECORDS} from '../data/kebeleData';
import {INITIAL_PHCU_RECORDS} from '../data/phcuData';
import {
  buildSmartDiagnostics,
  computeCampaignPacing,
  evaluateFacilityEntryInsight,
} from './smartInsights';

test('computeCampaignPacing ranks highest urgency PHCU gaps and calculates 5-day team targets', () => {
  const summary = computeCampaignPacing(INITIAL_PHCU_RECORDS, 5, 25);

  assert.equal(summary.totalRemainingZeroDose, 1468);
  assert.equal(summary.districtDailyTarget, Math.ceil(1468 / 5));
  assert.equal(summary.plans.length, 10);
  // Wadu PHCU has largest gap (384 remaining at 21.5%)
  assert.equal(summary.plans[0].facility.id, 'wadu-phcu');
  assert.equal(summary.plans[0].remainingZeroDose, 384);
  assert.equal(summary.plans[0].dailyTarget, Math.ceil(384 / 5));
});

test('buildSmartDiagnostics surfaces #VALUE! kebeles, gap concentration, and 0-estimate active kebeles', () => {
  const diagnostics = buildSmartDiagnostics(
    INITIAL_PHCU_RECORDS,
    INITIAL_KEBELE_RECORDS,
  );

  assert.equal(diagnostics.length, 3);
  assert.equal(diagnostics[0].id, 'diag-formula-errors');
  assert.equal(diagnostics[0].severity, 'critical');
  assert.match(diagnostics[0].title, /3 Kebele rows/);
  assert.equal(diagnostics[1].id, 'diag-gap-concentration');
  assert.equal(diagnostics[2].id, 'diag-unplanned-kebeles');
});

test('evaluateFacilityEntryInsight computes daily quota and flags high MCV multipliers', () => {
  const sodo = INITIAL_PHCU_RECORDS[0];
  const insight = evaluateFacilityEntryInsight(sodo, INITIAL_PHCU_RECORDS, 5);

  assert.equal(insight.remainingZeroDose, 334);
  assert.equal(insight.dailyQuota, Math.ceil(334 / 5));
  assert.ok(insight.anomalyNote);
});
