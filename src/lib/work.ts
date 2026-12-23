import { projects, type Project } from "@/content/site";
import { caseStudies, type CaseStudy } from "@/content/case-studies";

export function workPath(slug: string) {
  return `/work/${slug}`;
}

export function getProject(slug: string): Project | undefined {
  return projects.find((p) => p.slug === slug);
}

export function getCaseStudy(slug: string): CaseStudy | undefined {
  return caseStudies[slug];
}

/** Previous / next project (wraps around) for case-study navigation. */
export function workNeighbours(slug: string) {
  const i = projects.findIndex((p) => p.slug === slug);
  const n = projects.length;
  return { prev: projects[(i - 1 + n) % n], next: projects[(i + 1) % n], index: i, total: n };
}
