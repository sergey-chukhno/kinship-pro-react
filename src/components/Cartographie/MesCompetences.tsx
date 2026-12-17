import React, { useEffect, useMemo, useState } from 'react';
import { getBadges, getUserBadges } from '../../api/Badges';
import { createBadgeCartographyShare } from '../../api/BadgeCartography';
import { BadgeAPI } from '../../types';
import { getCartographieAxesForSeries } from '../../constants/badgeAxes';
import {
  CARTOGRAPHIE_V1_1_CATALOG_KEYS,
  displayLabelForCatalogKey,
} from '../../constants/catalogSeries';
import { getAxeColor, displayAxeTitle, displayCompetenceName } from '../../constants/cartographieColors';
import { getLocalBadgeImage } from '../../utils/badgeImages';
import { useStudentCodeReadOnly } from '../../hooks/useStudentCodeReadOnly';
import { useToast } from '../../hooks/useToast';
import CompetenceRing, { RingNiveau } from './CompetenceRing';
import CompetenceIcon, { hasCompetenceIcon } from './CompetenceIcon';
import CompetenceDetail from './CompetenceDetail';
import { CompetenceEntry } from './cartographieTypes';
import './Cartographie.css';

const LEVEL_ORDER = ['level_1', 'level_2', 'level_3', 'level_4'];

/** Phrase P5.1 / Preuves — vouvoiement (pas le tutoiement student-code). */
const SHARE_NEED_VERIFIED_EMAIL =
  "Pour cela, votre compte a besoin d'une adresse email vérifiée.";

const competenceImage = (c: CompetenceEntry): string | undefined => {
  const row = c.levels[0];
  if (!row) return undefined;
  return row.image_url || getLocalBadgeImage(row.name, row.level, row.series);
};

/**
 * Écran 2 — Mes compétences (P5.1 + P2.14).
 * Grille d’anneaux SVG, séries, ouverture détail, Partager ma carte (POST share).
 */
