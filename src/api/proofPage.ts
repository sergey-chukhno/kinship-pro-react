/**
 * Rule 9 — sole reader of proof-page server responses (V1.8.7).
 */
import axios from 'axios';
import axiosClient, { axiosClientWithoutToken } from './config';
import {
  getProofPageFixtureByProjectId,
  getProofPageFixtureByToken,
  isProofPageGoneFixtureToken,
} from '../data/proofPageFixtures';
import {
  HolderZone,
  NestedProofApiResponse,
  ProofActors,
  ProofCore,
  ProofMarker,
  ProofOrganization,
  ProofPageGoneError,
  ProofPageNotFoundError,
  ProofPageResponse,
  ProofPageView,
  ProofPartnerLine,
  ProofProgramItem,
  ProofProofsBlock,
  ProofSeries,
  ProofSeriesItem,
  ProofTimeline,
  ProofTrust,
} from '../types/proofPage';
import { allowProofPageFixtures, isDemoProofToken } from '../utils/proofPageEnv';

export const USE_PROOF_PAGE_API = process.env.REACT_APP_PROOF_PAGE_API === '1';

export function isProofPageApiEnabled(): boolean {
  return USE_PROOF_PAGE_API;
}

function asRecord(v: unknown): Record<string, unknown> {
  return v && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, unknown>) : {};
}

function boolOrFalse(v: unknown): boolean {
  return v === true;
}

function asArray(v: unknown): unknown[] {
  return Array.isArray(v) ? v : [];
}

function strOrNull(v: unknown): string | null {
  return typeof v === 'string' ? v : v == null ? null : String(v);
}

