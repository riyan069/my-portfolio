import { projects, skillGroups, timeline, type Project, type SkillGroup } from "@/content/site";

/**
 * Derives skill ↔ project connections from site.ts — never hand-claimed.
 * A connection exists when a project's stack, highlights or approach text
 * mentions the skill (or one of its synonyms below).
 */
const ALIASES: Record<string, string[]> = {
  "Java (17, 21)": ["Java"],
  "React.js": ["React"],
  "RESTful APIs": ["REST", "REST APIs"],
  RBAC: ["role-based"],
  "Relational DB Design": ["database modeling", "database design"],
  "System Design": ["system architecture", "system design"],
  "Workflow Design": ["workflows", "workflow design"],
};

function keysFor(skill: string): string[] {
  return ALIASES[skill] ?? [skill.replace(/\s*\(.*\)/, "")];
}

function mentions(haystack: string, skill: string): boolean {
  const text = haystack.toLowerCase();
  return keysFor(skill).some((k) => {
    const esc = k.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return new RegExp(`(^|[^a-z0-9])${esc}([^a-z0-9]|$)`).test(text);
  });
}

const projectText = (p: Project) => [...p.stack, ...p.highlights, p.approach].join(" \n ");

export type SkillInfo = { name: string; group: SkillGroup; layer: number; projects: string[]; context: boolean };

/** The internship is a context node: connected by its own described work. */
export const contextNode = (() => {
  const work = timeline.find((t) => t.kind === "work");
  return work
    ? { id: "ctx-cse-tech", name: `${work.org} internship`, title: work.title, text: work.points.join(" \n ") }
    : null;
})();

export const skills: SkillInfo[] = skillGroups.flatMap((group, layer) =>
  group.skills.map((name) => ({
    name,
    group,
    layer,
    projects: projects.filter((p) => mentions(projectText(p), name)).map((p) => p.slug),
    context: contextNode ? mentions(contextNode.text, name) : false,
  })),
);

const bySkill = new Map(skills.map((s) => [s.name, s]));

export function skillInfo(name: string): SkillInfo | undefined {
  return bySkill.get(name);
}

export function skillsForProject(slug: string): SkillInfo[] {
  return skills.filter((s) => s.projects.includes(slug));
}

/** Map any chip label ("React", "Spring Boot", "JWT") to a known skill name. */
export function resolveSkill(label: string): string | undefined {
  const l = label.trim().toLowerCase();
  const direct = skills.find((s) => s.name.toLowerCase() === l);
  if (direct) return direct.name;
  return skills.find((s) => keysFor(s.name).some((k) => k.toLowerCase() === l))?.name;
}

/** Layer colours (dark / light) — muted, distinct, accent reserved for projects. */
export const LAYER_COLORS: Array<{ dark: string; light: string }> = [
  { dark: "232,192,125", light: "150,105,30" }, // Languages — sand
  { dark: "255,160,110", light: "190,80,30" }, // Backend — ember
  { dark: "124,198,214", light: "30,120,140" }, // Frontend — teal
  { dark: "159,182,255", light: "60,85,180" }, // Databases — periwinkle
  { dark: "229,143,176", light: "170,50,100" }, // Auth & Security — rose
  { dark: "159,213,154", light: "45,125,60" }, // Testing — sage
  { dark: "200,166,255", light: "110,70,190" }, // Engineering — lavender
  { dark: "242,211,107", light: "140,110,10" }, // Deployment — gold
  { dark: "240,150,140", light: "175,55,45" }, // AI & Integrations — coral
];
