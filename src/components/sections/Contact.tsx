import { availability, contact, person, sections } from "@/content/site";

const HOP = String(sections.findIndex((s) => s.id === "contact") + 1).padStart(2, "0");
import { Scramble } from "@/components/interaction/Scramble";
import { SplitText } from "@/components/interaction/SplitText";
import { Reveal } from "@/components/interaction/Reveal";
import { Pressable } from "@/components/interaction/Pressable";
import { buttonStyles } from "@/lib/button-styles";
import { CopyEmail } from "./CopyEmail";
import { ContactForm } from "./ContactForm";
import { Atmosphere } from "@/components/atmosphere/Atmosphere";

export function Contact() {
  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="relative isolate overflow-hidden border-t border-line py-28 md:py-40"
    >
      <Atmosphere kind="contact" />
      <div className="container-x">
        <p className="flex items-center gap-3 eyebrow">
          <span className="text-accent">{HOP}</span>
          <span aria-hidden="true" className="h-px w-8 bg-line-strong" />
          <Scramble text="/contact · response" />
        </p>
        <p className="mt-8 font-mono text-sm text-accent">
          ← HTTP/2 <Scramble text={contact.status} delay={200} />
        </p>
        <SplitText
          as="h2"
          id="contact-heading"
          text={contact.heading}
          italic={["holds", "up."]}
          className="mt-4 max-w-5xl font-display text-[clamp(2.75rem,8vw,7rem)] leading-[0.92] tracking-[-0.025em]"
        />

        <div className="mt-16 grid gap-14 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-6">
            <Reveal>
              <p className="max-w-lg text-lg leading-relaxed text-muted">
                {availability.open ? contact.bodyOpen : contact.body}
              </p>
            </Reveal>
            <Reveal className="mt-10" delay={0.08}>
              <CopyEmail />
            </Reveal>
            <Reveal className="mt-10 flex flex-wrap gap-3" delay={0.14}>
              <Pressable
                href={person.social.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className={buttonStyles.secondary}
              >
                LinkedIn <span aria-hidden="true">↗</span>
              </Pressable>
              <Pressable
                href={person.social.github}
                target="_blank"
                rel="noopener noreferrer"
                className={buttonStyles.secondary}
              >
                GitHub <span aria-hidden="true">↗</span>
              </Pressable>
              <Pressable href={person.resume} download className={buttonStyles.ghost}>
                Resume (PDF) <span aria-hidden="true">↓</span>
              </Pressable>
            </Reveal>
          </div>
          <Reveal className="lg:col-span-6" delay={0.1}>
            <p className="mb-4 text-sm text-subtle">{contact.formIntro}</p>
            <ContactForm />
          </Reveal>
        </div>
      </div>
    </section>
  );
}
