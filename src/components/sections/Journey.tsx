import { sectionCopy, timeline } from "@/content/site";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Reveal } from "@/components/interaction/Reveal";
import { TimelineLine } from "./TimelineLine";
import { cn } from "@/lib/cn";
import { Atmosphere } from "@/components/atmosphere/Atmosphere";

export function Journey() {
  return (
    <section
      id="journey"
      aria-labelledby="journey-heading"
      className="cv-auto relative isolate border-t border-line bg-bg-elev/35 py-28 md:py-40"
    >
      <Atmosphere kind="journey" />
      <div className="container-x">
        <SectionHeader id="journey" heading={sectionCopy.journey.heading} italic={["learning", "building."]} />
        <div className="relative">
          <TimelineLine />
          <ol className="space-y-14 md:space-y-20">
            {timeline.map((entry, i) => (
              <li
                key={`${entry.org}-${entry.period}`}
                className="relative grid gap-3 pl-10 md:grid-cols-12 md:gap-10 md:pl-0"
              >
                {/* node */}
                <span
                  aria-hidden="true"
                  className={cn(
                    "absolute top-1.5 left-[3px] size-[11px] rounded-full border-2 md:left-[calc(25%-5.5px)]",
                    i === 0
                      ? "border-accent bg-accent shadow-[0_0_0_5px_var(--accent-soft)]"
                      : "border-line-strong bg-bg-elev",
                  )}
                />
                <Reveal className="md:col-span-3 md:pr-2 md:text-right">
                  <p className="font-mono text-[0.78rem] text-fg">{entry.period}</p>
                  <p className="mt-1 font-mono text-[0.7rem] tracking-wider text-subtle uppercase">
                    {entry.kind === "work" ? "experience" : "education"}
                  </p>
                </Reveal>
                <Reveal className="md:col-span-9 md:pl-6" delay={0.06}>
                  <h3 className="font-display text-[clamp(1.8rem,3.2vw,2.6rem)] leading-[1.05] tracking-tight">
                    {entry.title}
                  </h3>
                  <p className="mt-2 text-muted">
                    {entry.org}
                    {entry.place && <span className="text-subtle"> · {entry.place}</span>}
                  </p>
                  <ul className="mt-5 max-w-3xl space-y-2.5">
                    {entry.points.map((pt) => (
                      <li key={pt} className="flex gap-3 leading-relaxed text-pretty text-muted">
                        <span aria-hidden="true" className="mt-[0.7em] h-px w-3 shrink-0 bg-line-strong" />
                        {pt}
                      </li>
                    ))}
                  </ul>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
