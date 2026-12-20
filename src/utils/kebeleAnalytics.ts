import type {KebeleRecord} from '../data/kebeleData';

export interface KebeleTotals {
  zdEstimate: number;
  uvEstimate: number;
  mcv1Estimate: number;
  age12to23: {
    opv1: number;
    opv2: number;
    opv3: number;
    penta1: number;
    penta2: number;
    penta3: number;
    pcv1: number;
    pcv2: number;
    pcv3: number;
    rota1: number;
    rota2: number;
    rota3: number;
    ipv1: number;
    ipv2: number;
    mcv1: number;
  };
  age24to59: {
    opv1: number;
    opv2: number;
    opv3: number;
    penta1: number;
    penta2: number;
    penta3: number;
    pcv: number;
    ipv1: number;
    ipv2: number;
    mcv1: number;
    mcv2: number;
  };
  combined: {
    penta1: number;
    penta3: number;
    mcv1: number;
    opv1: number;
    ipv1: number;
    pcvAll: number;
  };
  formulaErrorRows: number;
}

function n(v: number | null): number {
  return v === null || !Number.isFinite(v) ? 0 : v;
}

export function hasKebeleFormulaError(row: KebeleRecord): boolean {
  return (
    row.age12to23.opv3 === null ||
    row.age12to23.pcv2 === null ||
    row.age12to23.pcv3 === null ||
    row.age24to59.opv2 === null
  );
}

export function getKebeleErrorFields(row: KebeleRecord): string[] {
  const fields: string[] = [];
  if (row.age12to23.opv3 === null) fields.push('12-23m OPV3');
  if (row.age12to23.pcv2 === null) fields.push('12-23m PCV2');
  if (row.age12to23.pcv3 === null) fields.push('12-23m PCV3');
  if (row.age24to59.opv2 === null) fields.push('24-59m OPV2');
  return fields;
}

export function computeKebeleTotals(records: KebeleRecord[]): KebeleTotals {
  const totals: KebeleTotals = {
    zdEstimate: 0,
    uvEstimate: 0,
    mcv1Estimate: 0,
    age12to23: {
      opv1: 0,
      opv2: 0,
      opv3: 0,
      penta1: 0,
      penta2: 0,
      penta3: 0,
      pcv1: 0,
      pcv2: 0,
      pcv3: 0,
      rota1: 0,
      rota2: 0,
      rota3: 0,
      ipv1: 0,
      ipv2: 0,
      mcv1: 0,
    },
    age24to59: {
      opv1: 0,
      opv2: 0,
      opv3: 0,
      penta1: 0,
      penta2: 0,
      penta3: 0,
      pcv: 0,
      ipv1: 0,
      ipv2: 0,
      mcv1: 0,
      mcv2: 0,
    },
    combined: {
      penta1: 0,
      penta3: 0,
      mcv1: 0,
      opv1: 0,
      ipv1: 0,
      pcvAll: 0,
    },
    formulaErrorRows: 0,
  };

  for (const r of records) {
    totals.zdEstimate += r.zdEstimate;
    totals.uvEstimate += r.uvEstimate;
    totals.mcv1Estimate += r.mcv1Estimate;

    totals.age12to23.opv1 += r.age12to23.opv1;
    totals.age12to23.opv2 += r.age12to23.opv2;
    totals.age12to23.opv3 += n(r.age12to23.opv3);
    totals.age12to23.penta1 += r.age12to23.penta1;
    totals.age12to23.penta2 += r.age12to23.penta2;
    totals.age12to23.penta3 += r.age12to23.penta3;
    totals.age12to23.pcv1 += r.age12to23.pcv1;
    totals.age12to23.pcv2 += n(r.age12to23.pcv2);
    totals.age12to23.pcv3 += n(r.age12to23.pcv3);
    totals.age12to23.rota1 += r.age12to23.rota1;
    totals.age12to23.rota2 += r.age12to23.rota2;
    totals.age12to23.rota3 += r.age12to23.rota3;
    totals.age12to23.ipv1 += r.age12to23.ipv1;
    totals.age12to23.ipv2 += r.age12to23.ipv2;
    totals.age12to23.mcv1 += r.age12to23.mcv1;

    totals.age24to59.opv1 += r.age24to59.opv1;
    totals.age24to59.opv2 += n(r.age24to59.opv2);
    totals.age24to59.opv3 += r.age24to59.opv3;
    totals.age24to59.penta1 += r.age24to59.penta1;
    totals.age24to59.penta2 += r.age24to59.penta2;
    totals.age24to59.penta3 += r.age24to59.penta3;
    totals.age24to59.pcv += r.age24to59.pcv;
    totals.age24to59.ipv1 += r.age24to59.ipv1;
    totals.age24to59.ipv2 += r.age24to59.ipv2;
    totals.age24to59.mcv1 += r.age24to59.mcv1;
    totals.age24to59.mcv2 += r.age24to59.mcv2;

    if (hasKebeleFormulaError(r)) {
      totals.formulaErrorRows += 1;
    }
  }

  totals.combined.penta1 = totals.age12to23.penta1 + totals.age24to59.penta1;
  totals.combined.penta3 = totals.age12to23.penta3 + totals.age24to59.penta3;
  totals.combined.mcv1 = totals.age12to23.mcv1 + totals.age24to59.mcv1;
  totals.combined.opv1 = totals.age12to23.opv1 + totals.age24to59.opv1;
  totals.combined.ipv1 = totals.age12to23.ipv1 + totals.age24to59.ipv1;
  totals.combined.pcvAll = totals.age12to23.pcv1 + totals.age24to59.pcv;

  return totals;
}

