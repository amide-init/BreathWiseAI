import { describe, expect, it } from 'vitest';

import { classifyNaqi, formatHourLabel } from '@/components/dashboard/forecast-chart-utils';

describe('classifyNaqi', () => {
  it('maps CPCB NAQI ranges to exact categories', () => {
    expect(classifyNaqi(null).category).toBe('Unavailable');
    expect(classifyNaqi(42).category).toBe('Good');
    expect(classifyNaqi(97).category).toBe('Satisfactory');
    expect(classifyNaqi(155).category).toBe('Moderate');
    expect(classifyNaqi(250).category).toBe('Poor');
    expect(classifyNaqi(340).category).toBe('Very Poor');
    expect(classifyNaqi(430).category).toBe('Severe');
  });

  it('formats invalid timestamps gracefully', () => {
    expect(formatHourLabel('2026-11-29T14:00:00Z').length).toBeGreaterThan(0);
    expect(formatHourLabel('2026-99-99T14:30')).toBe('14:30');
  });
});
