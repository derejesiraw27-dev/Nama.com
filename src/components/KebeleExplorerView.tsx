import {AlertTriangle, ArrowUpDown, Search} from 'lucide-react';
import {useEffect, useMemo, useState} from 'react';
import type {KebeleRecord} from '../data/kebeleData';
import {
  computeKebeleTotals,
  filterAndSortKebeles,
  getKebeleErrorFields,
  hasKebeleFormulaError,
  type KebeleSortKey,
} from '../utils/kebeleAnalytics';

export type KebeleCohortTab = 'combined' | 'age12to23' | 'age24to59';
export type KebeleAuditPreset = 'all' | 'errors' | 'unplanned';

interface KebeleExplorerViewProps {
  kebeles: KebeleRecord[];
  auditPreset?: KebeleAuditPreset;
  onInspectKebele: (kebele: KebeleRecord) => void;
}

function CellVal({
  value,
  label,
}: {
  value: number | null;
  label?: string;
}) {
  if (value === null) {
    return (
      <span
        title={label ? `${label}: PDF formula error (#VALUE!)` : 'PDF formula error (#VALUE!)'}
        className="inline-flex items-center gap-1 font-mono text-xs font-semibold text-red-700 dark:text-red-400"
      >
        <AlertTriangle className="h-3 w-3 shrink-0" aria-hidden="true" />
        #VALUE!
      </span>
    );
  }
  return <span className="font-mono tabular-nums">{value}</span>;
}

