import React from 'react';

/** Huit libellés exacts V1.8.7 §1.4 ⑦. */
export const TRUST_PILL_LABELS = [
  'Établissement scolaire',
  '◆ Organisme de formation certifié',
  'Établissement d’enseignement supérieur',
  '⬡ Organisme certificateur RNCP',
  '✓ Organisme certificateur — répertoire spécifique',
  '⬡ Établissement accrédité par l’État — diplômes nationaux',
  '✓ Association agréée —',
  '✓ Vérifié',
] as const;

/** Couleur DS par niveau de confiance (tokens --confiance-*). */
export function trustPillStyle(label: string): React.CSSProperties {
  if (label.includes('Organisme de formation certifié')) {
    return {
      background: 'var(--confiance-3-of-certifie)',
      color: 'var(--texte-fort)',
    };
  }
  if (label.includes('Vérifié')) {
    return {
      background: 'var(--confiance-6-verifie)',
      color: 'var(--blanc)',
    };
  }
  if (label.includes('Association agréée') || label === '✓ Certifié') {
    return {
      background: 'var(--confiance-5-certifie-par)',
      color: 'var(--blanc)',
    };
  }
  if (label.includes('RNCP') || label.includes('répertoire spécifique')) {
    return {
      background: 'var(--confiance-2-certificateur)',
      color: 'var(--blanc)',
    };
  }
  if (label.includes('accrédité') || label.includes('enseignement supérieur')) {
    return {
      background: 'var(--confiance-4-etablissement)',
      color: 'var(--blanc)',
    };
  }
  if (label.includes('Établissement scolaire')) {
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
}

const ProofTrustPill: React.FC<ProofTrustPillProps> = ({ label, countryCode }) => {
  if (!label) return null;
  return (
    <span className="ppg-pill-row">
      {countryCode ? (
        <span className="ppg-flag" title={countryCode} aria-label={countryCode}>
          {countryCode}
        </span>
      ) : null}
      <span className="ppg-pill" style={trustPillStyle(label)}>
        {label}
      </span>
    </span>
  );
};

export default ProofTrustPill;
