import {Download} from 'lucide-react';
import {AppLogo} from './AppLogo';

export type PhcuTab = 'overview' | 'table' | 'kebeles' | 'source';

interface PhcuHeaderProps {
  activeTab: PhcuTab;
  onSelectTab: (tab: PhcuTab) => void;
  onExportCsv: () => void;
}

const TABS: {id: PhcuTab; label: string}[] = [
  {id: 'overview', label: 'Overview'},
  {id: 'table', label: 'PHCU Table'},
  {id: 'kebeles', label: 'Kebeles'},
  {id: 'source', label: 'Source PDFs'},
];

export function PhcuHeader({
  activeTab,
  onSelectTab,
  onExportCsv,
}: PhcuHeaderProps) {
  return (
    <header className="md:sticky md:top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-sm dark:border-slate-800 dark:bg-slate-950/95">
      <div className="mx-auto flex min-h-16 max-w-[1440px] flex-wrap items-center justify-between gap-4 px-4 py-2 sm:px-6 lg:gap-8">
        <a
          href="#overview"
          onClick={(e) => {
            e.preventDefault();
            onSelectTab('overview');
          }}
          className="inline-flex items-center gap-2.5 font-display text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100 whitespace-nowrap shrink-0"
        >
          <AppLogo className="h-7 w-7 shrink-0" />
          <span>Sodo PHCU Catch-Up</span>
        </a>

        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-6">
          {TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                aria-current={isActive ? 'page' : undefined}
                onClick={() => onSelectTab(tab.id)}
                className={`relative py-4 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 ${
                  isActive
                    ? 'text-emerald-700 dark:text-emerald-400'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                }`}
              >
                {tab.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-0.5 bg-emerald-600 dark:bg-emerald-400"
                  />
                )}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onExportCsv}
            className="inline-flex items-center gap-2 rounded-lg bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            Export CSV
          </button>
        </div>
      </div>

      <nav
        aria-label="Mobile navigation"
        className="flex md:hidden items-center justify-start gap-4 overflow-x-auto border-t border-slate-100 px-3 dark:border-slate-800"
      >
        {TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              aria-current={isActive ? 'page' : undefined}
              onClick={() => onSelectTab(tab.id)}
              className={`min-h-[44px] px-2 text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                isActive
                  ? 'border-b-2 border-emerald-600 text-emerald-700 dark:border-emerald-400 dark:text-emerald-400'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
}
