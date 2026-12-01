import React, { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getNestedOpenFixture } from '../../data/proofPageFixtures';
import { formatShortDate } from './proofPageFormation';
import ProofPageStatus from './ProofPageStatus';
import './ProofPage.css';

/**
 * Page ouverte via « Ouvrir ↗ » sous une preuve formation.
 * Aucun partage — smoke §2.3.
 */
const ProofNestedOpen: React.FC = () => {
  const { token = '', sub = '' } = useParams<{ token: string; sub: string }>();
  const item = getNestedOpenFixture(token, sub);

  useEffect(() => {
    let el = document.querySelector('meta[name="robots"]') as HTMLMetaElement | null;
    if (!el) {
      el = document.createElement('meta');
      el.setAttribute('name', 'robots');
      document.head.appendChild(el);
    }
    el.setAttribute('content', 'noindex, nofollow');
    document.title = 'Preuve Kinship';
  }, []);

  if (!item) return <ProofPageStatus kind="404" />;

  return (
    <div className="ppg-page">
      <article className="ppg-shell" aria-label="Preuve ouverte">
        <Link className="ppg-back" to={`/proof/${encodeURIComponent(token)}`}>
          ‹ Retour à la formation
        </Link>
        <div className="ppg-nested">
          <h1 className="preuve-titre">{item.title}</h1>
          {item.date && <p className="ppg-meta-line">{formatShortDate(item.date)}</p>}
          {item.detail && <p>{item.detail}</p>}
          <p className="ppg-nested-note">Cette page ne porte aucun partage.</p>
        </div>
        <footer className="ppg-footer">
          <div className="ppg-footer-discover">
            <a href="https://kinshipedu.fr" target="_blank" rel="noopener noreferrer">
              Découvrir Kinship et créer votre espace — kinshipedu.fr ↗
            </a>
            <span className="ppg-footer-copy">© 2026 Kinship SAS</span>
          </div>
        </footer>
      </article>
    </div>
  );
};

export default ProofNestedOpen;
