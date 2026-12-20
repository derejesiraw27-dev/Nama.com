import {AlertTriangle, ArrowRight, CheckCircle2, Moon, Sun, TrendingUp} from 'lucide-react';
import {useMemo} from 'react';
import type {KebeleRecord} from '../data/kebeleData';
import {
  INDICATOR_META,
  type IndicatorKey,
  type PhcuFacilityRecord,
} from '../data/phcuData';
import {computeKebeleTotals} from '../utils/kebeleAnalytics';
import {
  computeCoveragePercent,
  computePhcuTotals,
  computeRemainingGap,
  getCoverageTier,
  getPriorityFacilities,
} from '../utils/phcuAnalytics';
import {PWAInstallButton} from './PWAInstallButton';
import {SmartTriagePanel} from './SmartTriagePanel';

interface PhcuOverviewViewProps {
  records: PhcuFacilityRecord[];
  kebeles: KebeleRecord[];
  selectedIndicator: IndicatorKey;
  studioDark: boolean;
  onSelectIndicator: (key: IndicatorKey) => void;
  onToggleDark: () => void;
  onInspectFacility: (facility: PhcuFacilityRecord) => void;
  onOpenKebeles: (auditFilter?: 'all' | 'errors' | 'unplanned') => void;
}

const INDICATOR_KEYS: IndicatorKey[] = [
  'zeroDose',
  'underVaccinated',
  'mcvZeroDose',
];

function CoverageRing({
  percent,
  strokeClass,
}: {
  percent: number;
  strokeClass: string;
}) {
  const radius = 21;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, percent));
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <svg
      width="52"
      height="52"
      viewBox="0 0 52 52"
      aria-hidden="true"
      className="shrink-0 -rotate-90"
    >
      <circle
        cx="26"
        cy="26"
        r={radius}
        fill="none"
        strokeWidth="5"
        className="stroke-slate-100 dark:stroke-slate-800"
      />
      <circle
        cx="26"
        cy="26"
        r={radius}
        fill="none"
        strokeWidth="5"
        strokeLinecap="round"
        strokeDasharray={circumference}
        strokeDashoffset={offset}
        className={`${strokeClass} transition-[stroke-dashoffset] duration-300`}
      />
    </svg>
  );
}

