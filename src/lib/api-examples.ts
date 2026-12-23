export const API_BASE = "/api/v1";

/** Requests offered in the on-page console. */
export const apiExamples: { path: string; label: string }[] = [
  { path: `${API_BASE}/profile`, label: "Who I am" },
  { path: `${API_BASE}/projects?area=ai`, label: "AI projects" },
  { path: `${API_BASE}/projects/crm-mcp-server`, label: "One case study" },
  { path: `${API_BASE}/skills`, label: "What I work with" },
  { path: `${API_BASE}/experience`, label: "Where I've been" },
  { path: "/api/status", label: "Is DIU Notes up?" },
  { path: `${API_BASE}/coffee`, label: "Ask for coffee" },
];
