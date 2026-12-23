import { about } from "@/content/site";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Reveal } from "@/components/interaction/Reveal";
import { Impact } from "./Impact";
import { Atmosphere } from "@/components/atmosphere/Atmosphere";

export function About() {
  return (
    <section id="about" aria-labelledby="about-heading" className="relative isolate py-28 md:py-40">
      <Atmosphere kind="about" />
      <div className="container-x">
        <SectionHeader id="about" heading={about.heading} italic={["hold", "up"]} />
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-10">
          <div className="space-y-6 lg:col-span-7">
            {about.paragraphs.map((p, i) => (
              <Reveal key={i} delay={i * 0.08}>
                <p
                  data-cursor="text"
                  className="max-w-2xl text-xl leading-relaxed text-pretty text-muted first:text-fg md:text-2xl md:leading-[1.5]"
                >
                  {p}
                </p>
              </Reveal>
            ))}
          </div>

          <Reveal className="lg:col-span-5" delay={0.1}>
            <aside aria-label="Quick facts" className="rounded-2xl border border-line bg-surface lg:sticky lg:top-28">
              <div className="flex items-center justify-between border-b border-line px-5 py-3 font-mono text-[0.72rem]">
                <span className="text-subtle">
                  <span className="text-accent">200</span> · application/json
                </span>
                <span className="text-subtle">quick-facts</span>
              </div>
              <dl className="divide-y divide-line px-5 font-mono text-[0.82rem]">
                {about.facts.map((f) => (
                  <div key={f.key} className="grid grid-cols-[7.5rem_1fr] gap-4 py-3.5">
                    <dt className="text-subtle">&quot;{f.key}&quot;</dt>
                    <dd className="text-fg">{f.value}</dd>
                  </div>
                ))}
              </dl>
            </aside>
          </Reveal>
        </div>
        <Impact />
      </div>
    </section>
  );
}
