import { getPublicProofPath } from './publicProofRoute';

describe('getPublicProofPath (non-regression Point 12)', () => {
  it('returns /pb for PB or missing proof_type', () => {
    expect(getPublicProofPath('TOK123')).toBe('/pb/TOK123');
    expect(getPublicProofPath('TOK123', 'PB')).toBe('/pb/TOK123');
  });

  it('returns /pe for PE', () => {
    expect(getPublicProofPath('TOKPE', 'PE')).toBe('/pe/TOKPE');
  });

  it('routes project-affiche PE share_token to /pe (not hardcoded /pb)', () => {
    // Staging repro: Maël Exemple PE token opened via ProjectAffichePage openProof
    const badge = { share_token: 'XAESM0P0CUC5NBDM', proof_type: 'PE' as const };
    expect(getPublicProofPath(badge.share_token, badge.proof_type)).toBe(
      '/pe/XAESM0P0CUC5NBDM'
    );
    expect(getPublicProofPath(badge.share_token, badge.proof_type)).not.toBe(
      `/pb/${badge.share_token}`
    );
  });

  it('infers PE from proof_number when proof_type is omitted', () => {
    expect(
      getPublicProofPath('XAESM0P0CUC5NBDM', null, 'PE·2026·FR·V0RXTCUC8R')
    ).toBe('/pe/XAESM0P0CUC5NBDM');
  });

  it('returns null without token', () => {
    expect(getPublicProofPath(null)).toBeNull();
    expect(getPublicProofPath('')).toBeNull();
    expect(getPublicProofPath('   ')).toBeNull();
  });
});