function numOrNull(v: unknown): number | null {
  if (typeof v === 'number' && Number.isFinite(v)) return v;
  if (v == null) return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

function normalizeMarkers(raw: unknown): ProofMarker[] {
  return asArray(raw)
    .map((m) => {
      const r = asRecord(m);
      const value = strOrNull(r.value);
      const label = strOrNull(r.label);
      if (!value || !label) return null;
      return { value, label };
    })
    .filter(Boolean) as ProofMarker[];
}

function normalizeOrganizations(raw: unknown): ProofOrganization[] {
  return asArray(raw).map((o) => {
    const r = asRecord(o);
    return {
      ref: strOrNull(r.ref) || '',
      name: strOrNull(r.name) || '',
      role_label: strOrNull(r.role_label) || '',
      country_code: strOrNull(r.country_code),
      trust_level_at_closure: strOrNull(r.trust_level_at_closure),
      trust_label: strOrNull(r.trust_label),
      is_partner_without_account: boolOrFalse(r.is_partner_without_account),
      sector: strOrNull(r.sector),
      territory: strOrNull(r.territory),
    };
  });
}

function normalizePartnerLines(raw: unknown): ProofPartnerLine[] {
  return asArray(raw).map((p) => {
    const r = asRecord(p);
    return {
      full_name: strOrNull(r.full_name) || '',
      job_title: strOrNull(r.job_title),
      organization_ref: strOrNull(r.organization_ref),
    };
  });
}

function normalizeActors(raw: unknown): ProofActors {
  const r = asRecord(raw);
  return {
    trainer_names_shown: boolOrFalse(r.trainer_names_shown),
    trainers: asArray(r.trainers).map((t) => {
      const tr = asRecord(t);
      return {
        full_name: strOrNull(tr.full_name),
        job_title: strOrNull(tr.job_title),
        organization_ref: strOrNull(tr.organization_ref),
        competences_count: numOrNull(tr.competences_count),
      };
    }),
    participants_count: numOrNull(r.participants_count) ?? 0,
  };
}

function normalizeTimeline(raw: unknown): ProofTimeline {
  const r = asRecord(raw);
  const opening = asRecord(r.opening);
  const sessionsRaw = r.sessions;
  let sessions: ProofTimeline['sessions'] = null;
  if (sessionsRaw && typeof sessionsRaw === 'object') {
    const s = asRecord(sessionsRaw);
    sessions = {
      attended: numOrNull(s.attended) ?? 0,
      total: numOrNull(s.total) ?? 0,
    };
  }
  return {
    opening: {
      date: strOrNull(opening.date) || '',
      participants_count: numOrNull(opening.participants_count),
    },
    steps: asArray(r.steps) as ProofTimeline['steps'],
    sessions,
    acts: asArray(r.acts),
  };
}

function normalizeEsco(raw: unknown): ProofProgramItem['esco'] {
  if (!raw || typeof raw !== 'object') return null;
  const e = asRecord(raw);
  return {
    label: strOrNull(e.label) || '',
    uri: strOrNull(e.uri) || '',
    match: strOrNull(e.match) || '',
  };
}

function normalizeProgramItem(raw: unknown): ProofProgramItem {
  const r = asRecord(raw);
  return {
    badge_label: strOrNull(r.badge_label) || '',
    date: strOrNull(r.date),
    esco: normalizeEsco(r.esco),
    open_path: strOrNull(r.open_path),
  };
}

function normalizeSeriesItem(raw: unknown): ProofSeriesItem {
  const r = asRecord(raw);
  return {
    badge_label: strOrNull(r.badge_label) || '',
    date: strOrNull(r.date) || '',
    level_label: strOrNull(r.level_label),
    esco: normalizeEsco(r.esco),
    open_path: strOrNull(r.open_path),
  };
}

function normalizeSeries(raw: unknown): ProofSeries {
  const r = asRecord(raw);
  return {
    series_name: strOrNull(r.series_name) || '',
    items: asArray(r.items).map(normalizeSeriesItem),
  };
}

function normalizeProofs(raw: unknown): ProofProofsBlock {
  const r = asRecord(raw);
  const valRaw = r.validation;
  let validation: ProofProofsBlock['validation'] = null;
  if (valRaw && typeof valRaw === 'object') {
    const v = asRecord(valRaw);
    validation = {
      date: strOrNull(v.date) || '',
      label: strOrNull(v.label) || '',
      open_path: strOrNull(v.open_path),
    };
  }
  const presRaw = r.presences;
  let presences: ProofProofsBlock['presences'] = null;
  if (presRaw && typeof presRaw === 'object') {
    const p = asRecord(presRaw);
    presences = {
      count: numOrNull(p.count) ?? 0,
      items: asArray(p.items).map((it) => {
        const i = asRecord(it);
        return { date: strOrNull(i.date) || '', open_path: strOrNull(i.open_path) };
      }),
    };
  }
  return {
    empty: boolOrFalse(r.empty),
    validation,
    series: asArray(r.series).map(normalizeSeries),
    program: asArray(r.program).map(normalizeProgramItem),
    presences,
    results_note: strOrNull(r.results_note),
  };
}

function normalizeTrust(raw: unknown): ProofTrust {
  const r = asRecord(raw);
  return {
    co_attesting_count: numOrNull(r.co_attesting_count),
    tutor_coattested: r.tutor_coattested === true ? true : r.tutor_coattested === false ? false : null,
    certified_training_org:
      r.certified_training_org === true ? true : r.certified_training_org === false ? false : null,
    retention_expiry_at: strOrNull(r.retention_expiry_at),
  };
}

function normalizeProofCore(raw: unknown): ProofCore {
  const r = asRecord(raw);
  const act = asRecord(r.act);
  const jury = r.jury_line == null ? null : asRecord(r.jury_line);
  const holderState = strOrNull(r.holder_state);
  return {
    proof_number: strOrNull(r.proof_number) || '',
    family: (strOrNull(r.family) || 'formation_other') as ProofCore['family'],
    project_kind: strOrNull(r.project_kind) || '',
    compliance_framework: strOrNull(r.compliance_framework) || '',
    exportable: boolOrFalse(r.exportable),
    title: strOrNull(r.title) || '',
    start_date: strOrNull(r.start_date) || '',
    end_date: strOrNull(r.end_date) || '',
    ended_at: strOrNull(r.ended_at) || '',
    description: strOrNull(r.description),
    holder_display: strOrNull(r.holder_display),
    holder_state: (holderState as ProofCore['holder_state']) ?? null,
    markers: normalizeMarkers(r.markers),
    organizations: normalizeOrganizations(r.organizations),
    act: {
      organization_ref: strOrNull(act.organization_ref),
      host_company_name: strOrNull(act.host_company_name),
      host_company_by_tutor: strOrNull(act.host_company_by_tutor),
    },
    attestation_label: strOrNull(r.attestation_label),
    jury_line: jury
      ? {
          full_name: strOrNull(jury.full_name) || '',
          job_title: strOrNull(jury.job_title),
        }
      : null,
    partner_lines: normalizePartnerLines(r.partner_lines),
    block: r.block == null ? null : (r.block as ProofCore['block']),
    certification: r.certification == null ? null : (r.certification as ProofCore['certification']),
    condition: r.condition == null ? null : (r.condition as ProofCore['condition']),
    actors: normalizeActors(r.actors),
    timeline: normalizeTimeline(r.timeline),
    proofs: normalizeProofs(r.proofs),
    trust: normalizeTrust(r.trust),
    mc_frame: r.mc_frame == null ? null : (r.mc_frame as ProofCore['mc_frame']),
    eu_elements: r.eu_elements == null ? null : (r.eu_elements as ProofCore['eu_elements']),
  };
}

function normalizeHolderZone(raw: unknown): HolderZone | null {
  if (raw == null) return null;
  const z = asRecord(raw);
  const eu = z.european_export == null ? null : asRecord(z.european_export);
  return {
    sharing_closed: boolOrFalse(z.sharing_closed),
    links_count: numOrNull(z.links_count) ?? 0,
    links_max: numOrNull(z.links_max) ?? 5,
    european_export: eu
      ? {
          paid: boolOrFalse(eu.paid),
          exported_at: strOrNull(eu.exported_at),
        }
      : null,
  };
}

export function normalizeProofPageResponse(raw: unknown): ProofPageResponse {
  const root = asRecord(raw);
  const nested = asRecord(root.data ?? root);
  const viewRaw = strOrNull(nested.view);
  const view: ProofPageView =
    viewRaw === 'holder' || viewRaw === 'organization' || viewRaw === 'link' ? viewRaw : 'link';

  return {
    proof_verify_api_enabled: boolOrFalse(nested.proof_verify_api_enabled),
    european_export_ui_enabled: boolOrFalse(nested.european_export_ui_enabled),
    proof_pdf_enabled: boolOrFalse(nested.proof_pdf_enabled),
    rights_page_enabled: boolOrFalse(nested.rights_page_enabled),
    view,
    proof: normalizeProofCore(nested.proof),
    holder_zone: view === 'holder' ? normalizeHolderZone(nested.holder_zone) : null,
  };
}

export function normalizeNestedProofResponse(raw: unknown): NestedProofApiResponse {
  const root = asRecord(raw);
  const nested = asRecord(root.data ?? root);
  const sender = nested.sender_display == null ? null : asRecord(nested.sender_display);
  return {
    proof_number: strOrNull(nested.proof_number),
    proof_type: strOrNull(nested.proof_type),
    holder_display: strOrNull(nested.holder_display),
    attestation_label: strOrNull(nested.attestation_label),
    badge_role: strOrNull(nested.badge_role),
    esco_uri: strOrNull(nested.esco_uri),
    esco_label: strOrNull(nested.esco_label),
    esco_match: strOrNull(nested.esco_match),
    proof_verify_api_enabled: boolOrFalse(nested.proof_verify_api_enabled),
    view: 'link',
    under_project_proof: boolOrFalse(nested.under_project_proof),
    project_proof_number: strOrNull(nested.project_proof_number),
    share_available: boolOrFalse(nested.share_available),
    proof_manifest:
      nested.proof_manifest && typeof nested.proof_manifest === 'object'
        ? (nested.proof_manifest as Record<string, unknown>)
        : null,
    retention_expiry_at: strOrNull(nested.retention_expiry_at),
    sender_display: sender
      ? { name: strOrNull(sender.name), job: strOrNull(sender.job) }
      : null,
    sender_comment: strOrNull(nested.sender_comment),
  };
}

function mapHttpError(err: unknown): never {
  if (axios.isAxiosError(err)) {
    const status = err.response?.status;
    if (status === 410) throw new ProofPageGoneError();
    if (status === 404) throw new ProofPageNotFoundError();
  }
  throw err;
}

function loadFixtureByToken(token: string): ProofPageResponse {
  if (!allowProofPageFixtures()) {
    throw new ProofPageNotFoundError();
  }
  if (isProofPageGoneFixtureToken(token)) {
    throw new ProofPageGoneError();
  }
  const fixture = getProofPageFixtureByToken(token);
  if (!fixture) throw new ProofPageNotFoundError();
  return normalizeProofPageResponse(fixture);
}

/** GET /api/v1/proof/:token — public link view (one read per page open). */
export async function fetchProofByToken(token: string): Promise<ProofPageResponse> {
  // Même avec API=1 : tokens `demo-*` → fixtures (mesures + smokes cas absents du BE).
  if (isDemoProofToken(token)) {
    return loadFixtureByToken(token);
  }

  if (USE_PROOF_PAGE_API) {
    try {
      const res = await axiosClientWithoutToken.get(`/api/v1/proof/${encodeURIComponent(token)}`);
      return normalizeProofPageResponse(res.data);
    } catch (err) {
      mapHttpError(err);
    }
  }

  return loadFixtureByToken(token);
}

/** GET /api/v1/projects/:id/proof — authenticated holder / organization view. */
export async function fetchProofByProjectId(projectId: string | number): Promise<ProofPageResponse> {
  if (USE_PROOF_PAGE_API) {
    try {
      const res = await axiosClient.get(
        `/api/v1/projects/${encodeURIComponent(String(projectId))}/proof`
      );
      return normalizeProofPageResponse(res.data);
    } catch (err) {
      mapHttpError(err);
    }
  }

  if (!allowProofPageFixtures()) {
    throw new ProofPageNotFoundError();
  }

  const fixture = getProofPageFixtureByProjectId(projectId);
  if (!fixture) throw new ProofPageNotFoundError();
  return normalizeProofPageResponse(fixture);
}

/** GET /api/v1/proof/:token/p/:user_badge_id — nested under PP share (no share UI). */
export async function fetchNestedProof(
  token: string,
  userBadgeId: string
): Promise<NestedProofApiResponse> {
  if (USE_PROOF_PAGE_API) {
    try {
      const res = await axiosClientWithoutToken.get(
        `/api/v1/proof/${encodeURIComponent(token)}/p/${encodeURIComponent(userBadgeId)}`
      );
      return normalizeNestedProofResponse(res.data);
    } catch (err) {
      mapHttpError(err);
    }
  }
  throw new ProofPageNotFoundError();
}
