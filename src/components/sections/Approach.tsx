import { principles, sectionCopy } from "@/content/site";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Reveal } from "@/components/interaction/Reveal";
import { Spotlight } from "@/components/interaction/Spotlight";
import { SkillChip } from "@/components/ui/SkillChip";
import { cn } from "@/lib/cn";
import { Atmosphere } from "@/components/atmosphere/Atmosphere";

export function Approach() {
  return (
    <section id="approach" aria-labelledby="approach-heading" className="relative isolate py-28 md:py-40">
      <Atmosphere kind="approach" />
      <div className="container-x">
        <SectionHeader
          id="approach"
          heading={sectionCopy.approach.heading}
          intro={sectionCopy.approach.intro}
          italic={["engineer."]}
        />
        <ul className="grid grid-cols-1 gap-4 md:grid-cols-6">
          {principles.map((p, i) => (
            <Reveal
              as="li"
              key={p.id}
              delay={(i % 3) * 0.07}
              className={cn("min-w-0", i < 2 ? "md:col-span-3" : "md:col-span-2")}
            >
              <Spotlight className="flex h-full flex-col rounded-2xl border border-line bg-surface p-6 transition-colors duration-500 hover:border-line-strong sm:p-7">
                <code className="block [scrollbar-width:none] overflow-x-auto rounded-md border border-line bg-bg-elev px-3 py-2 font-mono text-[0.72rem] whitespace-nowrap text-subtle">
                  <span className="text-accent">$</span> {p.signature}
                </code>
                <h3 className="mt-7 font-display text-[2rem] leading-[1.02] tracking-tight">{p.title}</h3>
                <p className="mt-3 leading-relaxed text-pretty text-muted">{p.body}</p>
                <div className="mt-auto flex flex-wrap items-center gap-1.5 pt-6">
                  {p.tags.map((t) => (
                    <SkillChip key={t} label={t} />
                  ))}
                  {p.link && (
                    <a
                      href={p.link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="relative z-[1] ml-auto inline-flex min-h-10 items-center gap-1 font-mono text-[0.72rem] text-accent hover:underline"
                    >
                      {p.link.label} <span aria-hidden="true">↗</span>
                    </a>
                  )}
                </div>
              </Spotlight>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
