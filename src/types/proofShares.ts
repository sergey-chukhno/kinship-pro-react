/** Lien vivant GET/POST/PATCH /api/v1/proof_shares */
export interface ProofShareLink {
  token: string;
  label: string | null;
  show_owner_name: boolean;
  holder_display_preview: string;
  created_at: string | null;
  url: string;
  is_linkedin: boolean;
  opens_count?: number;
  last_opened_at?: string | null;
  profile_adds_count?: number;
  proof_number?: string;
}

export interface ProofShareGroup {
  proof_number: string;
  verifications_count: number;
  links: ProofShareLink[];
}

export interface ProofShareLinkedInForm {
  title: string;
  organization_name: string | null;
  date: string | null;
  proof_number: string;
  url: string;
}

export interface ProofShareProfileAddResponse {
  share: ProofShareLink;
  linkedin_form: ProofShareLinkedInForm;
  created: boolean;
}

/** Miniature Mes preuves — clé top-level project_proofs sur me/badges */
export interface ProjectProofMiniature {
  proof_number: string;
  family: string;
  title: string;
  organization_name: string | null;
  trust_label: string | null;
  block_rank: number | null;
  mini_markers: Array<{ value: string; label: string }>;
  ended_at: string | null;
  exportable: boolean;
  jury_line: { full_name?: string; job_title?: string | null } | string | null;
  partner_organization_name: string | null;
  open_path: string;
}
