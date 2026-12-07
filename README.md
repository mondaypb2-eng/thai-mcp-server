# 🇹🇭 thai-mcp-server

[![CI](https://github.com/mondaypb2-eng/thai-mcp-server/actions/workflows/ci.yml/badge.svg)](https://github.com/mondaypb2-eng/thai-mcp-server/actions/workflows/ci.yml)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?style=flat&logo=typescript&logoColor=white)
![MCP](https://img.shields.io/badge/MCP-server-555?style=flat)
[![License: MIT](https://img.shields.io/badge/license-MIT-green?style=flat)](LICENSE)

**An MCP server that gives AI assistants (Claude, Cursor, VS Code…) tools for Thai-specific data they often get wrong.**

**MCP server ที่เพิ่มเครื่องมือเรื่อง "แบบไทยๆ" ให้ AI** เช่น คำอ่านจำนวนเงินบาท, วันที่ พ.ศ., วันทำการ, เลขบัตรประชาชน และการตัดคำ คำนวณด้วยโค้ดจึงได้ผลถูกต้องทุกครั้ง แทนที่จะให้โมเดลเดาเอง

```
👤  ออกใบเสร็จยอด 12,345.75 บาท พร้อมจำนวนเงินตัวอักษร ลงวันที่วันนี้
🤖  → baht_text(12345.75)            → หนึ่งหมื่นสองพันสามร้อยสี่สิบห้าบาทเจ็ดสิบห้าสตางค์
    → format_thai_date(2026-12-07)   → วันจันทร์ที่ 7 ธันวาคม พ.ศ. 2569
```

## Tools · เครื่องมือ

| Tool | ทำอะไร | Example |
|---|---|---|
| `baht_text` | จำนวนเงินเป็นคำอ่านบาท (กฎเดียวกับ `BAHTTEXT` ของ Excel) | `1250.5` → หนึ่งพันสองร้อยห้าสิบบาทห้าสิบสตางค์ |
| `thai_number_text` | ตัวเลขเป็นคำอ่าน | `21` → ยี่สิบเอ็ด |
| `convert_year` | พ.ศ. ↔ ค.ศ. | `2569 BE` → ค.ศ. 2026 |
| `format_thai_date` | วันที่แบบไทย 4 รูปแบบ | `2026-12-07` → วันจันทร์ที่ 7 ธันวาคม พ.ศ. 2569 / 7 ธ.ค. 69 |
| `thai_holidays` | วันหยุดราชการที่วันที่คงที่ของปีนั้น | `2027` → 15 วัน พร้อมระบุวันที่ตรงเสาร์-อาทิตย์ |
| `add_business_days` | บวกวันทำการ ข้ามเสาร์-อาทิตย์และวันหยุด | `2026-12-09 + 2` → 2026-12-14 (ข้ามวันรัฐธรรมนูญ) |
| `validate_thai_id` | ตรวจรูปแบบและหลักตรวจสอบของเลขบัตรประชาชน 13 หลัก | `1101700203451` → ผิด, ควรลงท้ายด้วย 0 |
| `segment_thai` | ตัดคำภาษาไทย | `ฉันกินข้าว` → ฉัน / กิน / ข้าว |
| `convert_digits` | เลขอารบิก ↔ เลขไทย | `2569` ↔ ๒๕๖๙ |

All tools are read-only, run locally, and need no API key or network.
ทุกเครื่องมือทำงานในเครื่อง ไม่เรียกอินเทอร์เน็ต และไม่ต้องใช้ API key

> **ขอบเขตของวันหยุด:** `thai_holidays` และ `add_business_days` รู้จักเฉพาะวันหยุดที่**วันที่คงที่ทุกปี** (ตั้งแต่ ค.ศ. 2020) ส่วนวันพระทางพุทธศาสนา (มาฆบูชา วิสาขบูชา อาสาฬหบูชา เข้าพรรษา) ซึ่งเปลี่ยนตามปฏิทินจันทรคติ วันหยุดชดเชย และวันหยุดพิเศษที่ ครม. ประกาศ **ไม่ได้รวมไว้** ให้ส่งวันเหล่านี้ผ่าน `extraHolidays`
>
> `validate_thai_id` ตรวจได้แค่ว่าเลขพิมพ์ถูกรูปแบบ ไม่ได้บอกว่าเป็นเลขของคนที่มีตัวตนจริง

## Install · ติดตั้ง

**Claude Code**
```bash
claude mcp add thai-tools -- npx -y thai-mcp-server
```

**Claude Desktop / Cursor / VS Code**: add to the MCP config (`claude_desktop_config.json`, `.cursor/mcp.json`, …)
```json
{
  "mcpServers": {
    "thai-tools": {
      "command": "npx",
      "args": ["-y", "thai-mcp-server"]
    }
  }
}
```

**From source**
```bash
git clone https://github.com/mondaypb2-eng/thai-mcp-server && cd thai-mcp-server
npm install && npm run build
# then point your client at: node /path/to/thai-mcp-server/dist/index.js
```

Requires Node.js 18+.

## Use as a library · ใช้เป็นไลบรารี

The same functions are exported for plain TypeScript/JavaScript projects:

```ts
import { bahtText, formatThaiDate, addBusinessDays, validateThaiId } from 'thai-mcp-server';

bahtText('1,250.50');                     // 'หนึ่งพันสองร้อยห้าสิบบาทห้าสิบสตางค์'
formatThaiDate('2026-12-07', 'short');    // '7 ธ.ค. 69'
addBusinessDays('2026-12-04', 3).date;    // '2026-12-09'
validateThaiId('1-1017-00203-45-0').valid; // true
```

## How it's built · โครงสร้าง

```
src/
├── tools/          # pure functions + unit tests (no MCP dependency)
│   ├── bahtText.ts     baht text with BigInt, so trillions and satang never hit float errors
│   ├── date.ts         Buddhist Era, Thai month/weekday names, strict ISO parsing
│   ├── holidays.ts     fixed-date holidays, business-day arithmetic
│   ├── thaiId.ts       13-digit check-digit (mod 11)
│   └── text.ts         Intl.Segmenter word splitting, Thai digits
├── server.ts       registers the tools with zod schemas; bad input → isError result, never a crash
└── index.ts        stdio entry point (the npx binary)
```

- **TypeScript strict** with `noUncheckedIndexedAccess`
- **39 tests** (Vitest), including end-to-end MCP calls through an in-memory client
- **CI** on Node 18, 20 and 22
- Money is parsed as a string into `BigInt` satang, so `1.005` rounds to 1.01 baht instead of drifting like `1.005 * 100` does in floating point

```bash
npm test          # unit + MCP tests
npm run build
npm run inspect   # try the tools in the MCP Inspector UI
```

## License

MIT
