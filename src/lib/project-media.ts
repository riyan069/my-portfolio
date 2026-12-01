import { projectMedia } from "@/content/project-media";

export type Shot = { src: string; width: number; height: number; blurDataURL: string };
export type MediaMap = Record<string, Shot[]>;

/**
 * Screenshots per project, from the build-time manifest (scripts/project-media.mjs).
 * No filesystem or sharp at request time. Missing slug → [] (illustration fallback).
 */
export function getProjectMedia(): MediaMap {
  return projectMedia;
}
