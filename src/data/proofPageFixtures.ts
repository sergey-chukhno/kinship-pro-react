import { ProofCore, ProofPageResponse } from '../types/proofPage';
import { allowProofPageFixtures } from '../utils/proofPageEnv';

/** Base formation_certified — véhicule P6.1 écrans 10 / 15 + étape 2. */
const baseProof: ProofCore = {
  proof_number: 'PF·2027·FR·4K8NX2QM',
  family: 'formation_certified',
  project_kind: 'formation',
  compliance_framework: 'KINSHIP_PROOF_BASIC',
  exportable: false,
  title: 'Débuter dans le numérique',
  start_date: '2027-01-05',
  end_date: '2027-03-27',
  ended_at: '2027-03-27T16:02:11Z',
  description: 'Huit séances pour prendre en main les démarches en ligne.',
  holder_display: 'Nadia Belkacem',
  holder_state: 'name',
  markers: [
    { value: '60 h', label: 'durée' },
    { value: '2', label: 'compétences' },
    { value: 'ESCO', label: 'référentiel européen' },
  ],
  organizations: [
    {
      ref: 'o1',
      name: 'Atelier Numérique Formation',
      role_label: 'Organisme de formation',
      country_code: 'FR',
      trust_level_at_closure: 'STRATEGIC_PARTNER',
      trust_label: '◆ Organisme de formation certifié',
      is_partner_without_account: false,
      sector: 'Formation professionnelle',
      territory: 'Bouches-du-Rhône',
    },
    {
      ref: 'o2',
      name: 'Maison de l’emploi Marseille',
      role_label: 'Partenaire',
      country_code: 'FR',
      trust_level_at_closure: null,
      trust_label: '✓ Vérifié',
      is_partner_without_account: false,
      sector: null,
      territory: null,
    },
  ],
  act: {
    organization_ref: 'o1',
    host_company_name: null,
    host_company_by_tutor: null,
  },
  attestation_label: 'Réussite validée',
  jury_line: {
    full_name: 'Claire Dupont',
    job_title: 'Responsable pédagogique',
  },
  partner_lines: [
    {
      full_name: 'Samir Benali',
      job_title: 'Conseiller',
      organization_ref: 'o2',
    },
  ],
  block: null,
  certification: null,
  condition: null,
  actors: {
    trainer_names_shown: false,
    trainers: [
      {
        full_name: null,
        job_title: 'Formatrice',
        organization_ref: 'o1',
        competences_count: 2,
      },
    ],
    participants_count: 12,
  },
  timeline: {
    opening: { date: '2027-01-05', participants_count: null },
    steps: [],
    sessions: { attended: 7, total: 8 },
    acts: [],
  },
  proofs: {
    empty: false,
    validation: {
      date: '2027-03-27',
      label: 'Réussite validée',
      open_path: '/proof/demo-link/p/val',
    },
    series: [],
    program: [
      {
        badge_label: 'Utiliser une messagerie électronique',
        date: '2027-03-27',
        esco: {
          label: 'utiliser le courrier électronique',
          uri: 'https://example.esco/1',
          match: 'exact',
        },
        open_path: '/proof/demo-link/p/1',
      },
      {
        badge_label: 'Faire une démarche administrative en ligne',
        date: '2027-03-27',
        esco: null,
        open_path: '/proof/demo-link/p/2',
      },
    ],
    presences: null,
    results_note: null,
  },
  trust: {
    co_attesting_count: 2,
    tutor_coattested: null,
    certified_training_org: true,
    retention_expiry_at: '2033-03-27T00:00:00Z',
  },
  mc_frame: null,
  eu_elements: null,
};

