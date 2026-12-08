import { ContactCard } from "@/components/contact/contact-card";
import { Projects } from "@/components/projects/projects";
import { ThemeParticleText } from "@/components/shaders/theme-particle-text";
import { ThemeStringLights } from "@/components/shaders/theme-string-lights";
import { FadeIn } from "@/components/ui/motion-primitives";
import { createMetadata } from "@/lib/metadata";
import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = createMetadata({
  title: "Projects",
  description:
    "Selected AI engineering projects, agentic workflows, and intelligent systems built by Abderrahmane MANSIR (MANSIR).",
  path: "/projects",
});

export default function ProjectsPage(): ReactNode {
  return (
    <main id="main-content" className="flex flex-1 flex-col">
      <section className="relative w-full overflow-x-clip">
        <div className="absolute inset-x-0 top-0 z-0 h-[320px] sm:h-[460px] lg:h-[540px]">
          <ThemeStringLights />
        </div>
        <div className="pointer-events-none relative z-10 mx-auto w-full max-w-275 px-6 pt-48 pb-16 sm:px-10 sm:pt-80 sm:pb-20 lg:pt-100">
          <FadeIn className="flex flex-col items-center gap-5 text-center">
            <h1
              aria-label="My recent work"
              className="pointer-events-auto text-foreground w-full max-w-[52rem]"
            >
              <ThemeParticleText
                text="My recent work"
                className="project-heading-particles"
                style={{ height: "clamp(8rem, 16vw, 12.5rem)" }}
              />
            </h1>
            <p className="pointer-events-auto max-w-[33ch] text-[20px] leading-[1.4] tracking-tight text-foreground/65 sm:text-[22px]">
              Experiments, collaborations, and projects I&rsquo;m especially proud to have shipped.
            </p>
          </FadeIn>
        </div>
      </section>
      <Projects />
      <ContactCard />
      <div className="h-12 sm:h-16" />
    </main>
  );
}
