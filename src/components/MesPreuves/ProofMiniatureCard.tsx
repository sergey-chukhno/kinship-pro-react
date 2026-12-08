import React from 'react';
import { Link } from 'react-router-dom';
import type { ProjectProofMiniature } from '../../types/proofShares';
import { resolveProjectProofOpenPath } from './projectProofOpenPath';
import './MesPreuves.css';

function formatEnded(iso: string | null): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
}

function juryText(j: ProjectProofMiniature['jury_line']): string | null {
  if (!j) return null;
  if (typeof j === 'string') return j;
  if (j.full_name) {
    return j.job_title ? `${j.full_name}, ${j.job_title}` : j.full_name;
  }
  return null;
}

interface ProofMiniatureCardProps {
  item: ProjectProofMiniature;
}

const ProofMiniatureCard: React.FC<ProofMiniatureCardProps> = ({ item }) => {
  const to = resolveProjectProofOpenPath(item.open_path);
  const jury = juryText(item.jury_line);
  const isMicro = item.family === 'microcredential';

  return (
    <Link to={to} className={`mp-mini${isMicro ? ' mp-mini-micro' : ''}`}>
      {isMicro ? <div className="mp-mini-bande">Microcertification</div> : null}
      <div className="mp-mini-title">{item.title}</div>
      {isMicro && item.block_rank != null ? (
        <div className="mp-mini-block">Bloc {item.block_rank}</div>
      ) : null}
      {item.trust_label ? <div className="mp-mini-trust">{item.trust_label}</div> : null}
      {item.organization_name ? (
        <div className="mp-mini-org">
          {isMicro ? `Délivrée par ${item.organization_name}` : item.organization_name}
        </div>
      ) : null}
      {jury && !isMicro ? <div className="mp-mini-jury">✓ {jury}</div> : null}
      {item.partner_organization_name && !isMicro ? (
        <div className="mp-mini-partner">✓ Co-attestée par {item.partner_organization_name}</div>
      ) : null}
      <div className="mp-mini-markers">
        {item.mini_markers.map((m, i) => (
          <span key={`${m.label}-${i}`} className="mp-mini-marker">
            <strong>{m.value}</strong> {m.label}
          </span>
        ))}
      </div>
      {item.exportable && !isMicro ? (
        <div className="mp-mini-export">★ Exportable au format européen</div>
      ) : null}
      <div className="mp-mini-foot">
        <div className="mp-mini-date">
          {item.ended_at ? (isMicro ? `délivrée le ${formatEnded(item.ended_at)}` : formatEnded(item.ended_at)) : ''}
        </div>
        <div className="mp-mini-num">{item.proof_number}</div>
      </div>
    </Link>
  );
};

export default ProofMiniatureCard;
