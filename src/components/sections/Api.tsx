import { sectionCopy } from "@/content/site";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { ApiConsole } from "@/components/console/ApiConsole";
import { Reveal } from "@/components/interaction/Reveal";
import { Atmosphere } from "@/components/atmosphere/Atmosphere";

export function Api() {
  return (
    <section id="api" aria-labelledby="api-heading" className="relative isolate border-t border-line py-28 md:py-40">
      <Atmosphere kind="stack" />
      <div className="container-x">
        <SectionHeader
          id="api"
          heading={sectionCopy.api.heading}
          intro={sectionCopy.api.intro}
          italic={["really", "answers."]}
        />
        <Reveal>
          <ApiConsole />
        </Reveal>
      </div>
    </section>
  );
}
