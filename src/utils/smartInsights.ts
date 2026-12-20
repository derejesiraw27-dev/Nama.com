import type {KebeleRecord} from '../data/kebeleData';
import type {PhcuFacilityRecord} from '../data/phcuData';
import {hasKebeleFormulaError} from './kebeleAnalytics';
import {
  computeCoveragePercent,
  computePhcuTotals,
  computeRemainingGap,
} from './phcuAnalytics';

export interface FacilityPacingPlan {
  facility: PhcuFacilityRecord;
  zeroDosePct: number;
  remainingZeroDose: number;
  gapSharePct: number;
  dailyTarget: number;
  recommendedTeams: number;
  urgencyRankScore: number;
}

export interface CampaignPacingSummary {
  campaignDays: number;
  dosesPerTeamPerDay: number;
  totalRemainingZeroDose: number;
  districtDailyTarget: number;
  totalTeamsNeeded: number;
  topTwoGapSharePct: number;
  plans: FacilityPacingPlan[];
}

export type DiagnosticSeverity = 'critical' | 'warning' | 'nominal';

export interface SmartDiagnosticItem {
  id: string;
  severity: DiagnosticSeverity;
  category: string;
  title: string;
  detail: string;
  actionLabel: string;
  actionType: 'fix_kebele_errors' | 'open_unplanned_kebeles' | 'open_facility';
  targetId?: string;
}

export interface FacilityEntryInsight {
  zeroDosePct: number;
  districtZeroDosePct: number;
  remainingZeroDose: number;
  dailyQuota: number;
  recommendedTeams: number;
  anomalyNote: string | null;
}

export function computeCampaignPacing(
  records: PhcuFacilityRecord[],
  campaignDays = 5,
  dosesPerTeamPerDay = 25,
): CampaignPacingSummary {
  const safeDays = Math.max(1, Math.min(30, Math.round(campaignDays)));
  const safeCapacity = Math.max(1, Math.round(dosesPerTeamPerDay));
  const totals = computePhcuTotals(records);
  const totalRemainingZeroDose = totals.zeroDose.remainingGap;

  const plans: FacilityPacingPlan[] = records
    .map((facility) => {
      const zeroDosePct = computeCoveragePercent(facility.zeroDose);
      const remainingZeroDose = computeRemainingGap(facility.zeroDose);
      const gapSharePct =
        totalRemainingZeroDose > 0
          ? Math.round((remainingZeroDose / totalRemainingZeroDose) * 1000) / 10
          : 0;
      const dailyTarget =
        remainingZeroDose > 0 ? Math.ceil(remainingZeroDose / safeDays) : 0;
      const recommendedTeams =
        dailyTarget > 0 ? Math.ceil(dailyTarget / safeCapacity) : 0;
      // Combine volume of unreached children with inverse coverage rate
      const urgencyRankScore =
        Math.round(remainingZeroDose * (1 + (100 - Math.min(100, zeroDosePct)) / 100) * 10) /
        10;

      return {
        facility,
        zeroDosePct,
        remainingZeroDose,
        gapSharePct,
        dailyTarget,
        recommendedTeams,
        urgencyRankScore,
      };
    })
    .sort((a, b) => b.urgencyRankScore - a.urgencyRankScore);

  const topTwoGap = (plans[0]?.remainingZeroDose ?? 0) + (plans[1]?.remainingZeroDose ?? 0);
  const topTwoGapSharePct =
    totalRemainingZeroDose > 0
      ? Math.round((topTwoGap / totalRemainingZeroDose) * 1000) / 10
      : 0;

  return {
    campaignDays: safeDays,
    dosesPerTeamPerDay: safeCapacity,
    totalRemainingZeroDose,
    districtDailyTarget:
      totalRemainingZeroDose > 0 ? Math.ceil(totalRemainingZeroDose / safeDays) : 0,
    totalTeamsNeeded: plans.reduce((acc, p) => acc + p.recommendedTeams, 0),
    topTwoGapSharePct,
    plans,
  };
}

