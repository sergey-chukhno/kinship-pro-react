import { ProofCore, ProofEsco, ProofOrganization } from '../../types/proofPage';

export function isFormationFamily(family: ProofCore['family']): boolean {
  return family === 'formation_certified' || family === 'formation_other';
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

/** Compte affiché pour le titre de l’onglet Preuves (validation + compétences + présences). */
export function countFormationProofs(proof: ProofCore): number {
  const p = proof.proofs;
  let n = p.program.length;
  if (p.validation) n += 1;
  if (p.presences) n += p.presences.count;
  return n;
}

export function partnerOrgName(
  proof: ProofCore,
  organizationRef: string | null
): string {
  if (!organizationRef) return '';
  return proof.organizations.find((o) => o.ref === organizationRef)?.name ?? organizationRef;
}
