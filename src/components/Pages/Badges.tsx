import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAppContext } from '../../context/AppContext';
import { mockMembers } from '../../data/mockData';
import { Badge } from '../../types';
import BadgeCard from '../Badges/BadgeCard';
import CompetencesOrienterProgressCard from '../Badges/CompetencesOrienterProgressCard';
import BadgeModal from '../Modals/BadgeModal';
import BadgeAnalyticsModal from '../Modals/BadgeAnalyticsModal';
import BadgeAssignmentModal from '../Modals/AttestCompetenceModal';
import BadgeAttributionsModal from '../Modals/BadgeAttributionsModal';
import BadgeExportModal from '../Modals/BadgeExportModal';
import BadgeExplorer from './BadgeExplorer';
import MesCompetences from '../Cartographie/MesCompetences';
import MonParcours from '../Cartographie/MonParcours';
import MesPreuvesList from '../MesPreuves/MesPreuvesList';
import { getBadges, getUserBadges } from '../../api/Badges';
import { getSchoolAssignedBadges, getCompanyAssignedBadges, getTeacherAssignedBadges } from '../../api/Dashboard';
import { mapBackendUserBadgeToBadge } from '../../utils/badgeMapper';
import { getLevelLabel, SOFT_SKILLS_SERIES_NAME } from '../../utils/badgeLevelLabels';
import { getOrganizationId } from '../../utils/projectMapper';
import { isSeriesWithCompetenceProgress } from '../../constants/badgeAxes';
import {
  CATALOG_KEY_SOFT_SKILLS,
  CatalogSeriesOption,
  buildCartographyShareSeriesFilters,
  isCpsCatalog,
  isSoftSkillsCatalog,
  seriesOptionsFromBadges,
} from '../../constants/catalogSeries';
import { badgeMatchesSelectedCatalogKey } from '../../utils/badgeSeriesMatch';
import './Analytics.css';
import './Badges.css';

const LEVEL_SECTION_COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#ef4444'] as const;

/** Soft Skills + CPS only expose levels 1–2 in cartography filters/sections. */
const cartographyLevelNumbers = (seriesOrKey: string): number[] => {
  if (
    isSoftSkillsCatalog({ catalog_key: seriesOrKey, series: seriesOrKey }) ||
    isCpsCatalog({ catalog_key: seriesOrKey, series: seriesOrKey })
  ) {
    return [1, 2];
  }
  return [1, 2, 3, 4];
};