const MesCompetences: React.FC = () => {
  const { readOnly } = useStudentCodeReadOnly();
  const { showError, showSuccess } = useToast();
  const [series, setSeries] = useState<string>(CARTOGRAPHIE_V1_1_CATALOG_KEYS[0]);
  const [catalogue, setCatalogue] = useState<BadgeAPI[]>([]);
  const [userBadges, setUserBadges] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [openCompetence, setOpenCompetence] = useState<CompetenceEntry | null>(null);
  const [shareBusy, setShareBusy] = useState(false);

  useEffect(() => {
    let ignore = false;
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const [cat, mine] = await Promise.all([
          getBadges({ catalog_key: series }),
          getUserBadges(1, 500, { catalog_key: series }),
        ]);
        if (ignore) return;
        setCatalogue(Array.isArray(cat) ? cat : []);
        setUserBadges(Array.isArray(mine.data) ? mine.data : []);
      } catch (e) {
        console.error('Erreur lors du chargement de Mes compétences', e);
        if (!ignore) {
          setError('Impossible de charger vos compétences pour le moment.');
        }
      } finally {
        if (!ignore) setLoading(false);
      }
    };
    load();
    return () => {
      ignore = true;
    };
  }, [series]);

  const competences = useMemo<CompetenceEntry[]>(() => {
    const byName = new Map<string, BadgeAPI[]>();
    catalogue.forEach((b) => {
      if (!byName.has(b.name)) byName.set(b.name, []);
      byName.get(b.name)!.push(b);
    });
    const axes = getCartographieAxesForSeries(series);
    const axeForName = (name: string): string | null => {
      const found = axes.find((a) => a.badgeNames.includes(name));
      return found ? found.title : null;
    };
    const entries: CompetenceEntry[] = [];
    byName.forEach((rows, name) => {
      const sorted = [...rows].sort((a, b) => LEVEL_ORDER.indexOf(a.level) - LEVEL_ORDER.indexOf(b.level));
      const niveaux: RingNiveau[] = sorted.map((row) => {
        const items = [...(row.domains || []), ...(row.expertises || [])];
        const myRecordsForRow = userBadges.filter((ub: any) => ub?.badge?.id === row.id);
        const litNames = new Set<string>();
        myRecordsForRow.forEach((ub: any) =>
          (ub.skills_indicated || []).forEach((n: string) => litNames.add(n))
        );
        return {
          key: row.level,
          items: items.map((it) => ({
            id: String(it.id),
            name: it.name,
            lit: litNames.has(it.name),
          })),
        };
      });
      const totalCount = niveaux.reduce((s, n) => s + n.items.length, 0);
      const litCount = niveaux.reduce((s, n) => s + n.items.filter((i) => i.lit).length, 0);
      const rowIds = new Set(sorted.map((row) => row.id));
      const myRecords = userBadges.filter((ub: any) => rowIds.has(ub?.badge?.id));
      const latestProof =
        myRecords.length === 0
          ? null
          : myRecords.reduce((latest: any, ub: any) => {
              const latestDate = new Date(latest.assigned_at || latest.created_at || 0).getTime();
              const ubDate = new Date(ub.assigned_at || ub.created_at || 0).getTime();
              return ubDate > latestDate ? ub : latest;
            }, myRecords[0]);
      entries.push({
        name,
        axeTitle: axeForName(name),
        levels: sorted,
        niveaux,
        litCount,
        totalCount,
        everCompleted: totalCount > 0 && litCount === totalCount,
        latestProof,
      });
    });
    return entries.sort((a, b) => a.name.localeCompare(b.name));
  }, [catalogue, userBadges, series]);

  const grouped = useMemo(() => {
    const axes = getCartographieAxesForSeries(series);
    if (axes.length === 0) {
      return [{ title: null as string | null, items: competences }];
    }
    const buckets = axes.map((a) => ({
      title: a.title as string | null,
      items: [] as CompetenceEntry[],
    }));
    const unclassed: CompetenceEntry[] = [];
    competences.forEach((c) => {
      const bucket = buckets.find((b) => b.title === c.axeTitle);
      if (bucket) bucket.items.push(c);
      else unclassed.push(c);
    });
    const result = buckets.filter((b) => b.items.length > 0);
    if (unclassed.length > 0) result.push({ title: 'Non classé', items: unclassed });
    return result;
  }, [competences, series]);

  const onShareCarte = async () => {
    if (readOnly) return;
    setShareBusy(true);
    try {
      const res = await createBadgeCartographyShare(
        { catalog_key: series },
        { showingPageType: 'user' }
      );
      const url = res.shareable_url;
      if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
        try {
          await navigator.share({ url, title: 'Ma carte Kinship' });
          return;
        } catch {
          /* annulé → copie */
        }
      }
      await navigator.clipboard.writeText(url);
      showSuccess('Lien de la carte copié.');
    } catch (e) {
      console.error(e);
      showError('Impossible de créer le lien de la carte.');
    } finally {
      setShareBusy(false);
    }
  };

  return (
    <div className="carto-mes-competences">
      <p className="carto-lead">
        Ce qui a été constaté, projet après projet. Un cran s&apos;allume à chaque constat — rien ne
        s&apos;éteint jamais.
      </p>

      <div className="carto-series-tabs" role="tablist" aria-label="Série">
        <span className="carto-series-label">Série :</span>
        {CARTOGRAPHIE_V1_1_CATALOG_KEYS.map((s) => (
          <button
            key={s}
            type="button"
            role="tab"
            aria-selected={series === s}
            className={`carto-series-tab ${series === s ? 'active' : ''}`}
            onClick={() => setSeries(s)}
          >
            {displayLabelForCatalogKey(s)}
          </button>
        ))}
      </div>

      {loading && (
        <div className="badges-loading">
          <i className="fas fa-spinner fa-spin"></i> Chargement…
        </div>
      )}
      {error && (
        <div className="badges-error">
          <i className="fas fa-exclamation-circle"></i>
          <p>{error}</p>
        </div>
      )}

      {!loading && !error && (
        <div className="carto-groups">
          {competences.length === 0 && (
            <div className="badges-empty">
              <h4>Aucune compétence dans cette série pour le moment.</h4>
            </div>
          )}
          {grouped.map((group) => (
            <div key={group.title ?? 'flat'} className="carto-axe-group">
              {group.title && (
                <h3 className="carto-axe-title">
                  <span
                    className="carto-axe-dot"
                    style={{ backgroundColor: getAxeColor(group.title) }}
                  />
                  {displayAxeTitle(group.title)}
                  <span className="carto-axe-count">
                    {group.items.length} compétence{group.items.length > 1 ? 's' : ''}
                  </span>
                </h3>
              )}
              <div className="carto-ring-grid">
                {group.items.map((c) => (
                  <button
                    key={c.name}
                    type="button"
                    className="carto-ring-tile"
                    onClick={() => setOpenCompetence(c)}
                  >
                    <CompetenceRing
                      niveaux={c.niveaux}
                      axeColor={getAxeColor(c.axeTitle)}
                      size={120}
                      showThread={c.everCompleted}
                      title={displayCompetenceName(c.name)}
                      centerIcon={
                        hasCompetenceIcon(displayCompetenceName(c.name)) ? (
                          <CompetenceIcon name={displayCompetenceName(c.name)} />
                        ) : competenceImage(c) ? (
                          <img
                            src={competenceImage(c)}
                            alt=""
                            className="carto-ring-center-image"
                          />
                        ) : undefined
                      }
                    />
                    <span className="carto-ring-tile-name">{displayCompetenceName(c.name)}</span>
                    {c.totalCount > 0 && (
                      <>
                        <hr className="carto-ring-tile-divider" />
                        <span className="carto-ring-tile-caption">
                          {c.litCount > 0
                            ? `${c.litCount} sur ${c.totalCount}`
                            : `${c.totalCount} item${c.totalCount > 1 ? 's' : ''}`}
                        </span>
                      </>
                    )}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="carto-share-footer">
        <p className="carto-share-hint">
          Vous choisissez ce que vous montrez, et à qui. Une seule chose se partage ici : votre
          carte. Une preuve, elle, se partage depuis la preuve.
        </p>
        <button
          type="button"
          className="carto-share-btn"
          disabled={readOnly || shareBusy}
          onClick={() => void onShareCarte()}
        >
          Partager ma carte
        </button>
        {readOnly && <p className="carto-share-closed">{SHARE_NEED_VERIFIED_EMAIL}</p>}
      </div>

      {openCompetence && (
        <CompetenceDetail
          competence={openCompetence}
          axeColor={getAxeColor(openCompetence.axeTitle)}
          series={series}
          userBadges={userBadges}
          onlyLit
          onClose={() => setOpenCompetence(null)}
        />
      )}
    </div>
  );
};

export default MesCompetences;
