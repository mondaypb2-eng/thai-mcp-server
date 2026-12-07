export const BE_OFFSET = 543;

export const toBuddhistYear = (ce: number): number => ce + BE_OFFSET;
export const toGregorianYear = (be: number): number => be - BE_OFFSET;

export const MONTHS = ['มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน', 'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'];
export const MONTHS_SHORT = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
export const WEEKDAYS = ['อาทิตย์', 'จันทร์', 'อังคาร', 'พุธ', 'พฤหัสบดี', 'ศุกร์', 'เสาร์'];

export interface YMD {
  y: number;
  m: number; // 1-12
  d: number;
}

/** Parses a Gregorian ISO date (YYYY-MM-DD) and rejects impossible dates like 2026-02-30. */
export function parseIsoDate(iso: string): YMD {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim());
  if (!m) throw new Error(`Expected a date like 2026-12-07, got "${iso}"`);
  const y = Number(m[1]);
  const mo = Number(m[2]);
  const d = Number(m[3]);
  const dt = new Date(Date.UTC(y, mo - 1, d));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== mo - 1 || dt.getUTCDate() !== d) {
    throw new Error(`Not a real calendar date: "${iso}"`);
  }
  return { y, m: mo, d };
}

export const weekday = ({ y, m, d }: YMD): number => new Date(Date.UTC(y, m - 1, d)).getUTCDay();

export const toIso = ({ y, m, d }: YMD): string =>
  `${String(y).padStart(4, '0')}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;

export type ThaiDateStyle = 'full' | 'long' | 'short' | 'numeric';

/**
 * Formats a Gregorian ISO date the Thai way, with the Buddhist Era year.
 * full    → วันจันทร์ที่ 7 ธันวาคม พ.ศ. 2569
 * long    → 7 ธันวาคม 2569
 * short   → 7 ธ.ค. 69
 * numeric → 07/12/2569
 */
export function formatThaiDate(iso: string, style: ThaiDateStyle = 'full'): string {
  const date = parseIsoDate(iso);
  const be = toBuddhistYear(date.y);
  switch (style) {
    case 'full':
      return `วัน${WEEKDAYS[weekday(date)]}ที่ ${date.d} ${MONTHS[date.m - 1]} พ.ศ. ${be}`;
    case 'long':
      return `${date.d} ${MONTHS[date.m - 1]} ${be}`;
    case 'short':
      return `${date.d} ${MONTHS_SHORT[date.m - 1]} ${String(be).slice(-2)}`;
    case 'numeric':
      return `${String(date.d).padStart(2, '0')}/${String(date.m).padStart(2, '0')}/${be}`;
  }
}
