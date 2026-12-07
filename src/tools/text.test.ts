import { describe, expect, it } from 'vitest';
import { validateThaiId } from './thaiId.js';
import { segmentThai, toArabicDigits, toThaiDigits } from './text.js';

describe('validateThaiId', () => {
  it('accepts a well-formed ID and formats it', () => {
    expect(validateThaiId('1101700203450')).toEqual({ valid: true, normalized: '1101700203450', formatted: '1-1017-00203-45-0' });
    expect(validateThaiId('1-1017-00203-45-0').valid).toBe(true);
  });

  it('catches a typo through the check digit', () => {
    const r = validateThaiId('1101700203451');
    expect(r.valid).toBe(false);
    expect(r.reason).toMatch(/0/);
  });

  it('rejects wrong length and leading zero', () => {
    expect(validateThaiId('12345').valid).toBe(false);
    expect(validateThaiId('0101700203450').valid).toBe(false);
  });
});

describe('text', () => {
  it('converts digits both ways', () => {
    expect(toThaiDigits('พ.ศ. 2569 ราคา 1,250 บาท')).toBe('พ.ศ. ๒๕๖๙ ราคา ๑,๒๕๐ บาท');
    expect(toArabicDigits('๗ ธันวาคม ๒๕๖๙')).toBe('7 ธันวาคม 2569');
  });

  it('segments Thai words', () => {
    expect(segmentThai('ฉันกินข้าว')).toEqual(['ฉัน', 'กิน', 'ข้าว']);
    expect(segmentThai('สวัสดี ครับ')).toEqual(['สวัสดี', 'ครับ']);
  });
});
