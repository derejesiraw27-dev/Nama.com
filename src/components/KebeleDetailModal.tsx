import {AlertTriangle, X} from 'lucide-react';
import type {KebeleAge12To23, KebeleAge24To59, KebeleRecord} from '../data/kebeleData';
import {getKebeleErrorFields} from '../utils/kebeleAnalytics';

interface KebeleDetailModalProps {
  kebele: KebeleRecord | null;
  onClose: () => void;
}

const AGE12_FIELDS: {key: keyof KebeleAge12To23; label: string}[] = [
  {key: 'opv1', label: 'OPV1'},
  {key: 'opv2', label: 'OPV2'},
  {key: 'opv3', label: 'OPV3'},
  {key: 'penta1', label: 'Penta1'},
  {key: 'penta2', label: 'Penta2'},
  {key: 'penta3', label: 'Penta3'},
  {key: 'pcv1', label: 'PCV1'},
  {key: 'pcv2', label: 'PCV2'},
  {key: 'pcv3', label: 'PCV3'},
  {key: 'rota1', label: 'Rota1'},
  {key: 'rota2', label: 'Rota2'},
  {key: 'rota3', label: 'Rota3'},
  {key: 'ipv1', label: 'IPV1'},
  {key: 'ipv2', label: 'IPV2'},
  {key: 'mcv1', label: 'MCV1'},
];

const AGE24_FIELDS: {key: keyof KebeleAge24To59; label: string}[] = [
  {key: 'opv1', label: 'OPV1'},
  {key: 'opv2', label: 'OPV2'},
  {key: 'opv3', label: 'OPV3'},
  {key: 'penta1', label: 'Penta1'},
  {key: 'penta2', label: 'Penta2'},
  {key: 'penta3', label: 'Penta3'},
  {key: 'pcv', label: 'PCV'},
  {key: 'ipv1', label: 'IPV1'},
  {key: 'ipv2', label: 'IPV2'},
  {key: 'mcv1', label: 'MCV1'},
  {key: 'mcv2', label: 'MCV2'},
];

export function KebeleDetailModal({kebele, onClose}: KebeleDetailModalProps) {
  if (!kebele) return null;

  const errorFields = getKebeleErrorFields(kebele);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="kebele-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs"
    >
      <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4 dark:border-slate-800">
          <div>
            <div className="text-xs font-mono text-slate-500 dark:text-slate-400">
              Kebele #{kebele.sNo} · Sodo District Catch-Up Round 1 · Read-Only
            </div>
            <h2
              id="kebele-modal-title"
              className="mt-1 font-display text-xl font-bold text-slate-900 dark:text-slate-100"
            >
              {kebele.name}
            </h2>
          </div>

          <button
            type="button"
            aria-label="Close kebele details"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {errorFields.length > 0 && (
          <div className="mt-4 flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50/70 p-3 text-xs text-red-800 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <div>
              <span className="font-semibold">PDF Formula Alert (#VALUE!):</span>{' '}
              Highlighted cells ({errorFields.join(', ')}) failed to evaluate in the source register and are shown as reported.
            </div>
          </div>
        )}

        <div className="mt-5 space-y-6">
          {/* Estimates */}
          <div>
            <h3 className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Target Population Estimates
            </h3>
            <div className="mt-2.5 grid grid-cols-1 gap-3 sm:grid-cols-3">
              {(
                [
                  {label: 'ZD Estimate', value: kebele.zdEstimate},
                  {label: 'UV Estimate', value: kebele.uvEstimate},
                  {label: 'MCV1 Estimate', value: kebele.mcv1Estimate},
                ] as const
              ).map((item) => (
                <div
                  key={item.label}
                  className="rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 dark:border-slate-800 dark:bg-slate-950/70"
                >
                  <div className="text-xs text-slate-600 dark:text-slate-400">
                    {item.label}
                  </div>
                  <div className="mt-0.5 font-mono text-base font-bold tabular-nums text-slate-900 dark:text-slate-100">
                    {item.value}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Age 12-23 Months */}
          <div className="border-t border-slate-100 pt-5 dark:border-slate-800">
            <h3 className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Age 12-23 Months (15 Antigens)
            </h3>
            <div className="mt-2.5 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {AGE12_FIELDS.map(({key, label}) => {
                const value = kebele.age12to23[key];
                const isNull = value === null;
                return (
                  <div
                    key={key}
                    className={`rounded-lg border px-3 py-2 ${
                      isNull
                        ? 'border-red-300 bg-red-50/50 dark:border-red-900/70 dark:bg-red-950/30'
                        : 'border-slate-200 bg-slate-50/60 dark:border-slate-800 dark:bg-slate-950/60'
                    }`}
                  >
                    <div
                      className={`truncate text-xs whitespace-nowrap ${
                        isNull
                          ? 'font-semibold text-red-700 dark:text-red-400'
                          : 'text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      12-23m {label}
                    </div>
                    <div
                      className={`mt-0.5 font-mono text-sm font-semibold tabular-nums ${
                        isNull
                          ? 'text-red-700 dark:text-red-400'
                          : 'text-slate-900 dark:text-slate-100'
                      }`}
                    >
                      {isNull ? '#VALUE!' : value}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Age 24-59 Months */}
          <div className="border-t border-slate-100 pt-5 dark:border-slate-800">
            <h3 className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Age 24-59 Months (11 Antigens)
            </h3>
            <div className="mt-2.5 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {AGE24_FIELDS.map(({key, label}) => {
                const value = kebele.age24to59[key];
                const isNull = value === null;
                return (
                  <div
                    key={key}
                    className={`rounded-lg border px-3 py-2 ${
                      isNull
                        ? 'border-red-300 bg-red-50/50 dark:border-red-900/70 dark:bg-red-950/30'
                        : 'border-slate-200 bg-slate-50/60 dark:border-slate-800 dark:bg-slate-950/60'
                    }`}
                  >
                    <div
                      className={`truncate text-xs whitespace-nowrap ${
                        isNull
                          ? 'font-semibold text-red-700 dark:text-red-400'
                          : 'text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      24-59m {label}
                    </div>
                    <div
                      className={`mt-0.5 font-mono text-sm font-semibold tabular-nums ${
                        isNull
                          ? 'text-red-700 dark:text-red-400'
                          : 'text-slate-900 dark:text-slate-100'
                      }`}
                    >
                      {isNull ? '#VALUE!' : value}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex items-center justify-end border-t border-slate-100 pt-4 dark:border-slate-800">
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
    </div>
  );
}
