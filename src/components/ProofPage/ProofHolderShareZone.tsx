import React, { useCallback, useEffect, useState } from 'react';
import {
  createProofShare,
  deleteProofShare,
  listProofSharesForNumber,
  profileAddProofShare,
  proofShareErrorMessage,
  updateProofShareShowName,
} from '../../api/proofShares';
import { useToast } from '../../hooks/useToast';
import type { ProofShareLink } from '../../types/proofShares';

const ICON_PERSONNE_PLUS = '/ds-preuve/icones/02_LA_PERSONNE_ET_LE_PLUS.svg';
const ICON_EXPORTER = '/ds-preuve/icones/16_EXPORTER.svg';
const ICON_TELECHARGER = '/ds-preuve/icones/17_TELECHARGER.svg';

function formatCreatedAt(iso: string | null): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
}

function shareAbsoluteUrl(link: ProofShareLink): string {
  if (link.url.startsWith('http')) return link.url;
  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  return `${origin}${link.url.startsWith('/') ? link.url : `/${link.url}`}`;
}

function buildLinkedInAddUrl(form: {
  title: string;
  organization_name: string | null;
  date: string | null;
  proof_number: string;
  url: string;
}): string {
  const params = new URLSearchParams();
  params.set('startTask', 'CERTIFICATION_NAME');
  params.set('name', form.title || 'Preuve Kinship');
  if (form.organization_name) params.set('organizationName', form.organization_name);
  params.set('certUrl', form.url.startsWith('http') ? form.url : `${window.location.origin}${form.url}`);
  params.set('certId', form.proof_number);
  if (form.date) {
    const d = new Date(form.date);
    if (!Number.isNaN(d.getTime())) {
      params.set('issueYear', String(d.getUTCFullYear()));
      params.set('issueMonth', String(d.getUTCMonth() + 1));
    }
  }
  return `https://www.linkedin.com/profile/add?${params.toString()}`;
}

function qrSrc(url: string, size: number): string {
  return `https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&color=16255A&bgcolor=FFFFFF&data=${encodeURIComponent(url)}`;
}

export interface ProofHolderShareZoneProps {
  proofNumber: string;
  sharingClosed: boolean;
  linksCount: number;
  linksMax: number;
  isPhone: boolean;
  showEuropass: boolean;
  showPdf: boolean;
  /** Contrôlé depuis le parent (bouton Montrer + clic QR). */
  showOpen?: boolean;
  onShowOpenChange?: (open: boolean) => void;
}

