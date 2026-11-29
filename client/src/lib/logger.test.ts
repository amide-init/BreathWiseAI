import { describe, expect, it, vi } from 'vitest';

import { logNonFatalError } from '@/lib/logger';

describe('logNonFatalError', () => {
  it('does not throw for arbitrary context and error values', () => {
    const spy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    expect(() => logNonFatalError('TestContext', new Error('boom'))).not.toThrow();
    expect(() => logNonFatalError('TestContext', 'string-error')).not.toThrow();
    spy.mockRestore();
  });
});
