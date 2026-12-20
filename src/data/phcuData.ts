export type IndicatorKey = 'zeroDose' | 'underVaccinated' | 'mcvZeroDose';

export interface IndicatorCount {
  plan: number;
  achieved: number;
}

export interface PhcuFacilityRecord {
  sNo: number;
  id: string;
  name: string;
  zeroDose: IndicatorCount;
  underVaccinated: IndicatorCount;
  mcvZeroDose: IndicatorCount;
}

export const INDICATOR_META: Record<
  IndicatorKey,
  {
    key: IndicatorKey;
    label: string;
    shortLabel: string;
    description: string;
  }
> = {
  zeroDose: {
    key: 'zeroDose',
    label: 'Zero Dose',
    shortLabel: 'Zero Dose',
    description: 'Children who have not received any routine Penta1/DTP1 dose.',
  },
  underVaccinated: {
    key: 'underVaccinated',
    label: 'Under-Vaccinated',
    shortLabel: 'Under-Vacc.',
    description: 'Partially immunized children missing follow-up doses.',
  },
  mcvZeroDose: {
    key: 'mcvZeroDose',
    label: 'MCV Zero Dose',
    shortLabel: 'MCV Zero',
    description: 'Children unreached for Measles-Containing Vaccine (MCV).',
  },
};

export const INITIAL_PHCU_RECORDS: PhcuFacilityRecord[] = [
  {
    sNo: 1,
    id: 'sodo-phcu',
    name: 'Sodo PHCU',
    zeroDose: {plan: 634, achieved: 300},
    underVaccinated: {plan: 21, achieved: 109},
    mcvZeroDose: {plan: 21, achieved: 486},
  },
  {
    sNo: 2,
    id: 'wadu-phcu',
    name: 'Wadu PHCU',
    zeroDose: {plan: 489, achieved: 105},
    underVaccinated: {plan: 15, achieved: 63},
    mcvZeroDose: {plan: 15, achieved: 275},
  },
  {
    sNo: 3,
    id: 'shamba-phcu',
    name: 'Shamba PHCU',
    zeroDose: {plan: 56, achieved: 24},
    underVaccinated: {plan: 5, achieved: 9},
    mcvZeroDose: {plan: 5, achieved: 4},
  },
  {
    sNo: 4,
    id: 'geneme-phcu',
    name: 'Geneme PHCU',
    zeroDose: {plan: 358, achieved: 49},
    underVaccinated: {plan: 13, achieved: 41},
    mcvZeroDose: {plan: 13, achieved: 74},
  },
  {
    sNo: 5,
    id: 'waraza-lasho-phcu',
    name: 'Waraza Lasho PHCU',
    zeroDose: {plan: 112, achieved: 45},
    underVaccinated: {plan: 14, achieved: 35},
    mcvZeroDose: {plan: 14, achieved: 24},
  },
  {
    sNo: 6,
    id: 'delpo-phcu',
    name: 'Delpo PHCU',
    zeroDose: {plan: 91, achieved: 8},
    underVaccinated: {plan: 9, achieved: 13},
    mcvZeroDose: {plan: 9, achieved: 8},
  },
  {
    sNo: 7,
    id: 'shola-kodo-phcu',
    name: 'Shola Kodo PHCU',
    zeroDose: {plan: 56, achieved: 36},
    underVaccinated: {plan: 7, achieved: 9},
    mcvZeroDose: {plan: 7, achieved: 21},
  },
  {
    sNo: 8,
    id: 'gulgula-phcu',
    name: 'Gulgula PHCU',
    zeroDose: {plan: 143, achieved: 27},
    underVaccinated: {plan: 14, achieved: 28},
    mcvZeroDose: {plan: 14, achieved: 36},
  },
  {
    sNo: 9,
    id: 'koyo-phcu',
    name: 'Koyo PHCU',
    zeroDose: {plan: 78, achieved: 15},
    underVaccinated: {plan: 6, achieved: 4},
    mcvZeroDose: {plan: 6, achieved: 14},
  },
  {
    sNo: 10,
    id: 'gurmo-koisha-phcu',
    name: 'Gurmo Koisha PHCU',
    zeroDose: {plan: 113, achieved: 53},
    underVaccinated: {plan: 15, achieved: 47},
    mcvZeroDose: {plan: 15, achieved: 23},
  },
];

export const SOURCE_PDF_PATH =
  '/assets/aistudio/PHCU_Sodo_PHCU_catch_up_1st_round_b6f5b711.pdf';
