"use client";

import { Pressable } from "@/components/interaction/Pressable";
import { buttonStyles } from "@/lib/button-styles";
import { useScrollApi } from "@/components/providers/SmoothScroll";
import { person } from "@/content/site";
import { useUI } from "@/components/providers/UIState";
import { RESUME_FILENAME } from "@/lib/pdf";

export function HeroCtas() {
  const { scrollTo } = useScrollApi();
  const { setResumeOpen } = useUI();
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Pressable
        href="#projects"
        className={buttonStyles.primary}
        onClick={(e) => {
          e.preventDefault();
          scrollTo("projects");
        }}
      >
        View work
        <span aria-hidden="true">↓</span>
      </Pressable>
      <Pressable
        className={buttonStyles.secondary}
        onClick={() => setResumeOpen(true)}
        aria-haspopup="dialog"
        cursorLabel="CV"
      >
        View resume
      </Pressable>
      <Pressable href={person.resume} download={RESUME_FILENAME} className={buttonStyles.ghost} cursorLabel="PDF">
        Download <span aria-hidden="true">↓</span>
      </Pressable>
    </div>
  );
}