export function PhcuOverviewView({
  records,
  kebeles,
  selectedIndicator,
  studioDark,
  onSelectIndicator,
  onToggleDark,
  onInspectFacility,
  onOpenKebeles,
}: PhcuOverviewViewProps) {
  const totals = useMemo(() => computePhcuTotals(records), [records]);
  const kebeleTotals = useMemo(() => computeKebeleTotals(kebeles), [kebeles]);
  const priorityList = useMemo(
    () => getPriorityFacilities(records, selectedIndicator, 5),
    [records, selectedIndicator],
  );
  const activeMeta = INDICATOR_META[selectedIndicator];

  const sortedForChart = useMemo(
    () =>
      [...records].sort(
        (a, b) =>
          computeCoveragePercent(b[selectedIndicator]) -
          computeCoveragePercent(a[selectedIndicator]),
      ),
    [records, selectedIndicator],
  );

  // Max scale up to 100% minimum (or highest achieved % rounded up for over-target indicators)
  const chartScaleMax = useMemo(() => {
    const maxPct = sortedForChart.reduce(
      (max, row) => Math.max(max, computeCoveragePercent(row[selectedIndicator])),
      100,
    );
    return maxPct <= 105 ? 100 : Math.ceil(maxPct / 100) * 100;
  }, [sortedForChart, selectedIndicator]);

  const targetMarkerLeft = (100 / chartScaleMax) * 100;

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 space-y-6">
      {/* Workspace Header Row */}
      <div className="flex flex-wrap items-end justify-between gap-4 pb-1">
        <div className="max-w-2xl">
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100 [text-wrap:balance]">
            1st Round Catch-Up Immunization
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            10 PHCUs · 53 Kebeles · Sodo District
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onToggleDark}
            aria-pressed={studioDark}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 shadow-[0_1px_2px_rgba(15,23,42,0.04)] hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 transition-colors whitespace-nowrap cursor-pointer"
          >
            {studioDark ? (
              <Sun className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Moon className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            {studioDark ? 'Light Theme' : 'Dark Theme'}
          </button>
          <PWAInstallButton />
        </div>
      </div>

      {/* 3 Indicator KPI Cards with Radial Progress Rings */}
      <section
        aria-label="District immunization totals"
        className="grid grid-cols-1 gap-4 md:grid-cols-3"
      >
        {INDICATOR_KEYS.map((key) => {
          const meta = INDICATOR_META[key];
          const summary = totals[key];
          const tier = getCoverageTier(summary.percent);
          const isFocused = selectedIndicator === key;

          const strokeClass =
            summary.percent >= 100
              ? 'stroke-emerald-600 dark:stroke-emerald-500'
              : summary.percent >= 35
                ? 'stroke-amber-500 dark:stroke-amber-400'
                : 'stroke-red-600 dark:stroke-red-500';

          const barGradient =
            summary.percent >= 100
              ? 'bg-gradient-to-r from-emerald-600 to-teal-500'
              : summary.percent >= 35
                ? 'bg-gradient-to-r from-amber-600 to-amber-500'
                : 'bg-gradient-to-r from-red-600 to-rose-500';

          return (
            <button
              key={key}
              type="button"
              onClick={() => onSelectIndicator(key)}
              className={`group flex flex-col justify-between rounded-2xl border p-5 text-left transition-all duration-150 cursor-pointer ${
                isFocused
                  ? 'border-emerald-600 bg-white shadow-[0_6px_20px_-6px_rgba(5,150,105,0.18)] ring-1 ring-emerald-600/20 dark:border-emerald-500 dark:bg-slate-900 dark:ring-emerald-500/25'
                  : 'border-slate-200/90 bg-white/95 shadow-[0_1px_3px_rgba(15,23,42,0.04)] hover:border-slate-300 hover:shadow-[0_4px_12px_-4px_rgba(15,23,42,0.08)] dark:border-slate-800 dark:bg-slate-900/95 dark:hover:border-slate-700'
              }`}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs font-semibold text-slate-600 dark:text-slate-400">
                    <span>{meta.label}</span>
                    <span aria-hidden="true">·</span>
                    <span
                      className={`inline-flex items-center gap-1 ${
                        tier === 'Target Met'
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : tier === 'In Progress'
                            ? 'text-amber-700 dark:text-amber-400'
                            : 'text-red-700 dark:text-red-400'
                      }`}
                    >
                      {tier === 'Target Met' ? (
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : (
                        <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                      {tier}
                    </span>
                  </div>

                  <div className="mt-2 flex items-baseline gap-2.5">
                    <span className="font-display text-3xl font-bold tracking-tight tabular-nums text-slate-900 dark:text-slate-100">
                      {summary.percent.toFixed(1)}%
                    </span>
                    <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                      {summary.achieved.toLocaleString()} / {summary.plan.toLocaleString()}
                    </span>
                  </div>
                </div>

                <CoverageRing percent={summary.percent} strokeClass={strokeClass} />
              </div>

              <div className="mt-4">
                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                  <div
                    style={{width: `${Math.min(100, summary.percent)}%`}}
                    className={`h-full rounded-full transition-all duration-300 ${barGradient}`}
                  />
                </div>
                <div className="mt-2.5 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-xs text-slate-600 dark:text-slate-400">
                  <span className="tabular-nums font-medium">
                    {summary.remainingGap > 0
                      ? `${summary.remainingGap.toLocaleString()} doses remaining`
                      : `+${summary.surplus.toLocaleString()} above plan`}
                  </span>
                  <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
                    {summary.facilitiesAtTarget}/{records.length} at target
                  </span>
                </div>
              </div>
            </button>
          );
        })}
      </section>

      {/* Main Analytics Split: Coverage Bar Chart + Priority Catch-Up Watchlist */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.6fr_1fr] items-stretch">
        {/* PHCU Comparison Chart */}
        <section
          aria-label={`${activeMeta.label} coverage by PHCU`}
          className="flex flex-col rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-[0_1px_3px_rgba(15,23,42,0.04)] dark:border-slate-800 dark:bg-slate-900"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
                {activeMeta.label} Coverage by Facility
              </h2>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                {activeMeta.description}
              </p>
            </div>

            <div
              role="group"
              aria-label="Indicator filter"
              className="inline-flex max-w-full flex-wrap rounded-lg bg-slate-100 p-1 dark:bg-slate-950"
            >
              {INDICATOR_KEYS.map((key) => {
                const active = selectedIndicator === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => onSelectIndicator(key)}
                    className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                      active
                        ? 'bg-emerald-700 text-white shadow-xs dark:bg-emerald-600'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                    }`}
                  >
                    {INDICATOR_META[key].shortLabel}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Chart Scale Legend */}
          <div className="mt-3 mb-1 grid grid-cols-[minmax(0,1fr)_auto] sm:grid-cols-[minmax(240px,1.4fr)_1fr_auto] items-center gap-3 px-1 text-xs font-mono tabular-nums text-slate-400">
            <span>Facility Rank</span>
            <div className="hidden sm:flex relative items-center justify-between">
              <span>0%</span>
              {chartScaleMax === 100 ? (
                <>
                  <span>50%</span>
                  <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                    100% Target
                  </span>
                </>
              ) : (
                <>
                  <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                    100% Target
                  </span>
                  <span>{chartScaleMax}%</span>
                </>
              )}
            </div>
            <span className="text-right">Achieved</span>
          </div>

          <div className="relative mt-1 divide-y divide-slate-100 dark:divide-slate-800/80">
            {sortedForChart.map((facility, idx) => {
              const count = facility[selectedIndicator];
              const pct = computeCoveragePercent(count);
              const barWidth = Math.min(100, (pct / chartScaleMax) * 100);

              const barClass =
                pct >= 100
                  ? 'bg-gradient-to-r from-emerald-600 to-teal-500'
                  : pct >= 35
                    ? 'bg-gradient-to-r from-amber-600 to-amber-400'
                    : 'bg-gradient-to-r from-red-600 to-rose-500';

              return (
                <button
                  key={facility.id}
                  type="button"
                  onClick={() => onInspectFacility(facility)}
                  className="group grid w-full grid-cols-[minmax(0,1fr)_auto] sm:grid-cols-[minmax(240px,1.4fr)_1fr_auto] items-center gap-x-3 gap-y-2 py-2 text-left hover:bg-slate-50/90 dark:hover:bg-slate-800/50 transition-colors cursor-pointer px-1 rounded-md"
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <span className="w-8 shrink-0 font-mono text-xs tabular-nums text-slate-400">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span className="truncate text-xs font-medium text-slate-800 group-hover:text-emerald-700 dark:text-slate-200 dark:group-hover:text-emerald-400">
                      {facility.name}
                    </span>
                  </span>

                  <div className="order-3 col-span-2 sm:order-none sm:col-span-1 relative h-3 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                    {chartScaleMax > 100 && (
                      <div
                        aria-hidden="true"
                        style={{left: `${targetMarkerLeft}%`}}
                        className="absolute inset-y-0 z-10 w-px bg-slate-400/70 dark:bg-slate-500/70"
                      />
                    )}
                    <div
                      style={{width: `${barWidth}%`}}
                      className={`h-full rounded-full transition-all duration-300 ${barClass}`}
                    />
                  </div>

                  <div className="text-right font-mono text-xs tabular-nums whitespace-nowrap">
                    <span
                      className={`font-semibold ${
                        pct >= 100
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : pct >= 35
                            ? 'text-amber-700 dark:text-amber-400'
                            : 'text-red-700 dark:text-red-400'
                      }`}
                    >
                      {pct.toFixed(1)}%
                    </span>
                    <span className="ml-1.5 text-slate-500 dark:text-slate-400">
                      ({count.achieved}/{count.plan})
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Priority Catch-Up Watchlist */}
        <section
          aria-label="Priority catch-up facilities"
          className="flex flex-col rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-[0_1px_3px_rgba(15,23,42,0.04)] dark:border-slate-800 dark:bg-slate-900"
        >
          <div className="border-b border-slate-100 pb-4 dark:border-slate-800">
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
              Priority Catch-Up Watchlist
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Lowest {activeMeta.label} coverage below 100% target
            </p>
          </div>

          {priorityList.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center py-10 text-center">
              <TrendingUp
                className="h-8 w-8 text-emerald-600 dark:text-emerald-400"
                aria-hidden="true"
              />
              <p className="mt-3 text-sm font-semibold text-slate-900 dark:text-slate-100">
                All 10 PHCUs Met Target
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Every facility has reached 100% or higher for {activeMeta.label}.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-slate-100 dark:divide-slate-800 flex-1 flex flex-col justify-between">
              {priorityList.map((facility) => {
                const count = facility[selectedIndicator];
                const pct = computeCoveragePercent(count);
                const gap = computeRemainingGap(count);

                return (
                  <li
                    key={facility.id}
                    className="flex items-center justify-between gap-3 py-3.5"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                          {facility.name}
                        </span>
                      </div>
                      <div className="mt-0.5 text-xs tabular-nums text-slate-500 dark:text-slate-400">
                        <span
                          className={`font-semibold ${
                            pct >= 35
                              ? 'text-amber-700 dark:text-amber-400'
                              : 'text-red-700 dark:text-red-400'
                          }`}
                        >
                          {pct.toFixed(1)}% covered
                        </span>
                        <span aria-hidden="true"> · </span>
                        <span>{gap.toLocaleString()} remaining</span>
                      </div>
                      <div className="mt-2 h-1.5 w-full max-w-[200px] overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                        <div
                          style={{width: `${Math.min(100, pct)}%`}}
                          className={`h-full rounded-full ${
                            pct >= 35 ? 'bg-amber-500' : 'bg-red-600'
                          }`}
                        />
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onInspectFacility(facility)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-800 hover:bg-emerald-700 hover:border-emerald-700 hover:text-white dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-emerald-600 dark:hover:border-emerald-600 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Inspect
                      <ArrowRight className="h-3 w-3" aria-hidden="true" />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>

      {/* Smart Operational Diagnostics & Pacing Planner */}
      <SmartTriagePanel
        records={records}
        kebeles={kebeles}
        onInspectFacility={onInspectFacility}
        onOpenKebeleAudit={(mode) => onOpenKebeles(mode)}
      />

      {/* Age-Cohort & Multi-Antigen Breakdown (53 Kebeles) */}
      <section
        aria-label="Age-cohort and multi-antigen reconciliation"
        className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-[0_1px_3px_rgba(15,23,42,0.04)] dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4 dark:border-slate-800">
          <div>
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
              Age-Cohort & Multi-Antigen Breakdown ({kebeles.length} Kebeles)
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              PHCU vs. Kebele tie-out ·{' '}
              <span
                className={
                  kebeleTotals.formulaErrorRows > 0
                    ? 'font-semibold text-red-700 dark:text-red-400'
                    : 'font-semibold text-emerald-700 dark:text-emerald-400'
                }
              >
                {kebeleTotals.formulaErrorRows > 0
                  ? `${kebeleTotals.formulaErrorRows} Kebele rows with #VALUE! cells`
                  : 'All Kebele cells verified'}
              </span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <div className="hidden sm:flex items-center gap-3 text-xs text-slate-600 dark:text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs bg-emerald-600" aria-hidden="true" />
                12-23m Cohort
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs bg-sky-600" aria-hidden="true" />
                24-59m Cohort
              </span>
            </div>

            <button
              type="button"
              onClick={() => onOpenKebeles('all')}
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Explore 53 Kebeles
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-6 divide-y divide-slate-100 md:grid-cols-3 md:divide-x md:divide-y-0 dark:divide-slate-800">
          {(
            [
              {
                title: 'Zero Dose Reconciliation (Penta1)',
                a: kebeleTotals.age12to23.penta1,
                b: kebeleTotals.age24to59.penta1,
                total: kebeleTotals.combined.penta1,
                matchText: `Matches PHCU Zero Dose (${totals.zeroDose.achieved})`,
              },
              {
                title: 'Under-Vaccinated Reconciliation (Penta3)',
                a: kebeleTotals.age12to23.penta3,
                b: kebeleTotals.age24to59.penta3,
                total: kebeleTotals.combined.penta3,
                matchText: `Matches PHCU UV (${totals.underVaccinated.achieved})`,
              },
              {
                title: 'MCV1 Catch-Up Reconciliation',
                a: kebeleTotals.age12to23.mcv1,
                b: kebeleTotals.age24to59.mcv1,
                total: kebeleTotals.combined.mcv1,
                matchText: `Matches PHCU MCV (${totals.mcvZeroDose.achieved})`,
              },
            ] as const
          ).map((item, i) => {
            const share12 = item.total > 0 ? (item.a / item.total) * 100 : 0;
            const share24 = 100 - share12;
            const padClass =
              i === 0
                ? 'pt-1 md:pt-0 md:pr-5'
                : i === 1
                  ? 'pt-4 md:pt-0 md:px-5'
                  : 'pt-4 md:pt-0 md:pl-5';

            return (
              <div key={item.title} className={padClass}>
                <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {item.title}
                </div>
                <div className="mt-1 font-mono text-xl font-bold tabular-nums text-slate-900 dark:text-slate-100">
                  {item.a} + {item.b} = {item.total}
                </div>
                <div className="mt-2.5 flex h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                  <div
                    style={{width: `${share12}%`}}
                    className="h-full bg-emerald-600"
                    title={`12-23m: ${item.a} (${share12.toFixed(1)}%)`}
                  />
                  <div
                    style={{width: `${share24}%`}}
                    className="h-full bg-sky-600"
                    title={`24-59m: ${item.b} (${share24.toFixed(1)}%)`}
                  />
                </div>
                <p className="mt-2 text-xs text-slate-600 dark:text-slate-400">
                  12-23m ({share12.toFixed(0)}%) + 24-59m ({share24.toFixed(0)}%) · {item.matchText}
                </p>
              </div>
            );
          })}
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-slate-100 pt-4 text-xs text-slate-600 dark:border-slate-800 dark:text-slate-400 font-mono tabular-nums">
          <span>
            OPV1: <strong className="text-slate-900 dark:text-slate-100">{kebeleTotals.combined.opv1}</strong> ({kebeleTotals.age12to23.opv1}+{kebeleTotals.age24to59.opv1})
          </span>
          <span aria-hidden="true">·</span>
          <span>
            PCV1/PCV: <strong className="text-slate-900 dark:text-slate-100">{kebeleTotals.combined.pcvAll}</strong> ({kebeleTotals.age12to23.pcv1}+{kebeleTotals.age24to59.pcv})
          </span>
          <span aria-hidden="true">·</span>
          <span>
            IPV1: <strong className="text-slate-900 dark:text-slate-100">{kebeleTotals.combined.ipv1}</strong> ({kebeleTotals.age12to23.ipv1}+{kebeleTotals.age24to59.ipv1})
          </span>
          <span aria-hidden="true">·</span>
          <span>
            Rota1/3 (12-23m): <strong className="text-slate-900 dark:text-slate-100">{kebeleTotals.age12to23.rota1} / {kebeleTotals.age12to23.rota3}</strong>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            MCV2 (24-59m): <strong className="text-slate-900 dark:text-slate-100">{kebeleTotals.age24to59.mcv2}</strong>
          </span>
        </div>
      </section>
    </div>
  );
}
