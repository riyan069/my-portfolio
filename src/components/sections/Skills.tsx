import { sectionCopy } from "@/content/site";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { SkillsExplorer } from "./SkillsExplorer";

export function Skills() {
  return (
    <section id="skills" aria-labelledby="skills-heading" className="relative py-28 md:py-40">
      <div className="container-x">
        <SectionHeader
          id="skills"
          heading={sectionCopy.skills.heading}
          intro={sectionCopy.skills.intro}
          italic={["layer", "by"]}
        />
        <SkillsExplorer />
      </div>
    </section>
  );
}