function mergeProof(overrides?: Partial<ProofCore>): ProofCore {
  if (!overrides) return { ...baseProof, organizations: [...baseProof.organizations] };
  return {
    ...baseProof,
    ...overrides,
    organizations: overrides.organizations ?? [...baseProof.organizations],
    act: { ...baseProof.act, ...overrides.act },
    markers: overrides.markers ?? baseProof.markers,
    jury_line: overrides.jury_line !== undefined ? overrides.jury_line : baseProof.jury_line,
    partner_lines: overrides.partner_lines ?? baseProof.partner_lines,
    actors: {
      ...baseProof.actors,
      ...overrides.actors,
      trainers: overrides.actors?.trainers ?? baseProof.actors.trainers,
    },
    timeline: {
      ...baseProof.timeline,
      ...overrides.timeline,
      opening: {
        ...baseProof.timeline.opening,
        ...overrides.timeline?.opening,
      },
      sessions:
        overrides.timeline && 'sessions' in overrides.timeline
          ? overrides.timeline.sessions
          : baseProof.timeline.sessions,
    },
    proofs: {
      ...baseProof.proofs,
      ...overrides.proofs,
      validation:
        overrides.proofs && 'validation' in overrides.proofs
          ? overrides.proofs.validation
          : baseProof.proofs.validation,
      program: overrides.proofs?.program ?? baseProof.proofs.program,
      presences:
        overrides.proofs && 'presences' in overrides.proofs
          ? overrides.proofs.presences
          : baseProof.proofs.presences,
      results_note:
        overrides.proofs && 'results_note' in overrides.proofs
          ? overrides.proofs.results_note
          : baseProof.proofs.results_note,
    },
    trust: { ...baseProof.trust, ...overrides.trust },
  };
}

function linkFixture(overrides?: Partial<ProofCore>): ProofPageResponse {
  return {
    proof_verify_api_enabled: false,
    european_export_ui_enabled: false,
    proof_pdf_enabled: false,
    rights_page_enabled: false,
    view: 'link',
    proof: mergeProof(overrides),
    holder_zone: null,
  };
}

function holderFixture(
  proofOverrides?: Partial<ProofCore>,
  zone?: ProofPageResponse['holder_zone']
): ProofPageResponse {
  return {
    proof_verify_api_enabled: false,
    european_export_ui_enabled: false,
    proof_pdf_enabled: false,
    rights_page_enabled: false,
    view: 'holder',
    proof: mergeProof(proofOverrides),
    holder_zone: zone ?? {
      sharing_closed: false,
      links_count: 1,
      links_max: 5,
      european_export: null,
    },
  };
}

