"use client";

import { Pressable } from "@/components/interaction/Pressable";
import { buttonStyles } from "@/lib/button-styles";
import { useScrollApi } from "@/components/providers/SmoothScroll";
import { person } from "@/content/site";

export function HeroCtas() {
  const { scrollTo } = useScrollApi();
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
      <Pressable href={person.resume} download className={buttonStyles.secondary} cursorLabel="PDF">
        Download resume
      </Pressable>
      <Pressable
        href="#contact"
        className={buttonStyles.ghost}
        onClick={(e) => {
          e.preventDefault();
          scrollTo("contact");
        }}
      >
        Contact <span aria-hidden="true">→</span>
      </Pressable>
    </div>
  );
}
