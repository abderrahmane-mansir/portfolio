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
    "Abderrahmane Mansir is a master’s student in Information Systems and AI in Morocco working on Darija NLP, machine learning and AI software.",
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
      <section className="mx-auto w-full max-w-312 pt-24 sm:pt-28">
        <PolaroidStrip />
      </section>

      <section className="mx-auto w-full max-w-160 px-6 pt-10 pb-16 sm:px-10 sm:pt-12 sm:pb-24">
        <FadeIn delay={0.5}>
          <div className="border-foreground/5 bg-foreground/1.5 dark:bg-foreground/3 rounded-4xl border p-8 sm:p-12">
            <h1 className="text-foreground font-serif text-[1.75rem] font-medium tracking-tight sm:text-[2rem]">
              Hello! I&rsquo;m{" "}
              <span className="border-foreground/30 border-b pb-0.5">
                Abderrahmane Mansir
              </span>
              .
            </h1>
            <div className="text-foreground/75 mt-8 space-y-6 text-[17px] leading-[1.7] tracking-tight sm:text-[18px]">
              <p>
                I’m a{" "}
                <strong className="text-foreground font-semibold">
                  master’s student in Information Systems and Artificial
                  Intelligence
                </strong>{" "}
                at the Faculté Polydisciplinaire de Khouribga in Morocco.
              </p>
              <p>
                I started in multimedia and web design. Today I work on how
                people interact with AI, from booking appointments in Moroccan
                Darija to exploring breast cancer information through voice and
                chat.
              </p>
              <p>
                I’m looking for a{" "}
                <strong className="text-foreground font-semibold">
                  final-year internship (PFE)
                </strong>{" "}
                in AI/ML engineering or applied AI.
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
    </main>
  );
}
