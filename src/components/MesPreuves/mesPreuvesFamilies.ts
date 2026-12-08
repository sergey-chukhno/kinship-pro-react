import type { ProjectProofMiniature } from '../../types/proofShares';

/** Ordre V1.8.7 §9.3 — jamais de groupe vide. */
export const MES_PREUVES_FAMILY_ORDER: Array<{ key: string; label: string; families: string[] }> = [
  { key: 'parcours', label: 'Parcours', families: ['parcours'] },
  { key: 'diplome', label: 'Diplôme', families: ['diplome', 'diploma'] },
  { key: 'certification', label: 'Certification', families: ['certification'] },
  {
    key: 'formation',
    label: 'Formation',
    families: ['microcredential', 'formation_certified', 'formation_other'],
  },
  { key: 'stage', label: 'Stage', families: ['stage'] },
  { key: 'projet', label: 'Projet', families: ['project_basic', 'project_enriched', 'project'] },
  { key: 'competence', label: 'Compétence', families: ['competence', 'badge'] },
  { key: 'presence', label: 'Présence', families: ['presence'] },
];

export function groupProjectProofsByFamily(
  items: ProjectProofMiniature[]
): Array<{ key: string; label: string; items: ProjectProofMiniature[] }> {
  const formationSorted = (list: ProjectProofMiniature[]) =>
    [...list].sort((a, b) => {
      const am = a.family === 'microcredential' ? 0 : 1;
      const bm = b.family === 'microcredential' ? 0 : 1;
      if (am !== bm) return am - bm;
      return (b.ended_at || '').localeCompare(a.ended_at || '');
    });

  return MES_PREUVES_FAMILY_ORDER.map((g) => {
    const raw = items.filter((it) => g.families.includes(it.family));
    const list = g.key === 'formation' ? formationSorted(raw) : raw;
    return { key: g.key, label: g.label, items: list };
  }).filter((g) => g.items.length > 0);
}
