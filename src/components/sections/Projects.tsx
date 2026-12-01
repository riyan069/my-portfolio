import { sectionCopy } from "@/content/site";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { ProjectsGrid } from "./ProjectsGrid";
import { Atmosphere } from "@/components/atmosphere/Atmosphere";

export function Projects() {
  return (
    <section
      id="projects"
      aria-labelledby="projects-heading"
      className="relative isolate border-t border-line py-28 md:py-40"
    >
      <Atmosphere kind="about" />
      <div className="container-x">
        <SectionHeader
          id="projects"
          heading={sectionCopy.projects.heading}
          intro={sectionCopy.projects.intro}
          italic={["shipped", "explored."]}
        />
        <ProjectsGrid />
      </div>
    </section>
  );
}
