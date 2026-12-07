import { describe, expect, it } from 'vitest';
import { formatThaiDate, parseIsoDate, toBuddhistYear, toGregorianYear } from './date.js';

describe('dates', () => {
  it('converts years', () => {
    expect(toBuddhistYear(2026)).toBe(2569);
    expect(toGregorianYear(2569)).toBe(2026);
  });

  it('formats in every style', () => {
    expect(formatThaiDate('2026-12-07')).toBe('วันจันทร์ที่ 7 ธันวาคม พ.ศ. 2569');
    expect(formatThaiDate('2026-12-07', 'long')).toBe('7 ธันวาคม 2569');
    expect(formatThaiDate('2026-12-07', 'short')).toBe('7 ธ.ค. 69');
    expect(formatThaiDate('2026-01-05', 'numeric')).toBe('05/01/2569');
  });

  it('rejects impossible dates', () => {
    expect(() => parseIsoDate('2026-02-30')).toThrow();
    expect(() => parseIsoDate('07/12/2026')).toThrow();
    expect(parseIsoDate('2028-02-29')).toEqual({ y: 2028, m: 2, d: 29 });
  });
});
