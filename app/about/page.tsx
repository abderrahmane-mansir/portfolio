import { Education } from "@/components/about/education";
import { Experience } from "@/components/about/experience";
import { PolaroidStrip } from "@/components/about/polaroid-strip";
import { Skills } from "@/components/about/skills";
import { Stack } from "@/components/about/stack";
import { ContactCard } from "@/components/contact/contact-card";
import { FadeIn } from "@/components/ui/motion-primitives";
import { createMetadata } from "@/lib/metadata";
import { getProfilePageJsonLd } from "@/lib/structured-data";
import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = createMetadata({
  title: "About",
  description:
    "About Abderrahmane MANSIR (MANSIR) — AI Engineer designing reliable workflows, agentic systems, and applied AI software.",
  path: "/about",
});

export default function AboutPage(): ReactNode {
  return (
    <main id="main-content" className="flex flex-1 flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(getProfilePageJsonLd()),
        }}
      />
      <section className="mx-auto w-full max-w-312 pt-40 sm:pt-56">
        <PolaroidStrip />
      </section>

      <section className="mx-auto w-full max-w-160 px-6 pt-20 pb-16 sm:px-10 sm:pt-28 sm:pb-24">
        <FadeIn delay={0.5}>
          <div className="rounded-4xl border border-foreground/5 bg-foreground/1.5 p-8 sm:p-12 dark:bg-foreground/3">
            <h1 className="font-serif text-[1.75rem] font-medium tracking-tight text-foreground sm:text-[2rem]">
              Hello! I&rsquo;m{" "}
              <span className="border-b border-foreground/30 pb-0.5">
                Abderrahmane Mansir
              </span>
              .
            </h1>
            <div className="mt-8 space-y-6 text-[17px] leading-[1.7] tracking-tight text-foreground/75 sm:text-[18px]">
              <p>
                I&rsquo;m an{" "}
                <strong className="font-semibold text-foreground">
                  AI Engineer
                </strong>{" "}
                focused on{" "}
                <strong className="font-semibold text-foreground">
                  designing reliable workflows
                </strong>{" "}
                and{" "}
                <strong className="font-semibold text-foreground">
                  building intelligent systems
                </strong>
                . I bridge applied machine learning, agentic orchestration, and
                clean product engineering to turn complex model capabilities
                into dependable tools.
              </p>
              <p>
                My work centers on how models reason, retrieve context, and
                interact with real software environments. Rather than treating
                AI as a black box, I focus on{" "}
                <strong className="font-semibold text-foreground">
                  structured pipelines, evaluation, and observability
                </strong>{" "}
                so systems stay predictable in production.
              </p>
              <p>
                From multi-step agent architectures and retrieval pipelines to
                interactive web interfaces, I enjoy building end-to-end systems
                that feel fast, transparent, and genuinely useful.
              </p>
            </div>
          </div>
        </FadeIn>
      </section>

      <section className="mx-auto w-full max-w-[40rem] px-6 pb-20 sm:px-10 sm:pb-28">
        <FadeIn delay={0.1}>
          <div className="flex flex-col gap-10">
            <Experience />
            <Education />
            <Skills />
            <Stack />
          </div>
        </FadeIn>
      </section>

      <ContactCard />
      <div className="h-12 sm:h-16" />
    </main>
  );
}
