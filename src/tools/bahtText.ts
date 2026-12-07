const DIGITS = ['ศูนย์', 'หนึ่ง', 'สอง', 'สาม', 'สี่', 'ห้า', 'หก', 'เจ็ด', 'แปด', 'เก้า'];
const UNITS = ['', 'สิบ', 'ร้อย', 'พัน', 'หมื่น', 'แสน'];
const MILLION = 1_000_000n;

/** Reads 0 < n < 1,000,000. `afterHigher` = a higher group (millions) precedes, so a trailing 1 reads "เอ็ด". */
function readGroup(n: number, afterHigher: boolean): string {
  const s = String(n);
  let out = '';
  for (let i = 0; i < s.length; i++) {
    const d = Number(s[i]);
    const pos = s.length - 1 - i;
    if (d === 0) continue;
    if (pos === 1) out += d === 1 ? 'สิบ' : d === 2 ? 'ยี่สิบ' : DIGITS[d]! + 'สิบ';
    else if (pos === 0) out += d === 1 && (n >= 10 || afterHigher) ? 'เอ็ด' : DIGITS[d]!;
    else out += DIGITS[d]! + UNITS[pos]!;
  }
  return out;
}

/** Reads a non-negative integer in Thai words, e.g. 21 → "ยี่สิบเอ็ด", 1_000_001 → "หนึ่งล้านเอ็ด". */
export function thaiNumberText(n: bigint): string {
  if (n < 0n) return 'ลบ' + thaiNumberText(-n);
  if (n === 0n) return 'ศูนย์';
  if (n < MILLION) return readGroup(Number(n), false);
  const high = n / MILLION;
  const low = n % MILLION;
  return thaiNumberText(high) + 'ล้าน' + (low > 0n ? readGroup(Number(low), true) : '');
}

/** Parses "1,234.567" / 1234.5 into a whole number of satang, rounding half up at the third decimal. */
export function toSatang(amount: number | string): bigint {
  const raw = typeof amount === 'number' ? amount.toFixed(4) : amount.replace(/[,\s฿]/g, '').replace(/บาท$/, '');
  const m = /^(-)?(\d+)(?:\.(\d*))?$/.exec(raw);
  if (!m) throw new Error(`Not a valid amount: "${amount}"`);
  const [, sign, int = '0', frac = ''] = m;
  let satang = BigInt(int) * 100n + BigInt((frac + '00').slice(0, 2));
  if ((frac[2] ?? '0') >= '5') satang += 1n;
  return sign ? -satang : satang;
}

/**
 * Thai baht text, as written on receipts and cheques (same rules as Excel's BAHTTEXT).
 * 1250.5 → "หนึ่งพันสองร้อยห้าสิบบาทห้าสิบสตางค์", 100 → "หนึ่งร้อยบาทถ้วน".
 */
export function bahtText(amount: number | string): string {
  if (typeof amount === 'number' && !Number.isFinite(amount)) throw new Error('Amount must be a finite number');
  const total = toSatang(amount);
  if (total < 0n) return 'ลบ' + bahtText((-total).toString().replace(/(\d{2})$/, '.$1'));
  const baht = total / 100n;
  const satang = total % 100n;
  if (baht === 0n && satang === 0n) return 'ศูนย์บาทถ้วน';
  const satangText = satang === 0n ? 'ถ้วน' : readGroup(Number(satang), false) + 'สตางค์';
  return baht === 0n ? satangText : thaiNumberText(baht) + 'บาท' + satangText;
}
