import {AlertTriangle, ArrowRight, CheckCircle2, Compass} from 'lucide-react';
import {useMemo, useState} from 'react';
import type {KebeleRecord} from '../data/kebeleData';
import type {PhcuFacilityRecord} from '../data/phcuData';
import {
  buildSmartDiagnostics,
  computeCampaignPacing,
  type SmartDiagnosticItem,
} from '../utils/smartInsights';

interface SmartTriagePanelProps {
  records: PhcuFacilityRecord[];
  kebeles: KebeleRecord[];
  onInspectFacility: (facility: PhcuFacilityRecord) => void;
  onOpenKebeleAudit: (mode: 'errors' | 'unplanned') => void;
}

const SWEEP_WINDOWS = [3, 5, 7, 10] as const;

export function SmartTriagePanel({
  records,
  kebeles,
  onInspectFacility,
  onOpenKebeleAudit,
}: SmartTriagePanelProps) {
  const [campaignDays, setCampaignDays] = useState<number>(5);

  const pacing = useMemo(
    () => computeCampaignPacing(records, campaignDays, 25),
    [records, campaignDays],
  );
  const diagnostics = useMemo(
    () => buildSmartDiagnostics(records, kebeles),
    [records, kebeles],
  );

  const handleDiagnosticAction = (item: SmartDiagnosticItem) => {
    if (item.actionType === 'fix_kebele_errors') {
      onOpenKebeleAudit('errors');
    } else if (item.actionType === 'open_unplanned_kebeles') {
      onOpenKebeleAudit('unplanned');
    } else if (item.actionType === 'open_facility' && item.targetId) {
      const target = records.find((r) => r.id === item.targetId);
      if (target) onInspectFacility(target);
    }
  };

  return (
    <section
      aria-label="Smart campaign intelligence and daily pacing"
      className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-[0_1px_3px_rgba(15,23,42,0.04)] dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4 dark:border-slate-800">
        <div className="flex items-start gap-2.5">
          <Compass
            className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700 dark:text-emerald-400"
            aria-hidden="true"
          />
          <div>
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
              Smart Campaign Intelligence & Daily Pacing
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Gap analysis, audit alerts &amp; team pacing (25 doses/team/day)
            </p>
          </div>
        </div>

        <div
          role="group"
          aria-label="Target sweep duration"
          className="inline-flex flex-wrap rounded-lg bg-slate-100 p-1 dark:bg-slate-950"
        >
          {SWEEP_WINDOWS.map((days) => {
            const active = campaignDays === days;
            return (
              <button
                key={days}
                type="button"
                aria-pressed={active}
                onClick={() => setCampaignDays(days)}
                className={`rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-emerald-700 text-white shadow-xs dark:bg-emerald-600'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                }`}
              >
                {days} Days
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-6 xl:grid-cols-[1fr_1.15fr]">
        {/* Left: Operational Diagnostics */}
        <div className="space-y-3 min-w-0">
          <h3 className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            Automated District Diagnostics
          </h3>
          <ul className="divide-y divide-slate-100 border-t border-slate-100 dark:divide-slate-800 dark:border-slate-800">
            {diagnostics.map((item) => (
              <li
                key={item.id}
                className="flex flex-wrap sm:flex-nowrap items-start justify-between gap-3 py-3"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs font-semibold">
                    {item.severity === 'nominal' ? (
                      <CheckCircle2
                        className="h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400"
                        aria-hidden="true"
                      />
                    ) : (
                      <AlertTriangle
                        className={`h-3.5 w-3.5 shrink-0 ${
                          item.severity === 'critical'
                            ? 'text-red-600 dark:text-red-400'
                            : 'text-amber-600 dark:text-amber-400'
                        }`}
                        aria-hidden="true"
                      />
                    )}
                    <span
                      className={
                        item.severity === 'critical'
                          ? 'text-red-700 dark:text-red-400'
                          : item.severity === 'warning'
                            ? 'text-amber-700 dark:text-amber-400'
                            : 'text-emerald-700 dark:text-emerald-400'
                      }
                    >
                      {item.category}
                    </span>
                    <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
                      ·
                    </span>
                    <span className="text-slate-900 dark:text-slate-100">
                      {item.title}
                    </span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                    {item.detail}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => handleDiagnosticAction(item)}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-800 hover:bg-emerald-700 hover:border-emerald-700 hover:text-white dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-emerald-600 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {item.actionLabel}
                  <ArrowRight className="h-3 w-3" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        </div>

        {/* Right: Adaptive Outreach Pacing Table */}
        <div className="space-y-3 min-w-0">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              {campaignDays}-Day Zero Dose Deployment Plan
            </h3>
            <div className="font-mono text-xs tabular-nums text-slate-600 dark:text-slate-400">
              <strong className="text-slate-900 dark:text-slate-100">
                {pacing.districtDailyTarget.toLocaleString()}
              </strong>{' '}
              doses/day ·{' '}
              <strong className="text-slate-900 dark:text-slate-100">
                {pacing.totalTeamsNeeded}
              </strong>{' '}
              teams needed
            </div>
          </div>

          <div className="overflow-x-auto border-t border-slate-100 dark:border-slate-800">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 text-slate-500 dark:border-slate-800 dark:text-slate-400">
                  <th className="py-2 pr-2 font-semibold whitespace-nowrap">PHCU</th>
                  <th className="px-2 py-2 text-right font-semibold whitespace-nowrap">Gap</th>
                  <th className="px-2 py-2 text-right font-semibold whitespace-nowrap">Share</th>
                  <th className="px-2 py-2 text-right font-semibold whitespace-nowrap">Quota</th>
                  <th className="py-2 pl-2 text-right font-semibold whitespace-nowrap">Teams</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {pacing.plans.slice(0, 5).map((item) => (
                  <tr
                    key={item.facility.id}
                    onClick={() => onInspectFacility(item.facility)}
                    className="hover:bg-emerald-50/40 dark:hover:bg-emerald-950/25 cursor-pointer transition-colors"
                  >
                    <td className="py-2.5 pr-2 font-medium text-slate-900 dark:text-slate-100">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onInspectFacility(item.facility);
                        }}
                        className="text-left hover:text-emerald-700 dark:hover:text-emerald-400 hover:underline cursor-pointer"
                      >
                        {item.facility.name}
                      </button>
                    </td>
                    <td className="px-2 py-2.5 text-right font-mono tabular-nums text-red-700 dark:text-red-400">
                      {item.remainingZeroDose.toLocaleString()}
                    </td>
                    <td className="px-2 py-2.5 text-right font-mono tabular-nums text-slate-600 dark:text-slate-400">
                      {item.gapSharePct.toFixed(1)}%
                    </td>
                    <td className="px-2 py-2.5 text-right font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                      {item.dailyTarget}/day
                    </td>
                    <td className="py-2.5 pl-2 text-right font-mono tabular-nums text-emerald-700 dark:text-emerald-400">
                      {item.recommendedTeams}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}
