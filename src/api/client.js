const API_BASE = 'http://localhost:3001/api';

async function request(url, options) {
  const res = await fetch(`${API_BASE}${url}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `Request failed: ${res.status}`);
  }
  return res.json();
}

export const api = {
  // Projects
  getProjects: () => request('/projects'),
  getProject: (id) => request(`/projects/${id}`),

  // Diagrams
  getDiagramsByProject: (projectId) => request(`/projects/${projectId}/diagrams`),
  getDiagram: (id) => request(`/diagrams/${id}`),
  updateDiagram: (id, updates) =>
    request(`/diagrams/${id}`, { method: 'PUT', body: JSON.stringify(updates) }),

  // Comments
  getComments: (diagramId) => request(`/diagrams/${diagramId}/comments`),
  addComment: (diagramId, text) =>
    request(`/diagrams/${diagramId}/comments`, {
      method: 'POST',
      body: JSON.stringify({ text }),
    }),
};
