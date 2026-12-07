const THAI_DIGITS = '๐๑๒๓๔๕๖๗๘๙';

export const toThaiDigits = (s: string): string => s.replace(/[0-9]/g, (d) => THAI_DIGITS[Number(d)]!);
export const toArabicDigits = (s: string): string => s.replace(/[๐-๙]/g, (d) => String(THAI_DIGITS.indexOf(d)));

/**
 * Splits Thai text (which has no spaces between words) into words, using the
 * dictionary-based segmenter built into the JavaScript runtime (ICU). No extra dependencies.
 */
export function segmentThai(text: string): string[] {
  const seg = new Intl.Segmenter('th', { granularity: 'word' });
  return [...seg.segment(text)].map((s) => s.segment).filter((w) => w.trim() !== '');
}
