import axiosClient from './config';
import type {
  ProofShareGroup,
  ProofShareLink,
  ProofShareProfileAddResponse,
} from '../types/proofShares';

function apiErrorCode(err: unknown): string | undefined {
  const e = err as { response?: { data?: { code?: string; message?: string } } };
  return e?.response?.data?.code;
}

export function proofShareErrorMessage(err: unknown, fallback: string): string {
  const e = err as { response?: { data?: { code?: string; message?: string } } };
  const code = e?.response?.data?.code;
  const msg = e?.response?.data?.message;
  if (code === 'PROOF_SHARE_LIMIT_REACHED') {
    return msg || 'Limite de 5 liens atteinte.';
  }
  if (code === 'PROOF_SHARE_CLOSED') {
    return msg || "Le partage est fermé tant que l'adresse e-mail n'est pas vérifiée.";
  }
  if (code === 'PROOF_SHARE_MASK_FORBIDDEN' || code === 'PROOF_SHARE_REVOKE_FORBIDDEN') {
    return msg || 'Cette action requiert un compte activé.';
  }
  return msg || fallback;
}

export async function listProofShares(): Promise<ProofShareGroup[]> {
  const response = await axiosClient.get('/api/v1/proof_shares');
  const raw = response.data;
  return Array.isArray(raw) ? (raw as ProofShareGroup[]) : [];
}

export async function listProofSharesForNumber(proofNumber: string): Promise<ProofShareLink[]> {
  const groups = await listProofShares();
  const g = groups.find((x) => x.proof_number === proofNumber);
  return g?.links ?? [];
}

export async function createProofShare(payload: {
  proof_number: string;
  label?: string | null;
  show_owner_name?: boolean;
}): Promise<ProofShareLink> {
  const response = await axiosClient.post('/api/v1/proof_shares', payload);
  return response.data as ProofShareLink;
}

export async function updateProofShareShowName(
  token: string,
  show_owner_name: boolean
): Promise<ProofShareLink> {
  const response = await axiosClient.patch(`/api/v1/proof_shares/${encodeURIComponent(token)}`, {
    show_owner_name,
  });
  return response.data as ProofShareLink;
}

export async function deleteProofShare(token: string): Promise<void> {
  await axiosClient.delete(`/api/v1/proof_shares/${encodeURIComponent(token)}`);
}

export async function profileAddProofShare(
  proof_number: string
): Promise<ProofShareProfileAddResponse> {
  const response = await axiosClient.post('/api/v1/proof_shares/profile_add', { proof_number });
  return response.data as ProofShareProfileAddResponse;
}

export { apiErrorCode };
