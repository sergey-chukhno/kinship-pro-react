import React, { useEffect, useMemo, useState } from 'react';
import { getBadges, getUserBadges } from '../../api/Badges';
import { createBadgeCartographyShare } from '../../api/BadgeCartography';
import { getBadgeSeriesTreeByKey } from '../../api/BadgeSeries';
import { BadgeAPI } from '../../types';
import { SeriesTree } from '../../types/badgeSeriesTree';
import { getCartographieAxesForSeries } from '../../constants/badgeAxes';
import {
  CARTOGRAPHIE_V1_1_CATALOG_KEYS,
  displayLabelForCatalogKey,
  isCpsCatalog,
} from '../../constants/catalogSeries';
import { getAxeColor, displayAxeTitle, displayCompetenceName } from '../../constants/cartographieColors';
import { getLocalBadgeImage } from '../../utils/badgeImages';
import { treeCompetencesAsCards } from '../../utils/seriesTreeHelpers';
import { useStudentCodeReadOnly } from '../../hooks/useStudentCodeReadOnly';
import { useToast } from '../../hooks/useToast';
import CompetenceRing, { RingNiveau } from './CompetenceRing';
import CompetenceIcon, { hasCompetenceIcon } from './CompetenceIcon';
import CompetenceDetail from './CompetenceDetail';
import { CompetenceEntry } from './cartographieTypes';
import './Cartographie.css';

const LEVEL_ORDER = ['level_1', 'level_2', 'level_3', 'level_4'];

/** Phrase courte footer P5.1 — bouton à droite. */
const SHARE_HINT_SHORT = 'Vous choisissez ce que vous montrez, et à qui.';

const SHARE_NEED_VERIFIED_EMAIL =
  "Pour cela, votre compte a besoin d'une adresse email vérifiée.";

const INTRO_GENERIC =
  "Ce qui a été constaté, projet après projet. Un cran s'allume à chaque constat — rien ne s'éteint jamais.";

const INTRO_CPS =
  "54 savoirs et savoir-faire · un cran s'allume à chaque constat — rien ne s'éteint jamais.";

const competenceImage = (c: CompetenceEntry): string | undefined => {
  const row = c.levels[0];
  if (!row) return undefined;
  return row.image_url || getLocalBadgeImage(row.name, row.level, row.series);
};

/** Soft Skills / Orientation / Mer : expertises only. CPS : savoirs + savoir-faire. */
function itemsForBadge(row: BadgeAPI, cps: boolean) {
  if (cps) {
    return [...(row.domains || []), ...(row.expertises || [])];
  }
  return [...(row.expertises || [])];
}

function litNamesForBadge(userBadges: any[], badgeId: number): Set<string> {
  const litNames = new Set<string>();
  userBadges
    .filter((ub: any) => ub?.badge?.id === badgeId)
    .forEach((ub: any) => (ub.skills_indicated || []).forEach((n: string) => litNames.add(n)));
  return litNames;
}

