import {ArrowUpDown, Search} from 'lucide-react';
import {useMemo, useState} from 'react';
import type {IndicatorKey, PhcuFacilityRecord} from '../data/phcuData';
import {
  computeCoveragePercent,
  computePhcuTotals,
  computeRemainingGap,
  filterAndSortFacilities,
  type SortField,
  type StatusFilter,
} from '../utils/phcuAnalytics';

interface PhcuTableViewProps {
  records: PhcuFacilityRecord[];
  onInspectFacility: (facility: PhcuFacilityRecord) => void;
}

export function PhcuTableView({records, onInspectFacility}: PhcuTableViewProps) {
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [indicatorFocus, setIndicatorFocus] = useState<IndicatorKey>('zeroDose');
  const [sortField, setSortField] = useState<SortField>('sNo');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');

  const totals = useMemo(() => computePhcuTotals(records), [records]);

  const rows = useMemo(
    () =>
      filterAndSortFacilities(records, {
        query,
        statusFilter,
        indicatorFocus,
        sortField,
        sortDir,
      }),
    [records, query, statusFilter, indicatorFocus, sortField, sortDir],
  );

  const toggleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDir(field === 'sNo' || field === 'name' ? 'asc' : 'desc');
    }
  };

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-slate-100">
            PHCU Catch-Up Performance Matrix
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Complete facility breakdown across Zero Dose, Under-Vaccinated, and MCV Zero Dose indicators
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              aria-label="Search PHCU facility"
              placeholder="Search PHCU name..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-52 rounded-lg border border-slate-300 bg-white py-1.5 pr-3 pl-8 text-xs text-slate-900 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            />
          </div>

          <select
            aria-label="Filter indicator focus"
            value={indicatorFocus}
            onChange={(e) => setIndicatorFocus(e.target.value as IndicatorKey)}
            className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-800 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          >
            <option value="zeroDose">Zero Dose Focus</option>
            <option value="underVaccinated">Under-Vaccinated Focus</option>
            <option value="mcvZeroDose">MCV Zero Dose Focus</option>
          </select>

          <div
            role="group"
            aria-label="Target status filter"
            className="inline-flex rounded-lg bg-slate-100 p-1 dark:bg-slate-900"
          >
            {(
              [
                {id: 'all', label: 'All'},
                {id: 'below_target', label: 'Below 100%'},
                {id: 'target_met', label: 'Target Met'},
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setStatusFilter(opt.id)}
                className={`rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap cursor-pointer ${
                  statusFilter === opt.id
                    ? 'bg-emerald-700 text-white shadow-xs dark:bg-emerald-600'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-slate-200/90 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04)] dark:border-slate-800 dark:bg-slate-900">
        <table className="w-full min-w-[1280px] border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/90 text-slate-600 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400">
              <th rowSpan={2} className="px-4 py-2.5 font-semibold">
                <button
                  type="button"
                  onClick={() => toggleSort('sNo')}
                  className="inline-flex items-center gap-1 cursor-pointer hover:text-slate-900 dark:hover:text-slate-100"
                >
                  S.No
                  <ArrowUpDown className="h-3 w-3" aria-hidden="true" />
                </button>
              </th>
              <th rowSpan={2} className="px-4 py-2.5 font-semibold">
                <button
                  type="button"
                  onClick={() => toggleSort('name')}
                  className="inline-flex items-center gap-1 cursor-pointer hover:text-slate-900 dark:hover:text-slate-100"
                >
                  Name PHCU
                  <ArrowUpDown className="h-3 w-3" aria-hidden="true" />
                </button>
              </th>
              <th
                colSpan={4}
                className="border-l border-slate-200 px-3 py-2 text-center font-semibold text-slate-800 dark:border-slate-800 dark:text-slate-200"
              >
                Zero Dose
              </th>
              <th
                colSpan={3}
                className="border-l border-slate-200 px-3 py-2 text-center font-semibold text-slate-800 dark:border-slate-800 dark:text-slate-200"
              >
                Under-Vaccinated
              </th>
              <th
                colSpan={3}
                className="border-l border-slate-200 px-3 py-2 text-center font-semibold text-slate-800 dark:border-slate-800 dark:text-slate-200"
              >
                MCV Zero Dose
              </th>
            </tr>
            <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-500 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-400">
              <th className="border-l border-slate-200 px-3 py-2 text-right dark:border-slate-800">
                Plan
              </th>
              <th className="px-3 py-2 text-right">Achieve</th>
              <th className="px-3 py-2 text-right">
                <button
                  type="button"
                  onClick={() => toggleSort('zeroDosePct')}
                  className="inline-flex items-center gap-1 cursor-pointer hover:text-slate-900 dark:hover:text-slate-100"
                >
                  %
                  <ArrowUpDown className="h-3 w-3" aria-hidden="true" />
                </button>
              </th>
              <th className="px-3 py-2 text-right">
                <button
                  type="button"
                  onClick={() => toggleSort('zeroDoseGap')}
                  className="inline-flex items-center gap-1 cursor-pointer hover:text-slate-900 dark:hover:text-slate-100"
                >
                  Gap
                  <ArrowUpDown className="h-3 w-3" aria-hidden="true" />
                </button>
              </th>
              <th className="border-l border-slate-200 px-3 py-2 text-right dark:border-slate-800">
                Plan
              </th>
              <th className="px-3 py-2 text-right">Achieve</th>
              <th className="px-3 py-2 text-right">
                <button
                  type="button"
                  onClick={() => toggleSort('underVaccinatedPct')}
                  className="inline-flex items-center gap-1 cursor-pointer hover:text-slate-900 dark:hover:text-slate-100"
                >
                  %
                  <ArrowUpDown className="h-3 w-3" aria-hidden="true" />
                </button>
              </th>
              <th className="border-l border-slate-200 px-3 py-2 text-right dark:border-slate-800">
                Plan
              </th>
              <th className="px-3 py-2 text-right">Achieve</th>
              <th className="px-3 py-2 text-right">
                <button
                  type="button"
                  onClick={() => toggleSort('mcvPct')}
                  className="inline-flex items-center gap-1 cursor-pointer hover:text-slate-900 dark:hover:text-slate-100"
                >
                  %
                  <ArrowUpDown className="h-3 w-3" aria-hidden="true" />
                </button>
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {rows.length === 0 ? (
              <tr>
                <td
                  colSpan={12}
                  className="px-4 py-10 text-center text-sm text-slate-500 dark:text-slate-400"
                >
                  No PHCU facilities match your search or filter.
                </td>
              </tr>
            ) : (
              rows.map((r) => {
                const zdPct = computeCoveragePercent(r.zeroDose);
                const zdGap = computeRemainingGap(r.zeroDose);
                const uvPct = computeCoveragePercent(r.underVaccinated);
                const mcvPct = computeCoveragePercent(r.mcvZeroDose);

                return (
                  <tr
                    key={r.id}
                    onClick={() => onInspectFacility(r)}
                    className="odd:bg-white even:bg-slate-50/45 hover:bg-emerald-50/40 dark:odd:bg-slate-900 dark:even:bg-slate-950/35 dark:hover:bg-emerald-950/25 transition-colors cursor-pointer"
                  >
                    <td className="px-4 py-3 font-mono tabular-nums text-slate-500 dark:text-slate-400">
                      {r.sNo}
                    </td>
                    <td className="px-4 py-3 font-semibold text-slate-900 dark:text-slate-100">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onInspectFacility(r);
                        }}
                        className="text-left hover:text-emerald-700 dark:hover:text-emerald-400 hover:underline cursor-pointer"
                      >
                        {r.name}
                      </button>
                    </td>
                    <td className="border-l border-slate-100 px-3 py-3 text-right font-mono tabular-nums dark:border-slate-800">
                      {r.zeroDose.plan}
                    </td>
                    <td className="px-3 py-3 text-right font-mono tabular-nums">
                      {r.zeroDose.achieved}
                    </td>
                    <td className="px-3 py-3 text-right font-mono tabular-nums">
                      <div className="inline-flex flex-col items-end gap-1">
                        <span
                          className={`font-semibold ${
                            zdPct >= 100
                              ? 'text-emerald-700 dark:text-emerald-400'
                              : zdPct >= 35
                                ? 'text-amber-700 dark:text-amber-400'
                                : 'text-red-700 dark:text-red-400'
                          }`}
                        >
                          {zdPct.toFixed(1)}%
                        </span>
                        <span className="h-1 w-12 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                          <span
                            style={{width: `${Math.min(100, zdPct)}%`}}
                            className={`block h-full rounded-full ${
                              zdPct >= 100
                                ? 'bg-emerald-600'
                                : zdPct >= 35
                                  ? 'bg-amber-500'
                                  : 'bg-red-600'
                            }`}
                          />
                        </span>
                      </div>
                    </td>
                    <td className="px-3 py-3 text-right font-mono tabular-nums text-slate-600 dark:text-slate-400">
                      {zdGap}
                    </td>
                    <td className="border-l border-slate-100 px-3 py-3 text-right font-mono tabular-nums dark:border-slate-800">
                      {r.underVaccinated.plan}
                    </td>
                    <td className="px-3 py-3 text-right font-mono tabular-nums">
                      {r.underVaccinated.achieved}
                    </td>
                    <td
                      className={`px-3 py-3 text-right font-mono font-semibold tabular-nums ${
                        uvPct >= 100
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : 'text-amber-700 dark:text-amber-400'
                      }`}
                    >
                      {uvPct.toFixed(1)}%
                    </td>
                    <td className="border-l border-slate-100 px-3 py-3 text-right font-mono tabular-nums dark:border-slate-800">
                      {r.mcvZeroDose.plan}
                    </td>
                    <td className="px-3 py-3 text-right font-mono tabular-nums">
                      {r.mcvZeroDose.achieved}
                    </td>
                    <td
                      className={`px-3 py-3 text-right font-mono font-semibold tabular-nums ${
                        mcvPct >= 100
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : 'text-amber-700 dark:text-amber-400'
                      }`}
                    >
                      {mcvPct.toFixed(1)}%
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>

          <tfoot>
            <tr className="border-t-2 border-slate-200 bg-slate-50 font-semibold text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100">
              <td className="px-4 py-3 font-mono tabular-nums">11</td>
              <td className="px-4 py-3">Total (All PHCUs)</td>
              <td className="border-l border-slate-200 px-3 py-3 text-right font-mono tabular-nums dark:border-slate-800">
                {totals.zeroDose.plan.toLocaleString()}
              </td>
              <td className="px-3 py-3 text-right font-mono tabular-nums">
                {totals.zeroDose.achieved.toLocaleString()}
              </td>
              <td className="px-3 py-3 text-right font-mono tabular-nums">
                {totals.zeroDose.percent.toFixed(1)}%
              </td>
              <td className="px-3 py-3 text-right font-mono tabular-nums">
                {totals.zeroDose.remainingGap.toLocaleString()}
              </td>
              <td className="border-l border-slate-200 px-3 py-3 text-right font-mono tabular-nums dark:border-slate-800">
                {totals.underVaccinated.plan.toLocaleString()}
              </td>
              <td className="px-3 py-3 text-right font-mono tabular-nums">
                {totals.underVaccinated.achieved.toLocaleString()}
              </td>
              <td className="px-3 py-3 text-right font-mono tabular-nums">
                {totals.underVaccinated.percent.toFixed(1)}%
              </td>
              <td className="border-l border-slate-200 px-3 py-3 text-right font-mono tabular-nums dark:border-slate-800">
                {totals.mcvZeroDose.plan.toLocaleString()}
              </td>
              <td className="px-3 py-3 text-right font-mono tabular-nums">
                {totals.mcvZeroDose.achieved.toLocaleString()}
              </td>
              <td className="px-3 py-3 text-right font-mono tabular-nums">
                {totals.mcvZeroDose.percent.toFixed(1)}%
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}
