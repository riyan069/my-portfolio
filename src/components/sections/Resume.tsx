import { person, resumeSection } from "@/content/site";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Atmosphere } from "@/components/atmosphere/Atmosphere";
import { LazyResumeViewer } from "@/components/resume/LazyResumeViewer";
import { RESUME_FILENAME } from "@/lib/pdf";

export function Resume() {
  return (
    <section
      id="resume"
      aria-labelledby="resume-heading"
      className="relative isolate border-t border-line py-28 md:py-40"
    >
      <Atmosphere kind="approach" />
      <div className="container-x">
        <SectionHeader
          id="resume"
          heading={resumeSection.heading}
          intro={resumeSection.intro}
          italic={["one", "page."]}
        />
        <LazyResumeViewer variant="inline" />
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <a
            href={person.resume}
            download={RESUME_FILENAME}
            className="inline-flex h-12 items-center gap-2 rounded-full bg-accent px-6 text-[0.9375rem] font-medium text-accent-fg hover:brightness-110 active:scale-95"
          >
            Download resume <span aria-hidden="true">↓</span>
          </a>
          <a
            href="/resume"
            className="inline-flex h-12 items-center rounded-full border border-line-strong px-6 text-[0.9375rem] font-medium hover:bg-fg/[0.04] active:scale-95"
          >
            Open full-size viewer
          </a>
        </div>
      </div>
    </section>
  );
}
