import type { ReactNode } from "react";

import { ContactCardCtas } from "./contact-card-ctas";
import { ContactShards } from "./contact-shards";
import { ContactRelay } from "./contact-relay";
import { FadeIn } from "@/components/ui/motion-primitives";
import { siteConfig } from "@/lib/metadata";

export function ContactCard(): ReactNode {
  return (
    <section className="mx-auto my-12 w-full max-w-275 px-6 sm:my-20 sm:px-10">
      <FadeIn>
        <div className="relative w-full overflow-hidden rounded-4xl border border-foreground/8 bg-background p-1.5 shadow-sm">
          <div className="relative w-full overflow-hidden rounded-[1.6rem]">
            <div className="relative grid gap-8 p-6 sm:gap-10 sm:p-7 md:grid-cols-[1.2fr_1fr] md:items-stretch md:gap-6 md:p-6">
              <div className="flex flex-col gap-5">
                <h2 className="font-serif text-[2.25rem] font-medium leading-[1.05] tracking-tight text-foreground sm:text-[2.75rem] lg:text-[3.25rem]">
                  Let&rsquo;s connect
                </h2>
                <p className="max-w-[29ch] text-[18px] leading-[1.4] tracking-tight text-foreground/65 sm:text-[22px] mb-6">
                  I&rsquo;m always open to discussing new projects, creative
                  ideas, or opportunities to collaborate. Just reach out!
                </p>
                <ContactCardCtas />
              </div>

              <div className="border-foreground/8 relative isolate flex min-w-0 overflow-hidden flex-col gap-5 rounded-[1.1rem] border bg-background px-3 pt-5 pb-3 sm:px-5 sm:pt-6 sm:pb-4">
                <ContactShards />
                <ContactRelay
                  email={siteConfig.email}
                  github={siteConfig.sameAs[0]}
                />
                <small className="text-foreground/80 bg-background/45 self-end rounded-full px-2 py-0.5 backdrop-blur-md text-right text-[11px] leading-4 tracking-tight">
                  &copy; 2026 Abderrahmane Mansir
                </small>
              </div>
            </div>
          </div>
        </div>
      </FadeIn>
    </section>
  );
}
