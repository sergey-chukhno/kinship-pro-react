import React, { useEffect, useMemo, useState } from 'react';
import { getUserBadges } from '../../api/Badges';
import type { ProjectProofMiniature } from '../../types/proofShares';
import { groupProjectProofsByFamily } from './mesPreuvesFamilies';
import ProofMiniatureCard from './ProofMiniatureCard';
import './MesPreuves.css';

type Mode = 'preuve' | 'serie';

const MesPreuvesList: React.FC = () => {
  const [mode, setMode] = useState<Mode>('preuve');
  const [items, setItems] = useState<ProjectProofMiniature[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await getUserBadges(1, 12);
        if (!cancelled) setItems(res.project_proofs || []);
      } catch {
        if (!cancelled) setError('Impossible de charger Mes preuves.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const groups = useMemo(() => {
    if (mode === 'serie') {
      // Par série : compétences / présences seules — project_proofs PP/PF hors scope série.
      return [];
    }
    return groupProjectProofsByFamily(items);
  }, [items, mode]);

  return (
    <div className="mp-root">
      <div className="mp-mode" role="tablist" aria-label="Affichage Mes preuves">
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'preuve'}
          className={mode === 'preuve' ? 'active' : undefined}
          onClick={() => setMode('preuve')}
        >
          Par preuve
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'serie'}
          className={mode === 'serie' ? 'active' : undefined}
          onClick={() => setMode('serie')}
        >
          Par série
        </button>
      </div>

      {loading ? <p className="mp-empty">Chargement…</p> : null}
      {error ? <p className="mp-empty">{error}</p> : null}

      {!loading && !error && mode === 'preuve' && groups.length === 0 ? (
        <p className="mp-empty">Aucune preuve de projet, formation ou stage pour l’instant.</p>
      ) : null}

      {!loading && !error && mode === 'serie' ? (
        <p className="mp-empty">
          Par série affiche les preuves de compétence et de présence (cartographie). Utilisez l’onglet Ma
          cartographie, ou Par preuve pour les miniatures projet / formation / stage.
        </p>
      ) : null}

      {groups.map((g) => (
        <section key={g.key} className="mp-group">
          <h3 className="mp-group-title">{g.label}</h3>
          <div className="mp-grid">
            {g.items.map((it) => (
              <ProofMiniatureCard key={it.proof_number} item={it} />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
};

export default MesPreuvesList;
