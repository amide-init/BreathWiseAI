/**
 * Non-fatal development warning logger.
 * Avoids silent swallowed `catch {}` blocks while keeping production consoles clean.
 */
export function logNonFatalError(context: string, error: unknown): void {
  if (import.meta.env.DEV) {
    console.warn(`[BreathWiseAI:${context}]`, error);
  }
}
