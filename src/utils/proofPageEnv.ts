/**
 * Fixtures for proof page (V1.8.7 smokes).
 * Production: never serve fixtures — unknown URL → 404.
 *
 * - Local (`npm start`): fixtures ON by default
 * - Staging: REACT_APP_PROOF_PAGE_API=1 (BE) + REACT_APP_PROOF_PAGE_FIXTURES=1
 *   Tokens starting with `demo-` always use fixtures (even when API is on)
 * - Production: fixtures unset or 0 ; API on when BE ready
 */
export function allowProofPageFixtures(): boolean {
  if (process.env.REACT_APP_PROOF_PAGE_FIXTURES === '1') return true;
  if (process.env.REACT_APP_PROOF_PAGE_FIXTURES === '0') return false;
  return process.env.NODE_ENV !== 'production';
}

/** Staging + API on : `/proof/demo-*` lit toujours les fixtures. */
export function isDemoProofToken(token: string): boolean {
  return token.trim().toLowerCase().startsWith('demo-');
}
