import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { bahtText, thaiNumberText } from './tools/bahtText.js';
import { formatThaiDate, toBuddhistYear, toGregorianYear } from './tools/date.js';
import { addBusinessDays, fixedHolidays } from './tools/holidays.js';
import { validateThaiId } from './tools/thaiId.js';
import { segmentThai, toArabicDigits, toThaiDigits } from './tools/text.js';

export const VERSION = '0.1.0';

const text = (t: string) => ({ content: [{ type: 'text' as const, text: t }] });
const json = (v: unknown) => text(JSON.stringify(v, null, 2));
const readOnly = { readOnlyHint: true, openWorldHint: false } as const;

/** Wraps a tool body so bad input comes back to the model as a readable error instead of crashing. */
function safe<A>(fn: (args: A) => ReturnType<typeof text>) {
  return async (args: A) => {
    try {
      return fn(args);
    } catch (e) {
      return { ...text(`Error: ${e instanceof Error ? e.message : String(e)}`), isError: true };
    }
  };
}

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD (Gregorian / ค.ศ.)');

export function createServer(): McpServer {
  const server = new McpServer({ name: 'thai-mcp-server', version: VERSION });

  server.registerTool(
    'baht_text',
    {
      title: 'Baht amount in Thai words',
      description:
        'Writes a money amount in Thai words as on receipts, invoices and cheques (same rules as Excel BAHTTEXT), e.g. 1250.50 → "หนึ่งพันสองร้อยห้าสิบบาทห้าสิบสตางค์". Use this instead of writing the words yourself.',
      inputSchema: { amount: z.union([z.number(), z.string()]).describe('Amount in baht, e.g. 1250.5 or "1,250.50"') },
      annotations: readOnly,
    },
    safe(({ amount }) => text(bahtText(amount))),
  );

  server.registerTool(
    'thai_number_text',
    {
      title: 'Integer in Thai words',
      description: 'Reads a whole number in Thai words without currency, e.g. 21 → "ยี่สิบเอ็ด", 1000000 → "หนึ่งล้าน".',
      inputSchema: { number: z.union([z.number().int(), z.string().regex(/^-?\d+$/)]).describe('A whole number; use a string for very large values') },
      annotations: readOnly,
    },
    safe(({ number }) => text(thaiNumberText(BigInt(number)))),
  );

  server.registerTool(
    'convert_year',
    {
      title: 'Buddhist Era ↔ Gregorian year',
      description: 'Converts between the Thai Buddhist Era (พ.ศ.) and the Gregorian year (ค.ศ.): BE = CE + 543.',
      inputSchema: {
        year: z.number().int().describe('The year to convert'),
        from: z.enum(['BE', 'CE']).describe('BE if the year is พ.ศ., CE if it is ค.ศ.'),
      },
      annotations: readOnly,
    },
    safe(({ year, from }) =>
      from === 'BE' ? text(`พ.ศ. ${year} = ค.ศ. ${toGregorianYear(year)}`) : text(`ค.ศ. ${year} = พ.ศ. ${toBuddhistYear(year)}`),
    ),
  );

  server.registerTool(
    'format_thai_date',
    {
      title: 'Format a date in Thai',
      description:
        'Formats a Gregorian date the Thai way with the Buddhist Era year. Styles: full "วันจันทร์ที่ 7 ธันวาคม พ.ศ. 2569", long "7 ธันวาคม 2569", short "7 ธ.ค. 69", numeric "07/12/2569".',
      inputSchema: {
        date: isoDate.describe('Gregorian date, YYYY-MM-DD'),
        style: z.enum(['full', 'long', 'short', 'numeric']).default('full'),
      },
      annotations: readOnly,
    },
    safe(({ date, style }) => text(formatThaiDate(date, style))),
  );

  server.registerTool(
    'thai_holidays',
    {
      title: 'Fixed-date Thai public holidays',
      description:
        'Lists Thai public holidays that fall on the same date every year (from 2020), flagging those on a weekend. NOT included: Buddhist lunar holidays (Makha Bucha, Visakha Bucha, Asahna Bucha, Khao Phansa), substitute days and special cabinet holidays, which are announced each year. Tell the user this when it matters.',
      inputSchema: { year: z.number().int().describe('Gregorian year (ค.ศ.), e.g. 2027') },
      annotations: readOnly,
    },
    safe(({ year }) =>
      json({
        year,
        yearBE: toBuddhistYear(year),
        holidays: fixedHolidays(year),
        notIncluded: 'Buddhist lunar holidays, substitute days (ชดเชย) and special holidays announced by the cabinet',
      }),
    ),
  );

  server.registerTool(
    'add_business_days',
    {
      title: 'Add Thai business days',
      description:
        'Finds the date N business days after a start date, skipping weekends and fixed-date Thai public holidays. Pass Buddhist holidays or announced substitute days in extraHolidays. Returns the date and the days that were skipped.',
      inputSchema: {
        start: isoDate.describe('Start date, YYYY-MM-DD (not counted)'),
        days: z.number().int().min(0).max(3650),
        extraHolidays: z.array(isoDate).optional().describe('More non-working dates, YYYY-MM-DD'),
        saturdayIsWorkday: z.boolean().optional().describe('true for a 6-day work week'),
      },
      annotations: readOnly,
    },
    safe(({ start, days, extraHolidays, saturdayIsWorkday }) => {
      const r = addBusinessDays(start, days, { extraHolidays, saturdayIsWorkday });
      return json({ ...r, thai: formatThaiDate(r.date, 'full') });
    }),
  );

  server.registerTool(
    'validate_thai_id',
    {
      title: 'Check a Thai national ID number',
      description:
        'Checks whether a 13-digit Thai national ID number is well-formed (length and check digit), to catch typos. It cannot tell whether the ID belongs to a real person.',
      inputSchema: { id: z.string().describe('13 digits, dashes and spaces allowed') },
      annotations: readOnly,
    },
    safe(({ id }) => json(validateThaiId(id))),
  );

  server.registerTool(
    'segment_thai',
    {
      title: 'Split Thai text into words',
      description: 'Splits Thai text, which has no spaces between words, into words. Useful for counting words or building search terms.',
      inputSchema: { text: z.string().max(20000) },
      annotations: readOnly,
    },
    safe(({ text: t }) => {
      const words = segmentThai(t);
      return json({ count: words.length, words });
    }),
  );

  server.registerTool(
    'convert_digits',
    {
      title: 'Thai ↔ Arabic digits',
      description: 'Converts digits between Arabic (0-9) and Thai numerals (๐-๙), leaving other characters as they are.',
      inputSchema: { text: z.string().max(20000), to: z.enum(['thai', 'arabic']) },
      annotations: readOnly,
    },
    safe(({ text: t, to }) => text(to === 'thai' ? toThaiDigits(t) : toArabicDigits(t))),
  );

  return server;
}
