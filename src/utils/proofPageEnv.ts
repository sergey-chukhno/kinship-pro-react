/**
 * Fixtures for proof page (V1.8.7 smokes).
 * Production: never serve fixtures — unknown URL → 404.
 *
 * - Local (`npm start`): fixtures ON by default (unless REACT_APP_PROOF_PAGE_API=1)
 * - Staging Vercel: set REACT_APP_PROOF_PAGE_FIXTURES=1 for demo-* ; set
 *   REACT_APP_PROOF_PAGE_API=1 to call BE (fixtures unused while API is on)
 * - Production: REACT_APP_PROOF_PAGE_FIXTURES unset or 0 ; API on when BE ready
 */
export function allowProofPageFixtures(): boolean {
  if (process.env.REACT_APP_PROOF_PAGE_FIXTURES === '1') return true;
  if (process.env.REACT_APP_PROOF_PAGE_FIXTURES === '0') return false;
  return process.env.NODE_ENV !== 'production';
}
