/** Réponse POST /projects/:id/close — la PP peut manquer (ex. BLOCKED_NO_PLAN après clôture). */
export function projectProofNumberFromCloseResponse(data: unknown): string | null {
  if (!data || typeof data !== 'object') return null;
  const root = data as Record<string, unknown>;
  const nested = (root.project_proof || root.projectProof) as Record<string, unknown> | undefined;
  const n =
    (typeof nested?.proof_number === 'string' && nested.proof_number) ||
    (typeof nested?.proofNumber === 'string' && nested.proofNumber) ||
    (typeof root.proof_number === 'string' && root.proof_number) ||
    (typeof root.proofNumber === 'string' && root.proofNumber) ||
    null;
  return n && String(n).trim() ? String(n).trim() : null;
}

export function closeWithoutProofMessage(errOrData?: unknown): string {
  const e = errOrData as {
    response?: { data?: { message?: string; details?: string[] | string; error?: string } };
    message?: string;
    details?: string[] | string;
  };
  const data = e?.response?.data || e;
  const details = data && typeof data === 'object' ? (data as { details?: string[] | string }).details : undefined;
  if (Array.isArray(details) && details.length) return details.join(' ');
  if (typeof details === 'string' && details.trim()) return details;
  const msg =
    (data && typeof data === 'object' && (data as { message?: string }).message) ||
    e?.message;
  if (typeof msg === 'string' && msg.trim()) return msg;
  return "La Preuve Projet n'a pas pu être créée.";
}