const ProofHolderShareZone: React.FC<ProofHolderShareZoneProps> = ({
  proofNumber,
  sharingClosed,
  linksCount: linksCountProp,
  linksMax,
  isPhone,
  showEuropass,
  showPdf,
  showOpen: showOpenProp,
  onShowOpenChange,
}) => {
  const { showError, showSuccess } = useToast();
  const [links, setLinks] = useState<ProofShareLink[]>([]);
  const [linksLoaded, setLinksLoaded] = useState(false);
  const [loading, setLoading] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [label, setLabel] = useState('');
  const [showName, setShowName] = useState(true);
  const [busy, setBusy] = useState(false);
  const [showInternal, setShowInternal] = useState(false);

  const showOpen = showOpenProp ?? showInternal;
  const setShowOpen = (v: boolean) => {
    onShowOpenChange?.(v);
    if (showOpenProp === undefined) setShowInternal(v);
  };

  const caps = isPhone ? 'tel-libelle-capitales' : 'libelle-capitales';
  const plancher = isPhone ? 'tel-texte' : 'preuve-plancher';
  const btnClass = isPhone ? 'tel-bouton' : 'preuve-partage';

  // Ne pas dépendre de showError (recréé à chaque render → boucle GET proof_shares).
  const refresh = useCallback(async () => {
    if (sharingClosed) {
      setLinks([]);
      setLinksLoaded(true);
      return;
    }
    setLoading(true);
    try {
      const list = await listProofSharesForNumber(proofNumber);
      setLinks(list);
      setLinksLoaded(true);
    } catch (e) {
      showError(proofShareErrorMessage(e, 'Impossible de charger les liens.'));
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- showError volontairement omis
  }, [proofNumber, sharingClosed]);

  useEffect(() => {
    let cancelled = false;
    if (sharingClosed) {
      setLinks([]);
      setLinksLoaded(true);
      return undefined;
    }
    (async () => {
      setLoading(true);
      try {
        const list = await listProofSharesForNumber(proofNumber);
        if (!cancelled) {
          setLinks(list);
          setLinksLoaded(true);
        }
      } catch (e) {
        if (!cancelled) {
          showError(proofShareErrorMessage(e, 'Impossible de charger les liens.'));
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- mount / proofNumber / sharingClosed only
  }, [proofNumber, sharingClosed]);

  const count = linksLoaded ? links.length : linksCountProp;

  const copyLink = async (link: ProofShareLink) => {
    const url = shareAbsoluteUrl(link);
    try {
      await navigator.clipboard.writeText(url);
      showSuccess('Lien copié.');
    } catch {
      showError('Copie impossible.');
    }
  };

  const sendLink = async (link: ProofShareLink) => {
    const url = shareAbsoluteUrl(link);
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({ url, title: 'Preuve Kinship' });
        return;
      } catch {
        /* annulé ou non supporté → copie */
      }
    }
    await copyLink(link);
  };

  const onCreate = async () => {
    setBusy(true);
    try {
      const created = await createProofShare({
        proof_number: proofNumber,
        label: label.trim() || null,
        show_owner_name: showName,
      });
      setCreateOpen(false);
      setLabel('');
      setShowName(true);
      await refresh();
      await sendLink(created);
    } catch (e) {
      showError(proofShareErrorMessage(e, 'Création du lien impossible.'));
    } finally {
      setBusy(false);
    }
  };

  const onToggleName = async (link: ProofShareLink, next: boolean) => {
    setBusy(true);
    try {
      await updateProofShareShowName(link.token, next);
      await refresh();
    } catch (e) {
      showError(proofShareErrorMessage(e, 'Impossible de modifier Afficher mon nom.'));
    } finally {
      setBusy(false);
    }
  };

  const onDelete = async (link: ProofShareLink) => {
    if (!window.confirm('Supprimer ce lien ? Il ne fonctionnera plus.')) return;
    setBusy(true);
    try {
      await deleteProofShare(link.token);
      await refresh();
      showSuccess('Lien supprimé.');
    } catch (e) {
      showError(proofShareErrorMessage(e, 'Suppression impossible.'));
    } finally {
      setBusy(false);
    }
  };

  const onLinkedIn = async () => {
    setBusy(true);
    try {
      const res = await profileAddProofShare(proofNumber);
      await refresh();
      const href = buildLinkedInAddUrl(res.linkedin_form);
      window.open(href, '_blank', 'noopener,noreferrer');
    } catch (e) {
      showError(proofShareErrorMessage(e, 'Ajout LinkedIn impossible.'));
    } finally {
      setBusy(false);
    }
  };

  const showLink = links.find((l) => !l.is_linkedin) || links[0] || null;
  const showQrUrl = showLink ? shareAbsoluteUrl(showLink) : null;

  return (
    <section className="ppg-holder-zone" aria-label="Zone de la titulaire">
      <div className="ppg-hz-row">
        <button
          type="button"
          className={`ppg-hz-btn ${btnClass}`}
          disabled={sharingClosed || busy}
          onClick={() => setSheetOpen(true)}
        >
          Partager
        </button>
        <button
          type="button"
          className={`ppg-hz-btn ghost ${btnClass}`}
          disabled={sharingClosed || busy}
          onClick={() => setShowOpen(true)}
        >
          Montrer
        </button>
      </div>

      {!sharingClosed && (
        <div className={`ppg-hz-links ${plancher}`}>
          <span className="ppg-hz-links-strong">Vos liens</span>
          {` · ${count} sur ${linksMax}`}
        </div>
      )}

      {!sharingClosed && links.length > 0 && (
        <ul className="ppg-share-list">
          {links.map((link) => (
            <li key={link.token} className="ppg-share-item">
              <div className={`ppg-share-item-title ${plancher}`}>
                <strong>
                  {link.is_linkedin
                    ? 'LinkedIn'
                    : link.label?.trim() ||
                      (link.created_at
                        ? `Lien créé le ${formatCreatedAt(link.created_at)}`
                        : 'Lien')}
                </strong>
                {link.created_at ? (
                  <span className="ppg-share-item-date">créé le {formatCreatedAt(link.created_at)}</span>
                ) : null}
              </div>
              <label className={`ppg-share-toggle ${plancher}`}>
                <input
                  type="checkbox"
                  checked={link.show_owner_name}
                  disabled={busy}
                  onChange={(e) => void onToggleName(link, e.target.checked)}
                />
                Afficher mon nom
              </label>
              <p className={`ppg-share-preview ${plancher}`}>
                on lit « {link.holder_display_preview || 'Identité masquée'} »
              </p>
              <div className="ppg-share-actions">
                <button type="button" className={plancher} disabled={busy} onClick={() => void copyLink(link)}>
                  Copier
                </button>
                <button type="button" className={plancher} disabled={busy} onClick={() => void sendLink(link)}>
                  Envoyer
                </button>
                <button type="button" className={plancher} disabled={busy} onClick={() => void onDelete(link)}>
                  Supprimer ce lien
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {loading ? <p className={plancher}>Chargement des liens…</p> : null}

      <div className="ppg-hz-pills">
        <button
          type="button"
          className="ppg-hz-pill"
          disabled={sharingClosed || busy}
          onClick={() => void onLinkedIn()}
        >
          <span className="ppg-hz-icon-hit">
            <img className="ppg-hz-icon" src={ICON_PERSONNE_PLUS} alt="" width={18} height={18} />
          </span>
          <span className="ppg-hz-pill-text">
            <span className={`ppg-hz-pill-main ${plancher}`}>Ajouter à un profil</span>
            <span className={`ppg-hz-pill-sub ${plancher}`}>LinkedIn</span>
          </span>
        </button>
        {showEuropass && (
          <button type="button" className="ppg-hz-pill ppg-hz-pill-eu" disabled>
            <span className="ppg-hz-icon-hit">
              <img className="ppg-hz-icon" src={ICON_EXPORTER} alt="" width={18} height={18} />
            </span>
            <span className="ppg-hz-pill-main">Exporter vers Europass</span>
          </button>
        )}
        {showPdf && (
          <button type="button" className="ppg-hz-pill" disabled>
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

      {sheetOpen && (
        <div className="ppg-modal-backdrop" role="presentation" onClick={() => setSheetOpen(false)}>
          <div
            className="ppg-modal-sheet"
            role="dialog"
            aria-label="Partager"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className={caps}>Partager</h2>
            <button
              type="button"
              className={`ppg-hz-btn ${btnClass}`}
              disabled={busy || count >= linksMax}
              onClick={() => {
                setSheetOpen(false);
                setCreateOpen(true);
              }}
            >
              + Créer un lien
            </button>
            {count >= linksMax ? (
              <p className={plancher}>Limite de {linksMax} liens atteinte.</p>
            ) : null}
            <button type="button" className={`ppg-modal-close ${plancher}`} onClick={() => setSheetOpen(false)}>
              Fermer
            </button>
          </div>
        </div>
      )}

      {createOpen && (
        <div className="ppg-modal-backdrop" role="presentation" onClick={() => setCreateOpen(false)}>
          <div
            className="ppg-modal-sheet"
            role="dialog"
            aria-label="Nouveau lien"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className={caps}>Nouveau lien</h2>
            <label className={plancher}>
              Nom pour soi (facultatif)
              <input
                type="text"
                value={label}
                maxLength={80}
                onChange={(e) => setLabel(e.target.value)}
                className="ppg-share-input"
              />
            </label>
            <label className={`ppg-share-toggle ${plancher}`}>
              <input
                type="checkbox"
                checked={showName}
                onChange={(e) => setShowName(e.target.checked)}
              />
              Afficher mon nom
            </label>
            <button
              type="button"
              className={`ppg-hz-btn ${btnClass}`}
              disabled={busy}
              onClick={() => void onCreate()}
            >
              Créer et envoyer
            </button>
            <button type="button" className={`ppg-modal-close ${plancher}`} onClick={() => setCreateOpen(false)}>
              Annuler
            </button>
          </div>
        </div>
      )}

      {showOpen && (
        <div className="ppg-show-backdrop" role="dialog" aria-label="Montrer">
          <button type="button" className="ppg-show-close" onClick={() => setShowOpen(false)}>
            Fermer
          </button>
          {showQrUrl ? (
            <img className="ppg-show-qr" src={qrSrc(showQrUrl, 280)} alt="" width={280} height={280} />
          ) : (
            <p className={plancher}>Créez un lien pour l’afficher en grand.</p>
          )}
          <p className="ppg-show-num preuve-numero">{proofNumber}</p>
        </div>
      )}
    </section>
  );
};

export default ProofHolderShareZone;
