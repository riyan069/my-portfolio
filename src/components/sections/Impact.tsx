import { impact } from "@/content/site";
import { CountUp } from "@/components/work/CountUp";
import { Reveal } from "@/components/interaction/Reveal";

/** Four figures, each traceable to a public page or repository. */
export function Impact() {
  return (
    <dl className="mt-20 grid grid-cols-2 gap-x-6 gap-y-12 md:mt-28 lg:grid-cols-4">
      {impact.map((x, i) => (
        <Reveal
          key={x.label}
          delay={i * 0.07}
          className="flex flex-col-reverse justify-end border-t border-line-strong pt-5"
        >
          <dt className="mt-3 max-w-[16rem] leading-snug text-pretty text-muted">{x.label}</dt>
          <dd className="font-display text-[clamp(2.8rem,6.5vw,5.5rem)] leading-none tracking-[-0.02em]">
            <CountUp value={x.value} />
          </dd>
        </Reveal>
      ))}
    </dl>
  );
}
