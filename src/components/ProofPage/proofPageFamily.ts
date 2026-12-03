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
  /** Bande téléphone (pleine / foncée). */
  phoneBandFrom: string;
  phoneBandTo: string;
  phoneBandInk: string;
  /** Grand bandeau (hero). */
  heroFrom: string;
  heroTo: string;
  /** Titre / texte du grand bandeau. */
  heroOn: string;
  /**
   * Dates du grand bandeau :
   * --blanc-78 par défaut ;
   * --blanc si bandeau formation-autre / confiance-2 / confiance-5 ;
   * --texte-fort si bandeau confiance-3 / confiance-6 (tout le texte).
   */
  heroDatesOn: string;
  sealFamily: ProofFamily;
}

/**
 * Encre du grand bandeau selon le token de couleur du bandeau (Patrick 30/11).
 * Une ligne au même endroit que les couleurs de famille.
 */
export function heroInkForBandeau(
  bandeauToken:
    | 'formation-autre'
    | 'confiance-2-certificateur'
    | 'confiance-5-certifie-par'
    | 'confiance-3-of-certifie'
    | 'confiance-6-verifie'
    | 'default'
): { heroOn: string; heroDatesOn: string } {
  if (bandeauToken === 'confiance-3-of-certifie' || bandeauToken === 'confiance-6-verifie') {
    return { heroOn: 'var(--texte-fort)', heroDatesOn: 'var(--texte-fort)' };
  }
  if (
    bandeauToken === 'formation-autre' ||
    bandeauToken === 'confiance-2-certificateur' ||
    bandeauToken === 'confiance-5-certifie-par'
  ) {
    return { heroOn: 'var(--blanc)', heroDatesOn: 'var(--blanc)' };
  }
  return { heroOn: 'var(--blanc)', heroDatesOn: 'var(--blanc-78)' };
}

function formatEndedDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
}

/** Étape 1 : chrome minimal par famille (contenu riche = étapes 2–6). */
export function getFamilyChrome(family: ProofFamily): FamilyChrome {
  switch (family) {
    case 'formation_certified': {
      const ink = heroInkForBandeau('default');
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
        heroFrom: 'var(--formation-reconnu)',
        heroTo: 'var(--formation-reconnu-fonce)',
        ...ink,
        sealFamily: 'formation_certified',
      };
    }
    case 'formation_other': {
      const ink = heroInkForBandeau('formation-autre');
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
        heroFrom: 'var(--formation-autre)',
        heroTo: 'var(--formation-autre-mot)',
        ...ink,
        sealFamily: 'formation_other',
      };
    }
    case 'microcredential': {
      const ink = heroInkForBandeau('default');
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
        heroFrom: 'var(--mc-europe-bande-fin)',
        heroTo: 'var(--or)',
        ...ink,
        sealFamily: 'microcredential',
      };
    }
    case 'project_enriched': {
      const ink = heroInkForBandeau('default');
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
        heroFrom: 'var(--projet-enrichie-bande-debut)',
        heroTo: 'var(--projet-enrichie-bande-fin)',
        ...ink,
        sealFamily: 'project_enriched',
      };
    }
    case 'stage': {
      const ink = heroInkForBandeau('default');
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
        heroFrom: 'var(--stage-bandeau-debut)',
        heroTo: 'var(--stage-mot)',
        ...ink,
        sealFamily: 'stage',
      };
    }
    case 'project_basic':
    default: {
      const ink = heroInkForBandeau('default');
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
        heroFrom: 'var(--confiance-4-etablissement)',
        heroTo: 'var(--confiance-4-etablissement-fin)',
        ...ink,
        sealFamily: 'project_basic',
      };
    }
  }
}

/**
 * Smoke §3 — force un bandeau confiance (blanc ou texte-fort) hors mapping famille.
 * Déclenché si `proof_number` contient `HERO·C2` / `HERO·C5` (blanc) ou `HERO·C3` / `HERO·C6` (texte-fort).
 */
export function applySmokeHeroOverride(chrome: FamilyChrome, proofNumber: string): FamilyChrome {
  const pn = proofNumber.toUpperCase();
  if (pn.includes('HERO·C2')) {
    const ink = heroInkForBandeau('confiance-2-certificateur');
    return {
      ...chrome,
      heroFrom: 'var(--confiance-2-certificateur)',
      heroTo: 'var(--confiance-2-certificateur-fin)',
      ...ink,
    };
  }
  if (pn.includes('HERO·C5')) {
    const ink = heroInkForBandeau('confiance-5-certifie-par');
    return {
      ...chrome,
      heroFrom: 'var(--confiance-5-certifie-par)',
      heroTo: 'var(--confiance-5-certifie-par-fin)',
      ...ink,
    };
  }
  if (pn.includes('HERO·C3')) {
    const ink = heroInkForBandeau('confiance-3-of-certifie');
    return {
      ...chrome,
      heroFrom: 'var(--confiance-3-of-certifie)',
      heroTo: 'var(--confiance-3-of-certifie-fin)',
      ...ink,
    };
  }
  if (pn.includes('HERO·C6')) {
    const ink = heroInkForBandeau('confiance-6-verifie');
    return {
      ...chrome,
      heroFrom: 'var(--confiance-6-verifie)',
      heroTo: 'var(--confiance-6-verifie-fin)',
      ...ink,
    };
  }
  return chrome;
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

/** Parse ISO date or date-only ; empty / invalid → null. */
export function parseProofDate(iso: string | null | undefined): Date | null {
  if (!iso || !String(iso).trim()) return null;
  const raw = String(iso).trim();
  const d = raw.includes('T') ? new Date(raw) : new Date(`${raw}T00:00:00`);
  return Number.isNaN(d.getTime()) ? null : d;
}

function formatProofDateShort(d: Date): string {
  return d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' });
}

/**
 * Ligne dates session (sans scellée) :
 * 0 date → '' ; 1 date → cette date ; 2 dates → « a → b ».
 */
export function formatProofDateRange(
  start: string | null | undefined,
  end: string | null | undefined
): string {
  const a = parseProofDate(start);
  const b = parseProofDate(end);
  if (a && b) return `${formatProofDateShort(a)} → ${formatProofDateShort(b)}`;
  if (a) return formatProofDateShort(a);
  if (b) return formatProofDateShort(b);
  return '';
}

/** Hero : dates + « · scellée… » — sans flèche/point orphelins si pas de dates. */
export function formatProofHeroDatesLine(
  start: string | null | undefined,
  end: string | null | undefined,
  sealLine: string
): string {
  const range = formatProofDateRange(start, end);
  if (!range) return sealLine;
  return `${range} · ${sealLine}`;
}

/** « 513.5 h » → « 513,5 h » (nombres à la française). */
export function formatProofMarkerValue(value: string): string {
  return value.replace(/(\d)\.(\d)/g, '$1,$2');
}

/** Singulier si valeur numérique 1 : « compétences » → « compétence ». */
export function formatProofMarkerLabel(value: string, label: string): string {
  const n = parseFloat(String(value).replace(',', '.').replace(/[^\d.-]/g, ''));
  if (n !== 1) return label;
  const known: Record<string, string> = {
    compétences: 'compétence',
    participants: 'participant',
    heures: 'heure',
    séances: 'séance',
    preuves: 'preuve',
  };
  const key = label.trim().toLowerCase();
  if (known[key]) return known[key];
  if (label.endsWith('s') && !label.endsWith('ss')) return label.slice(0, -1);
  return label;
}

export function formatRetentionDate(iso: string | null): string | null {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  return d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
}
