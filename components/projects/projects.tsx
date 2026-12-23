import {
  HeartHandshake,
  Car,
  MessagesSquare,
  ChartNoAxesColumn,
  type LucideIcon,
} from "lucide-react";
import type { ReactNode } from "react";

import { FadeIn } from "@/components/ui/motion-primitives";
import { ThemeParticleText } from "@/components/shaders/theme-particle-text";
import { ProjectCard } from "./project-card";

export type Project = {
  id: string;
  icon: LucideIcon;
  name: string;
  problem: string;
  description: string;
  detail: string;
  outcome: string;
  stack: [string, string][];
  meta: string;
  palette: string;
  video?: string;
  link?: { url: string; label: string };
};

const PROJECTS: Project[] = [
  {
    id: "cancer-support",
    icon: HeartHandshake,
    name: "AI-Powered Cancer Support Platform",
    problem:
      "How could Moroccan women with different levels of education access clear information about breast cancer?",
    description:
      "Our team prototyped a voice and chat platform for Moroccan women with different levels of education. We focused on explaining breast cancer in clear, culturally familiar language.",
    detail:
      "I worked on AI API management. The prototype also included peer support, symptom-based urgency guidance and MRI image analysis.",
    outcome: "Our prototype won first place at the Vibe Coding Hackathon.",
    stack: [
      ["Integration", "AI API management"],
      ["Interface", "Voice and text chat"],
      ["Imaging", "MRI image analysis prototype"],
    ],
    meta: "First place · Vibe Coding Hackathon",
    palette: "from-rose-100 via-pink-200 to-orange-100 text-rose-800",
  },
  {
    id: "driving-simulation",
    icon: Car,
    name: "Self-Driving Car AI Simulation",
    problem:
      "How could a simulated car learn to steer from examples of human driving?",
    description: "I connected a PyTorch model to a 3D driving simulator.",
    detail:
      "I logged driving examples to CSV and used supervised learning to teach the model to imitate the driver’s W, A, S and D key presses.",
    outcome:
      "The simulator could predict the next driving action in real time from the car’s position and heading.",
    stack: [
      ["Model", "PyTorch · supervised behavior cloning"],
      ["Training data", "CSV logs of vehicle states and controls"],
      ["Runtime", "3D simulator · WASD predictions"],
    ],
    meta: "PyTorch · Behavior cloning · 3D simulation",
    palette: "from-sky-100 via-blue-200 to-indigo-200 text-blue-900",
    video: "/projects/driving-preview.mp4",
    link: {
      url: "https://github.com/abderrahmane-mansir/3D_Self_Drive_Car",
      label: "View code on GitHub",
    },
  },
  {
    id: "mojib",
    icon: MessagesSquare,
    name: "Mojib · Neora AI",
    problem:
      "How could a booking assistant interpret everyday Moroccan Darija when customers message a business on WhatsApp?",
    description:
      "I contributed to Mojib, an assistant for small and medium-sized businesses that manage appointments and calendars through WhatsApp.",
    detail:
      "I built a Darija–English dataset for retrieval-augmented generation and evaluated the assistant across 1,000 test cases.",
    outcome:
      "The assistant achieved 92% response accuracy on that evaluation set.",
    stack: [
      ["Channel", "WhatsApp"],
      ["Language data", "Moroccan Darija–English mappings"],
      ["Retrieval", "Retrieval-augmented generation (RAG)"],
      ["Evaluation", "1,000 response test cases"],
    ],
    meta: "AI Software Developer · Nov 2025 – Apr 2026",
    palette: "from-teal-100 via-emerald-200 to-lime-100 text-emerald-900",
    video: "/projects/mojib-preview.mp4",
    link: { url: "https://mojib.online/", label: "Visit Mojib" },
  },
  {
    id: "emotion-tracker",
    icon: ChartNoAxesColumn,
    name: "NLP Emotion Tracker",
    problem:
      "How could someone explore the emotions expressed across many social posts without reading every post individually?",
    description:
      "I built an application that analyzes written text with machine learning and displays the results on a dashboard.",
    detail:
      "The backend processes social posts and associates the text with emotion predictions for the dashboard.",
    outcome:
      "The dashboard presents the model’s estimates together so users can review the results in one place.",
    stack: [
      ["Frontend", "React, TypeScript, Vite, Tailwind CSS"],
      ["Backend", "Django, PostgreSQL"],
      ["NLP", "Hugging Face, joblib"],
      ["Data analysis", "Python, NumPy, pandas"],
    ],
    meta: "NLP · Social media dashboard",
    palette: "from-violet-100 via-purple-200 to-fuchsia-100 text-purple-900",
    link: {
      url: "https://github.com/abderrahmane-mansir/NLP_Emotion_Tracker",
      label: "View code on GitHub",
    },
  },
];

export type ProjectsProps = {
  withHeadline?: boolean;
};

export function Projects({ withHeadline = false }: ProjectsProps): ReactNode {
  return (
    <section className="relative w-full">
      <div className="mx-auto w-full max-w-275 px-6 sm:px-10">
        {withHeadline ? (
          <FadeIn className="flex flex-col items-center gap-5 pt-12 pb-10 text-center sm:pt-20 sm:pb-14">
            <h2
              aria-label="My Projects"
              className="text-foreground w-full max-w-[52rem]"
            >
              <ThemeParticleText
                text="My Projects"
                className="project-heading-particles"
                style={{ height: "clamp(9rem, 18vw, 13rem)" }}
              />
            </h2>
            <p className="text-foreground/65 max-w-[33ch] text-[18px] leading-[1.45] tracking-tight sm:text-[20px]">
              Selected work in applied AI and machine learning.
            </p>
          </FadeIn>
        ) : null}

        <div className="grid gap-6 md:grid-cols-2 md:gap-7">
          {PROJECTS.map((project, index) => {
            const { icon: Icon, ...cardProject } = project;

            return (
              <FadeIn
                key={project.id}
                delay={Math.min(index * 0.06, 0.3)}
                className="min-w-0"
              >
                <ProjectCard
                  project={cardProject}
                  icon={
                    <Icon
                      strokeWidth={1.3}
                      className="size-full"
                      aria-hidden="true"
                    />
                  }
                />
              </FadeIn>
            );
          })}
        </div>
      </div>
    </section>
  );
}
