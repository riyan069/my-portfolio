import { sectionCopy } from "@/content/site";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { GraphSection } from "@/components/graph/GraphSection";
import { Atmosphere } from "@/components/atmosphere/Atmosphere";

export function Skills() {
  return (
    <section id="skills" aria-labelledby="skills-heading" className="relative isolate py-28 md:py-40">
      <Atmosphere kind="stack" />
      <div className="container-x">
        <SectionHeader
          id="skills"
          heading={sectionCopy.skills.heading}
          intro={sectionCopy.skills.intro}
          italic={["layer", "by"]}
        />
        <GraphSection />
      </div>
    </section>
  );
}
