import React from 'react';
import { ProofFamily } from '../../types/proofPage';

/** Sceaux DS — cette poussée : formation reconnue uniquement. */
const SEAL_BY_FAMILY: Partial<Record<ProofFamily, string>> = {
  formation_certified: '/ds-preuve/sceaux/page-4-formation-reconnu.svg',
};

const K_OFFICIEL = '/ds-preuve/k/k-officiel.svg';

interface ProofPageSealProps {
  variant?: 'hero' | 'band';
  family?: ProofFamily;
}

/**
 * Sceau / K — fichiers SVG du Design System, posés tels quels.
 * Jamais une lettre tapée ni une autre bibliothèque d’icônes.
 */
const ProofPageSeal: React.FC<ProofPageSealProps> = ({
  variant = 'hero',
  family = 'formation_certified',
}) => {
  if (variant === 'band') {
    return (
      <span className="ppg-band-k-wrap" aria-hidden>
        <img className="ppg-band-k" src={K_OFFICIEL} alt="" width={16} height={18} />
      </span>
    );
  }

  const src = SEAL_BY_FAMILY[family] ?? SEAL_BY_FAMILY.formation_certified;
  return (
    <img
      className="ppg-seal"
      src={src}
      alt=""
      width={104}
      height={104}
      aria-hidden
    />
  );
};

export default ProofPageSeal;
