import { sections, type SectionId } from "@/content/site";
import { Scramble } from "@/components/interaction/Scramble";
import { SplitText } from "@/components/interaction/SplitText";
import { Reveal } from "@/components/interaction/Reveal";
import { cn } from "@/lib/cn";

type Props = {
  id: SectionId;
  heading: string;
  intro?: string;
  italic?: string[];
  className?: string;
};

/** "Hop" header: index + route + display heading. Keeps every section on the request's path. */
export function SectionHeader({ id, heading, intro, italic, className }: Props) {
  const i = sections.findIndex((s) => s.id === id);
  const s = sections[i];
  return (
    <header className={cn("mb-12 flex flex-col gap-6 md:mb-20", className)}>
      <p className="flex items-center gap-3 eyebrow">
        <span className="text-accent">{String(i + 1).padStart(2, "0")}</span>
        <span aria-hidden="true" className="h-px w-8 bg-line-strong" />
        <Scramble text={s.label.toLowerCase() === s.path.slice(1) ? s.path : `${s.path} · ${s.label}`} />
      </p>
      <SplitText
        as="h2"
        id={`${id}-heading`}
        text={heading}
        italic={italic}
        className="max-w-4xl font-display text-[clamp(2.35rem,6vw,5.25rem)] leading-[0.95] tracking-[-0.02em]"
      />
      {intro && (
        <Reveal delay={0.15}>
          <p className="max-w-2xl text-lg leading-relaxed text-pretty text-muted">{intro}</p>
        </Reveal>
      )}
    </header>
  );
}
