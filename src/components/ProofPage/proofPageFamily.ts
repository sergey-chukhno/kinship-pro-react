import { ProofFamily } from '../../types/proofPage';

export interface FamilyChrome {
  bandLabel: string;
  bandSub?: string;
  dateLine: (endedAt: string) => string;
  /** Bande claire (poste). */
  cssVarFrom: string;
  cssVarTo: string;
  cssVarMid?: string;
  cssVarInk: string;
  /** Contour des cases repères. */
  markerBorder: string;
  markerInk: string;
  /** Bande téléphone (pleine / foncée quand applicable). */
  phoneBandFrom: string;
  phoneBandTo: string;
  phoneBandInk: string;
  /**
   * Couleur des dates du grand bandeau.
   * --blanc-78 par défaut ; --blanc sur bandeaux formation-autre / confiance-2 / confiance-5.
   */
  heroDatesOn: string;
  sealFamily: ProofFamily;
}

function formatEndedDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
}

/** Étape 1 : chrome minimal par famille (contenu riche = étapes 2–6). */
export function getFamilyChrome(family: ProofFamily): FamilyChrome {
  switch (family) {
    case 'formation_certified':
      return {
        bandLabel: 'FORMATION PROFESSIONNELLE',
        bandSub: 'Organisme de formation certifié',
        dateLine: (e) => `scellée le ${formatEndedDate(e)}`,
        cssVarFrom: 'var(--formation-reconnu-bande-debut)',
        cssVarTo: 'var(--formation-reconnu-bande-fin)',
        cssVarInk: 'var(--formation-reconnu)',
        markerBorder: 'var(--formation-reconnu-bande-fin)',
        markerInk: 'var(--formation-reconnu)',
        phoneBandFrom: 'var(--formation-reconnu)',
        phoneBandTo: 'var(--formation-reconnu-fonce)',
        phoneBandInk: 'var(--blanc)',
        heroDatesOn: 'var(--blanc-78)',
        sealFamily: 'formation_certified',
      };
    case 'formation_other':
      return {
        bandLabel: 'Preuve Kinship · Formation',
        dateLine: (e) => `scellée le ${formatEndedDate(e)}`,
        cssVarFrom: 'var(--formation-autre-bande-debut)',
        cssVarTo: 'var(--formation-autre-bande-fin)',
        cssVarInk: 'var(--formation-autre-mot)',
        markerBorder: 'var(--formation-autre-bande-fin)',
        markerInk: 'var(--formation-autre-mot)',
        phoneBandFrom: 'var(--formation-autre)',
        phoneBandTo: 'var(--formation-autre-mot)',
        phoneBandInk: 'var(--blanc)',
        heroDatesOn: 'var(--blanc)',
        sealFamily: 'formation_other',
      };
    case 'microcredential':
      return {
        bandLabel: 'Microcertification',
        bandSub: 'au sens de la recommandation européenne (2022/C 243/02)',
        dateLine: (e) => `délivrée le ${formatEndedDate(e)}`,
        cssVarFrom: 'var(--mc-europe-bande-fin)',
        cssVarTo: 'var(--or)',
        cssVarInk: 'var(--blanc)',
        markerBorder: 'var(--or)',
        markerInk: 'var(--or-fonce)',
        phoneBandFrom: 'var(--mc-europe-bande-fin)',
        phoneBandTo: 'var(--or)',
        phoneBandInk: 'var(--blanc)',
        heroDatesOn: 'var(--blanc-78)',
        sealFamily: 'microcredential',
      };
    case 'project_enriched':
      return {
        bandLabel: 'Preuve Projet enrichie',
        dateLine: (e) => `clos le ${formatEndedDate(e)}`,
        cssVarFrom: 'var(--projet-enrichie-bande-debut)',
        cssVarMid: 'var(--fond-page-structure)',
        cssVarTo: 'var(--projet-enrichie-bande-fin)',
        cssVarInk: 'var(--projet-enrichie-mot)',
        markerBorder: 'var(--projet-enrichie-bande-debut)',
        markerInk: 'var(--projet-enrichie-reperes)',
        phoneBandFrom: 'var(--projet-enrichie-bande-debut)',
        phoneBandTo: 'var(--projet-enrichie-bande-fin)',
        phoneBandInk: 'var(--projet-enrichie-mot)',
        heroDatesOn: 'var(--blanc-78)',
        sealFamily: 'project_enriched',
      };
    case 'stage':
      return {
        bandLabel: 'Preuve Kinship · Stage',
        dateLine: (e) => `clos le ${formatEndedDate(e)}`,
        cssVarFrom: 'var(--stage-bande-debut)',
        cssVarTo: 'var(--stage-bande-fin)',
        cssVarInk: 'var(--stage-mot)',
        markerBorder: 'var(--stage-bande-fin)',
        markerInk: 'var(--stage-mot)',
        phoneBandFrom: 'var(--stage-bandeau-debut)',
        phoneBandTo: 'var(--stage-mot)',
        phoneBandInk: 'var(--blanc)',
        heroDatesOn: 'var(--blanc-78)',
        sealFamily: 'stage',
      };
    case 'project_basic':
    default:
      return {
        bandLabel: 'Preuve Projet',
        dateLine: (e) => `clos le ${formatEndedDate(e)}`,
        cssVarFrom: 'var(--confiance-4-etablissement-bande-debut)',
        cssVarTo: 'var(--confiance-4-etablissement-bande-fin)',
        cssVarInk: 'var(--confiance-4-etablissement-mot)',
        markerBorder: 'var(--confiance-4-etablissement-bande-fin)',
        markerInk: 'var(--confiance-4-etablissement-mot)',
        phoneBandFrom: 'var(--confiance-4-etablissement)',
        phoneBandTo: 'var(--confiance-4-etablissement-fin)',
        phoneBandInk: 'var(--blanc)',
        heroDatesOn: 'var(--blanc-78)',
        sealFamily: 'project_basic',
      };
  }
}

/**
 * Téléphone : numéro entier sur deux lignes
 * « PF·2027·FR· » puis « 4K8NX2QM » (passage à la ligne, pas troncature).
 */
export function splitProofNumber(proofNumber: string): { line1: string; line2: string | null } {
  const parts = proofNumber.split('·').map((s) => s.trim()).filter(Boolean);
  if (parts.length < 4) return { line1: proofNumber, line2: null };
  return {
    line1: `${parts[0]}·${parts[1]}·${parts[2]}·`,
    line2: parts.slice(3).join('·'),
  };
}

export function formatProofDateRange(start: string, end: string): string {
  const a = new Date(`${start}T00:00:00`);
  const b = new Date(`${end}T00:00:00`);
  const fmt = (d: Date) =>
    Number.isNaN(d.getTime())
      ? ''
      : d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' });
  return `${fmt(a)} → ${fmt(b)}`;
}

export function formatRetentionDate(iso: string | null): string | null {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  return d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
}
