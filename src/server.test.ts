import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { beforeAll, describe, expect, it } from 'vitest';
import { createServer } from './server.js';

const client = new Client({ name: 'test', version: '1.0.0' });

beforeAll(async () => {
  const [a, b] = InMemoryTransport.createLinkedPair();
  await Promise.all([createServer().connect(a), client.connect(b)]);
});

const call = async (name: string, args: Record<string, unknown>) => {
  const r = await client.callTool({ name, arguments: args });
  const first = (r.content as { type: string; text: string }[])[0];
  return { text: first?.text ?? '', isError: r.isError === true };
};

describe('MCP server', () => {
  it('lists all tools as read-only', async () => {
    const { tools } = await client.listTools();
    expect(tools.map((t) => t.name).sort()).toEqual([
      'add_business_days', 'baht_text', 'convert_digits', 'convert_year', 'format_thai_date',
      'segment_thai', 'thai_holidays', 'thai_number_text', 'validate_thai_id',
    ]);
    expect(tools.every((t) => t.annotations?.readOnlyHint)).toBe(true);
  });

  it('answers tool calls end to end', async () => {
    expect((await call('baht_text', { amount: '12,345.75' })).text).toBe('หนึ่งหมื่นสองพันสามร้อยสี่สิบห้าบาทเจ็ดสิบห้าสตางค์');
    expect((await call('convert_year', { year: 2569, from: 'BE' })).text).toBe('พ.ศ. 2569 = ค.ศ. 2026');
    expect((await call('format_thai_date', { date: '2026-12-07' })).text).toBe('วันจันทร์ที่ 7 ธันวาคม พ.ศ. 2569');
    expect(JSON.parse((await call('add_business_days', { start: '2026-12-04', days: 3 })).text).date).toBe('2026-12-09');
  });

  it('returns bad input as a tool error, not a crash', async () => {
    const r = await call('baht_text', { amount: 'lots' });
    expect(r.isError).toBe(true);
    expect(r.text).toMatch(/Not a valid amount/);
  });
});
