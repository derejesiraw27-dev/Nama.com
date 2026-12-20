import {AlertTriangle, Compass, X} from 'lucide-react';
import {useMemo} from 'react';
import {
  INDICATOR_META,
  type IndicatorKey,
  type PhcuFacilityRecord,
} from '../data/phcuData';
import {computeCoveragePercent, computeRemainingGap} from '../utils/phcuAnalytics';
import {evaluateFacilityEntryInsight} from '../utils/smartInsights';

interface FacilityDetailModalProps {
  facility: PhcuFacilityRecord | null;
  records: PhcuFacilityRecord[];
  onClose: () => void;
}

const KEYS: IndicatorKey[] = ['zeroDose', 'underVaccinated', 'mcvZeroDose'];

export function FacilityDetailModal({
  facility,
  records,
  onClose,
}: FacilityDetailModalProps) {
  const insight = useMemo(
    () => (facility ? evaluateFacilityEntryInsight(facility, records, 5) : null),
    [facility, records],
  );

  if (!facility || !insight) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="facility-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs"
    >
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4 dark:border-slate-800">
          <div>
            <div className="text-xs font-mono text-slate-500 dark:text-slate-400">
              Facility #{facility.sNo} · Sodo District · Read-Only
            </div>
            <h2
              id="facility-modal-title"
              className="mt-1 font-display text-xl font-bold text-slate-900 dark:text-slate-100"
            >
              {facility.name}
            </h2>
          </div>
          <button
            type="button"
            aria-label="Close facility details"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200/90 bg-slate-50/70 px-3.5 py-2.5 text-xs dark:border-slate-800 dark:bg-slate-950/70">
            <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
              <Compass
                className="h-4 w-4 shrink-0 text-emerald-700 dark:text-emerald-400"
                aria-hidden="true"
              />
              <span>
                <strong>Smart 5-Day Pace:</strong>{' '}
                {insight.remainingZeroDose > 0 ? (
                  <span className="font-mono tabular-nums">
                    {insight.dailyQuota} Zero Dose/day · {insight.recommendedTeams} team(s)
                  </span>
                ) : (
                  <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                    Zero Dose 100% achieved
                  </span>
                )}
              </span>
            </div>
            <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
              {insight.zeroDosePct.toFixed(1)}% vs {insight.districtZeroDosePct.toFixed(1)}% district
            </span>
          </div>

          {insight.anomalyNote && (
            <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50/70 px-3.5 py-2.5 text-xs text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/35 dark:text-amber-300">
              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{insight.anomalyNote}</span>
            </div>
          )}
        </div>

        <div className="mt-4 space-y-3">
          {KEYS.map((key) => {
            const meta = INDICATOR_META[key];
            const count = facility[key];
            const pct = computeCoveragePercent(count);
            const gap = computeRemainingGap(count);

            return (
              <div
                key={key}
                className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/70"
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {meta.label}
                  </span>
                  <span
                    className={`font-mono text-sm font-bold tabular-nums ${
                      pct >= 100
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : pct >= 35
                          ? 'text-amber-700 dark:text-amber-400'
                          : 'text-red-700 dark:text-red-400'
                    }`}
                  >
                    {pct.toFixed(1)}%
                  </span>
                </div>

                <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                  <div
                    style={{width: `${Math.min(100, pct)}%`}}
                    className={`h-full rounded-full ${
                      pct >= 100
                        ? 'bg-emerald-600'
                        : pct >= 35
                          ? 'bg-amber-600'
                          : 'bg-red-600'
                    }`}
                  />
                </div>

                <div className="mt-2 flex items-center justify-between text-xs tabular-nums text-slate-600 dark:text-slate-400">
                  <span>
                    Achieved {count.achieved.toLocaleString()} of{' '}
                    {count.plan.toLocaleString()} planned
                  </span>
                  <span>
                    {gap > 0
                      ? `${gap.toLocaleString()} remaining`
                      : `+${(count.achieved - count.plan).toLocaleString()} surplus`}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-6 flex items-center justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-medium text-white hover:bg-slate-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