/** Tokens mock étapes 1–2 (smokes). */
export const PROOF_PAGE_FIXTURES: Record<string, ProofPageResponse> = {
  /** P6.1 écran 10 — visiteur, nom affiché · étape 2 riche (jury + partenaire + séances) */
  'demo-link': linkFixture(),
  /** P6.1 écran 15 — titulaire + note résultats */
  'demo-holder': holderFixture({
    proofs: {
      ...baseProof.proofs,
      results_note: 'La titulaire a validé l’ensemble des compétences du programme.',
      validation: {
        date: '2027-03-27',
        label: 'Réussite validée',
        open_path: '/proof/demo-holder/p/val',
      },
      program: baseProof.proofs.program.map((p, i) => ({
        ...p,
        open_path: `/proof/demo-holder/p/${i + 1}`,
      })),
    },
  }),
  /** 40 — Identité masquée */
  'demo-masked': linkFixture({
    holder_display: 'Identité masquée',
    holder_state: 'masked',
  }),
  /** 41 — mineur initiale */
  'demo-initial': linkFixture({
    holder_display: 'Théo M.',
    holder_state: 'initial',
  }),
  /** 42 — données civiles effacées */
  'demo-erased': linkFixture({
    holder_display: 'Données civiles effacées',
    holder_state: 'erased',
  }),
  /** 43 — élève sans email vérifié + droits actifs (capture Patrick §14.5) */
  'demo-sharing-closed': {
    ...holderFixture(
      { holder_display: 'Léa Giniez', holder_state: 'name' },
      {
        sharing_closed: true,
        links_count: 0,
        links_max: 5,
        european_export: null,
      }
    ),
    rights_page_enabled: true,
  },
  /** 48/49 — ★ gated (exportable true, flag off) */
  'demo-exportable-gated': linkFixture({ exportable: true }),
  /** 44/45 — exportable + flag on (étoile + contour or) */
  'demo-exportable': {
    ...linkFixture({ exportable: true }),
    european_export_ui_enabled: true,
  },
  /** Visiteur · interrupteur vérif allumé (« Vérifiable sans compte. ») */
  'demo-link-verify': {
    ...linkFixture(),
    proof_verify_api_enabled: true,
  },
  /** Repères · deux cases (Patrick §14.6) */
  'demo-two-markers': linkFixture({
    markers: [
      { value: '60 h', label: 'durée' },
      { value: '12', label: 'participants' },
    ],
  }),
  /** Interrupteurs allumés (titulaire) — 3 pilules + icônes DS */
  'demo-flags-on': {
    ...holderFixture({ exportable: true }),
    proof_verify_api_enabled: true,
    european_export_ui_enabled: true,
    proof_pdf_enabled: true,
    rights_page_enabled: true,
  },
  /** Capture Patrick §8 — huit pastilles + sans agrément (proof_number se termine par PILLS) */
  'demo-trust-pills': linkFixture({
    proof_number: 'PF·2027·FR·PILLS',
    title: 'Référence pastilles de confiance',
  }),
  /** Smoke §3 / §2 — famille formation_other */
  'demo-formation-autre': linkFixture({
    family: 'formation_other',
    proof_number: 'PF·2027·FR·FAUTRE',
    title: 'Atelier numérique de quartier',
    jury_line: null,
    partner_lines: [],
    trust: { ...baseProof.trust, certified_training_org: false },
    organizations: [
      {
        ref: 'o1',
        name: 'Maison de quartier Les Lilas',
        role_label: 'Organisme de formation',
        country_code: 'FR',
        trust_level_at_closure: null,
        trust_label: '✓ Association agréée — Agrément jeunesse et sports',
        is_partner_without_account: false,
        sector: 'Éducation populaire',
        territory: 'Seine-Saint-Denis',
      },
    ],
    proofs: {
      ...baseProof.proofs,
      validation: {
        date: '2027-03-27',
        label: 'Réussite validée',
        open_path: '/proof/demo-formation-autre/p/val',
      },
      program: baseProof.proofs.program.map((p, i) => ({
        ...p,
        open_path: `/proof/demo-formation-autre/p/${i + 1}`,
      })),
    },
  }),
  /** Smoke §3 — hero confiance-2 (encre --blanc) */
  'demo-hero-c2': linkFixture({
    proof_number: 'PF·2027·FR·HERO·C2',
    title: 'Référence bandeau confiance-2',
  }),
  /** Smoke §3 — hero confiance-3 (encre --texte-fort) */
  'demo-hero-c3': linkFixture({
    proof_number: 'PF·2027·FR·HERO·C3',
    title: 'Référence bandeau confiance-3',
  }),
  /** Smoke §3 — association avec agrément */
  'demo-association-agrement': linkFixture({
    proof_number: 'PF·2027·FR·ASSOC',
    title: 'Atelier association agréée',
    organizations: [
      {
        ref: 'o1',
        name: 'Association Les Chemins',
        role_label: 'Association',
        country_code: 'FR',
        trust_level_at_closure: null,
        trust_label: '✓ Association agréée — Agrément jeunesse et sports',
        is_partner_without_account: false,
        sector: 'Éducation populaire',
        territory: 'Bouches-du-Rhône',
      },
    ],
  }),

  /** Étape 2 — sans jury / sans partenaire */
  'demo-formation-sans-jury': linkFixture({
    proof_number: 'PF·2027·FR·SANSJ',
    title: 'Formation sans jury ni partenaire',
    jury_line: null,
    partner_lines: [],
    trust: { ...baseProof.trust, co_attesting_count: 1 },
  }),
  /** Étape 2 — formateur nommé */
  'demo-formation-formateur': linkFixture({
    proof_number: 'PF·2027·FR·FORMN',
    title: 'Formation avec formateur nommé',
    actors: {
      trainer_names_shown: true,
      trainers: [
        {
          full_name: 'Inès Moreau',
          job_title: 'Formatrice',
          organization_ref: 'o1',
          competences_count: 2,
        },
      ],
      participants_count: 12,
    },
  }),
  /** Étape 2 — sans séances suivies */
  'demo-formation-sans-seances': linkFixture({
    proof_number: 'PF·2027·FR·SANSSE',
    title: 'Formation sans suivi de présence',
    timeline: {
      opening: { date: '2027-01-05', participants_count: null },
      steps: [],
      sessions: null,
      acts: [],
    },
  }),
  /** Étape 2 — partenaire sans compte (sans pastille, une fois) */
  'demo-formation-partenaire-orphelin': linkFixture({
    proof_number: 'PF·2027·FR·PORPH',
    title: 'Formation partenaire sans compte',
    partner_lines: [],
    organizations: [
      {
        ref: 'o1',
        name: 'Atelier Numérique Formation',
        role_label: 'Organisme de formation',
        country_code: 'FR',
        trust_level_at_closure: 'STRATEGIC_PARTNER',
        trust_label: '◆ Organisme de formation certifié',
        is_partner_without_account: false,
        sector: 'Formation professionnelle',
        territory: 'Bouches-du-Rhône',
      },
      {
        ref: 'o3',
        name: 'Collectif Les Passerelles',
        role_label: 'Partenaire',
        country_code: 'FR',
        trust_level_at_closure: null,
        trust_label: null,
        is_partner_without_account: true,
        sector: null,
        territory: null,
      },
    ],
  }),
  /** Étape 2 — repères avec niveau */
  'demo-formation-niveau': linkFixture({
    proof_number: 'PF·2027·FR·NIV',
    title: 'Formation avec niveau',
    markers: [
      { value: '60 h', label: 'durée' },
      { value: '2', label: 'compétences' },
      { value: 'Niveau 2', label: 'DigComp' },
    ],
  }),
};

