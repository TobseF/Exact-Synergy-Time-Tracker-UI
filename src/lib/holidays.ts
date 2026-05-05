export interface Holiday {
  name: string;
  active: boolean;
}

export type HolidaysMap = Record<string, Holiday>;

// Gauss algorithm to calculate Easter Sunday for a given year
const getEasterDate = (year: number): Date => {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31) - 1; // 0-indexed month
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(year, month, day);
};

const formatDateKey = (date: Date): string => {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
};

const addDays = (date: Date, days: number): Date => {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
};

// Generate standard public holidays for Baden-Wuerttemberg
export const generateBWHolidays = (year: number): HolidaysMap => {
  const easter = getEasterDate(year);

  return {
    [`${year}-01-01`]: { name: 'Neujahr', active: true },
    [`${year}-01-06`]: { name: 'Heilige Drei Könige', active: true },
    [formatDateKey(addDays(easter, -2))]: { name: 'Karfreitag', active: true },
    [formatDateKey(addDays(easter, 1))]: { name: 'Ostermontag', active: true },
    [`${year}-05-01`]: { name: 'Tag der Arbeit', active: true },
    [formatDateKey(addDays(easter, 39))]: { name: 'Christi Himmelfahrt', active: true },
    [formatDateKey(addDays(easter, 50))]: { name: 'Pfingstmontag', active: true },
    [formatDateKey(addDays(easter, 60))]: { name: 'Fronleichnam', active: true },
    [`${year}-10-03`]: { name: 'Tag der Deutschen Einheit', active: true },
    [`${year}-11-01`]: { name: 'Allerheiligen', active: true },
    [`${year}-12-25`]: { name: '1. Weihnachtsfeiertag', active: true },
    [`${year}-12-26`]: { name: '2. Weihnachtsfeiertag', active: true },
  };
};

