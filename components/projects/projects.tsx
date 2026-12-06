import {
  ArrowRight,
  Bot,
  Cpu,
  Database,
  Layers,
  Terminal,
  Workflow,
} from "lucide-react";
import type { ComponentType, ReactNode } from "react";
import Link from "next/link";

import { FadeIn } from "@/components/ui/motion-primitives";
import { ThemeParticleText } from "@/components/shaders/theme-particle-text";
import { ProjectCard } from "./project-card";

export type Project = {
  id: string;
  icon: ComponentType<{ className?: string }>;
  iconLabel: string;
  title: string;
  description: string;
  meta: string;
  imageRatio: number;
  image: string;
  imageAlt: string;
};

const PROJECTS: Project[] = [
  {
    id: "flowgraph",
    icon: Workflow,
    iconLabel: "FlowGraph",
    title:
      "A deterministic orchestration runtime for multi-step agentic workflows with structured retries and live execution tracing.",
    description:
      "Built a graph-based execution engine that coordinates tool calls, branching logic, and human-in-the-loop checkpoints without brittle prompt chains.",
    meta: "AI Workflow Engine, 2025",
    imageRatio: 1024 / 680,
    image: "/projects/flowgraph.svg",
    imageAlt: "FlowGraph multi-step agentic workflow graph diagram",
  },
  {
    id: "contextvault",
    icon: Database,
    iconLabel: "ContextVault",
    title:
      "Hybrid semantic and lexical retrieval pipeline with chunk lineage, cross-encoder reranking, and grounded citations.",
    description:
      "Designed an ingestion and retrieval architecture combining dense embeddings with BM25 scoring to keep long-context answers verifiable.",
    meta: "Retrieval Systems, 2025",
    imageRatio: 1024 / 680,
    image: "/projects/contextvault.svg",
    imageAlt: "ContextVault hybrid retrieval pipeline interface preview",
  },
  {
    id: "evalbench",
    icon: Terminal,
    iconLabel: "EvalBench",
    title:
      "Automated evaluation harness for benchmarking prompts, tool-calling reliability, and latency across model providers.",
    description:
      "Created a regression testing suite for LLM pipelines that scores structured outputs, tracks token budgets, and catches behavior drift before release.",
    meta: "LLM Evaluation, 2024",
    imageRatio: 1024 / 680,
    image: "/projects/evalbench.svg",
    imageAlt: "EvalBench automated model benchmarking dashboard preview",
  },
  {
    id: "agentdesk",
    icon: Bot,
    iconLabel: "AgentDesk",
    title:
      "A local-first coding and research assistant with sandboxed tool execution and persistent workspace memory.",
    description:
      "Engineered a streaming task runner capable of planning file edits, running verification checks, and surfacing clear diffs for review.",
    meta: "Autonomous Agents, 2024",
    imageRatio: 1024 / 680,
    image: "/projects/agentdesk.svg",
    imageAlt: "AgentDesk local-first autonomous assistant interface preview",
  },
  {
    id: "docuparse",
    icon: Layers,
    iconLabel: "DocuParse",
    title:
      "Layout-aware document ingestion service turning multi-column PDFs and tables into schema-validated JSON.",
    description:
      "Combined vision-language extraction with deterministic post-processing so messy enterprise documents feed cleanly into downstream workflows.",
    meta: "Document AI, 2024",
    imageRatio: 1024 / 680,
    image: "/projects/docuparse.svg",
    imageAlt: "DocuParse document layout extraction pipeline diagram",
  },
  {
    id: "pulserouter",
    icon: Cpu,
    iconLabel: "PulseRouter",
    title:
      "Lightweight LLM gateway with semantic caching, automatic provider fallback, and per-workflow cost telemetry.",
    description:
      "Built a low-overhead routing layer that dispatches tasks to the right model tier based on complexity, latency targets, and budget rules.",
    meta: "Inference Infrastructure, 2025",
    imageRatio: 1024 / 680,
    image: "/projects/pulserouter.svg",
    imageAlt: "PulseRouter intelligent model routing architecture diagram",
  },
];

export type ProjectsProps = {
  withHeadline?: boolean;
  viewMoreVisible?: boolean;
};

export function Projects({
  withHeadline = false,
  viewMoreVisible = false,
}: ProjectsProps): ReactNode {
  const items = viewMoreVisible ? PROJECTS.slice(0, 4) : PROJECTS;

  return (
    <section className="relative w-full">
      <div className="mx-auto w-full max-w-275 px-6 sm:px-10">
        {withHeadline ? (
          <FadeIn className="flex flex-col items-center gap-5 pt-12 pb-10 text-center sm:pt-20 sm:pb-14">
            <h2
              aria-label="My projects"
              className="text-foreground w-full max-w-[52rem]"
            >
              <ThemeParticleText
                text="My projects"
                className="project-heading-particles"
                style={{ height: "clamp(9rem, 18vw, 13rem)" }}
              />
            </h2>
            <p className="text-foreground/65 max-w-[33ch] text-[18px] leading-[1.45] tracking-tight sm:text-[20px]">
              From workflow engines to applied AI tools, a look at the systems
              I&rsquo;m proud to have built.
            </p>
          </FadeIn>
        ) : null}

        <div className="columns-1 gap-6 md:columns-2 md:gap-7">
          {items.map((project, index) => {
            const Icon = project.icon;
            const { icon: _icon, ...cardProject } = project;

            return (
              <FadeIn
                key={project.id}
                delay={Math.min(index * 0.06, 0.3)}
                className="mb-6 break-inside-avoid md:mb-7"
              >
                <ProjectCard
                  project={cardProject}
                  index={index}
                  icon={
                    <Icon
                      className="text-foreground h-3.5 w-3.5"
                      aria-hidden="true"
                    />
                  }
                />
              </FadeIn>
            );
          })}
        </div>

        {viewMoreVisible ? (
          <div className="mt-12 flex justify-center sm:mt-16">
            <Link
              href="/projects"
              className="border-foreground/8 focus-ring group bg-background text-foreground hover:bg-foreground/5 inline-flex cursor-pointer items-center gap-2 rounded-xl border px-5 py-2.5 text-sm font-medium transition-colors"
            >
              View all projects
              <ArrowRight
                className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </Link>
          </div>
        ) : null}
      </div>
    </section>
  );
}