export function buildSmartDiagnostics(
  records: PhcuFacilityRecord[],
  kebeles: KebeleRecord[],
): SmartDiagnosticItem[] {
  const items: SmartDiagnosticItem[] = [];
  const pacing = computeCampaignPacing(records, 5, 25);

  const errorKebeles = kebeles.filter(hasKebeleFormulaError);
  if (errorKebeles.length > 0) {
    items.push({
      id: 'diag-formula-errors',
      severity: 'critical',
      category: 'Register Audit',
      title: `${errorKebeles.length} Kebele rows contain #VALUE! cells`,
      detail: `${errorKebeles.map((k) => k.name).join(', ')} require numeric dose entry verification in OPV/PCV columns.`,
      actionLabel: 'Review Errors',
      actionType: 'fix_kebele_errors',
    });
  } else {
    items.push({
      id: 'diag-formula-clean',
      severity: 'nominal',
      category: 'Register Audit',
      title: 'All 53 Kebele rows verified cleanly',
      detail: 'Zero spreadsheet formula errors remain across 12-23m and 24-59m registers.',
      actionLabel: 'Inspect Kebeles',
      actionType: 'fix_kebele_errors',
    });
  }

  const top = pacing.plans[0];
  const second = pacing.plans[1];
  if (top && second && pacing.totalRemainingZeroDose > 0) {
    items.push({
      id: 'diag-gap-concentration',
      severity: top.zeroDosePct < 25 ? 'critical' : 'warning',
      category: 'Outreach Leverage',
      title: `${top.facility.name} & ${second.facility.name} hold ${pacing.topTwoGapSharePct.toFixed(1)}% of gap`,
      detail: `${(top.remainingZeroDose + second.remainingZeroDose).toLocaleString()} of ${pacing.totalRemainingZeroDose.toLocaleString()} unreached Zero Dose children are concentrated in these 2 PHCUs.`,
      actionLabel: `Inspect ${top.facility.name.replace(' PHCU', '')}`,
      actionType: 'open_facility',
      targetId: top.facility.id,
    });
  }

  const unplannedActive = kebeles.filter(
    (k) =>
      k.zdEstimate === 0 &&
      k.age12to23.penta1 + k.age24to59.penta1 + k.age12to23.mcv1 + k.age24to59.mcv1 > 0,
  );
  if (unplannedActive.length > 0) {
    items.push({
      id: 'diag-unplanned-kebeles',
      severity: 'warning',
      category: 'Denominator Gap',
      title: `${unplannedActive.length} active Kebeles have 0 baseline estimate`,
      detail: `Outreach teams logged doses where initial ZD/MCV1 plan estimates were zero (led by ${unplannedActive[0].name}).`,
      actionLabel: 'Audit Denominators',
      actionType: 'open_unplanned_kebeles',
    });
  }

  return items;
}

export function evaluateFacilityEntryInsight(
  facility: PhcuFacilityRecord,
  records: PhcuFacilityRecord[],
  campaignDays = 5,
): FacilityEntryInsight {
  const totals = computePhcuTotals(records);
  const zeroDosePct = computeCoveragePercent(facility.zeroDose);
  const remainingZeroDose = computeRemainingGap(facility.zeroDose);
  const dailyQuota =
    remainingZeroDose > 0 ? Math.ceil(remainingZeroDose / Math.max(1, campaignDays)) : 0;
  const recommendedTeams = dailyQuota > 0 ? Math.ceil(dailyQuota / 25) : 0;

  let anomalyNote: string | null = null;
  if (zeroDosePct > 150) {
    anomalyNote = `Zero Dose achieved (${zeroDosePct.toFixed(1)}%) exceeds original target plan by >50%. Confirm denominator or duplicate tally.`;
  } else if (
    facility.mcvZeroDose.achieved > facility.mcvZeroDose.plan * 10 &&
    facility.mcvZeroDose.plan > 0
  ) {
    anomalyNote = `MCV reach is ${Math.round(facility.mcvZeroDose.achieved / facility.mcvZeroDose.plan)}x initial plan—verify catch-up cohort vs. routine reporting.`;
  }

  return {
    zeroDosePct,
    districtZeroDosePct: totals.zeroDose.percent,
    remainingZeroDose,
    dailyQuota,
    recommendedTeams,
    anomalyNote,
  };
}
