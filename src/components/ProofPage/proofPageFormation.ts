import { ProofCore, ProofEsco, ProofOrganization } from '../../types/proofPage';

export function isFormationFamily(family: ProofCore['family']): boolean {
  return family === 'formation_certified' || family === 'formation_other';
}

/** Fond du rond titulaire — famille formation_autre ≠ reconnu. */
export function holderAvatarBackground(family: ProofCore['family']): string {
  if (family === 'formation_other') return 'var(--formation-autre)';
  if (family === 'formation_certified') return 'var(--formation-reconnu)';
  if (family === 'microcredential') return 'var(--or-clair)';
  if (family === 'stage') return 'var(--bleu-ciel)';
  return 'var(--texte-fort)';
}

export function organizationInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '·';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] || ''}${parts[1][0] || ''}`.toUpperCase();
}

export function resolveActOrganization(proof: ProofCore): ProofOrganization | undefined {
  return (
    proof.organizations.find((o) => o.ref === proof.act.organization_ref) ?? proof.organizations[0]
  );
}

/** Libellé ESCO affiché : « exacte » / « proche » (jamais le code API brut seul). */
export function escoMatchLabel(match: string): string {
  const m = match.trim().toLowerCase();
  if (m === 'exact' || m === 'exacte') return 'exacte';
  if (m === 'proche' || m === 'close' || m === 'approximate') return 'proche';
  return match;
}

export function formatEscoLine(esco: ProofEsco): string {
  return `ESCO · ${esco.label} · ${escoMatchLabel(esco.match)}`;
}

export function formatShortDate(isoDate: string): string {
  const d = new Date(`${isoDate.slice(0, 10)}T00:00:00`);
  if (Number.isNaN(d.getTime())) return isoDate;
  return d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' });
}

/** Items attestés dans proofs.series (projets standard). */
export function countSeriesProofItems(proof: ProofCore): number {
  return proof.proofs.series.reduce((sum, s) => sum + (s.items?.length ?? 0), 0);
}

/**
 * Compte affiché pour le titre de l’onglet Preuves
 * (validation + series + program + présences).
 */
export function countFormationProofs(proof: ProofCore): number {
  const p = proof.proofs;
  let n = p.program.length + countSeriesProofItems(proof);
  if (p.validation) n += 1;
  if (p.presences) n += p.presences.count;
  return n;
}

/** « formation » vs « projet » pour le titre de l’onglet Preuves. */
export function preuvesScopeWord(proof: ProofCore): 'formation' | 'projet' {
  if (isFormationFamily(proof.family) || proof.project_kind === 'formation') {
    return 'formation';
  }
  return 'projet';
}

export function partnerOrgName(
  proof: ProofCore,
  organizationRef: string | null
): string {
  if (!organizationRef) return '';
  return proof.organizations.find((o) => o.ref === organizationRef)?.name ?? organizationRef;
}
