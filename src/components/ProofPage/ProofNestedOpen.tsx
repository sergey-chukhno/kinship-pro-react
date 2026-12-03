import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { fetchNestedProof, isProofPageApiEnabled } from '../../api/proofPage';
import { getNestedOpenFixture } from '../../data/proofPageFixtures';
import { NestedProofApiResponse, ProofPageGoneError, ProofPageNotFoundError } from '../../types/proofPage';
import { isDemoProofToken } from '../../utils/proofPageEnv';
import { formatShortDate } from './proofPageFormation';
import ProofPageStatus from './ProofPageStatus';
import './ProofPage.css';

type NestedView = {
  title: string;
  date: string | null;
  detail: string | null;
  holderDisplay: string | null;
  projectProofNumber: string | null;
};

function mapApiToView(data: NestedProofApiResponse): NestedView {
  const manifest = data.proof_manifest || {};
  const badgeName =
    (typeof manifest.badge_name === 'string' && manifest.badge_name) ||
    (typeof manifest.name === 'string' && manifest.name) ||
    null;
  const title = data.attestation_label || badgeName || 'Preuve Kinship';
  let detail: string | null = null;
  if (data.esco_label) {
    const match = data.esco_match ? ` · ${data.esco_match}` : '';
    detail = `ESCO · ${data.esco_label}${match}`;
  } else if (data.sender_comment) {
    detail = data.sender_comment;
  }
  return {
    title,
    date: data.retention_expiry_at ? data.retention_expiry_at.slice(0, 10) : null,
    detail,
    holderDisplay: data.holder_display,
    projectProofNumber: data.project_proof_number,
  };
}

/**
 * Page ouverte via « Ouvrir ↗ » sous une preuve projet / formation.
 * Aucun partage — API nested ou fixtures locales.
 */
const ProofNestedOpen: React.FC = () => {
  const { token = '', sub = '' } = useParams<{ token: string; sub: string }>();
  const [view, setView] = useState<NestedView | null>(null);
  const [error, setError] = useState<'404' | '410' | 'load' | null>(null);
  const [loading, setLoading] = useState(true);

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

  useEffect(() => {
    let cancelled = false;

    const run = async () => {
      setLoading(true);
      setError(null);
      setView(null);

      // Tokens `demo-*` : fixtures même si API=1 (comme fetchProofByToken).
      if (isProofPageApiEnabled() && !isDemoProofToken(token)) {
        try {
          const data = await fetchNestedProof(token, sub);
          if (!cancelled) setView(mapApiToView(data));
        } catch (e) {
          if (cancelled) return;
          if (e instanceof ProofPageGoneError) setError('410');
          else if (e instanceof ProofPageNotFoundError) setError('404');
          else setError('load');
        } finally {
          if (!cancelled) setLoading(false);
        }
        return;
      }

      const fixture = getNestedOpenFixture(token, sub);
      if (!cancelled) {
        if (!fixture) setError('404');
        else {
          setView({
            title: fixture.title,
            date: fixture.date,
            detail: fixture.detail,
            holderDisplay: null,
            projectProofNumber: null,
          });
        }
        setLoading(false);
      }
    };

    void run();
    return () => {
      cancelled = true;
    };
  }, [token, sub]);

  if (loading) return <ProofPageStatus kind="load" />;
  if (error === '410') return <ProofPageStatus kind="410" />;
  if (error === '404' || error === 'load' || !view) return <ProofPageStatus kind="404" />;

  return (
    <div className="ppg-page">
      <article className="ppg-shell" aria-label="Preuve ouverte">
        <Link className="ppg-back preuve-plancher" to={`/proof/${encodeURIComponent(token)}`}>
          ‹ Retour à la formation
        </Link>
        <div className="ppg-nested">
          <h1 className="preuve-titre">{view.title}</h1>
          {view.holderDisplay && <p className="preuve-nom">{view.holderDisplay}</p>}
          {view.date && <p className="preuve-plancher">{formatShortDate(view.date)}</p>}
          {view.detail && <p className="preuve-plancher">{view.detail}</p>}
          {view.projectProofNumber && (
            <p className="preuve-plancher">Preuve Kinship · réussite de la formation</p>
          )}
        </div>
        <footer className="ppg-footer">
          <div className="ppg-footer-discover">
            <a
              className="preuve-plancher"
              href="https://kinshipedu.fr"
              target="_blank"
              rel="noopener noreferrer"
            >
              Découvrir Kinship et créer votre espace — kinshipedu.fr ↗
            </a>
            <span className="ppg-footer-copy preuve-plancher">© 2026 Kinship SAS</span>
          </div>
        </footer>
      </article>
    </div>
  );
};

export default ProofNestedOpen;