const Badges: React.FC = () => {
  const { state, setCurrentPage: setAppCurrentPage } = useAppContext();
  const navigate = useNavigate();
  const location = useLocation();
  const [selectedBadge, setSelectedBadge] = useState<Badge | null>(null);
  const [isBadgeModalOpen, setIsBadgeModalOpen] = useState(false);
  const [isAnalyticsModalOpen, setIsAnalyticsModalOpen] = useState(false);
  const [isAssignmentModalOpen, setIsAssignmentModalOpen] = useState(false);
  const [isAttributionsModalOpen, setIsAttributionsModalOpen] = useState(false);
  const [selectedBadgeForAttributions, setSelectedBadgeForAttributions] = useState<{ name: string; level: string; badgeId?: string } | null>(null);
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  
  // Store raw badge data to access badge IDs
  const [rawBadgeData, setRawBadgeData] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  /** R1 — catalog_key as series identity (defaults / fetch) */
  const [selectedSeries, setSelectedSeries] = useState(CATALOG_KEY_SOFT_SKILLS);
  const [selectedLevel, setSelectedLevel] = useState('');
  const [activeTab, setActiveTab] = useState<'cartography' | 'explorer'>('cartography');

  // Personal user P5.1: Mon parcours · Mes compétences · Mes preuves (+ partage via en-tête)
  const [userMainTab, setUserMainTab] = useState<'parcours' | 'competences' | 'preuves' | 'partage'>(
    'competences'
  );

  // Cartography (org view): series options from API for dynamic dropdown
  const [cartographySeriesOptions, setCartographySeriesOptions] = useState<CatalogSeriesOption[]>([]);
  const [loadingCartographySeries, setLoadingCartographySeries] = useState(false);

  // API data states
  const [badges, setBadges] = useState<Badge[]>([]);
  const [isLoadingBadges, setIsLoadingBadges] = useState(false);
  const [badgesError, setBadgesError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalBadges, setTotalBadges] = useState(0);
  const perPage = 50; // Load more badges per page for cartography

  // Get organization ID and context
  const organizationId = useMemo(() => {
    if (!state.user) return undefined;
    return getOrganizationId(state.user, state.showingPageType);
  }, [state.showingPageType, state.user]);

  // Deep-link /badges?tab=parcours|competences|preuves (ex-dashboard statistics → parcours)
  useEffect(() => {
    if (state.showingPageType !== 'user') return;
    const tabParam = new URLSearchParams(location.search).get('tab');
    if (
      tabParam === 'parcours' ||
      tabParam === 'competences' ||
      tabParam === 'preuves' ||
      tabParam === 'statistics'
    ) {
      setUserMainTab(tabParam === 'statistics' ? 'parcours' : tabParam);
      navigate('/badges', { replace: true });
    }
  }, [location.search, state.showingPageType, navigate]);

  // Fetch badges based on context
  const fetchBadges = useCallback(async (page: number = 1) => {
    setIsLoadingBadges(true);
    setBadgesError(null);

    try {
      let response;
      
      if (state.showingPageType === 'user') {
        // Personal user: fetch received badges by catalog_key (R1)
        const filters: { catalog_key?: string; level?: string } = {};
        if (selectedSeries) {
          filters.catalog_key = selectedSeries;
        }
        if (selectedLevel) {
          filters.level = selectedLevel.replace('Niveau ', 'level_');
        }
        response = await getUserBadges(page, perPage, filters);
        let payload = Array.isArray(response.data) ? response.data : [];
        const totalPagesFromApi = response.meta?.total_pages || 1;
        const totalCountFromApi = response.meta?.total_count || payload.length;
        // For series with competence progress (Compétences à s'orienter, Métiers de la mer), load all pages so progress is complete
        if (isSeriesWithCompetenceProgress(selectedSeries) && totalPagesFromApi > 1) {
          for (let p = 2; p <= totalPagesFromApi; p++) {
            const nextResp = await getUserBadges(p, perPage, filters);
            const nextData = Array.isArray(nextResp.data) ? nextResp.data : [];
            payload = payload.concat(nextData);
          }
          setTotalPages(1);
          setTotalBadges(payload.length);
        } else {
          setTotalPages(totalPagesFromApi);
          setTotalBadges(totalCountFromApi);
        }
        setRawBadgeData(payload);
        const mapped = payload.map(mapBackendUserBadgeToBadge);
        setBadges(mapped);
      } else if (state.showingPageType === 'edu' && organizationId) {
        // School: Étape 2 — filter by catalog_key
        const seriesFilter = selectedSeries ? { catalog_key: selectedSeries } : undefined;
        response = await getSchoolAssignedBadges(Number(organizationId), perPage, undefined, page, seriesFilter);
        const payload = response.data?.data ?? response.data ?? [];
        setRawBadgeData(payload); // Store raw data for badge ID lookup
        const mapped = (Array.isArray(payload) ? payload : []).map(mapBackendUserBadgeToBadge);
        setBadges(mapped);
        // Use pagination meta from backend if available
        const meta = response.data?.meta;
        setTotalPages(meta?.total_pages || 1);
        setTotalBadges(meta?.total_count || mapped.length);
      } else if (state.showingPageType === 'pro' && organizationId) {
        // Company: Étape 2 — filter by catalog_key
        const seriesFilter = selectedSeries ? { catalog_key: selectedSeries } : undefined;
        response = await getCompanyAssignedBadges(Number(organizationId), perPage, undefined, page, seriesFilter);
        const payload = response.data?.data ?? response.data ?? [];
        setRawBadgeData(payload); // Store raw data for badge ID lookup
        const mapped = (Array.isArray(payload) ? payload : []).map(mapBackendUserBadgeToBadge);
        setBadges(mapped);
        // Use pagination meta from backend if available
        const meta = response.data?.meta;
        setTotalPages(meta?.total_pages || 1);
        setTotalBadges(meta?.total_count || mapped.length);
      } else if (state.showingPageType === 'teacher') {
        // Teacher: Étape 2 — filter by catalog_key
        const seriesFilter = selectedSeries ? { catalog_key: selectedSeries } : undefined;
        response = await getTeacherAssignedBadges(perPage, undefined, page, seriesFilter);
        const payload = response.data?.data ?? response.data ?? [];
        setRawBadgeData(payload); // Store raw data for badge ID lookup
        const mapped = (Array.isArray(payload) ? payload : []).map(mapBackendUserBadgeToBadge);
        setBadges(mapped);
        // Use pagination meta from backend if available
        const meta = response.data?.meta;
        setTotalPages(meta?.total_pages || 1);
        setTotalBadges(meta?.total_count || mapped.length);
      } else {
        setBadges([]);
        setTotalPages(1);
        setTotalBadges(0);
      }
    } catch (error: any) {
      console.error('Error fetching badges:', error);
      setBadgesError('Erreur lors du chargement des preuves de compétences');
      setBadges([]);
    } finally {
      setIsLoadingBadges(false);
    }
  }, [state.showingPageType, organizationId, selectedSeries, selectedLevel, perPage]);

  // Load badges when component mounts or filters change
  useEffect(() => {
    setCurrentPage(1);
    fetchBadges(1);
  }, [fetchBadges]);

  // Cartography (edu/pro/teacher): fetch available series from API for dynamic dropdown
  useEffect(() => {
    if (state.showingPageType !== 'edu' && state.showingPageType !== 'pro' && state.showingPageType !== 'teacher') return;
    const fetchSeries = async () => {
      setLoadingCartographySeries(true);
      try {
        const list = await getBadges();
        const opts = seriesOptionsFromBadges(Array.isArray(list) ? list : []);
        setCartographySeriesOptions(opts);
        setSelectedSeries((prev) => {
          if (opts.length === 0) return prev;
          if (opts.some((o) => o.catalog_key === prev)) return prev;
          const soft = opts.find((o) => o.catalog_key === CATALOG_KEY_SOFT_SKILLS);
          return soft?.catalog_key || opts[0].catalog_key || prev;
        });
      } catch (e) {
        console.error('Error fetching cartography series options', e);
      } finally {
        setLoadingCartographySeries(false);
      }
    };
    fetchSeries();
  }, [state.showingPageType]);

  const filteredBadges = badges.filter(badge => {
    const matchesSearch = badge.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         badge.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         badge.category.toLowerCase().includes(searchTerm.toLowerCase());
    
    // Series filtering — catalog_key identity only (C2/C16)
    let matchesSeries = true;
    if (selectedSeries) {
      matchesSeries = badgeMatchesSelectedCatalogKey(
        { catalog_key: badge.catalog_key, series: badge.series },
        selectedSeries
      );
    }
    
    // Level filtering - works for all series
    let matchesLevel = true;
    if (selectedLevel) {
      matchesLevel = badge.level.includes(selectedLevel);
    }
    
    return matchesSearch && matchesSeries && matchesLevel;
  });

  const handleBadgeClick = (badge: Badge) => {
    // Find the badge ID from raw data
    const rawBadge = rawBadgeData.find((item: any) => {
      const badgeName = item?.badge?.name;
      const badgeLevel = item?.badge?.level;
      const levelMatch = badgeLevel === badge.level.replace('Niveau ', 'level_') || 
                        badgeLevel === badge.level;
      return badgeName === badge.name && levelMatch;
    });
    
    const badgeId = rawBadge?.badge?.id?.toString();
    
    setSelectedBadgeForAttributions({
      name: badge.name,
      level: badge.level,
      badgeId: badgeId
    });
    setIsAttributionsModalOpen(true);
  };

  const handleEditBadge = (badge: Badge) => {
    setSelectedBadge(badge);
    setIsBadgeModalOpen(true);
  };

  const handleDeleteBadge = (id: string) => {
    console.log('Delete badge:', id);
  };

  const handleSaveBadge = (badgeData: Omit<Badge, 'id'>) => {
    console.log('Save badge:', badgeData);
    setIsBadgeModalOpen(false);
    setSelectedBadge(null);
  };

  const handleExportBadges = () => {
    setIsExportModalOpen(true);
  };

  const handleSaveAssignment = (assignmentData: any) => {
    console.log('Assign badge:', assignmentData);
    setIsAssignmentModalOpen(false);
  };

  // Count attributions per badge (name + level combination)
  const badgeAttributionCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    filteredBadges.forEach((badge) => {
      // Create a unique key from badge name and level
      const key = `${badge.name}|${badge.level}`;
      counts[key] = (counts[key] || 0) + 1;
    });
    return counts;
  }, [filteredBadges]);

  // Group badges by level/domain for cartography view
  // Also deduplicate badges (show unique badge name + level combinations)
  const badgesByLevel = useMemo(() => {
    const grouped: Record<string, Badge[]> = {};
    const seen = new Set<string>();
    
    filteredBadges.forEach((badge) => {
      const key = `${badge.name}|${badge.level}`;
      
      // Only add unique badge (name + level) to the group
      if (!seen.has(key)) {
        seen.add(key);
        
        // All series use level-based grouping
        const groupKey = badge.level; // This will be "Niveau 1", "Niveau 2", etc.
        
        if (!grouped[groupKey]) {
          grouped[groupKey] = [];
        }
        grouped[groupKey].push(badge);
      }
    });
    
    return grouped;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filteredBadges]); // selectedSeries is already captured in filteredBadges dependency

  // Define levels based on selected series (Soft Skills / CPS → 2 levels only)
  const getSections = (series: string) => {
    return cartographyLevelNumbers(series).map((n) => ({
      key: `Niveau ${n}`,
      label: getLevelLabel(series, String(n)),
      color: LEVEL_SECTION_COLORS[n - 1],
      icon: undefined as string | undefined,
    }));
  };

  const sections = getSections(selectedSeries || CATALOG_KEY_SOFT_SKILLS);

  // Drop Niveau 3/4 filter when switching to a 2-level series
  useEffect(() => {
    if (!selectedLevel) return;
    const allowed = new Set(cartographyLevelNumbers(selectedSeries || CATALOG_KEY_SOFT_SKILLS).map((n) => `Niveau ${n}`));
    if (!allowed.has(selectedLevel)) {
      setSelectedLevel('');
    }
  }, [selectedSeries, selectedLevel]);

  // For personal user + series with competence progress: aggregate by (name, level), full vs received competencies
  const competencesOrienterProgressByLevel = useMemo(() => {
    if (state.showingPageType !== 'user' || !isSeriesWithCompetenceProgress(selectedSeries) || rawBadgeData.length === 0) {
      return {} as Record<string, Array<{ badge: Badge; badgeId?: string; fullExpertiseNames: string[]; receivedExpertiseNames: string[] }>>;
    }
    const groupKey = (item: any) => `${item?.badge?.name ?? ''}|${item?.badge?.level ?? ''}`;
    const groups = new Map<string, any[]>();
    rawBadgeData.forEach((item: any) => {
      const key = groupKey(item);
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key)!.push(item);
    });
    const list: Array<{ badge: Badge; badgeId?: string; fullExpertiseNames: string[]; receivedExpertiseNames: string[] }> = [];
    groups.forEach((groupItems) => {
      const first = groupItems[0];
      const expertises = first?.badge?.expertises ?? [];
      const fullExpertiseNames = expertises.map((e: any) => (typeof e === 'string' ? e : e?.name ?? '')).filter(Boolean);
      const receivedSet = new Set<string>();
      groupItems.forEach((ub: any) => {
        (ub.skills_indicated || []).forEach((s: string) => {
          if (fullExpertiseNames.includes(s)) receivedSet.add(s);
        });
      });
      const receivedExpertiseNames = Array.from(receivedSet);
      const badge = mapBackendUserBadgeToBadge(first);
      const badgeId = first?.badge?.id?.toString();
      list.push({ badge, badgeId, fullExpertiseNames, receivedExpertiseNames });
    });
    const byLevel: Record<string, typeof list> = {};
    list.forEach((item) => {
      const levelKey = item.badge.level;
      if (!byLevel[levelKey]) byLevel[levelKey] = [];
      byLevel[levelKey].push(item);
    });
    return byLevel;
  }, [state.showingPageType, selectedSeries, rawBadgeData]);

  const userTabTitle =
    userMainTab === 'parcours'
      ? 'Mon parcours'
      : userMainTab === 'competences'
        ? 'Mes compétences'
        : userMainTab === 'partage'
          ? 'Ce que je partage'
          : 'Mes preuves';
  const userTabLead =
    userMainTab === 'parcours'
      ? 'Année par année, ce que vous avez accompli. Sélectionnez ce qui compte le plus pour vous.'
      : userMainTab === 'competences'
        ? 'Ce qui a été constaté, projet après projet. Un cran s’allume à chaque constat — rien ne s’éteint jamais.'
        : userMainTab === 'partage'
          ? 'Tous vos liens, au même endroit. Un lien ne s’éteint jamais tout seul ; supprimé, il ne s’ouvre plus, pour personne.'
          : null;

  return (
    <section className="badges-container with-sidebar">
      <div className="badges-content">
        {/* User personal view: single title "Mes badges", Explorer/Exporter only on Ma cartographie, tabs below (pink underline style). Hidden when Explorer is active so Explorer appears as separate page. */}
        {state.showingPageType === 'user' && (
          <div className="dashboard-back-link-wrap">
            <button type="button" className="dashboard-back-link" onClick={() => { setAppCurrentPage('dashboard'); navigate('/dashboard'); }}>
              ← Vers mon tableau de bord
            </button>
          </div>
        )}
        {state.showingPageType === 'user' && activeTab === 'cartography' && (
          <>
            <div className="section-title-row">
              <div className="section-title-left">
                <img src="/icons_logo/Icon=Badges.svg" alt="" className="section-icon" />
                <div>
                  <h2>{userTabTitle}</h2>
                  {userTabLead ? <p className="badges-user-lead">{userTabLead}</p> : null}
                </div>
              </div>
              <div className="badges-actions">
                <button
                  type="button"
                  className="btn btn-outline badges-share-header"
                  onClick={() => setUserMainTab('partage')}
                >
                  Ce que je partage →
                </button>
              </div>
            </div>
            {userMainTab !== 'partage' && (
              <div className="badges-user-tabs">
                <button
                  type="button"
                  className={`badges-user-tab ${userMainTab === 'parcours' ? 'active' : ''}`}
                  onClick={() => setUserMainTab('parcours')}
                >
                  Mon parcours
                </button>
                <button
                  type="button"
                  className={`badges-user-tab ${userMainTab === 'competences' ? 'active' : ''}`}
                  onClick={() => setUserMainTab('competences')}
                >
                  Mes compétences
                </button>
                <button
                  type="button"
                  className={`badges-user-tab ${userMainTab === 'preuves' ? 'active' : ''}`}
                  onClick={() => setUserMainTab('preuves')}
                >
                  Mes preuves
                </button>
              </div>
            )}
          </>
        )}

        {state.showingPageType === 'user' && userMainTab === 'parcours' && activeTab === 'cartography' && (
          <MonParcours />
        )}
        {state.showingPageType === 'user' && userMainTab === 'competences' && activeTab === 'cartography' && (
          <MesCompetences />
        )}
        {state.showingPageType === 'user' && userMainTab === 'preuves' && activeTab === 'cartography' && (
          <MesPreuvesList />
        )}
        {state.showingPageType === 'user' && userMainTab === 'partage' && activeTab === 'cartography' && (
          <div className="carto-mon-parcours-stub">
            <button
              type="button"
              className="dashboard-back-link"
              onClick={() => setUserMainTab('competences')}
            >
              ‹ Retour
            </button>
            <p className="carto-lead">
              Une preuve se partage depuis la preuve. Votre carte se partage depuis Mes compétences
              (« Partager ma carte »).
            </p>
          </div>
        )}

        {/* Pro/edu only: Section Title + Actions (no second title for user) */}
        {state.showingPageType !== 'user' && activeTab === 'cartography' && (
          <div className="section-title-row">
            <div className="section-title-left">
              <img src="/icons_logo/Icon=Badges.svg" alt="Preuves" className="section-icon" />
              <h2>Cartographie des preuves de compétences attribuées</h2>
            </div>
            <div className="badges-actions">
              <button className="btn btn-outline" onClick={() => setActiveTab('explorer')}>
                <i className="fas fa-search"></i> Explorer les preuves de compétences
              </button>
              <button className="btn btn-outline" onClick={handleExportBadges}>
                <i className="fas fa-download"></i> Exporter
              </button>
            </div>
          </div>
        )}

        {state.showingPageType !== 'user' && activeTab === 'cartography' && (
          <>
            {/* Loading/Error States */}
            {isLoadingBadges && (
              <div className="badges-loading">
                <i className="fas fa-spinner fa-spin"></i>
                <p>Chargement des preuves de compétences...</p>
              </div>
            )}
            
            {badgesError && (
              <div className="badges-error">
                <i className="fas fa-exclamation-circle"></i>
                <p>{badgesError}</p>
              </div>
            )}

            {!isLoadingBadges && !badgesError && (
              <div className="badge-cartography-view">
                {/* Search and Filters */}
                <div className="badges-filters">
                  <div className="search-bar">
                    <i className="fas fa-search"></i>
                    <input
                      type="text"
                      placeholder="Rechercher une preuve de compétences par nom, catégorie, niveau..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </div>
                  <div className="filter-group">
                    <select
                      value={selectedSeries}
                      onChange={(e) => setSelectedSeries(e.target.value)}
                      className="filter-select big-select"
                      disabled={loadingCartographySeries}
                    >
                      {loadingCartographySeries && (
                        <option value={selectedSeries}>Chargement…</option>
                      )}
                      {!loadingCartographySeries && cartographySeriesOptions.length === 0 && (
                        <option value={CATALOG_KEY_SOFT_SKILLS}>{SOFT_SKILLS_SERIES_NAME}</option>
                      )}
                      {!loadingCartographySeries && cartographySeriesOptions.length > 0 && cartographySeriesOptions.map((o) => (
                        <option key={o.id ?? o.catalog_key ?? o.label} value={o.catalog_key || String(o.id)}>
                          {o.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="filter-group">
                    <select
                      value={selectedLevel}
                      onChange={(e) => setSelectedLevel(e.target.value)}
                      className="filter-select"
                    >
                      <option value="">Tous les niveaux</option>
                      {cartographyLevelNumbers(selectedSeries || CATALOG_KEY_SOFT_SKILLS).map((n) => (
                        <option key={n} value={`Niveau ${n}`}>
                          {getLevelLabel(selectedSeries || CATALOG_KEY_SOFT_SKILLS, String(n))}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

        {/* Badge Cartography Header */}
         {/*<div className="cartography-header">
          <h2>
            {selectedSeries === 'CPS' 
              ? 'Cartographie des preuves de compétences par domaine par série CPS'
              : 'Cartographie des preuves de compétences par niveaux par série TouKouLeur'
            }
          </h2>
        </div> */}

                {/* Badges Content - Organized by Levels/Domains */}
                <div className="badges-content">
                  {badges.length === 0 ? (
                    <div className="badges-empty">
                      <i className="fas fa-award"></i>
                      <h4>Aucune preuve de compétences trouvée</h4>
                      <p>Les preuves de compétences attribuées apparaîtront ici.</p>
                    </div>
                  ) : isSeriesWithCompetenceProgress(selectedSeries) ? (
                    /* Progress card (greyed image, segmented bar, legend) for Compétences à s'orienter & Métiers de la mer */
                    sections.map((section) => {
                      const rawSectionItems = competencesOrienterProgressByLevel[section.key] || [];
                      const sectionItems = rawSectionItems.filter((item) => {
                        const matchesSearch = !searchTerm || item.badge.name.toLowerCase().includes(searchTerm.toLowerCase()) || item.badge.description.toLowerCase().includes(searchTerm.toLowerCase());
                        const matchesLevel = !selectedLevel || item.badge.level.includes(selectedLevel);
                        return matchesSearch && matchesLevel;
                      });
                      if (sectionItems.length === 0) return null;
                      return (
                        <div key={section.key} className="level-divider">
                          <div className="level-header">
                            <div className="level-title" style={{ color: section.color }}>
                              {section.icon ? (
                                <img src={section.icon} alt={section.label} className="domain-icon" />
                              ) : (
                                <div className="level-color-square" style={{ backgroundColor: section.color }}></div>
                              )}
                              <span>{section.label}</span>
                            </div>
                            <div className="bg-red-500 level-count">
                              {sectionItems.length} compétence{sectionItems.length > 1 ? 's' : ''}
                            </div>
                          </div>
                          <div className="badges-grid">
                            {sectionItems.map((item) => (
                              <CompetencesOrienterProgressCard
                                key={`${item.badge.name}|${item.badge.level}`}
                                badge={item.badge}
                                fullExpertiseNames={item.fullExpertiseNames}
                                receivedExpertiseNames={item.receivedExpertiseNames}
                                badgeId={item.badgeId}
                                onClick={() => handleBadgeClick(item.badge)}
                              />
                            ))}
                          </div>
                        </div>
                      );
                    })
                  ) : (
                    sections.map((section) => {
                      const sectionBadges = badgesByLevel[section.key] || [];
                      if (sectionBadges.length === 0) return null;
                      return (
                        <div key={section.key} className="level-divider">
                          <div className="level-header">
                            <div className="level-title" style={{ color: section.color }}>
                              {section.icon ? (
                                <img src={section.icon} alt={section.label} className="domain-icon" />
                              ) : (
                                <div className="level-color-square" style={{ backgroundColor: section.color }}></div>
                              )}
                              <span>{section.label}</span>
                            </div>
                            <div className="bg-red-500 level-count">
                              {sectionBadges.length} compétence{sectionBadges.length > 1 ? 's' : ''}
                            </div>
                          </div>
                          <div className="badges-grid">
                            {sectionBadges.map((badge) => {
                              const badgeKey = `${badge.name}|${badge.level}`;
                              const attributionCount = badgeAttributionCounts[badgeKey] || 0;
                              return (
                                <BadgeCard
                                  key={badge.id}
                                  badge={badge}
                                  onClick={() => handleBadgeClick(badge)}
                                  onEdit={() => handleEditBadge(badge)}
                                  onDelete={() => handleDeleteBadge(badge.id)}
                                  attributionCount={attributionCount}
                                />
                              );
                            })}
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="badges-pagination">
                    <button
                      className="btn btn-outline"
                      onClick={() => {
                        const newPage = currentPage - 1;
                        setCurrentPage(newPage);
                        fetchBadges(newPage);
                      }}
                      disabled={currentPage === 1 || isLoadingBadges}
                    >
                      <i className="fas fa-chevron-left"></i> Précédent
                    </button>
                    <span className="pagination-info">
                      Page {currentPage} sur {totalPages} ({totalBadges} badge{totalBadges > 1 ? 's' : ''})
                    </span>
                    <button
                      className="btn btn-outline"
                      onClick={() => {
                        const newPage = currentPage + 1;
                        setCurrentPage(newPage);
                        fetchBadges(newPage);
                      }}
                      disabled={currentPage >= totalPages || isLoadingBadges}
                    >
                      Suivant <i className="fas fa-chevron-right"></i>
                    </button>
                  </div>
                )}
              </div>
            )}
          </>
        )}

        {state.showingPageType !== 'user' && activeTab === 'explorer' && (
          <BadgeExplorer onBack={() => setActiveTab('cartography')} />
        )}

      </div>

      {/* Badge Modal */}
      {isBadgeModalOpen && (
        <BadgeModal
          badge={selectedBadge}
          onClose={() => {
            setIsBadgeModalOpen(false);
            setSelectedBadge(null);
          }}
          onSave={handleSaveBadge}
        />
      )}

      {/* Badge Attributions Modal */}
      {isAttributionsModalOpen && selectedBadgeForAttributions && (
        <BadgeAttributionsModal
          isOpen={isAttributionsModalOpen}
          onClose={() => {
            setIsAttributionsModalOpen(false);
            setSelectedBadgeForAttributions(null);
          }}
          badgeName={selectedBadgeForAttributions.name}
          badgeLevel={selectedBadgeForAttributions.level}
          badgeId={selectedBadgeForAttributions.badgeId}
        />
      )}

      {/* Badge Export Modal */}
      {isExportModalOpen && (
        <BadgeExportModal
          isOpen={isExportModalOpen}
          onClose={() => setIsExportModalOpen(false)}
          badges={filteredBadges}
          rawAttributions={filteredBadges.map((fb) => rawBadgeData.find((r: any) => String(r?.id) === String(fb.id))).filter(Boolean)}
          filters={{
            ...buildCartographyShareSeriesFilters({
              catalog_key: selectedSeries || undefined,
              badge_series_id:
                cartographySeriesOptions.find((o) => o.catalog_key === selectedSeries)?.id ?? undefined,
              level: selectedLevel,
              searchTerm: searchTerm,
            }),
            level: selectedLevel,
            searchTerm: searchTerm,
          }}
          context={{
            showingPageType: state.showingPageType,
            organizationId: organizationId ? Number(organizationId) : undefined,
            organizationName: state.user?.available_contexts?.companies?.find((c: any) => c.id === organizationId)?.name ||
                              state.user?.available_contexts?.schools?.find((s: any) => s.id === organizationId)?.name
          }}
        />
      )}

      {/* Analytics Modal */}
      {isAnalyticsModalOpen && (
        <BadgeAnalyticsModal
          onClose={() => setIsAnalyticsModalOpen(false)}
        />
      )}


      {/* Badge Assignment Modal */}
      {isAssignmentModalOpen && (
        <BadgeAssignmentModal
          onClose={() => setIsAssignmentModalOpen(false)}
          onAssign={handleSaveAssignment}
          participants={mockMembers.map(member => ({
            id: member.id,
            memberId: member.id,
            name: `${member.firstName} ${member.lastName}`,
            avatar: member.avatar
          }))}
        />
      )}
    </section>
  );
};

export default Badges;
