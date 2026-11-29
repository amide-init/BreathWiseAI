import { describe, expect, it } from 'vitest';

import { makeDailyPlanDocId } from '@/services/planner.service';

describe('makeDailyPlanDocId', () => {
  it('builds deterministic O(1) subcollection document IDs', () => {
    expect(makeDailyPlanDocId('2026-11-29', 'in-mumbai-19.08-72.88')).toBe(
      '2026-11-29_in-mumbai-19.08-72.88',
    );
  });

  it('sanitizes unsafe characters from date and locationId', () => {
    expect(makeDailyPlanDocId('2026/11/29', 'new delhi/in?foo=1')).toBe(
      '20261129_new_delhi_in_foo_1',
    );
  });
});
