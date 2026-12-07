import { describe, expect, it } from 'vitest';
import { bahtText, thaiNumberText } from './bahtText.js';

describe('bahtText', () => {
  it.each([
    [0, 'ศูนย์บาทถ้วน'],
    [1, 'หนึ่งบาทถ้วน'],
    [10, 'สิบบาทถ้วน'],
    [11, 'สิบเอ็ดบาทถ้วน'],
    [20, 'ยี่สิบบาทถ้วน'],
    [21, 'ยี่สิบเอ็ดบาทถ้วน'],
    [101, 'หนึ่งร้อยเอ็ดบาทถ้วน'],
    [1250.5, 'หนึ่งพันสองร้อยห้าสิบบาทห้าสิบสตางค์'],
    [12345.75, 'หนึ่งหมื่นสองพันสามร้อยสี่สิบห้าบาทเจ็ดสิบห้าสตางค์'],
    [2.1, 'สองบาทสิบสตางค์'],
    [0.25, 'ยี่สิบห้าสตางค์'],
    [0.01, 'หนึ่งสตางค์'],
    [0.11, 'สิบเอ็ดสตางค์'],
    [1_000_000, 'หนึ่งล้านบาทถ้วน'],
    [1_000_001, 'หนึ่งล้านเอ็ดบาทถ้วน'],
    [11_000_000, 'สิบเอ็ดล้านบาทถ้วน'],
    [21_500_000, 'ยี่สิบเอ็ดล้านห้าแสนบาทถ้วน'],
    [1_000_000_000_000, 'หนึ่งล้านล้านบาทถ้วน'],
    [-50, 'ลบห้าสิบบาทถ้วน'],
  ])('%s → %s', (n, expected) => {
    expect(bahtText(n)).toBe(expected);
  });

  it('accepts strings with commas, ฿ and บาท', () => {
    expect(bahtText('1,250.50')).toBe('หนึ่งพันสองร้อยห้าสิบบาทห้าสิบสตางค์');
    expect(bahtText('฿99')).toBe('เก้าสิบเก้าบาทถ้วน');
    expect(bahtText('500บาท')).toBe('ห้าร้อยบาทถ้วน');
  });

  it('rounds half up to the satang without float errors', () => {
    expect(bahtText('1,234.567')).toBe('หนึ่งพันสองร้อยสามสิบสี่บาทห้าสิบเจ็ดสตางค์');
    expect(bahtText(1.005)).toBe('หนึ่งบาทหนึ่งสตางค์');
    expect(bahtText(0.995)).toBe('หนึ่งบาทถ้วน');
  });

  it('rejects garbage', () => {
    expect(() => bahtText('abc')).toThrow();
    expect(() => bahtText(Number.NaN)).toThrow();
  });
});

describe('thaiNumberText', () => {
  it('reads plain integers', () => {
    expect(thaiNumberText(0n)).toBe('ศูนย์');
    expect(thaiNumberText(21n)).toBe('ยี่สิบเอ็ด');
    expect(thaiNumberText(2026n)).toBe('สองพันยี่สิบหก');
    expect(thaiNumberText(-7n)).toBe('ลบเจ็ด');
  });
});