export function KebeleExplorerView({
  kebeles,
  auditPreset = 'all',
  onInspectKebele,
}: KebeleExplorerViewProps) {
  const [cohortTab, setCohortTab] = useState<KebeleCohortTab>('combined');
  const [query, setQuery] = useState('');
  const [onlyErrors, setOnlyErrors] = useState(auditPreset === 'errors');
  const [onlyUnplanned, setOnlyUnplanned] = useState(auditPreset === 'unplanned');
  const [sortKey, setSortKey] = useState<KebeleSortKey>('sNo');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');

  useEffect(() => {
    setOnlyErrors(auditPreset === 'errors');
    setOnlyUnplanned(auditPreset === 'unplanned');
  }, [auditPreset]);

  const totals = useMemo(() => computeKebeleTotals(kebeles), [kebeles]);

  const rows = useMemo(() => {
    const base = filterAndSortKebeles(kebeles, {
      query,
      onlyErrors,
      sortKey,
      sortDir,
    });
    if (!onlyUnplanned) return base;
    return base.filter(
      (r) =>
        r.zdEstimate === 0 &&
        r.age12to23.penta1 + r.age24to59.penta1 + r.age12to23.mcv1 + r.age24to59.mcv1 >
          0,
    );
  }, [kebeles, query, onlyErrors, onlyUnplanned, sortKey, sortDir]);

  const toggleSort = (key: KebeleSortKey) => {
    if (sortKey === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir(key === 'sNo' || key === 'name' ? 'asc' : 'desc');
    }
  };

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 space-y-5">
      {/* Header & Toolbar */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-slate-100">
            53-Kebele Multi-Antigen Breakdown
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            <span>{kebeles.length} Kebeles</span>
            <span aria-hidden="true"> · </span>
            <span className="font-mono tabular-nums">
              ZD Est. {totals.zdEstimate.toLocaleString()}
            </span>
            <span aria-hidden="true"> · </span>
            <span className="font-mono tabular-nums">
              UV Est. {totals.uvEstimate.toLocaleString()}
            </span>
            <span aria-hidden="true"> · </span>
            <span className="font-mono tabular-nums">
              MCV1 Est. {totals.mcv1Estimate.toLocaleString()}
            </span>
            <span aria-hidden="true"> · </span>
            <span
              className={
                totals.formulaErrorRows > 0
                  ? 'font-semibold text-red-700 dark:text-red-400'
                  : 'font-semibold text-emerald-700 dark:text-emerald-400'
              }
            >
              {totals.formulaErrorRows > 0
                ? `${totals.formulaErrorRows} Formula Alerts (#VALUE!)`
                : 'All Cells Validated'}
            </span>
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
              aria-label="Search kebele name"
              placeholder="Search kebele..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-48 rounded-lg border border-slate-300 bg-white py-1.5 pr-3 pl-8 text-xs text-slate-900 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            />
          </div>

          <button
            type="button"
            aria-pressed={onlyErrors}
            onClick={() => {
              setOnlyErrors((v) => !v);
              setOnlyUnplanned(false);
            }}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
              onlyErrors
                ? 'border-red-600 bg-red-50 text-red-800 dark:border-red-500 dark:bg-red-950/60 dark:text-red-300'
                : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800'
            }`}
          >
            <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
            Formula Errors Only ({totals.formulaErrorRows})
          </button>

          <button
            type="button"
            aria-pressed={onlyUnplanned}
            onClick={() => {
              setOnlyUnplanned((v) => !v);
              setOnlyErrors(false);
            }}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
              onlyUnplanned
                ? 'border-amber-600 bg-amber-50 text-amber-800 dark:border-amber-500 dark:bg-amber-950/60 dark:text-amber-300'
                : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800'
            }`}
          >
            Unplanned Active
          </button>
        </div>
      </div>

      {/* Cohort Switcher + Cross-Report Strip */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-3 dark:border-slate-800">
        <div
          role="group"
          aria-label="Age cohort view"
          className="inline-flex max-w-full rounded-lg bg-slate-100 p-1 dark:bg-slate-900"
        >
          {(
            [
              {id: 'combined', label: 'Combined Summary', mobileLabel: 'Combined'},
              {id: 'age12to23', label: 'Age 12-23 Months', mobileLabel: '12-23 Months'},
              {id: 'age24to59', label: 'Age 24-59 Months', mobileLabel: '24-59 Months'},
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              aria-pressed={cohortTab === tab.id}
              onClick={() => setCohortTab(tab.id)}
              className={`rounded-md px-2.5 sm:px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                cohortTab === tab.id
                  ? 'bg-emerald-700 text-white shadow-xs dark:bg-emerald-600'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              <span className="sm:hidden">{tab.mobileLabel}</span>
              <span className="hidden sm:inline">{tab.label}</span>
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600 dark:text-slate-400 font-mono tabular-nums">
          <span>
            Penta1: <strong className="text-slate-900 dark:text-slate-100">{totals.combined.penta1}</strong> (
            {totals.age12to23.penta1}+{totals.age24to59.penta1})
          </span>
          <span aria-hidden="true">·</span>
          <span>
            Penta3: <strong className="text-slate-900 dark:text-slate-100">{totals.combined.penta3}</strong> (
            {totals.age12to23.penta3}+{totals.age24to59.penta3})
          </span>
          <span aria-hidden="true">·</span>
          <span>
            MCV1: <strong className="text-slate-900 dark:text-slate-100">{totals.combined.mcv1}</strong> (
            {totals.age12to23.mcv1}+{totals.age24to59.mcv1})
          </span>
          <span aria-hidden="true">·</span>
          <span>
            IPV1: <strong className="text-slate-900 dark:text-slate-100">{totals.combined.ipv1}</strong>
          </span>
        </div>
      </div>

      {/* Data Table */}
      <div className="overflow-x-auto rounded-2xl border border-slate-200/90 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04)] dark:border-slate-800 dark:bg-slate-900">
        {cohortTab === 'combined' && (
          <table className="w-full min-w-[1520px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400">
                <th className="px-3 py-2.5 font-semibold">
                  <button
                    type="button"
                    onClick={() => toggleSort('sNo')}
                    className="inline-flex items-center gap-1 cursor-pointer hover:text-slate-900 dark:hover:text-slate-100 whitespace-nowrap"
                  >
                    S/N
                    <ArrowUpDown className="h-3 w-3" aria-hidden="true" />
                  </button>
                </th>
                <th className="px-3 py-2.5 font-semibold">
                  <button
                    type="button"
                    onClick={() => toggleSort('name')}
                    className="inline-flex items-center gap-1 cursor-pointer hover:text-slate-900 dark:hover:text-slate-100 whitespace-nowrap"
                  >
                    Name kebele
                    <ArrowUpDown className="h-3 w-3" aria-hidden="true" />
                  </button>
                </th>
                <th className="border-l border-slate-200 px-3 py-2.5 text-right font-semibold dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => toggleSort('zdEstimate')}
                    className="inline-flex items-center gap-1 cursor-pointer hover:text-slate-900 dark:hover:text-slate-100 whitespace-nowrap"
                  >
                    ZD Est.
                    <ArrowUpDown className="h-3 w-3" aria-hidden="true" />
                  </button>
                </th>
                <th className="px-3 py-2.5 text-right font-semibold whitespace-nowrap">
                  UV Est.
                </th>
                <th className="px-3 py-2.5 text-right font-semibold whitespace-nowrap">
                  MCV1 Est.
                </th>
                <th className="border-l border-slate-200 px-3 py-2.5 text-right font-semibold dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => toggleSort('penta1Total')}
                    className="inline-flex items-center gap-1 cursor-pointer hover:text-slate-900 dark:hover:text-slate-100 whitespace-nowrap"
                  >
                    Penta1 (ZD)
                    <ArrowUpDown className="h-3 w-3" aria-hidden="true" />
                  </button>
                </th>
                <th className="px-3 py-2.5 text-right font-semibold">
                  <button
                    type="button"
                    onClick={() => toggleSort('penta3Total')}
                    className="inline-flex items-center gap-1 cursor-pointer hover:text-slate-900 dark:hover:text-slate-100 whitespace-nowrap"
                  >
                    Penta3 (UV)
                    <ArrowUpDown className="h-3 w-3" aria-hidden="true" />
                  </button>
                </th>
                <th className="px-3 py-2.5 text-right font-semibold">
                  <button
                    type="button"
                    onClick={() => toggleSort('mcv1Total')}
                    className="inline-flex items-center gap-1 cursor-pointer hover:text-slate-900 dark:hover:text-slate-100 whitespace-nowrap"
                  >
                    MCV1 Total
                    <ArrowUpDown className="h-3 w-3" aria-hidden="true" />
                  </button>
                </th>
                <th className="px-3 py-2.5 text-right font-semibold whitespace-nowrap">
                  OPV1 Total
                </th>
                <th className="px-3 py-2.5 text-right font-semibold whitespace-nowrap">
                  IPV1 Total
                </th>
                <th className="border-l border-slate-200 px-3 py-2.5 font-semibold dark:border-slate-800 whitespace-nowrap">
                  Data Quality
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {rows.length === 0 ? (
                <tr>
                  <td
                    colSpan={11}
                    className="px-4 py-10 text-center text-sm text-slate-500 dark:text-slate-400"
                  >
                    No kebeles match your search or filter.
                  </td>
                </tr>
              ) : (
                rows.map((r) => {
                  const errFields = getKebeleErrorFields(r);
                  const penta1 = r.age12to23.penta1 + r.age24to59.penta1;
                  const penta3 = r.age12to23.penta3 + r.age24to59.penta3;
                  const mcv1 = r.age12to23.mcv1 + r.age24to59.mcv1;
                  const opv1 = r.age12to23.opv1 + r.age24to59.opv1;
                  const ipv1 = r.age12to23.ipv1 + r.age24to59.ipv1;

                  return (
                    <tr
                      key={r.id}
                      onClick={() => onInspectKebele(r)}
                      className="odd:bg-white even:bg-slate-50/45 hover:bg-emerald-50/40 dark:odd:bg-slate-900 dark:even:bg-slate-950/35 dark:hover:bg-emerald-950/25 transition-colors cursor-pointer"
                    >
                      <td className="px-3 py-2.5 font-mono tabular-nums text-slate-500 dark:text-slate-400">
                        {r.sNo}
                      </td>
                      <td className="px-3 py-2.5 font-semibold text-slate-900 dark:text-slate-100">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onInspectKebele(r);
                          }}
                          className="text-left hover:text-emerald-700 dark:hover:text-emerald-400 hover:underline cursor-pointer"
                        >
                          {r.name}
                        </button>
                      </td>
                      <td className="border-l border-slate-100 px-3 py-2.5 text-right font-mono tabular-nums dark:border-slate-800">
                        {r.zdEstimate}
                      </td>
                      <td className="px-3 py-2.5 text-right font-mono tabular-nums">
                        {r.uvEstimate}
                      </td>
                      <td className="px-3 py-2.5 text-right font-mono tabular-nums">
                        {r.mcv1Estimate}
                      </td>
                      <td className="border-l border-slate-100 px-3 py-2.5 text-right font-mono tabular-nums dark:border-slate-800">
                        <span className="font-semibold text-slate-900 dark:text-slate-100">
                          {penta1}
                        </span>
                        <span className="ml-1 text-xs text-slate-400">
                          ({r.age12to23.penta1}+{r.age24to59.penta1})
                        </span>
                      </td>
                      <td className="px-3 py-2.5 text-right font-mono tabular-nums">
                        <span className="font-semibold text-slate-900 dark:text-slate-100">
                          {penta3}
                        </span>
                        <span className="ml-1 text-xs text-slate-400">
                          ({r.age12to23.penta3}+{r.age24to59.penta3})
                        </span>
                      </td>
                      <td className="px-3 py-2.5 text-right font-mono tabular-nums">
                        <span className="font-semibold text-slate-900 dark:text-slate-100">
                          {mcv1}
                        </span>
                        <span className="ml-1 text-xs text-slate-400">
                          ({r.age12to23.mcv1}+{r.age24to59.mcv1})
                        </span>
                      </td>
                      <td className="px-3 py-2.5 text-right font-mono tabular-nums">
                        {opv1}
                      </td>
                      <td className="px-3 py-2.5 text-right font-mono tabular-nums">
                        {ipv1}
                      </td>
                      <td className="border-l border-slate-100 px-3 py-2.5 dark:border-slate-800">
                        {errFields.length > 0 ? (
                          <span className="inline-flex items-center gap-1 font-medium text-red-700 dark:text-red-400 whitespace-nowrap">
                            <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                            #VALUE! ({errFields.join(', ')})
                          </span>
                        ) : (
                          <span className="text-slate-500 dark:text-slate-400">Valid</span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-slate-200 bg-slate-50 font-semibold text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100">
                <td className="px-3 py-3 font-mono tabular-nums">54</td>
                <td className="px-3 py-3">Total ({kebeles.length} Kebeles)</td>
                <td className="border-l border-slate-200 px-3 py-3 text-right font-mono tabular-nums dark:border-slate-800">
                  {totals.zdEstimate.toLocaleString()}
                </td>
                <td className="px-3 py-3 text-right font-mono tabular-nums">
                  {totals.uvEstimate.toLocaleString()}
                </td>
                <td className="px-3 py-3 text-right font-mono tabular-nums">
                  {totals.mcv1Estimate.toLocaleString()}
                </td>
                <td className="border-l border-slate-200 px-3 py-3 text-right font-mono tabular-nums dark:border-slate-800">
                  {totals.combined.penta1.toLocaleString()}
                </td>
                <td className="px-3 py-3 text-right font-mono tabular-nums">
                  {totals.combined.penta3.toLocaleString()}
                </td>
                <td className="px-3 py-3 text-right font-mono tabular-nums">
                  {totals.combined.mcv1.toLocaleString()}
                </td>
                <td className="px-3 py-3 text-right font-mono tabular-nums">
                  {totals.combined.opv1.toLocaleString()}
                </td>
                <td className="px-3 py-3 text-right font-mono tabular-nums">
                  {totals.combined.ipv1.toLocaleString()}
                </td>
                <td className="border-l border-slate-200 px-3 py-3 dark:border-slate-800 whitespace-nowrap">
                  {totals.formulaErrorRows > 0
                    ? `${totals.formulaErrorRows} rows need review`
                    : '0 formula errors'}
                </td>
              </tr>
            </tfoot>
          </table>
        )}

        {cohortTab === 'age12to23' && (
          <table className="w-full min-w-[1920px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400">
                <th className="px-3 py-2.5 font-semibold">S/N</th>
                <th className="px-3 py-2.5 font-semibold">Name kebele</th>
                <th className="border-l border-slate-200 px-2.5 py-2.5 text-right font-semibold dark:border-slate-800">OPV1</th>
                <th className="px-2.5 py-2.5 text-right font-semibold">OPV2</th>
                <th className="px-2.5 py-2.5 text-right font-semibold">OPV3</th>
                <th className="border-l border-slate-200 px-2.5 py-2.5 text-right font-semibold dark:border-slate-800">Penta1</th>
                <th className="px-2.5 py-2.5 text-right font-semibold">Penta2</th>
                <th className="px-2.5 py-2.5 text-right font-semibold">Penta3</th>
                <th className="border-l border-slate-200 px-2.5 py-2.5 text-right font-semibold dark:border-slate-800">PCV1</th>
                <th className="px-2.5 py-2.5 text-right font-semibold">PCV2</th>
                <th className="px-2.5 py-2.5 text-right font-semibold">PCV3</th>
                <th className="border-l border-slate-200 px-2.5 py-2.5 text-right font-semibold dark:border-slate-800">Rota1</th>
                <th className="px-2.5 py-2.5 text-right font-semibold">Rota2</th>
                <th className="px-2.5 py-2.5 text-right font-semibold">Rota3</th>
                <th className="border-l border-slate-200 px-2.5 py-2.5 text-right font-semibold dark:border-slate-800">IPV1</th>
                <th className="px-2.5 py-2.5 text-right font-semibold">IPV2</th>
                <th className="border-l border-slate-200 px-2.5 py-2.5 text-right font-semibold dark:border-slate-800">MCV1</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={17} className="px-4 py-10 text-center text-sm text-slate-500">
                    No kebeles match your search or filter.
                  </td>
                </tr>
              ) : (
                rows.map((r) => {
                  const a = r.age12to23;
                  return (
                    <tr
                      key={r.id}
                      onClick={() => onInspectKebele(r)}
                      className="odd:bg-white even:bg-slate-50/45 hover:bg-emerald-50/40 dark:odd:bg-slate-900 dark:even:bg-slate-950/35 dark:hover:bg-emerald-950/25 transition-colors cursor-pointer"
                    >
                      <td className="px-3 py-2.5 font-mono tabular-nums text-slate-500">
                        {r.sNo}
                      </td>
                      <td className="px-3 py-2.5 font-semibold text-slate-900 dark:text-slate-100">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onInspectKebele(r);
                          }}
                          className="text-left hover:text-emerald-700 dark:hover:text-emerald-400 hover:underline cursor-pointer"
                        >
                          {r.name}
                        </button>
                      </td>
                      <td className="border-l border-slate-100 px-2.5 py-2.5 text-right dark:border-slate-800"><CellVal value={a.opv1} /></td>
                      <td className="px-2.5 py-2.5 text-right"><CellVal value={a.opv2} /></td>
                      <td className="px-2.5 py-2.5 text-right"><CellVal value={a.opv3} label="12-23m OPV3" /></td>
                      <td className="border-l border-slate-100 px-2.5 py-2.5 text-right dark:border-slate-800"><CellVal value={a.penta1} /></td>
                      <td className="px-2.5 py-2.5 text-right"><CellVal value={a.penta2} /></td>
                      <td className="px-2.5 py-2.5 text-right"><CellVal value={a.penta3} /></td>
                      <td className="border-l border-slate-100 px-2.5 py-2.5 text-right dark:border-slate-800"><CellVal value={a.pcv1} /></td>
                      <td className="px-2.5 py-2.5 text-right"><CellVal value={a.pcv2} label="12-23m PCV2" /></td>
                      <td className="px-2.5 py-2.5 text-right"><CellVal value={a.pcv3} label="12-23m PCV3" /></td>
                      <td className="border-l border-slate-100 px-2.5 py-2.5 text-right dark:border-slate-800"><CellVal value={a.rota1} /></td>
                      <td className="px-2.5 py-2.5 text-right"><CellVal value={a.rota2} /></td>
                      <td className="px-2.5 py-2.5 text-right"><CellVal value={a.rota3} /></td>
                      <td className="border-l border-slate-100 px-2.5 py-2.5 text-right dark:border-slate-800"><CellVal value={a.ipv1} /></td>
                      <td className="px-2.5 py-2.5 text-right"><CellVal value={a.ipv2} /></td>
                      <td className="border-l border-slate-100 px-2.5 py-2.5 text-right dark:border-slate-800"><CellVal value={a.mcv1} /></td>
                    </tr>
                  );
                })
              )}
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-slate-200 bg-slate-50 font-semibold text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100">
                <td className="px-3 py-3 font-mono tabular-nums">54</td>
                <td className="px-3 py-3">Total (12-23 Months)</td>
                <td className="border-l border-slate-200 px-2.5 py-3 text-right font-mono tabular-nums dark:border-slate-800">{totals.age12to23.opv1}</td>
                <td className="px-2.5 py-3 text-right font-mono tabular-nums">{totals.age12to23.opv2}</td>
                <td className="px-2.5 py-3 text-right font-mono tabular-nums">{totals.age12to23.opv3}</td>
                <td className="border-l border-slate-200 px-2.5 py-3 text-right font-mono tabular-nums dark:border-slate-800">{totals.age12to23.penta1}</td>
                <td className="px-2.5 py-3 text-right font-mono tabular-nums">{totals.age12to23.penta2}</td>
                <td className="px-2.5 py-3 text-right font-mono tabular-nums">{totals.age12to23.penta3}</td>
                <td className="border-l border-slate-200 px-2.5 py-3 text-right font-mono tabular-nums dark:border-slate-800">{totals.age12to23.pcv1}</td>
                <td className="px-2.5 py-3 text-right font-mono tabular-nums">{totals.age12to23.pcv2}</td>
                <td className="px-2.5 py-3 text-right font-mono tabular-nums">{totals.age12to23.pcv3}</td>
                <td className="border-l border-slate-200 px-2.5 py-3 text-right font-mono tabular-nums dark:border-slate-800">{totals.age12to23.rota1}</td>
                <td className="px-2.5 py-3 text-right font-mono tabular-nums">{totals.age12to23.rota2}</td>
                <td className="px-2.5 py-3 text-right font-mono tabular-nums">{totals.age12to23.rota3}</td>
                <td className="border-l border-slate-200 px-2.5 py-3 text-right font-mono tabular-nums dark:border-slate-800">{totals.age12to23.ipv1}</td>
                <td className="px-2.5 py-3 text-right font-mono tabular-nums">{totals.age12to23.ipv2}</td>
                <td className="border-l border-slate-200 px-2.5 py-3 text-right font-mono tabular-nums dark:border-slate-800">{totals.age12to23.mcv1}</td>
              </tr>
            </tfoot>
          </table>
        )}

        {cohortTab === 'age24to59' && (
          <table className="w-full min-w-[1520px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400">
                <th className="px-3 py-2.5 font-semibold">S/N</th>
                <th className="px-3 py-2.5 font-semibold">Name kebele</th>
                <th className="border-l border-slate-200 px-2.5 py-2.5 text-right font-semibold dark:border-slate-800">OPV1</th>
                <th className="px-2.5 py-2.5 text-right font-semibold">OPV2</th>
                <th className="px-2.5 py-2.5 text-right font-semibold">OPV3</th>
                <th className="border-l border-slate-200 px-2.5 py-2.5 text-right font-semibold dark:border-slate-800">Penta1</th>
                <th className="px-2.5 py-2.5 text-right font-semibold">Penta2</th>
                <th className="px-2.5 py-2.5 text-right font-semibold">Penta3</th>
                <th className="border-l border-slate-200 px-2.5 py-2.5 text-right font-semibold dark:border-slate-800">PCV</th>
                <th className="border-l border-slate-200 px-2.5 py-2.5 text-right font-semibold dark:border-slate-800">IPV1</th>
                <th className="px-2.5 py-2.5 text-right font-semibold">IPV2</th>
                <th className="border-l border-slate-200 px-2.5 py-2.5 text-right font-semibold dark:border-slate-800">MCV1</th>
                <th className="px-2.5 py-2.5 text-right font-semibold">MCV2</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={13} className="px-4 py-10 text-center text-sm text-slate-500">
                    No kebeles match your search or filter.
                  </td>
                </tr>
              ) : (
                rows.map((r) => {
                  const b = r.age24to59;
                  return (
                    <tr
                      key={r.id}
                      onClick={() => onInspectKebele(r)}
                      className={`hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors cursor-pointer ${
                        hasKebeleFormulaError(r) ? 'bg-red-50/30 dark:bg-red-950/15' : ''
                      }`}
                    >
                      <td className="px-3 py-2.5 font-mono tabular-nums text-slate-500">
                        {r.sNo}
                      </td>
                      <td className="px-3 py-2.5 font-semibold text-slate-900 dark:text-slate-100">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onInspectKebele(r);
                          }}
                          className="text-left hover:text-emerald-700 dark:hover:text-emerald-400 hover:underline cursor-pointer"
                        >
                          {r.name}
                        </button>
                      </td>
                      <td className="border-l border-slate-100 px-2.5 py-2.5 text-right dark:border-slate-800"><CellVal value={b.opv1} /></td>
                      <td className="px-2.5 py-2.5 text-right"><CellVal value={b.opv2} label="24-59m OPV2" /></td>
                      <td className="px-2.5 py-2.5 text-right"><CellVal value={b.opv3} /></td>
                      <td className="border-l border-slate-100 px-2.5 py-2.5 text-right dark:border-slate-800"><CellVal value={b.penta1} /></td>
                      <td className="px-2.5 py-2.5 text-right"><CellVal value={b.penta2} /></td>
                      <td className="px-2.5 py-2.5 text-right"><CellVal value={b.penta3} /></td>
                      <td className="border-l border-slate-100 px-2.5 py-2.5 text-right dark:border-slate-800"><CellVal value={b.pcv} /></td>
                      <td className="border-l border-slate-100 px-2.5 py-2.5 text-right dark:border-slate-800"><CellVal value={b.ipv1} /></td>
                      <td className="px-2.5 py-2.5 text-right"><CellVal value={b.ipv2} /></td>
                      <td className="border-l border-slate-100 px-2.5 py-2.5 text-right dark:border-slate-800"><CellVal value={b.mcv1} /></td>
                      <td className="px-2.5 py-2.5 text-right"><CellVal value={b.mcv2} /></td>
                    </tr>
                  );
                })
              )}
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-slate-200 bg-slate-50 font-semibold text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100">
                <td className="px-3 py-3 font-mono tabular-nums">54</td>
                <td className="px-3 py-3">Total (24-59 Months)</td>
                <td className="border-l border-slate-200 px-2.5 py-3 text-right font-mono tabular-nums dark:border-slate-800">{totals.age24to59.opv1}</td>
                <td className="px-2.5 py-3 text-right font-mono tabular-nums">{totals.age24to59.opv2}</td>
                <td className="px-2.5 py-3 text-right font-mono tabular-nums">{totals.age24to59.opv3}</td>
                <td className="border-l border-slate-200 px-2.5 py-3 text-right font-mono tabular-nums dark:border-slate-800">{totals.age24to59.penta1}</td>
                <td className="px-2.5 py-3 text-right font-mono tabular-nums">{totals.age24to59.penta2}</td>
                <td className="px-2.5 py-3 text-right font-mono tabular-nums">{totals.age24to59.penta3}</td>
                <td className="border-l border-slate-200 px-2.5 py-3 text-right font-mono tabular-nums dark:border-slate-800">{totals.age24to59.pcv}</td>
                <td className="border-l border-slate-200 px-2.5 py-3 text-right font-mono tabular-nums dark:border-slate-800">{totals.age24to59.ipv1}</td>
                <td className="px-2.5 py-3 text-right font-mono tabular-nums">{totals.age24to59.ipv2}</td>
                <td className="border-l border-slate-200 px-2.5 py-3 text-right font-mono tabular-nums dark:border-slate-800">{totals.age24to59.mcv1}</td>
                <td className="px-2.5 py-3 text-right font-mono tabular-nums">{totals.age24to59.mcv2}</td>
              </tr>
            </tfoot>
          </table>
        )}
      </div>
    </div>
  );
}
