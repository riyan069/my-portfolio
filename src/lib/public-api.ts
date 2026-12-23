import {
  availability,
  certifications,
  person,
  projects,
  siteUrl,
  skillGroups,
  timeline,
  workAreas,
  type Project,
} from "@/content/site";
import { getCaseStudy, workPath } from "@/lib/work";

/**
 * The portfolio as a small read-only JSON API (/api/v1/*). It serves the same
 * content the pages are built from, so the two can never disagree.
 */
export type ApiResult = { status: number; body: unknown };

export const API_BASE = "/api/v1";

/** Requests offered in the on-page console. */
export const apiExamples: { path: string; label: string }[] = [
  { path: `${API_BASE}/profile`, label: "Who I am" },
  { path: `${API_BASE}/projects?area=ai`, label: "AI projects" },
  { path: `${API_BASE}/projects/fixscope`, label: "One case study" },
  { path: `${API_BASE}/skills`, label: "What I work with" },
  { path: `${API_BASE}/experience`, label: "Where I've been" },
  { path: "/api/status", label: "Is DIU Notes up?" },
  { path: `${API_BASE}/coffee`, label: "Ask for coffee" },
];

const summary = (p: Project) => ({
  slug: p.slug,
  name: p.name,
  tagline: p.tagline,
  status: p.statusLabel,
  areas: p.areas,
  stack: p.stack,
  url: `${siteUrl}${workPath(p.slug)}`,
});

const error = (status: number, message: string, hint: string): ApiResult => ({
  status,
  body: { error: message, hint },
});

export function resolveApi(path: string[], query: URLSearchParams): ApiResult {
  const [resource, id, ...rest] = path;
  const ok = (body: unknown): ApiResult => ({ status: 200, body });
  if (rest.length > 0 || (id && resource !== "projects")) {
    return error(404, "No such route", `Start at ${API_BASE}`);
  }

  switch (resource) {
    case undefined:
      return ok({
        name: `${person.name} — portfolio API`,
        routes: ["profile", "projects", "projects/{slug}", "skills", "experience", "certifications"].map(
          (r) => `${API_BASE}/${r}`,
        ),
      });
    case "profile":
      return ok({
        name: person.name,
        title: person.title,
        focus: person.subtitle,
        location: person.location,
        languages: person.languages,
        available: availability.open,
        links: { site: siteUrl, ...person.social },
      });
    case "projects": {
      if (id) {
        const p = projects.find((x) => x.slug === id);
        if (!p) return error(404, `No project called "${id}"`, `List them at ${API_BASE}/projects`);
        const flow = getCaseStudy(p.slug)?.flow.map((s) => `${s.name} (${s.tech})`);
        return ok({ ...summary(p), role: p.role, problem: p.problem, metrics: p.metrics, flow, links: p.links });
      }
      const area = query.get("area");
      if (area && !workAreas.some((a) => a.id === area)) {
        return error(400, `Unknown area "${area}"`, `Use one of: ${workAreas.map((a) => a.id).join(", ")}`);
      }
      const items = projects.filter((p) => !area || p.areas.some((a) => a === area)).map(summary);
      return ok({ count: items.length, items });
    }
    case "skills":
      return ok(Object.fromEntries(skillGroups.map((g) => [g.id, g.skills])));
    case "experience":
      return ok(timeline.map(({ kind, title, org, period }) => ({ kind, title, org, period })));
    case "certifications":
      return ok(
        certifications.map((c) => ({
          title: c.title,
          date: c.date,
          result: c.result ?? c.recognition,
          url: `${siteUrl}/certifications/${c.slug}`,
        })),
      );
    case "coffee":
      return error(418, "I'm a teapot", "In Dhaka it's cha, not coffee.");
    default:
      return error(404, "No such route", `Start at ${API_BASE}`);
  }
}
