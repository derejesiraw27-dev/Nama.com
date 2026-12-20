import {useEffect, useState} from 'react';
import {FacilityDetailModal} from './components/FacilityDetailModal';
import {KebeleDetailModal} from './components/KebeleDetailModal';
import {
  KebeleExplorerView,
  type KebeleAuditPreset,
} from './components/KebeleExplorerView';
import {OfflineIndicator} from './components/PWAInstallButton';
import {PhcuHeader, type PhcuTab} from './components/PhcuHeader';
import {PhcuOverviewView} from './components/PhcuOverviewView';
import {PhcuSourcePdfView} from './components/PhcuSourcePdfView';
import {PhcuTableView} from './components/PhcuTableView';
import {INITIAL_KEBELE_RECORDS} from './data/kebeleData';
import {INITIAL_PHCU_RECORDS, type IndicatorKey} from './data/phcuData';
import {buildKebeleCsv} from './utils/kebeleAnalytics';
import {buildPhcuCsv} from './utils/phcuAnalytics';

const STORAGE_THEME_KEY = 'sodo.phcu.dark.v1';

function loadInitialDark(): boolean {
  try {
    return window.localStorage.getItem(STORAGE_THEME_KEY) === 'true';
  } catch {
    return false;
  }
}

export default function App() {
  const records = INITIAL_PHCU_RECORDS;
  const kebeles = INITIAL_KEBELE_RECORDS;
  const [activeTab, setActiveTab] = useState<PhcuTab>('overview');
  const [kebeleAuditPreset, setKebeleAuditPreset] =
    useState<KebeleAuditPreset>('all');
  const [selectedIndicator, setSelectedIndicator] =
    useState<IndicatorKey>('zeroDose');
  const [inspectedFacilityId, setInspectedFacilityId] = useState<string | null>(
    null,
  );
  const [inspectedKebeleId, setInspectedKebeleId] = useState<string | null>(
    null,
  );
  const [studioDark, setStudioDark] = useState<boolean>(loadInitialDark);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', studioDark);
    try {
      window.localStorage.setItem(STORAGE_THEME_KEY, String(studioDark));
    } catch {
      // Ignore
    }
  }, [studioDark]);

  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), 3000);
    return () => window.clearTimeout(id);
  }, [toast]);

  const inspectedFacility =
    records.find((r) => r.id === inspectedFacilityId) ?? null;

  const inspectedKebele =
    kebeles.find((k) => k.id === inspectedKebeleId) ?? null;

  const handleOpenKebeles = (auditFilter: KebeleAuditPreset = 'all') => {
    setKebeleAuditPreset(auditFilter);
    setActiveTab('kebeles');
  };

  const handleExportCsv = () => {
    const isKebeleView = activeTab === 'kebeles';
    const csv = isKebeleView ? buildKebeleCsv(kebeles) : buildPhcuCsv(records);
    const filename = isKebeleView
      ? 'sodo-kebeles-zero-dose-round1.csv'
      : 'sodo-phcu-catchup-round1.csv';

    const blob = new Blob([csv], {type: 'text/csv;charset=utf-8;'});
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = filename;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    URL.revokeObjectURL(url);
    setToast(`Exported ${filename}`);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 flex flex-col">
      <PhcuHeader
        activeTab={activeTab}
        onSelectTab={(tab) => {
          if (tab !== 'kebeles') {
            setKebeleAuditPreset('all');
          }
          setActiveTab(tab);
        }}
        onExportCsv={handleExportCsv}
      />

      <main className="flex-1">
        {activeTab === 'overview' && (
          <PhcuOverviewView
            records={records}
            kebeles={kebeles}
            selectedIndicator={selectedIndicator}
            studioDark={studioDark}
            onSelectIndicator={setSelectedIndicator}
            onToggleDark={() => setStudioDark((d) => !d)}
            onInspectFacility={(facility) => setInspectedFacilityId(facility.id)}
            onOpenKebeles={handleOpenKebeles}
          />
        )}

        {activeTab === 'table' && (
          <PhcuTableView
            records={records}
            onInspectFacility={(facility) => setInspectedFacilityId(facility.id)}
          />
        )}

        {activeTab === 'kebeles' && (
          <KebeleExplorerView
            kebeles={kebeles}
            auditPreset={kebeleAuditPreset}
            onInspectKebele={(kebele) => setInspectedKebeleId(kebele.id)}
          />
        )}

        {activeTab === 'source' && <PhcuSourcePdfView />}
      </main>

      <footer className="border-t border-slate-200/80 bg-white/60 py-4 text-center text-xs text-slate-500 dark:border-slate-800/80 dark:bg-slate-950/60 dark:text-slate-400">
        <span>firstroundcat.imu</span>
        <span aria-hidden="true"> · </span>
        <span>Sodo District 1st Round Catch-Up Immunization</span>
      </footer>

      <FacilityDetailModal
        facility={inspectedFacility}
        records={records}
        onClose={() => setInspectedFacilityId(null)}
      />

      <KebeleDetailModal
        kebele={inspectedKebele}
        onClose={() => setInspectedKebeleId(null)}
      />

      {toast && (
        <div
          role="status"
          className="fixed right-4 bottom-4 z-50 rounded-lg border border-emerald-700 bg-emerald-700 px-4 py-2.5 text-xs font-medium text-white shadow-lg"
        >
          {toast}
        </div>
      )}

      <OfflineIndicator />
    </div>
  );
}
