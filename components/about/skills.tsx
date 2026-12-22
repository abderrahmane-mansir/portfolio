import type { ReactNode } from "react";
import {
  BrainCircuit,
  Code2,
  Cpu,
  Database,
  Server,
  Container,
  LayoutTemplate,
  Trophy,
} from "lucide-react";
import { GlassButton } from "@/components/liquid-glass/glass-button";
import { PlushTiles } from "./plush-tiles";
import { Agents } from "./agents";
import { SkillsBackdrop } from "./skills-backdrop";

const SKILLS = [
  [
    "Natural Language Processing",
    Code2,
    "-rotate-6 -translate-y-1 max-[410px]:-translate-x-6",
  ],
  [
    "AI Engineering & LLMs",
    Cpu,
    "rotate-4 translate-y-1 max-[410px]:translate-x-5",
  ],
  ["Machine Learning & Deep Learning", BrainCircuit, "rotate-5"],
  ["Data Engineering & Analytics", Database, "-rotate-8 translate-y-1"],
  ["Backend & API Development", Server, "rotate-3 -translate-y-1"],
  ["MLOps, Cloud & DevOps", Container, "rotate-4 translate-y-1"],
  ["Frontend & Visualization", LayoutTemplate, "-rotate-6"],
] as const;

// Local provider marks from Simple Icons (https://simpleicons.org).
const CERTIFICATES = [
  {
    provider: "freeCodeCamp",
    title: "Data Analysis with Python",
    logo: "/logos/freecodecamp.svg",
    color: "#101036",
    tilt: "-rotate-6",
  },
  {
    provider: "Kaggle",
    title: "Intermediate Machine Learning",
    logo: "/logos/kaggle.svg",
    color: "#008fc9",
    tilt: "rotate-5",
  },
  {
    provider: "Cisco",
    title: "Introduction to Modern AI",
    logo: "/logos/cisco.svg",
    color: "#006799",
    tilt: "-rotate-3",
  },
  {
    provider: "Sololearn",
    title: "AI in Data Analysis",
    logo: "/logos/sololearn.svg",
    color: "#7140d6",
    tilt: "rotate-6",
  },
];

export function Skills(): ReactNode {
  return (
    <div className="flex flex-col gap-3">
      <div className="relative">
        <SkillsBackdrop />
        <h3 className="text-foreground text-[15px] font-semibold tracking-tight">
          What I do
        </h3>
        <ul
          className="flex flex-wrap items-center justify-center gap-x-3 gap-y-5 px-3 py-7"
          data-disable-splash-cursor
        >
          {SKILLS.map(([skill, Icon, pose]) => (
            <li
              key={skill}
              className={`relative focus-within:z-10 hover:z-10 ${pose}`}
            >
              <GlassButton
                tint={0}
                size="lg"
                icon={<Icon aria-hidden />}
                iconPosition="start"
                className="text-foreground! px-4! tracking-tight max-sm:gap-1.5! max-sm:px-3! max-sm:text-[13px]!"
              >
                {skill}
              </GlassButton>
            </li>
          ))}
        </ul>
      </div>
      <h3 className="mt-6 text-[15px] font-semibold tracking-tight">
        Certificates
      </h3>
      <PlushTiles>
        {CERTIFICATES.map(({ provider, title, logo, color, tilt }) => (
          <li key={provider} className="flex flex-col items-center">
            <div
              aria-hidden="true"
              className={`relative mb-1 size-30 max-w-full ${tilt}`}
            >
              <canvas
                data-logo={logo}
                data-ink={color}
                className="peer absolute inset-0 size-full touch-pan-y opacity-0 drop-shadow-md transition-opacity data-ready:opacity-100"
              />
              <div className="pointer-events-none absolute inset-3 grid place-items-center rounded-[25%] bg-[#fffbf5] shadow-md peer-data-ready:hidden">
                <span
                  className="size-2/3"
                  style={{
                    backgroundColor: color,
                    mask: `url(${logo}) center / contain no-repeat`,
                  }}
                />
              </div>
            </div>
            <p className="text-sm font-semibold tracking-tight">{provider}</p>
            <p className="text-foreground/70 mt-1 max-w-36 text-[13px] leading-snug text-balance">
              {title}
            </p>
          </li>
        ))}
      </PlushTiles>
      <Agents />
      <h3 className="mt-6 text-[15px] font-semibold tracking-tight">Awards</h3>
      <div className="border-foreground/5 bg-foreground/2 dark:bg-foreground/5 flex items-center gap-4 rounded-3xl border p-5 text-sm sm:text-[15px]">
        <Trophy
          aria-hidden="true"
          className="size-6 shrink-0 text-amber-600 dark:text-amber-400"
        />
        <div>
          <p className="font-medium">First place · Vibe Coding Hackathon</p>
          <p className="text-foreground/70">
            AI-Powered Cancer Support Platform
          </p>
        </div>
      </div>
            <div className="border-foreground/5 bg-foreground/2 dark:bg-foreground/5 flex items-center gap-4 rounded-3xl border p-5 text-sm sm:text-[15px]">
        <Trophy
          aria-hidden="true"
          className="size-6 shrink-0 text-amber-900 dark:text-amber-900"
        />
        <div>
          <p className="font-medium">Third place · Ethical AI Hackathon</p>
          <p className="text-foreground/70">
            Cyber Security Threat Detection with AI
          </p>
        </div>
      </div>
    </div>
  );
}
