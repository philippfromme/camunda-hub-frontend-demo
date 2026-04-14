// ============================================================================
// TanStack Query hooks — server state lives here, not in MobX.
//
// This gives us: caching, refetch-on-focus, stale-while-revalidate,
// request deduplication, retry, loading/error states — all the things
// the Camunda hub codebase does manually (poorly) or not at all.
// ============================================================================

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from './client';

// --- Query key factories (prevents typo bugs) ---

export const queryKeys = {
  projects: () => ['projects'],
  project: (id) => ['projects', id],
  diagrams: (projectId) => ['diagrams', { projectId }],
  diagram: (id) => ['diagrams', id],
  comments: (diagramId) => ['comments', { diagramId }],
};

// --- Projects ---

export function useProjects() {
  return useQuery({
    queryKey: queryKeys.projects(),
    queryFn: () => api.getProjects(),
  });
}

export function useProject(id) {
  return useQuery({
    queryKey: queryKeys.project(id),
    queryFn: () => api.getProject(id),
    enabled: !!id,
  });
}

// --- Diagrams ---

export function useDiagramsByProject(projectId) {
  return useQuery({
    queryKey: queryKeys.diagrams(projectId),
    queryFn: () => api.getDiagramsByProject(projectId),
    enabled: !!projectId,
  });
}

export function useDiagram(id) {
  return useQuery({
    queryKey: queryKeys.diagram(id),
    queryFn: () => api.getDiagram(id),
    enabled: !!id,
  });
}

export function useUpdateDiagram() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...updates }) => api.updateDiagram(id, updates),
    onSuccess: (data) => {
      // Update the single-diagram cache
      queryClient.setQueryData(queryKeys.diagram(data.id), data);
      // Invalidate the project's diagram list so it refetches
      queryClient.invalidateQueries({ queryKey: queryKeys.diagrams(data.projectId) });
    },
  });
}

// --- Comments ---

export function useComments(diagramId) {
  return useQuery({
    queryKey: queryKeys.comments(diagramId),
    queryFn: () => api.getComments(diagramId),
    enabled: !!diagramId,
  });
}

export function useAddComment(diagramId) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (text) => api.addComment(diagramId, text),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.comments(diagramId) });
    },
  });
}
