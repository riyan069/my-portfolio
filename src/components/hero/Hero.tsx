import { person } from "@/content/site";
import { Scramble } from "@/components/interaction/Scramble";
import { StackDiagram } from "./StackDiagram";
import { GyroParallax } from "./GyroParallax";
import { HeroCtas } from "./HeroCtas";
import { HeroMotion } from "./HeroMotion";

export function Hero() {
  return (
    <section
      id="top"
      aria-labelledby="hero-title"
      className="relative isolate flex min-h-[100svh] items-center overflow-hidden pt-28 pb-20 lg:pt-24"
    >
      <div
        data-hero-grid
        aria-hidden="true"
        className="blueprint absolute inset-0 -z-10 [mask-image:radial-gradient(ellipse_70%_60%_at_60%_40%,#000_30%,transparent_75%)]"
      />
      <HeroMotion />
      <div className="container-x grid items-center gap-14 lg:grid-cols-12 lg:gap-10">
        <div data-hero-copy className="lg:col-span-7">
          <p className="eyebrow mb-6 flex items-center gap-3">
            <span aria-hidden="true" className="h-px w-8 bg-accent" />
            <Scramble text={`GET /${person.handle} · ${person.location}`} delay={300} />
          </p>
          <h1
            id="hero-title"
            className="font-display text-[clamp(3.4rem,16.5vw,8.75rem)] leading-[0.88] tracking-[-0.025em] text-fg"
          >
            G.M.
            <br />
            Shahariyar
            <br />
            <span className="italic">Riyan</span>
            <span className="text-accent">.</span>
          </h1>
          <p className="mt-7 font-mono text-[0.8rem] tracking-wide text-muted sm:text-sm">
            {person.title} <span className="text-subtle">—</span> {person.subtitle}
          </p>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted text-balance sm:text-xl">
            {person.valueProp}
          </p>
          <div className="mt-9">
            <HeroCtas />
          </div>
        </div>

        <div data-hero-diagram className="lg:col-span-5">
          <GyroParallax>
            <StackDiagram />
          </GyroParallax>
        </div>
      </div>

      <p
        aria-hidden="true"
        className="eyebrow absolute bottom-6 left-1/2 hidden -translate-x-1/2 items-center gap-2 md:flex"
      >
        scroll to follow the request <span className="text-accent">↓</span>
      </p>
    </section>
  );
}
