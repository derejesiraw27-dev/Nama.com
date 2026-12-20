import type {IndicatorCount, IndicatorKey, PhcuFacilityRecord} from '../data/phcuData';

export type CoverageTier = 'Target Met' | 'In Progress' | 'Priority Gap';

export interface IndicatorSummary {
  plan: number;
  achieved: number;
  percent: number;
  remainingGap: number;
  surplus: number;
  facilitiesAtTarget: number;
  facilitiesBelowTarget: number;
}

export interface PhcuTotals {
  zeroDose: IndicatorSummary;
  underVaccinated: IndicatorSummary;
  mcvZeroDose: IndicatorSummary;
}

export function computeCoveragePercent(count: IndicatorCount): number {
  if (count.plan <= 0) return 0;
  return Math.round((count.achieved / count.plan) * 1000) / 10;
}

export function computeRemainingGap(count: IndicatorCount): number {
  return Math.max(0, count.plan - count.achieved);
}

export function getCoverageTier(percent: number): CoverageTier {
  if (percent >= 100) return 'Target Met';
  if (percent >= 35) return 'In Progress';
  return 'Priority Gap';
}

function summarizeIndicator(
  records: PhcuFacilityRecord[],
  key: IndicatorKey,
): IndicatorSummary {
  let plan = 0;
  let achieved = 0;
  let facilitiesAtTarget = 0;
  let facilitiesBelowTarget = 0;

  for (const row of records) {
    const metric = row[key];
    plan += metric.plan;
    achieved += metric.achieved;
    if (metric.achieved >= metric.plan) {
      facilitiesAtTarget += 1;
    } else {
      facilitiesBelowTarget += 1;
    }
  }

  const percent = computeCoveragePercent({plan, achieved});
  return {
    plan,
    achieved,
    percent,
    remainingGap: Math.max(0, plan - achieved),
    surplus: Math.max(0, achieved - plan),
    facilitiesAtTarget,
    facilitiesBelowTarget,
  };
}

export function computePhcuTotals(records: PhcuFacilityRecord[]): PhcuTotals {
  return {
    zeroDose: summarizeIndicator(records, 'zeroDose'),
    underVaccinated: summarizeIndicator(records, 'underVaccinated'),
    mcvZeroDose: summarizeIndicator(records, 'mcvZeroDose'),
  };
}

export type SortField =
  | 'sNo'
  | 'name'
  | 'zeroDosePct'
  | 'zeroDoseGap'
  | 'underVaccinatedPct'
  | 'mcvPct';

export type StatusFilter = 'all' | 'below_target' | 'target_met';

export function filterAndSortFacilities(
  records: PhcuFacilityRecord[],
  options: {
    query: string;
    statusFilter: StatusFilter;
    indicatorFocus: IndicatorKey;
    sortField: SortField;
    sortDir: 'asc' | 'desc';
  },
): PhcuFacilityRecord[] {
  const q = options.query.trim().toLowerCase();

  const filtered = records.filter((row) => {
    if (q && !row.name.toLowerCase().includes(q)) {
      return false;
    }
    if (options.statusFilter === 'below_target') {
      const targetMetric = row[options.indicatorFocus];
      return targetMetric.achieved < targetMetric.plan;
    }
    if (options.statusFilter === 'target_met') {
      const targetMetric = row[options.indicatorFocus];
      return targetMetric.achieved >= targetMetric.plan;
    }
    return true;
  });

  const mult = options.sortDir === 'asc' ? 1 : -1;

  return [...filtered].sort((a, b) => {
    switch (options.sortField) {
      case 'sNo':
        return (a.sNo - b.sNo) * mult;
      case 'name':
        return a.name.localeCompare(b.name) * mult;
      case 'zeroDosePct':
        return (
          (computeCoveragePercent(a.zeroDose) -
            computeCoveragePercent(b.zeroDose)) *
          mult
        );
      case 'zeroDoseGap':
        return (
          (computeRemainingGap(a.zeroDose) -
            computeRemainingGap(b.zeroDose)) *
          mult
        );
      case 'underVaccinatedPct':
        return (
          (computeCoveragePercent(a.underVaccinated) -
            computeCoveragePercent(b.underVaccinated)) *
          mult
        );
      case 'mcvPct':
        return (
          (computeCoveragePercent(a.mcvZeroDose) -
            computeCoveragePercent(b.mcvZeroDose)) *
          mult
        );
    }
  });
}

export function getPriorityFacilities(
  records: PhcuFacilityRecord[],
  key: IndicatorKey,
  limit = 4,
): PhcuFacilityRecord[] {
  return [...records]
    .filter((r) => r[key].achieved < r[key].plan)
    .sort((a, b) => computeCoveragePercent(a[key]) - computeCoveragePercent(b[key]))
    .slice(0, limit);
}

export function buildPhcuCsv(records: PhcuFacilityRecord[]): string {
  const totals = computePhcuTotals(records);
  const header = [
    'S.No',
    'Name PHCU',
    'Zero Dose Plan',
    'Zero Dose Achieve',
    'Zero Dose %',
    'Under-Vaccinated Plan',
    'Under-Vaccinated Achieve',
    'Under-Vaccinated %',
    'MCV Zero Dose Plan',
    'MCV Zero Dose Achieve',
    'MCV Zero Dose %',
  ].join(',');

  const rows = records.map((r) =>
    [
      r.sNo,
      `"${r.name.replace(/"/g, '""')}"`,
      r.zeroDose.plan,
      r.zeroDose.achieved,
      computeCoveragePercent(r.zeroDose).toFixed(1),
      r.underVaccinated.plan,
      r.underVaccinated.achieved,
      computeCoveragePercent(r.underVaccinated).toFixed(1),
      r.mcvZeroDose.plan,
      r.mcvZeroDose.achieved,
      computeCoveragePercent(r.mcvZeroDose).toFixed(1),
    ].join(','),
  );

  const totalRow = [
    records.length + 1,
    '"Total"',
    totals.zeroDose.plan,
    totals.zeroDose.achieved,
    totals.zeroDose.percent.toFixed(1),
    totals.underVaccinated.plan,
    totals.underVaccinated.achieved,
    totals.underVaccinated.percent.toFixed(1),
    totals.mcvZeroDose.plan,
    totals.mcvZeroDose.achieved,
    totals.mcvZeroDose.percent.toFixed(1),
  ].join(',');

  return [header, ...rows, totalRow].join('\n');
}
