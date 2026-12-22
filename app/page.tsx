import { ContactCard } from "@/components/contact/contact-card";
import { Hero } from "@/components/hero/hero";
import { PfeAvailability } from "@/components/pfe/pfe-availability";
import { Projects } from "@/components/projects/projects";
import { ThemeAwareGradient } from "@/components/shaders/theme-aware-gradient";
import { createMetadata, siteConfig } from "@/lib/metadata";
import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = createMetadata({
  absoluteTitle: `${siteConfig.name} (${siteConfig.shortName}) — ${siteConfig.role}`,
  description: siteConfig.description,
  path: "/",
});

export default function HomePage(): ReactNode {
  return (
    <main
      id="main-content"
      className="relative isolate flex flex-1 flex-col gap-20 sm:gap-28"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-0 h-[600px] overflow-hidden opacity-70"
      >
        <ThemeAwareGradient />
      </div>
      <div className="relative z-10 flex flex-1 flex-col gap-20 sm:gap-28">
        <Hero />
        <PfeAvailability />
        <Projects withHeadline />
        <ContactCard />
      </div>
    </main>
  );
}
