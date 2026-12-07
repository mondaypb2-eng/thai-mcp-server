export interface ThaiIdResult {
  valid: boolean;
  normalized: string;
  formatted: string | null;
  reason?: string;
}

/**
 * Checks the format and check digit of a 13-digit Thai national ID number.
 * It only tells whether the number is well-formed (catches typos); it does not look anyone up.
 */
export function validateThaiId(input: string): ThaiIdResult {
  const normalized = input.replace(/[\s-]/g, '');
  const fail = (reason: string): ThaiIdResult => ({ valid: false, normalized, formatted: null, reason });
  if (!/^\d{13}$/.test(normalized)) return fail('ต้องเป็นตัวเลข 13 หลัก (Must be exactly 13 digits)');
  if (normalized[0] === '0') return fail('หลักแรกต้องไม่เป็น 0 (First digit cannot be 0)');
  let sum = 0;
  for (let i = 0; i < 12; i++) sum += Number(normalized[i]) * (13 - i);
  const check = (11 - (sum % 11)) % 10;
  const formatted = normalized.replace(/^(\d)(\d{4})(\d{5})(\d{2})(\d)$/, '$1-$2-$3-$4-$5');
  if (check !== Number(normalized[12])) {
    return { valid: false, normalized, formatted, reason: `เลขตรวจสอบไม่ตรง ควรเป็น ${check} (Check digit should be ${check})` };
  }
  return { valid: true, normalized, formatted };
}
