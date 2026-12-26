import { describe, expect, it } from 'vitest';
import { ordinaryAssemblyNoticeValid } from '@/lib/residesk';
describe('Ordinary assembly notice', () => {
  it('requires 15 calendar days before an ordinary assembly', () => {
    expect(ordinaryAssemblyNoticeValid('2026-11-22', '2026-12-06')).toBe(false);
    expect(ordinaryAssemblyNoticeValid('2026-11-22', '2026-12-07')).toBe(true);
    expect(ordinaryAssemblyNoticeValid('2026-11-22', '2026-11-21')).toBe(false);
  });
});