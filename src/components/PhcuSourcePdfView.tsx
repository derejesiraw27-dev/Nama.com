import {Download} from 'lucide-react';
import {useState} from 'react';
import {KEBELE_SOURCE_PDF_PATH} from '../data/kebeleData';
import {SOURCE_PDF_PATH} from '../data/phcuData';

type PdfDocId = 'phcu' | 'kebele';

const DOCUMENTS: Record<
  PdfDocId,
  {
    label: string;
    subtitle: string;
    downloadAs: string;
    path: string;
    iframeTitle: string;
  }
> = {
  phcu: {
    label: 'PHCU Summary',
    subtitle: '10 PHCU facilities + District Total',
    downloadAs: 'Sodo_PHCU_Catch_Up_Round_1.pdf',
    path: SOURCE_PDF_PATH,
    iframeTitle: 'Sodo PHCU Round 1 Catch-Up Immunization PDF',
  },
  kebele: {
    label: '53 Kebeles',
    subtitle: '53 Kebeles across 12-23m & 24-59m cohorts',
    downloadAs: 'Zero_Dose_Sodo_Kebeles_Round_1.pdf',
    path: KEBELE_SOURCE_PDF_PATH,
    iframeTitle: 'Zero Dose Sodo 53-Kebele Round 1 Multi-Antigen PDF',
  },
};

export function PhcuSourcePdfView() {
  const [selectedDoc, setSelectedDoc] = useState<PdfDocId>('phcu');
  const active = DOCUMENTS[selectedDoc];

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-slate-100">
            Official Round 1 Reports
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            {active.subtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div
            role="group"
            aria-label="Source PDF selector"
            className="inline-flex max-w-full flex-wrap rounded-lg bg-slate-100 p-1 dark:bg-slate-900"
          >
            {(['phcu', 'kebele'] as const).map((docId) => (
              <button
                key={docId}
                type="button"
                aria-pressed={selectedDoc === docId}
                onClick={() => setSelectedDoc(docId)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                  selectedDoc === docId
                    ? 'bg-emerald-700 text-white shadow-xs dark:bg-emerald-600'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                }`}
              >
                {DOCUMENTS[docId].label}
              </button>
            ))}
          </div>

          <a
            href={active.path}
            download={active.downloadAs}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            Download PDF
          </a>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <iframe
          key={active.path}
          title={active.iframeTitle}
          src={active.path}
          className="h-[680px] w-full bg-slate-100 dark:bg-slate-950"
        />
      </div>
    </div>
  );
}
