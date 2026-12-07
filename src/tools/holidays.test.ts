import { describe, expect, it } from 'vitest';
import { addBusinessDays, fixedHolidays, isBusinessDay } from './holidays.js';

describe('holidays', () => {
  it('lists the fixed-date holidays and flags weekends', () => {
    const h = fixedHolidays(2026);
    expect(h).toHaveLength(15);
    expect(h.find((x) => x.date === '2026-12-05')).toMatchObject({ name: 'วันพ่อแห่งชาติ', onWeekend: true });
    expect(h.find((x) => x.date === '2026-04-13')?.onWeekend).toBe(false);
  });

  it('refuses years it cannot answer', () => {
    expect(() => fixedHolidays(2569)).toThrow(/543/);
    expect(() => fixedHolidays(2010)).toThrow();
  });

  it('skips weekends', () => {
    expect(addBusinessDays('2026-12-04', 3)).toEqual({ date: '2026-12-09', skipped: ['2026-12-05', '2026-12-06'] });
  });

  it('skips public and extra holidays', () => {
    expect(addBusinessDays('2026-12-09', 2).date).toBe('2026-12-14'); // 10 Dec is Constitution Day
    expect(addBusinessDays('2026-12-09', 2, { extraHolidays: ['2026-12-11'] }).date).toBe('2026-12-15');
  });

  it('supports a six-day week and zero days', () => {
    expect(addBusinessDays('2026-12-11', 1, { saturdayIsWorkday: true }).date).toBe('2026-12-12');
    expect(addBusinessDays('2026-12-11', 0).date).toBe('2026-12-11');
    expect(isBusinessDay('2026-12-10')).toBe(false);
  });
});