export type KebeleSortKey =
  | 'sNo'
  | 'name'
  | 'zdEstimate'
  | 'penta1Total'
  | 'penta3Total'
  | 'mcv1Total';

export function filterAndSortKebeles(
  records: KebeleRecord[],
  options: {
    query: string;
    onlyErrors: boolean;
    sortKey: KebeleSortKey;
    sortDir: 'asc' | 'desc';
  },
): KebeleRecord[] {
  const q = options.query.trim().toLowerCase();
  const filtered = records.filter((row) => {
    if (q && !row.name.toLowerCase().includes(q)) return false;
    if (options.onlyErrors && !hasKebeleFormulaError(row)) return false;
    return true;
  });

  const mult = options.sortDir === 'asc' ? 1 : -1;
  return [...filtered].sort((a, b) => {
    switch (options.sortKey) {
      case 'sNo':
        return (a.sNo - b.sNo) * mult;
      case 'name':
        return a.name.localeCompare(b.name) * mult;
      case 'zdEstimate':
        return (a.zdEstimate - b.zdEstimate) * mult;
      case 'penta1Total':
        return (
          (a.age12to23.penta1 +
            a.age24to59.penta1 -
            (b.age12to23.penta1 + b.age24to59.penta1)) *
          mult
        );
      case 'penta3Total':
        return (
          (a.age12to23.penta3 +
            a.age24to59.penta3 -
            (b.age12to23.penta3 + b.age24to59.penta3)) *
          mult
        );
      case 'mcv1Total':
        return (
          (a.age12to23.mcv1 +
            a.age24to59.mcv1 -
            (b.age12to23.mcv1 + b.age24to59.mcv1)) *
          mult
        );
    }
  });
}

export function buildKebeleCsv(records: KebeleRecord[]): string {
  const header = [
    'S/N',
    'Name kebele',
    'ZD estimate',
    'UV estimate',
    'MCV1 estimate',
    '12-23m OPV1',
    '12-23m OPV2',
    '12-23m OPV3',
    '12-23m Penta1',
    '12-23m Penta2',
    '12-23m Penta3',
    '12-23m PCV1',
    '12-23m PCV2',
    '12-23m PCV3',
    '12-23m Rota1',
    '12-23m Rota2',
    '12-23m Rota3',
    '12-23m IPV1',
    '12-23m IPV2',
    '12-23m MCV1',
    '24-59m OPV1',
    '24-59m OPV2',
    '24-59m OPV3',
    '24-59m Penta1',
    '24-59m Penta2',
    '24-59m Penta3',
    '24-59m PCV',
    '24-59m IPV1',
    '24-59m IPV2',
    '24-59m MCV1',
    '24-59m MCV2',
  ].join(',');

  const fmt = (v: number | null) => (v === null ? '#VALUE!' : String(v));

  const rows = records.map((r) =>
    [
      r.sNo,
      `"${r.name.replace(/"/g, '""')}"`,
      r.zdEstimate,
      r.uvEstimate,
      r.mcv1Estimate,
      r.age12to23.opv1,
      r.age12to23.opv2,
      fmt(r.age12to23.opv3),
      r.age12to23.penta1,
      r.age12to23.penta2,
      r.age12to23.penta3,
      r.age12to23.pcv1,
      fmt(r.age12to23.pcv2),
      fmt(r.age12to23.pcv3),
      r.age12to23.rota1,
      r.age12to23.rota2,
      r.age12to23.rota3,
      r.age12to23.ipv1,
      r.age12to23.ipv2,
      r.age12to23.mcv1,
      r.age24to59.opv1,
      fmt(r.age24to59.opv2),
      r.age24to59.opv3,
      r.age24to59.penta1,
      r.age24to59.penta2,
      r.age24to59.penta3,
      r.age24to59.pcv,
      r.age24to59.ipv1,
      r.age24to59.ipv2,
      r.age24to59.mcv1,
      r.age24to59.mcv2,
    ].join(','),
  );

  return [header, ...rows].join('\n');
}
