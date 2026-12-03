import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ProofPageResponse } from '../../types/proofPage';
import {
  applySmokeHeroOverride,
  formatProofHeroDatesLine,
  formatProofMarkerLabel,
  formatProofMarkerValue,
  formatRetentionDate,
  getFamilyChrome,
  splitProofNumber,
} from './proofPageFamily';
import {
  countFormationProofs,
  formatEscoLine,
  formatShortDate,
  isFormationFamily,
  partnerOrgName,
  resolveActOrganization,
} from './proofPageFormation';
import ProofPageSeal from './ProofPageSeal';
import ProofTrustPill, { TRUST_PILL_LABELS, TRUST_PILL_SANS_AGREMENT } from './ProofTrustPill';
import './ProofPage.css';

type TabId = 'cadre' | 'acteurs' | 'etapes' | 'preuves' | 'confiance';

const TAB_LABELS: Record<TabId, string> = {
  cadre: 'Cadre',
  acteurs: 'Acteurs',
  etapes: 'Étapes',
  preuves: 'Preuves',
  confiance: 'Confiance',
};

const ICON_PERSONNE_PLUS = '/ds-preuve/icones/02_LA_PERSONNE_ET_LE_PLUS.svg';
const ICON_EXPORTER = '/ds-preuve/icones/16_EXPORTER.svg';
const ICON_TELECHARGER = '/ds-preuve/icones/17_TELECHARGER.svg';

function holderInitials(display: string, state: string): string {
  if (state === 'masked' || state === 'erased') return '?';
  const parts = display.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (state === 'initial') return parts[0].slice(0, 1).toUpperCase();
  return parts
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');
}

function verifyUrl(proofNumber: string): string {
  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  return `${origin}/verify/${encodeURIComponent(proofNumber)}`;
}

/** QR navy (--texte-fort) sur blanc. */
function qrSrc(url: string, size: number): string {
  return `https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&color=16255A&bgcolor=FFFFFF&data=${encodeURIComponent(url)}`;
}

/** Lit --bascule-telephone depuis tokens.css — aucun seuil numérique en dur. */
function readBasculePx(): number | null {
  if (typeof window === 'undefined') return null;
  const raw = getComputedStyle(document.documentElement)
    .getPropertyValue('--bascule-telephone')
    .trim();
  const n = parseFloat(raw);
  return Number.isFinite(n) ? n : null;
}

function readTokenPx(name: string): number | null {
  if (typeof window === 'undefined') return null;
  const raw = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  const n = parseFloat(raw);
  return Number.isFinite(n) ? n : null;
}

