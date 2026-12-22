import type { ReactNode } from "react";

import { HeroCtas } from "./hero-ctas";
import { PortfolioIntro } from "./portfolio-intro";
import "./hero.css";
import { PortraitMorph } from "./portrait-morph";
import { ThemeTechText } from "@/components/shaders/theme-tech-text";
import { PortfolioOrb } from "@/components/ui/portfolio-orb";

const PORTRAIT_SRC = "/My_Profile.webp";
const PORTRAIT_HOVER_SRC = "/My_Image.webp";

export function Hero(): ReactNode {
  return (
    <section className="relative w-full">
      <div className="relative mx-auto w-full max-w-275 px-6 pt-44 pb-24 sm:px-10 sm:pt-56 sm:pb-32">
        <PortfolioIntro />
        <div
          data-hero
          className="grid grid-cols-1 items-center gap-8 md:grid-cols-2 md:gap-8"
        >
          <div className="hero-copy flex flex-col gap-4">
            <p className="text-foreground text-[20px] leading-tight font-medium tracking-tight">
              <span className="greeting-hey">Hey</span>
              <PortfolioOrb />, I&rsquo;m Abderrahmane MANSIR
            </p>
            <h1 className="text-foreground text-[2.25rem] leading-[1.05] font-medium tracking-tight md:text-[2.5rem] lg:text-[3.65rem]">
              <noscript>AI Engineer</noscript>
              <span className="sr-only">Abderrahmane MANSIR — AI Engineer</span>
              <ThemeTechText
                text="AI Engineer"
                className="block h-[1.05em] w-[6.8em] max-w-full whitespace-nowrap"
              />
            </h1>

            <p className="text-foreground/65 max-w-[34ch] text-[22px] leading-[1.4] tracking-tight">
              Designing Workflows
              <br />
              Building Intelligent Systems
            </p>

            <HeroCtas />
          </div>

          <div className="hero-photo flex justify-stretch md:justify-end">
            <div className="border-foreground/8 bg-background relative aspect-square w-full overflow-hidden rounded-4xl border p-1.5 shadow-sm md:max-w-105">
              <div className="relative h-full w-full overflow-hidden rounded-[1.6rem]">
                <PortraitMorph
                  srcA={PORTRAIT_SRC}
                  srcB={PORTRAIT_HOVER_SRC}
                  alt="Abderrahmane MANSIR — AI Engineer portrait"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
