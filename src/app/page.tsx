import { Intro } from "@/components/layout/Intro";
import { GlobalAtmosphere } from "@/components/atmosphere/GlobalAtmosphere";
import { MediaProvider } from "@/components/providers/MediaContext";
import { getProjectMedia } from "@/lib/project-media";
import { Nav } from "@/components/layout/Nav";
import { RequestTrace } from "@/components/layout/RequestTrace";
import { MobileDock } from "@/components/layout/MobileDock";
import { Footer } from "@/components/layout/Footer";
import { InteractionLayer } from "@/components/interaction/InteractionLayer";
import { Hero } from "@/components/hero/Hero";
import { About } from "@/components/sections/About";
import { Proof } from "@/components/sections/Proof";
import { Skills } from "@/components/sections/Skills";
import { Projects } from "@/components/sections/Projects";
import { Api } from "@/components/sections/Api";
import { Journey } from "@/components/sections/Journey";
import { Approach } from "@/components/sections/Approach";
import { Contact } from "@/components/sections/Contact";
import { Resume } from "@/components/sections/Resume";
import { Certifications } from "@/components/sections/Certifications";

export default function Home() {
  const media = getProjectMedia();
  return (
    <MediaProvider value={media}>
      <Intro />
      <GlobalAtmosphere />
      <Nav />
      <RequestTrace />
      <main id="main">
        <Hero />
        <About />
        <Proof />
        <Skills />
        <Projects />
        <Api />
        <Journey />
        <Certifications />
        <Approach />
        <Resume />
        <Contact />
      </main>
      <Footer />
      <MobileDock />
      <InteractionLayer />
    </MediaProvider>
  );
}
