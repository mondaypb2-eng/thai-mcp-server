import { parseIsoDate, toIso, weekday, type YMD } from './date.js';

export interface Holiday {
  date: string;
  name: string;
  nameEn: string;
  weekday: number;
  onWeekend: boolean;
}

/**
 * Thai public holidays that fall on the same Gregorian date every year.
 * Buddhist holidays (Makha Bucha, Visakha Bucha, Asahna Bucha, Khao Phansa) follow the lunar
 * calendar and change every year, so they are not computed here: pass them as extra holidays.
 * Substitute days and one-off cabinet holidays are announced each year and are not included either.
 */
const FIXED: { m: number; d: number; name: string; nameEn: string }[] = [
  { m: 1, d: 1, name: 'วันขึ้นปีใหม่', nameEn: "New Year's Day" },
  { m: 4, d: 6, name: 'วันจักรี', nameEn: 'Chakri Memorial Day' },
  { m: 4, d: 13, name: 'วันสงกรานต์', nameEn: 'Songkran Festival' },
  { m: 4, d: 14, name: 'วันสงกรานต์', nameEn: 'Songkran Festival' },
  { m: 4, d: 15, name: 'วันสงกรานต์', nameEn: 'Songkran Festival' },
  { m: 5, d: 1, name: 'วันแรงงานแห่งชาติ', nameEn: 'National Labour Day' },
  { m: 5, d: 4, name: 'วันฉัตรมงคล', nameEn: 'Coronation Day' },
  { m: 6, d: 3, name: 'วันเฉลิมพระชนมพรรษาสมเด็จพระนางเจ้าฯ พระบรมราชินี', nameEn: "Queen Suthida's Birthday" },
  { m: 7, d: 28, name: 'วันเฉลิมพระชนมพรรษาพระบาทสมเด็จพระเจ้าอยู่หัว', nameEn: "King Vajiralongkorn's Birthday" },
  { m: 8, d: 12, name: 'วันแม่แห่งชาติ', nameEn: "Mother's Day" },
  { m: 10, d: 13, name: 'วันนวมินทรมหาราช', nameEn: 'King Bhumibol Memorial Day' },
  { m: 10, d: 23, name: 'วันปิยมหาราช', nameEn: 'Chulalongkorn Day' },
  { m: 12, d: 5, name: 'วันพ่อแห่งชาติ', nameEn: "Father's Day" },
  { m: 12, d: 10, name: 'วันรัฐธรรมนูญ', nameEn: 'Constitution Day' },
  { m: 12, d: 31, name: 'วันสิ้นปี', nameEn: "New Year's Eve" },
];

/** This holiday list matches the current reign, so years before 2020 are refused rather than answered wrongly. */
export const MIN_YEAR = 2020;

export function fixedHolidays(year: number): Holiday[] {
  if (!Number.isInteger(year) || year < MIN_YEAR || year > 2200) {
    throw new Error(`Year must be a Gregorian year from ${MIN_YEAR} to 2200 (got ${year}). For a Buddhist Era year subtract 543.`);
  }
  return FIXED.map(({ m, d, name, nameEn }) => {
    const date: YMD = { y: year, m, d };
    const wd = weekday(date);
    return { date: toIso(date), name, nameEn, weekday: wd, onWeekend: wd === 0 || wd === 6 };
  });
}

const addDays = (date: YMD, n: number): YMD => {
  const t = new Date(Date.UTC(date.y, date.m - 1, date.d + n));
  return { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate() };
};

export interface BusinessDayOptions {
  /** Extra non-working dates (ISO), e.g. Buddhist holidays or announced substitute days. */
  extraHolidays?: string[];
  /** Skip the fixed-date Thai public holidays. Default true. */
  skipFixedHolidays?: boolean;
  /** Treat Saturday as a working day (6-day work week). Default false. */
  saturdayIsWorkday?: boolean;
}

export function isBusinessDay(iso: string, opts: BusinessDayOptions = {}): boolean {
  const date = parseIsoDate(iso);
  const wd = weekday(date);
  if (wd === 0 || (wd === 6 && !opts.saturdayIsWorkday)) return false;
  if ((opts.extraHolidays ?? []).includes(iso)) return false;
  if (opts.skipFixedHolidays !== false && date.y >= MIN_YEAR && fixedHolidays(date.y).some((h) => h.date === iso)) return false;
  return true;
}

/** The date `days` business days after `start` (start itself is not counted). Also returns the days skipped. */
export function addBusinessDays(start: string, days: number, opts: BusinessDayOptions = {}) {
  if (!Number.isInteger(days) || days < 0 || days > 3650) throw new Error('days must be a whole number from 0 to 3650');
  for (const h of opts.extraHolidays ?? []) parseIsoDate(h);
  let cur = parseIsoDate(start);
  const skipped: string[] = [];
  let left = days;
  while (left > 0) {
    cur = addDays(cur, 1);
    const iso = toIso(cur);
    if (isBusinessDay(iso, opts)) left--;
    else skipped.push(iso);
  }
  return { date: toIso(cur), skipped };
}