function buildEntryFromRows(
  name: string,
  axeTitle: string | null,
  sorted: BadgeAPI[],
  userBadges: any[],
  cps: boolean
): CompetenceEntry {
  const niveaux: RingNiveau[] = sorted.map((row) => {
    const items = itemsForBadge(row, cps);
    const litNames = litNamesForBadge(userBadges, row.id);
    return {
      key: cps ? row.name : row.level,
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
  return {
    name,
    axeTitle,
    levels: sorted,
    niveaux,
    litCount,
    totalCount,
    everCompleted: totalCount > 0 && litCount === totalCount,
    latestProof,
  };
}

function tileCaption(c: CompetenceEntry, cps: boolean): string {
  if (c.totalCount <= 0) return '';
  if (c.everCompleted) return 'complète 1 fois';
  const noun = cps ? 'savoirs' : 'items';
  return `${c.litCount} ${noun} constatés sur ${c.totalCount}`;
}

/**
 * Écran 2 — Mes compétences (P5.1 + P2.14).
 * Corrections Patrick : intro unique, séries avec constats, CPS via tree (6 cartes),
 * détail sous la ligne, anneau complet « 1 FOIS », wording, footer court.
 */
const MesCompetences: React.FC = () => {
  const { readOnly } = useStudentCodeReadOnly();
  const { showError, showSuccess } = useToast();
  const [series, setSeries] = useState<string>(CARTOGRAPHIE_V1_1_CATALOG_KEYS[0]);
  const [seriesWithConstats, setSeriesWithConstats] = useState<string[] | null>(null);
  const [catalogue, setCatalogue] = useState<BadgeAPI[]>([]);
  const [userBadges, setUserBadges] = useState<any[]>([]);
  const [cpsTree, setCpsTree] = useState<SeriesTree | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [openCompetence, setOpenCompetence] = useState<CompetenceEntry | null>(null);
  const [shareBusy, setShareBusy] = useState(false);

  const cps = isCpsCatalog({ catalog_key: series });

  // Séries où l'élève a au moins un constat (une seule fois au montage).
  useEffect(() => {
    let ignore = false;
    const loadKeys = async () => {
      try {
        const mine = await getUserBadges(1, 500);
        if (ignore) return;
        const rows = Array.isArray(mine.data) ? mine.data : [];
        const keys = new Set<string>();
        rows.forEach((ub: any) => {
          const key = ub?.badge?.catalog_key;
          if (typeof key === 'string' && key) keys.add(key);
        });
        const ordered = CARTOGRAPHIE_V1_1_CATALOG_KEYS.filter((k) => keys.has(k)) as string[];
        setSeriesWithConstats(ordered);
        if (ordered.length > 0 && !ordered.includes(series)) {
          setSeries(ordered[0]);
        }
      } catch (e) {
        console.error('Erreur chargement séries Mes compétences', e);
        if (!ignore) setSeriesWithConstats([...CARTOGRAPHIE_V1_1_CATALOG_KEYS]);
      }
    };
    void loadKeys();
    return () => {
      ignore = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- montage only
  }, []);

  useEffect(() => {
    let ignore = false;
    const load = async () => {
      setLoading(true);
      setError(null);
      setOpenCompetence(null);
      setCpsTree(null);
      try {
        const cpsMode = isCpsCatalog({ catalog_key: series });
        const [cat, mine, tree] = await Promise.all([
          getBadges({ catalog_key: series }),
          getUserBadges(1, 500, { catalog_key: series }),
          cpsMode ? getBadgeSeriesTreeByKey(series).catch(() => null) : Promise.resolve(null),
        ]);
        if (ignore) return;
        setCatalogue(Array.isArray(cat) ? cat : []);
        setUserBadges(Array.isArray(mine.data) ? mine.data : []);
        setCpsTree(tree);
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

    if (cps && cpsTree && treeCompetencesAsCards(cpsTree).length > 0) {
      return treeCompetencesAsCards(cpsTree).map((card) => {
        const rows: BadgeAPI[] = [];
        card.badgeNames.forEach((bn) => {
          const list = byName.get(bn) || [];
          list.forEach((row) => rows.push(row));
        });
        const sorted = [...rows].sort(
          (a, b) => LEVEL_ORDER.indexOf(a.level) - LEVEL_ORDER.indexOf(b.level)
        );
        return buildEntryFromRows(card.name, card.axeTitle, sorted, userBadges, true);
      });
    }

    const axes = getCartographieAxesForSeries(series);
    const axeForName = (name: string): string | null => {
      const found = axes.find((a) => a.badgeNames.includes(name));
      return found ? found.title : null;
    };
    const entries: CompetenceEntry[] = [];
    byName.forEach((rows, name) => {
      const sorted = [...rows].sort(
        (a, b) => LEVEL_ORDER.indexOf(a.level) - LEVEL_ORDER.indexOf(b.level)
      );
      entries.push(buildEntryFromRows(name, axeForName(name), sorted, userBadges, cps));
    });
    return entries.sort((a, b) => a.name.localeCompare(b.name));
  }, [catalogue, userBadges, series, cps, cpsTree]);

  const grouped = useMemo(() => {
    if (cps && cpsTree && (cpsTree.axes || []).length > 0) {
      return (cpsTree.axes || [])
        .map((axe) => ({
          title: axe.name as string | null,
          items: competences.filter((c) => c.axeTitle === axe.name),
        }))
        .filter((g) => g.items.length > 0);
    }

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
  }, [competences, series, cps, cpsTree]);

  const visibleSeries = seriesWithConstats ?? [...CARTOGRAPHIE_V1_1_CATALOG_KEYS];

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
      <p className="carto-lead">{cps ? INTRO_CPS : INTRO_GENERIC}</p>

      <div className="carto-series-tabs" role="tablist" aria-label="Série">
        <span className="carto-series-label">Série :</span>
        {visibleSeries.length === 0 && (
          <span className="carto-series-empty-inline">Aucune série constatée pour le moment.</span>
        )}
        {visibleSeries.map((s) => (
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
          {grouped.map((group) => {
            const groupOpen =
              openCompetence && group.items.some((c) => c.name === openCompetence.name)
                ? openCompetence
                : null;
            return (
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
                  {group.items.map((c) => {
                    const selected = openCompetence?.name === c.name;
                    return (
                      <button
                        key={c.name}
                        type="button"
                        className={`carto-ring-tile${selected ? ' is-open' : ''}`}
                        aria-expanded={selected}
                        onClick={() =>
                          setOpenCompetence((prev) => (prev?.name === c.name ? null : c))
                        }
                      >
                        <CompetenceRing
                          niveaux={c.niveaux}
                          axeColor={getAxeColor(c.axeTitle)}
                          size={120}
                          showThread={c.everCompleted}
                          centerLabel={c.everCompleted ? '1 FOIS' : undefined}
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
                        <span className="carto-ring-tile-name">
                          {displayCompetenceName(c.name)}
                        </span>
                        {c.totalCount > 0 && (
                          <>
                            <hr className="carto-ring-tile-divider" />
                            <span className="carto-ring-tile-caption">{tileCaption(c, cps)}</span>
                          </>
                        )}
                      </button>
                    );
                  })}
                </div>
                {groupOpen && (
                  <CompetenceDetail
                    competence={groupOpen}
                    axeColor={getAxeColor(groupOpen.axeTitle)}
                    series={series}
                    userBadges={userBadges}
                    onlyLit
                    variant="inline"
                    onClose={() => setOpenCompetence(null)}
                  />
                )}
              </div>
            );
          })}
        </div>
      )}

      <div className="carto-share-footer">
        <p className="carto-share-hint">{SHARE_HINT_SHORT}</p>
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
    </div>
  );
};

export default MesCompetences;