/** Token that simulates HTTP 410 (lien supprimé). */
export const PROOF_PAGE_GONE_TOKEN = 'demo-gone';

export function isProofPageGoneFixtureToken(token: string): boolean {
  return token === PROOF_PAGE_GONE_TOKEN;
}

/** projectId mock → holder view */
export const PROOF_PAGE_PROJECT_FIXTURES: Record<string, ProofPageResponse> = {
  '101': holderFixture(),
  '102': PROOF_PAGE_FIXTURES['demo-sharing-closed'],
};

export function getProofPageFixtureByToken(token: string): ProofPageResponse | null {
  return PROOF_PAGE_FIXTURES[token] ?? null;
}

export function getProofPageFixtureByProjectId(projectId: string | number): ProofPageResponse | null {
  return PROOF_PAGE_PROJECT_FIXTURES[String(projectId)] ?? null;
}

export interface NestedOpenFixture {
  title: string;
  date: string | null;
  detail: string | null;
}

/** Résout « Ouvrir ↗ » — `/proof/:token/p/:sub` (fixtures). */
export function getNestedOpenFixture(token: string, sub: string): NestedOpenFixture | null {
  if (!allowProofPageFixtures()) return null;
  const parent = getProofPageFixtureByToken(token);
  if (!parent) return null;
  const { proofs } = parent.proof;
  if (sub === 'val' && proofs.validation) {
    return {
      title: proofs.validation.label,
      date: proofs.validation.date,
      detail: 'Preuve Kinship · réussite de la formation',
    };
  }
  const prog = proofs.program.find((p) => p.open_path?.endsWith(`/p/${sub}`));
  if (prog) {
    return {
      title: prog.badge_label,
      date: prog.date,
      detail: prog.esco ? `ESCO · ${prog.esco.label}` : null,
    };
  }
  const presence = proofs.presences?.items.find((p) => p.open_path?.endsWith(`/p/${sub}`));
  if (presence) {
    return {
      title: 'Présence',
      date: presence.date,
      detail: null,
    };
  }
  return null;
}