function useIsPhone(): boolean {
  const [phone, setPhone] = useState(false);
  useEffect(() => {
    const update = () => {
      const px = readBasculePx();
      if (px == null) {
        setPhone(false);
        return;
      }
      setPhone(window.innerWidth <= px);
    };
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);
  return phone;
}

interface ProofPageProps {
  data: ProofPageResponse;
  backToMesPreuvesHref?: string;
}

const ProofPage: React.FC<ProofPageProps> = ({ data, backToMesPreuvesHref = '/pik' }) => {
  const { proof, view } = data;
  const isHolder = view === 'holder';
  const showHolderBlock =
    view !== 'organization' && Boolean(proof.holder_display && proof.holder_display.trim());
  const isPhone = useIsPhone();
  const chrome = applySmokeHeroOverride(getFamilyChrome(proof.family), proof.proof_number);
  const showPreuvesTab = !proof.proofs.empty;
  const tabs = useMemo(() => {
    const all: TabId[] = ['cadre', 'acteurs', 'etapes', 'preuves', 'confiance'];
    return showPreuvesTab ? all : all.filter((t) => t !== 'preuves');
  }, [showPreuvesTab]);
  const [tab, setTab] = useState<TabId>('cadre');
  const [detailsOpen, setDetailsOpen] = useState(false);
  const activeTab = tabs.includes(tab) ? tab : 'cadre';

  const showExportStar = data.european_export_ui_enabled && proof.exportable;
  const showVerifyCta = data.proof_verify_api_enabled;
  const showEuropass = data.european_export_ui_enabled;
  const showPdf = data.proof_pdf_enabled;
  const showRights = data.rights_page_enabled;
  const showAllTrustPills = proof.proof_number.endsWith('PILLS');

  const sharingClosed = Boolean(isHolder && data.holder_zone?.sharing_closed);
  const linksCount = data.holder_zone?.links_count ?? 0;
  const linksMax = data.holder_zone?.links_max ?? 5;
  const retention = formatRetentionDate(proof.trust.retention_expiry_at);
  const vUrl = verifyUrl(proof.proof_number);
  const numberParts = splitProofNumber(proof.proof_number);
  const [qrSize, setQrSize] = useState(0);
  useEffect(() => {
    const token = isPhone ? '--taille-qr-tel' : '--taille-qr-poste';
    setQrSize(readTokenPx(token) ?? 0);
  }, [isPhone]);

  const markersRef = useRef<HTMLDivElement>(null);
  const [markersStack, setMarkersStack] = useState(false);

  useLayoutEffect(() => {
    if (!isPhone || proof.markers.length < 2) {
      setMarkersStack(false);
      return;
    }
    const el = markersRef.current;
    if (!el) return;

    /**
     * Mesure en mode rangée ; si wrap → empile.
     * Important : ré-appliquer la classe DOM tout de suite après mesure —
     * sinon ResizeObserver retire le stack puis setState(true) no-op et le 2+1 reste.
     */
    const measure = () => {
      el.classList.remove('ppg-markers-stack');
      // Force reflow avant lecture des offsetTop.
      void el.offsetHeight;
      const kids = Array.from(el.children) as HTMLElement[];
      if (kids.length === 0) {
        setMarkersStack(false);
        return;
      }
      const top0 = kids[0].offsetTop;
      const wraps = kids.some((k) => k.offsetTop !== top0);
      if (wraps) el.classList.add('ppg-markers-stack');
      setMarkersStack(wraps);
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [isPhone, proof.markers]);

  const bandStyle: React.CSSProperties = isPhone
    ? {
        background: `linear-gradient(135deg, ${chrome.phoneBandFrom}, ${chrome.phoneBandTo})`,
        color: chrome.phoneBandInk,
      }
    : chrome.cssVarMid
      ? {
          background: `linear-gradient(135deg, ${chrome.cssVarFrom}, ${chrome.cssVarMid} 50%, ${chrome.cssVarTo})`,
          color: chrome.cssVarInk,
        }
      : {
          background: `linear-gradient(135deg, ${chrome.cssVarFrom}, ${chrome.cssVarTo})`,
          color: chrome.cssVarInk,
        };

  const org = resolveActOrganization(proof);
  const showFormationAct = isFormationFamily(proof.family) && Boolean(org);
  const partnerSansCompte = proof.organizations.find((o) => o.is_partner_without_account) ?? null;
  const preuvesCount = countFormationProofs(proof);
  const preuvesTitle = isHolder
    ? `Vos preuves dans cette formation · ${preuvesCount}`
    : `Preuves obtenues dans cette formation · ${preuvesCount}`;

  const showFooterTop = !isHolder || showRights;
  const caps = isPhone ? 'tel-libelle-capitales' : 'libelle-capitales';
  const bandCaps = isPhone ? 'tel-bande-famille' : 'bande-famille';

  const tabPanel = (
    <div className="ppg-panel" role="tabpanel">
      {activeTab === 'cadre' && (
        <>
          <h3 className={caps}>Description</h3>
          <p className="preuve-description">{proof.description || '—'}</p>
          {org && (
            <>
              <h3 className={caps}>La structure</h3>
              <p>
                <strong>{org.name}</strong>
                {org.role_label ? ` · ${org.role_label}` : ''}
              </p>
              <ProofTrustPill label={org.trust_label} countryCode={org.country_code} isPhone={isPhone} />
              {(org.sector || org.territory) && (
                <p className="ppg-meta-line">
                  {org.sector ? (
                    <>
                      <span className={caps}>Secteur</span>
                      {` · ${org.sector}`}
                    </>
                  ) : null}
                  {org.sector && org.territory ? ' · ' : ''}
                  {org.territory ? (
                    <>
                      <span className={caps}>Territoire</span>
                      {` · ${org.territory}`}
                    </>
                  ) : null}
                </p>
              )}
            </>
          )}
          {showAllTrustPills && (
            <div className="ppg-pill-gallery" aria-label="Pastilles de confiance">
              <h3 className={caps}>Pastilles (référence)</h3>
              {TRUST_PILL_LABELS.map((lab) => (
                <div key={lab} className="ppg-pill-gallery-row">
                  <ProofTrustPill label={lab} countryCode="FR" isPhone={isPhone} />
                </div>
              ))}
              <h3 className={caps}>Association sans agrément</h3>
              <div className="ppg-pill-gallery-row">
                <ProofTrustPill label={TRUST_PILL_SANS_AGREMENT} countryCode="FR" isPhone={isPhone} />
              </div>
            </div>
          )}
        </>
      )}
      {activeTab === 'acteurs' && (
        <>
          <h3 className={caps}>Qui a attesté</h3>
          {proof.actors.trainers.map((t, i) => (
            <p key={`${t.organization_ref ?? 't'}-${i}`}>
              {proof.actors.trainer_names_shown && t.full_name
                ? `${t.full_name}${t.job_title ? ` · ${t.job_title}` : ''}`
                : t.job_title || '—'}
            </p>
          ))}
          <p>
            {proof.actors.participants_count} participant
            {proof.actors.participants_count === 1 ? '' : 's'} — comptés, jamais nommés sur une page
            partagée.
          </p>
          {proof.jury_line && (
            <p>
              ✓ Réussite validée par le jury — {proof.jury_line.full_name}
              {proof.jury_line.job_title ? `, ${proof.jury_line.job_title}` : ''}
            </p>
          )}
          {proof.partner_lines.map((pl, i) => (
            <p key={`${pl.full_name}-${i}`}>
              ✓ Co-attestée par {pl.full_name}
              {pl.job_title ? `, ${pl.job_title}` : ''}
              {pl.organization_ref ? `, ${partnerOrgName(proof, pl.organization_ref)}` : ''}
            </p>
          ))}
          {partnerSansCompte && (
            <p className="ppg-partner-orphan">
              <strong>{partnerSansCompte.name}</strong>
              {partnerSansCompte.role_label ? ` · ${partnerSansCompte.role_label}` : ''}
            </p>
          )}
        </>
      )}
      {activeTab === 'etapes' && (
        <>
          <h3 className={caps}>Étapes</h3>
          <p>
            <strong>Ouverture de la formation</strong>
            {' · '}
            {formatShortDate(proof.timeline.opening.date)}
          </p>
          <p className="ppg-meta-line">déclarée par le formateur responsable</p>
          {proof.timeline.sessions && (
            <p>
              {proof.timeline.sessions.total} séances ·{' '}
              {isHolder ? 'Votre présence' : 'Présence'} : {proof.timeline.sessions.attended} séances
              sur {proof.timeline.sessions.total}
            </p>
          )}
          <p>
            <strong>Clôture — la preuve est scellée</strong>
          </p>
        </>
      )}
      {activeTab === 'preuves' && (
        <>
          <h3 className={caps}>{preuvesTitle}</h3>
          {proof.proofs.validation && (
            <div className="ppg-proof-row">
              <p>
                ✓ {proof.proofs.validation.label}
                {' · '}
                Preuve Kinship · {formatShortDate(proof.proofs.validation.date)}
              </p>
              {proof.proofs.validation.open_path ? (
                <Link className="ppg-open-link" to={proof.proofs.validation.open_path}>
                  Ouvrir ↗
                </Link>
              ) : null}
            </div>
          )}
          {proof.proofs.program.length > 0 && (
            <>
              <h3 className={caps}>Compétences · {proof.proofs.program.length}</h3>
              {proof.proofs.program.map((item, idx) => (
                <div key={item.open_path || `${item.badge_label}-${idx}`} className="ppg-proof-row">
                  <p>
                    <strong>{item.badge_label}</strong>
                    {item.date ? ` · ${formatShortDate(item.date)}` : ''}
                  </p>
                  {item.esco && (
                    <p className="ppg-meta-line">
                      {item.esco.uri ? (
                        <a href={item.esco.uri} target="_blank" rel="noopener noreferrer">
                          {formatEscoLine(item.esco)} ↗
                        </a>
                      ) : (
                        formatEscoLine(item.esco)
                      )}
                    </p>
                  )}
                  {item.open_path ? (
                    <Link className="ppg-open-link" to={item.open_path}>
                      Ouvrir ↗
                    </Link>
                  ) : null}
                </div>
              ))}
            </>
          )}
          {proof.proofs.presences && proof.proofs.presences.count > 0 && (
            <>
              <h3 className={caps}>Présences · {proof.proofs.presences.count}</h3>
              {proof.proofs.presences.items.map((item, idx) => (
                <div key={item.open_path || `presence-${idx}`} className="ppg-proof-row">
                  <p>{formatShortDate(item.date)}</p>
                  {item.open_path ? (
                    <Link className="ppg-open-link" to={item.open_path}>
                      Ouvrir ↗
                    </Link>
                  ) : null}
                </div>
              ))}
            </>
          )}
          {isHolder && proof.proofs.results_note && (
            <p className="ppg-results-note">{proof.proofs.results_note}</p>
          )}
        </>
      )}
      {activeTab === 'confiance' && (
        <>
          <h3 className={caps}>Le cadre de la preuve</h3>
          <p>Attestée par la structure qui a dispensé la formation</p>
          <p>Chaque preuve s’ouvre séparément</p>
          {showVerifyCta && <p>Vérifiable sans compte par son numéro</p>}
          {proof.trust.certified_training_org && (
            <p>Organisme de formation certifié — vérifié sur pièce</p>
          )}
          {retention && (
            <>
              <p className="ppg-retention">
                Données de formation conservées par l’émetteur jusqu’au {retention} (obligation
                légale)
              </p>
              <p className="ppg-retention-note">
                La date limite concerne la durée de conservation du dossier de formation par
                l’émetteur. La preuve reste authentique et vérifiable — sans limite.
              </p>
            </>
          )}
        </>
      )}
    </div>
  );

  const holderZone =
    isHolder && data.holder_zone ? (
      <section className="ppg-holder-zone" aria-label="Zone de la titulaire">
        <div className="ppg-hz-row">
          <button type="button" className="ppg-hz-btn" disabled={sharingClosed}>
            Partager
          </button>
          <button type="button" className="ppg-hz-btn ghost" disabled={sharingClosed}>
            Montrer
          </button>
        </div>
        {!sharingClosed && (
          <div className="ppg-hz-links">
            Vos liens · {linksCount} sur {linksMax}
          </div>
        )}
        <div className="ppg-hz-pills">
          <button type="button" className="ppg-hz-pill" disabled={sharingClosed}>
            <span className="ppg-hz-icon-hit">
              <img className="ppg-hz-icon" src={ICON_PERSONNE_PLUS} alt="" width={18} height={18} />
            </span>
            <span className="ppg-hz-pill-text">
              <span className="ppg-hz-pill-main">Ajouter à un profil</span>
              <span className="ppg-hz-pill-sub">LinkedIn</span>
            </span>
          </button>
          {showEuropass && (
            <button type="button" className="ppg-hz-pill ppg-hz-pill-eu" disabled={sharingClosed}>
              <span className="ppg-hz-icon-hit">
                <img className="ppg-hz-icon" src={ICON_EXPORTER} alt="" width={18} height={18} />
              </span>
              <span className="ppg-hz-pill-main">Exporter vers Europass</span>
            </button>
          )}
          {showPdf && (
            <button type="button" className="ppg-hz-pill" disabled={sharingClosed}>
              <span className="ppg-hz-icon-hit">
                <img className="ppg-hz-icon" src={ICON_TELECHARGER} alt="" width={18} height={18} />
              </span>
              <span className="ppg-hz-pill-main">Télécharger le PDF</span>
            </button>
          )}
        </div>
        {sharingClosed && (
          <p className="ppg-hz-hint">
            Pour cela, votre compte a besoin d’une adresse email vérifiée.
          </p>
        )}
      </section>
    ) : null;

  return (
    <div className={`ppg-page${isPhone ? ' ppg-page-phone' : ''}`}>
      <article
        className={`ppg-shell${showExportStar ? ' ppg-shell-export' : ''}`}
        aria-label="Page de la preuve"
      >
        {isHolder && (
          <Link className="ppg-back" to={backToMesPreuvesHref}>
            ‹ Mes preuves
          </Link>
        )}

        <div className="ppg-band" style={bandStyle}>
          {isPhone && <ProofPageSeal variant="band" family={chrome.sealFamily} />}
          <span className={`ppg-band-text ${bandCaps}`}>
            {chrome.bandLabel}
            {chrome.bandSub ? <span className="ppg-band-sub">{chrome.bandSub}</span> : null}
          </span>
        </div>

        {showExportStar && (
          <div className="ppg-export">
            <span className="ppg-export-star" aria-hidden>
              ★
            </span>
            Exportable au format européen
          </div>
        )}

        <div
          className="ppg-hero"
          style={
            isPhone
              ? undefined
              : {
                  background: `linear-gradient(135deg, ${chrome.heroFrom}, ${chrome.heroTo})`,
                  color: chrome.heroOn,
                }
          }
        >
          {!isPhone && <ProofPageSeal variant="hero" family={chrome.sealFamily} />}
          <div className="ppg-hero-text">
            <h1
              className={isPhone ? 'tel-titre-preuve' : 'preuve-titre'}
              style={isPhone ? undefined : { color: chrome.heroOn }}
            >
              {proof.title}
            </h1>
            <div
              className={`ppg-hero-dates${isPhone ? '' : ' preuve-dates'}`}
              style={isPhone ? undefined : { color: chrome.heroDatesOn }}
            >
              {formatProofHeroDatesLine(
                proof.start_date,
                proof.end_date,
                chrome.dateLine(proof.ended_at)
              )}
            </div>
          </div>
        </div>

        {showHolderBlock && (
          <div
            className={`ppg-holder${
              proof.holder_state === 'masked' || proof.holder_state === 'erased'
                ? ' ppg-holder-soft'
                : ''
            }`}
          >
            <div className={`ppg-av ${proof.holder_state || ''}`}>
              {holderInitials(proof.holder_display || '', proof.holder_state || 'name')}
            </div>
            <div>
              <div className={`ppg-holder-lab ${caps}`}>Titulaire</div>
              <div className="ppg-holder-nm preuve-nom">{proof.holder_display}</div>
            </div>
          </div>
        )}

        {showFormationAct && org && (
          <div className="ppg-acte">
            <div className="ppg-acte-line">
              <span>Formation dispensée par {org.name}</span>
              <ProofTrustPill label={org.trust_label} countryCode={org.country_code} isPhone={isPhone} />
            </div>
            {proof.jury_line ? (
              <p className="ppg-acte-sub">
                ✓ Réussite validée par le jury — {proof.jury_line.full_name}
                {proof.jury_line.job_title ? `, ${proof.jury_line.job_title}` : ''}
              </p>
            ) : proof.attestation_label ? (
              <p className="ppg-acte-sub">{proof.attestation_label}</p>
            ) : null}
            {proof.partner_lines.map((pl, i) => (
              <p key={`${pl.full_name}-acte-${i}`} className="ppg-acte-sub">
                ✓ Co-attestée par {pl.full_name}
                {pl.job_title ? `, ${pl.job_title}` : ''}
                {pl.organization_ref ? `, ${partnerOrgName(proof, pl.organization_ref)}` : ''}
              </p>
            ))}
          </div>
        )}

        {proof.markers.length >= 2 && (
          <div
            ref={markersRef}
            className={`ppg-markers${markersStack ? ' ppg-markers-stack' : ''}`}
          >
            {proof.markers.map((m) => (
              <div
                key={`${m.label}-${m.value}`}
                className="ppg-marker"
                style={{ borderColor: chrome.markerBorder, color: chrome.markerInk }}
              >
                <b className={isPhone ? 'tel-valeur-repere' : 'preuve-valeur-repere'}>
                  {formatProofMarkerValue(m.value)}
                </b>
                <span className="ppg-marker-lab">
                  {formatProofMarkerLabel(m.value, m.label)}
                </span>
              </div>
            ))}
          </div>
        )}

        <div className="ppg-verify">
          <a href={vUrl} className="ppg-qr-frame" aria-label="Ouvrir la page de vérification">
            {qrSize > 0 ? (
              <img className="ppg-qr" src={qrSrc(vUrl, qrSize)} alt="" width={qrSize} height={qrSize} />
            ) : (
              <span className="ppg-qr" aria-hidden />
            )}
          </a>
          <div className="ppg-verify-meta">
            <div className={`ppg-num-lab ${caps}`}>Numéro</div>
            <div className={`ppg-num ${isPhone ? 'tel-numero' : 'preuve-numero'}`}>
              {isPhone && numberParts.line2 ? (
                <>
                  <span className="ppg-num-l1">{numberParts.line1}</span>
                  <span className="ppg-num-l2">{numberParts.line2}</span>
                </>
              ) : (
                proof.proof_number
              )}
            </div>
            {!isHolder && (
              <div className={`ppg-verify-hint ${isPhone ? 'tel-texte' : 'preuve-plancher'}`}>
                Cliquer sur le QR code.
              </div>
            )}
          </div>
          {showVerifyCta && !isPhone && (
            <button
              type="button"
              className="ppg-vbtn preuve-bouton"
              onClick={() => {
                window.location.href = vUrl;
              }}
            >
              Vérifier cette preuve ↗
            </button>
          )}
        </div>
        {showVerifyCta && isPhone && (
          <button
            type="button"
            className="ppg-vbtn ppg-vbtn-block tel-bouton"
            onClick={() => {
              window.location.href = vUrl;
            }}
          >
            Vérifier cette preuve ↗
          </button>
        )}

        {isPhone ? (
          <div className="ppg-accordion">
            <button
              type="button"
              className="ppg-accordion-head"
              aria-expanded={detailsOpen}
              onClick={() => setDetailsOpen((v) => !v)}
            >
              Détails et vérification
              <span aria-hidden>{detailsOpen ? '▴' : '▾'}</span>
            </button>
            {detailsOpen && (
              <>
                <div className="ppg-tabs ppg-tabs-phone" role="tablist">
                  {tabs.map((id) => (
                    <button
                      key={id}
                      type="button"
                      role="tab"
                      aria-selected={activeTab === id}
                      className={`ppg-tab preuve-onglets${activeTab === id ? ' on' : ''}`}
                      onClick={() => setTab(id)}
                    >
                      {TAB_LABELS[id]}
                    </button>
                  ))}
                </div>
                {tabPanel}
              </>
            )}
          </div>
        ) : (
          <>
            <div className="ppg-tabs" role="tablist">
              {tabs.map((id) => (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={activeTab === id}
                  className={`ppg-tab preuve-onglets${activeTab === id ? ' on' : ''}`}
                  onClick={() => setTab(id)}
                >
                  {TAB_LABELS[id]}
                </button>
              ))}
            </div>
            {tabPanel}
          </>
        )}

        {holderZone}

        <footer className="ppg-footer">
          {showFooterTop ? (
            <div className="ppg-footer-top">
              {isHolder ? (
                <button type="button" className="ppg-footer-rights">
                  Exercer mes droits
                </button>
              ) : (
                <p className="ppg-footer-shared preuve-plancher">
                  Cette page est partagée par la personne concernée.
                </p>
              )}
            </div>
          ) : null}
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

export default ProofPage;
