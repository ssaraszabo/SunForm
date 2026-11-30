import type { DesignVariant, DesignVariantRequest, Project } from '../types/api';

const BASE = 'http://localhost:8080/api';

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(BASE + path, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!res.ok) {
    throw new Error(`${options.method ?? 'GET'} ${path} failed with status ${res.status}`);
  }
  return res.status === 204 ? (undefined as T) : ((await res.json()) as T);
}

export const api = {
  listProjects: () => request<Project[]>('/projects'),

  createProject: (name: string, description: string) =>
    request<Project>('/projects', {
      method: 'POST',
      body: JSON.stringify({ name, description }),
    }),

  listVariants: (projectId: string) =>
    request<DesignVariant[]>(`/projects/${projectId}/variants`),

  createVariant: (projectId: string, body: DesignVariantRequest) =>
    request<DesignVariant>(`/projects/${projectId}/variants`, {
      method: 'POST',
      body: JSON.stringify(body),
    }),

      updateVariant: (projectId: string, variantId: string, body: DesignVariantRequest) =>
    request<DesignVariant>(`/projects/${projectId}/variants/${variantId}`, {
      method: 'PUT',
      body: JSON.stringify(body),
    }),

  deleteVariant: (projectId: string, variantId: string) =>
    request<void>(`/projects/${projectId}/variants/${variantId}`, {
      method: 'DELETE',
    }),
};