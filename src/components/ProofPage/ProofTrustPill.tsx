import React from 'react';
import { countryFlagEmoji } from './proofPageCountryFlag';

/** Huit libellés exacts V1.8.7 §1.4 ⑦ (association sans agrément → Certifié). */
export const TRUST_PILL_LABELS = [
  'Établissement scolaire',
  '◆ Organisme de formation certifié',
  'Établissement d’enseignement supérieur',
  '⬡ Organisme certificateur RNCP',
  '✓ Organisme certificateur — répertoire spécifique',
  '⬡ Établissement accrédité par l’État — diplômes nationaux',
  '✓ Association agréée — Agrément jeunesse et sports',
  '✓ Vérifié',
] as const;

/** Smoke point 10 — cas sans agrément (affiche « ✓ Certifié »). */
export const TRUST_PILL_SANS_AGREMENT = '✓ Association agréée —';

/**
 * « ✓ Association agréée — [libellé] » ;
 * sans libellé après le tiret → « ✓ Certifié ».
 */
export function displayTrustLabel(label: string): string {
  const m = label.match(/^✓\s*Association agréée\s*—\s*(.*)$/u);
  if (!m) return label;
  const rest = (m[1] || '').trim();
  if (!rest) return '✓ Certifié';
  return `✓ Association agréée — ${rest}`;
}

/** Couleur DS par niveau de confiance (tokens --confiance-*). */
export function trustPillStyle(label: string): React.CSSProperties {
  const shown = displayTrustLabel(label);
  if (shown.includes('Organisme de formation certifié')) {
    return {
      background: 'var(--confiance-3-of-certifie)',
      color: 'var(--texte-fort)',
    };
  }
  if (shown.includes('Vérifié')) {
    return {
      background: 'var(--confiance-6-verifie)',
      color: 'var(--blanc)',
    };
  }
  if (shown.includes('Association agréée') || shown === '✓ Certifié') {
    return {
      background: 'var(--confiance-5-certifie-par)',
      color: 'var(--blanc)',
    };
  }
  if (shown.includes('RNCP') || shown.includes('répertoire spécifique')) {
    return {
      background: 'var(--confiance-2-certificateur)',
      color: 'var(--blanc)',
    };
  }
  if (shown.includes('accrédité') || shown.includes('enseignement supérieur')) {
    return {
      background: 'var(--confiance-4-etablissement)',
      color: 'var(--blanc)',
    };
  }
  if (shown.includes('Établissement scolaire')) {
    return {
      background: 'var(--confiance-1-institution)',
      color: 'var(--blanc)',
    };
  }
  return {
    background: 'var(--confiance-7-inscrit)',
    color: 'var(--blanc)',
  };
}

interface ProofTrustPillProps {
  label: string | null;
  countryCode?: string | null;
  isPhone?: boolean;
  /** Affiche le drapeau à part (carte structure) — sinon collé à la pastille. */
  flagOnlySeparate?: boolean;
}

const ProofTrustPill: React.FC<ProofTrustPillProps> = ({ label, countryCode, isPhone }) => {
  if (!label) return null;
  const shown = displayTrustLabel(label);
  const caps = isPhone ? 'tel-libelle-capitales' : 'libelle-capitales';
  const flag = countryFlagEmoji(countryCode);
  return (
    <span className="ppg-pill-row">
      {flag ? (
        <span className="ppg-flag" title={countryCode || undefined} aria-label={countryCode || undefined}>
          {flag}
        </span>
      ) : null}
      <span className={`ppg-pill ${caps}`} style={trustPillStyle(label)}>
        {shown}
      </span>
    </span>
  );
};

export default ProofTrustPill;
