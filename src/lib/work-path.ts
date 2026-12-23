/** Separate from lib/work so client components don't pull in the case-study text. */
export function workPath(slug: string) {
  return `/work/${slug}`;
}
