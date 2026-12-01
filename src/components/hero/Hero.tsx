import { heroBand, person } from "@/content/site";
import { Scramble } from "@/components/interaction/Scramble";
import { Reveal } from "@/components/interaction/Reveal";
import { Atmosphere } from "@/components/atmosphere/Atmosphere";
import { StackDiagram } from "./StackDiagram";
import { PortraitCard } from "./PortraitCard";
import { HeroCtas } from "./HeroCtas";
import { HeroMotion } from "./HeroMotion";

/**
 * Hero = request + response.
 *  1. First screen: who (headline, value prop, CTAs) beside the "200 OK ·
 *     profile" response card. On phones the card sits above the name.
 *  2. The band below gives the request-lifecycle diagram its own room.
 */
export function Hero() {
  return (
    <section id="top" aria-labelledby="hero-title" className="relative isolate overflow-hidden">
      <Atmosphere kind="hero" className="bottom-auto h-[min(100%,1100px)]" />
      <HeroMotion />

      <div className="container-x grid min-h-[100svh] items-center gap-10 pt-24 pb-16 lg:grid-cols-12 lg:gap-12 lg:pt-28">
        <div data-hero-copy className="lg:col-span-7">
          <p className="mb-6 flex items-center gap-3 eyebrow">
            <span aria-hidden="true" className="h-px w-8 bg-accent" />
            <Scramble text={`GET /${person.handle} · ${person.location}`} delay={300} />
          </p>
          <h1
            id="hero-title"
            className="font-display text-[clamp(3.4rem,16.5vw,8.75rem)] leading-[0.9] tracking-[-0.025em] text-fg lg:text-[clamp(5rem,8.4vw,8.75rem)]"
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
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-balance text-muted sm:text-xl">{person.valueProp}</p>
          <div className="mt-9">
            <HeroCtas />
          </div>
        </div>

        <div
          data-hero-portrait
          className="order-first mx-auto w-full max-w-[26rem] lg:order-none lg:col-span-5 lg:mr-0"
        >
          <PortraitCard />
        </div>
      </div>

      {/* The request lifecycle, with room to breathe */}
      <div className="container-x grid items-center gap-10 pb-28 lg:grid-cols-12 lg:gap-12 lg:pb-36">
        <Reveal className="lg:col-span-5">
          <p className="flex items-center gap-3 eyebrow">
            <span className="text-accent">→</span> {heroBand.eyebrow}
          </p>
          <h2 className="mt-5 font-display text-[clamp(2.2rem,4.6vw,3.8rem)] leading-[0.98] tracking-[-0.02em] text-balance">
            {heroBand.heading.split(". ")[0]}.{" "}
            <span className="text-muted italic">{heroBand.heading.split(". ")[1]}</span>
          </h2>
          <p className="mt-5 max-w-md text-lg leading-relaxed text-muted">{heroBand.body}</p>
        </Reveal>
        <div data-hero-diagram className="lg:col-span-7">
          <StackDiagram />
        </div>
      </div>
    </section>
  );
}
