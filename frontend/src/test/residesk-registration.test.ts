import { describe, expect, it } from 'vitest';
import { registrationPreviewSchema } from '@/lib/residesk-registration';

const resident = { name: 'Ana Pérez', email: 'ana@example.com', password: 'ExamplePass12', confirmPassword: 'ExamplePass12' };

describe('Resident registration preview', () => {
  it('requires the community code supplied by the administrator', () => {
    expect(registrationPreviewSchema.safeParse({ ...resident, communityCode: '' }).success).toBe(false);
    expect(registrationPreviewSchema.safeParse({ ...resident, communityCode: '   ' }).success).toBe(false);
    expect(registrationPreviewSchema.safeParse({ ...resident, communityCode: 'ALAMEDA-2026' }).success).toBe(true);
  });
  it('rejects mismatched confirmation passwords', () => {
    expect(registrationPreviewSchema.safeParse({ ...resident, communityCode: 'ALAMEDA-2026', confirmPassword: 'DifferentPass12' }).success).toBe(false);
  });
});