import apiClient from './config';
import { BadgeAPI, BadgeSkillAPI, BadgeAssignmentResponse } from '../types';
import { appendProjectBadgesSeriesParams } from '../utils/seriesFilterParams';

export interface BadgeFilters {
  /** R1 / Étape 2 — series identity (never display name) */
  catalog_key?: string;
  badge_series_id?: number;
  level?: string;
  name?: string;
}

export interface AssignBadgeData {
  badge_id: number;
  recipient_ids: number[];
  badge_skill_ids?: number[];
  comment?: string;
  domaine_engagement?: string;
  organization_id?: number;
  event_id?: number;
}

/**
 * Récupère la liste de tous les badges disponibles
 * @param filters - Filtres optionnels (catalog_key, badge_series_id, level, name)
 * @returns Promise<BadgeAPI[]>
 */
export const getBadges = async (filters?: BadgeFilters): Promise<BadgeAPI[]> => {
  const params = new URLSearchParams();

  if (filters?.catalog_key) {
    params.append('catalog_key', filters.catalog_key);
  } else if (filters?.badge_series_id != null) {
    params.append('badge_series_id', String(filters.badge_series_id));
  }
  if (filters?.level) {
    params.append('level', filters.level);
  }
  if (filters?.name) {
    params.append('name', filters.name);
  }

  const queryString = params.toString();
  const url = `/api/v1/badges${queryString ? `?${queryString}` : ''}`;

  const response = await apiClient.get(url);
  return response.data || [];
};

/**
 * Récupère la liste des badges attribués dans un projet
 * @param projectId - ID du projet
 * @param page - Numéro de page (défaut: 1)
 * @param perPage - Nombre d'éléments par page (défaut: 12)
 * @param filters - Filtres optionnels (series, level)
 * @returns Promise<{ data: any[], meta: any }>
 */
export interface ProjectBadgesFilters {
  catalog_key?: string;
  badge_series_id?: number;
  level?: string;
  sender_id?: number;
  receiver_query?: string;
  /** Clôture V15 — préfill jury « déjà validés ». */
  badge_role?: string;
}

/**
 * Récupère la liste des badges attribués dans un projet
 * @param projectId - ID du projet
 * @param page - Numéro de page (défaut: 1)
 * @param perPage - Nombre d'éléments par page (défaut: 12)
 * @param filters - Filtres optionnels (catalog_key, badge_series_id, level)
 * @returns Promise<{ data: any[], meta: any }>
 */
export const getProjectBadges = async (
  projectId: number,
  page: number = 1,
  perPage: number = 12,
  filters?: ProjectBadgesFilters
): Promise<{ data: any[]; meta: any }> => {
  const params = new URLSearchParams();
  params.append('page', page.toString());
  params.append('per_page', perPage.toString());

  appendProjectBadgesSeriesParams(params, filters);
  if (filters?.level) {
    params.append('level', filters.level);
  }
  if (filters?.sender_id != null) {
    params.append('sender_id', filters.sender_id.toString());
  }
  if (filters?.receiver_query?.trim()) {
    params.append('receiver_query', filters.receiver_query.trim());
  }
  if (filters?.badge_role?.trim()) {
    params.append('badge_role', filters.badge_role.trim());
  }

  const response = await apiClient.get(`/api/v1/projects/${projectId}/badges?${params.toString()}`);
  return {
    data: response.data?.data || [],
    meta: response.data?.meta || {}
  };
};

/**
 * Récupère les badges reçus par l'utilisateur personnel
 * @param page - Numéro de page (défaut: 1)
 * @param perPage - Nombre d'éléments par page (défaut: 12)
 * @param filters - Filtres optionnels (series, level, organization_type, organization_id)
 * @returns Promise<{ data: any[], meta: any }>
 */
export const getUserBadges = async (
  page: number = 1,
  perPage: number = 12,
  filters?: {
    catalog_key?: string;
    badge_series_id?: number;
    level?: string;
    organization_type?: string;
    organization_id?: number;
    badge_id?: number;
    all_statuses?: boolean;
  }
): Promise<{ data: any[]; meta: any; project_proofs: any[] }> => {
  const params = new URLSearchParams();
  params.append('page', page.toString());
  params.append('per_page', perPage.toString());

  if (filters?.all_statuses) {
    params.append('all_statuses', 'true');
  }
  if (filters?.catalog_key) {
    params.append('catalog_key', filters.catalog_key);
  } else if (filters?.badge_series_id != null) {
    params.append('badge_series_id', String(filters.badge_series_id));
  }
  if (filters?.level) {
    params.append('level', filters.level);
  }
  if (filters?.organization_type) {
    params.append('organization_type', filters.organization_type);
  }
  if (filters?.organization_id) {
    params.append('organization_id', filters.organization_id.toString());
  }
  if (filters?.badge_id) {
    params.append('badge_id', filters.badge_id.toString());
  }

  const response = await apiClient.get(`/api/v1/users/me/badges?${params.toString()}`);
  return {
    data: response.data?.data || [],
    meta: response.data?.meta || {},
    project_proofs: Array.isArray(response.data?.project_proofs) ? response.data.project_proofs : [],
  };
};

/**
 * Attribue un badge à un ou plusieurs membres du projet
 * @param projectId - ID du projet
 * @param badgeData - Données d'attribution
 * @param files - Fichiers optionnels à attacher (array de File)
 * @returns Promise<BadgeAssignmentResponse>
 */
export const assignBadge = async (
  projectId: number,
  badgeData: AssignBadgeData,
  files?: File[]
): Promise<BadgeAssignmentResponse> => {
  // If files are provided, use multipart/form-data
  if (files && files.length > 0) {
    const formData = new FormData();
    
    formData.append('badge_id', badgeData.badge_id.toString());
    badgeData.recipient_ids.forEach((id) => {
      formData.append('recipient_ids[]', id.toString());
    });
    
    if (badgeData.badge_skill_ids && badgeData.badge_skill_ids.length > 0) {
      badgeData.badge_skill_ids.forEach((id) => {
        formData.append('badge_skill_ids[]', id.toString());
      });
    }
    
    if (badgeData.comment) {
      formData.append('comment', badgeData.comment);
    }
    if (badgeData.domaine_engagement) {
      formData.append('domaine_engagement', badgeData.domaine_engagement);
    }
    if (badgeData.organization_id) {
      formData.append('organization_id', badgeData.organization_id.toString());
    }
    if (badgeData.event_id) {
      formData.append('event_id', badgeData.event_id.toString());
    }
    
    // Append files
    files.forEach((file) => {
      formData.append('documents[]', file);
    });
    
    const response = await apiClient.post(
      `/api/v1/projects/${projectId}/badges`,
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }
    );
    
    return response.data;
  } else {
    // Use JSON if no files
    const response = await apiClient.post(
      `/api/v1/projects/${projectId}/badges`,
      badgeData
    );
    
    return response.data;
  }
};

