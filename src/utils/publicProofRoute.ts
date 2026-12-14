/** Public proof page path from share_token (+ optional proof_type). Never use numeric user_badge id. */
export function getPublicProofPath(
  shareToken?: string | null,
  proofType?: string | null,
  proofNumber?: string | null
): string | null {
  const token = String(shareToken || '').trim();
  if (!token) return null;
  const type = String(proofType || '').trim().toUpperCase();
  if (type === 'PE') return `/pe/${token}`;
  if (type === 'PB') return `/pb/${token}`;
  // Fallback when list payloads omit proof_type (infer from proof_number prefix).
  const number = String(proofNumber || '').trim().toUpperCase();
  if (number.startsWith('PE')) return `/pe/${token}`;
  return `/pb/${token}`;
}
