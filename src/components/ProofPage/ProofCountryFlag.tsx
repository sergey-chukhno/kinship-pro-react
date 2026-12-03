import React from 'react';

/**
 * Drapeau dessiné (SVG) — jamais les lettres ISO (« FR ») à l’écran.
 * Les emoji régionaux Windows se rendent en lettres : on évite Unicode.
 */
const FLAG_LABELS: Record<string, string> = {
  FR: 'France',
  BE: 'Belgique',
  CH: 'Suisse',
  DE: 'Allemagne',
  ES: 'Espagne',
  IT: 'Italie',
  LU: 'Luxembourg',
  PT: 'Portugal',
};

function FlagSvgFr() {
  return (
    <svg viewBox="0 0 3 2" width="100%" height="100%" aria-hidden focusable="false">
      <rect width="1" height="2" fill="#002395" />
      <rect x="1" width="1" height="2" fill="#fff" />
      <rect x="2" width="1" height="2" fill="#ED2939" />
    </svg>
  );
}

function FlagSvgBe() {
  return (
    <svg viewBox="0 0 3 2" width="100%" height="100%" aria-hidden focusable="false">
      <rect width="1" height="2" fill="#000" />
      <rect x="1" width="1" height="2" fill="#FFD90C" />
      <rect x="2" width="1" height="2" fill="#F00" />
    </svg>
  );
}

function FlagSvgDe() {
  return (
    <svg viewBox="0 0 5 3" width="100%" height="100%" aria-hidden focusable="false">
      <rect width="5" height="1" fill="#000" />
      <rect y="1" width="5" height="1" fill="#D00" />
      <rect y="2" width="5" height="1" fill="#FFCE00" />
    </svg>
  );
}

function FlagSvgIt() {
  return (
    <svg viewBox="0 0 3 2" width="100%" height="100%" aria-hidden focusable="false">
      <rect width="1" height="2" fill="#009246" />
      <rect x="1" width="1" height="2" fill="#fff" />
      <rect x="2" width="1" height="2" fill="#CE2B37" />
    </svg>
  );
}

function FlagSvgEs() {
  return (
    <svg viewBox="0 0 3 2" width="100%" height="100%" aria-hidden focusable="false">
      <rect width="3" height="2" fill="#AA151B" />
      <rect y="0.5" width="3" height="1" fill="#F1BF00" />
    </svg>
  );
}

function FlagSvgPt() {
  return (
    <svg viewBox="0 0 3 2" width="100%" height="100%" aria-hidden focusable="false">
      <rect width="1.2" height="2" fill="#006600" />
      <rect x="1.2" width="1.8" height="2" fill="#FF0000" />
    </svg>
  );
}

function FlagSvgLu() {
  return (
    <svg viewBox="0 0 5 3" width="100%" height="100%" aria-hidden focusable="false">
      <rect width="5" height="1" fill="#ED2939" />
      <rect y="1" width="5" height="1" fill="#fff" />
      <rect y="2" width="5" height="1" fill="#00A1DE" />
    </svg>
  );
}

function FlagSvgCh() {
  return (
    <svg viewBox="0 0 32 32" width="100%" height="100%" aria-hidden focusable="false">
      <rect width="32" height="32" fill="#FF0000" />
      <rect x="13" y="6" width="6" height="20" fill="#fff" />
      <rect x="6" y="13" width="20" height="6" fill="#fff" />
    </svg>
  );
}

const FLAG_SVGS: Record<string, React.ReactNode> = {
  FR: <FlagSvgFr />,
  BE: <FlagSvgBe />,
  DE: <FlagSvgDe />,
  IT: <FlagSvgIt />,
  ES: <FlagSvgEs />,
  PT: <FlagSvgPt />,
  LU: <FlagSvgLu />,
  CH: <FlagSvgCh />,
};

interface ProofCountryFlagProps {
  countryCode?: string | null;
  className?: string;
}

const ProofCountryFlag: React.FC<ProofCountryFlagProps> = ({ countryCode, className }) => {
  const cc = (countryCode || '').trim().toUpperCase();
  if (!/^[A-Z]{2}$/.test(cc)) return null;
  const svg = FLAG_SVGS[cc];
  if (!svg) return null;
  const label = FLAG_LABELS[cc] || cc;
  return (
    <span className={`ppg-flag${className ? ` ${className}` : ''}`} title={label} aria-label={label}>
      {svg}
    </span>
  );
};

export default ProofCountryFlag;
