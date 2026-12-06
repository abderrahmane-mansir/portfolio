"use client";

import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import { X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";

import { useSmoothScroll } from "@/components/layout/smooth-scroll";
import type { Project } from "./projects";

export function ProjectCard({
  project,
  index,
  icon,
}: {
  project: Omit<Project, "icon">;
  index: number;
  icon: ReactNode;
}): ReactNode {
  const [isOpen, setIsOpen] = useState(false);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const layoutId = `project-card-${project.id}`;
  const smoothScroll = useSmoothScroll();

  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    const previousFocus = document.activeElement;
    smoothScroll.stop();
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    const closeOnEscape = (event: KeyboardEvent): void => {
      if (event.key === "Escape") setIsOpen(false);
    };
    window.addEventListener("keydown", closeOnEscape);

    return () => {
      document.body.style.overflow = previousOverflow;
      smoothScroll.start();
      window.removeEventListener("keydown", closeOnEscape);
      if (previousFocus instanceof HTMLElement) previousFocus.focus();
    };
  }, [isOpen, smoothScroll]);

  return (
    <>
      <motion.article
        layoutId={layoutId}
        role="button"
        tabIndex={0}
        aria-haspopup="dialog"
        aria-label={`View project: ${project.iconLabel}`}
        onClick={() => setIsOpen(true)}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            setIsOpen(true);
          }
        }}
        whileHover={{ y: -4 }}
        transition={{ duration: 0.3 }}
        className="project-card border-foreground/8 bg-background mb-6 flex cursor-pointer break-inside-avoid flex-col gap-4 rounded-3xl border p-3 sm:p-3.5 md:mb-7"
      >
        <header className="flex items-center gap-2.5 px-1 pt-2">
          <span className="border-foreground/10 bg-background inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border">
            {icon}
          </span>
          <span className="text-foreground text-sm font-medium tracking-tight">
            {project.iconLabel}
          </span>
        </header>

        <motion.div
          layoutId={`${layoutId}-image`}
          className="project-card__image ring-foreground/5 bg-foreground/5 relative w-full overflow-hidden rounded-2xl ring-1"
          style={{ aspectRatio: project.imageRatio }}
        >
          <div className="project-card__image-inner">
            <Image
              src={project.image}
              alt={project.imageAlt}
              fill
              sizes="(min-width: 1024px) 540px, (min-width: 768px) 45vw, 100vw"
              className="object-cover"
              priority={index < 2}
            />
          </div>
        </motion.div>

        <div className="flex flex-col gap-2.5 px-1 pb-1">
          <motion.h3
            layoutId={`${layoutId}-description-title`}
            className="text-foreground text-[20px] leading-[1.2] font-medium tracking-tight sm:text-[22px]"
          >
            {project.title}
          </motion.h3>
          <p className="text-foreground/65 text-[14px] leading-normal tracking-tight sm:text-[15px]">
            {project.description}
          </p>
        </div>

        <motion.p
          layoutId={`${layoutId}-meta`}
          className="text-foreground/50 px-1 pb-2 text-[12px] tracking-tight"
        >
          {project.meta}
        </motion.p>
      </motion.article>

      <AnimatePresence>
        {isOpen ? (
          <motion.div
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-8"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsOpen(false)}
          >
            <motion.div
              aria-hidden="true"
              className="bg-background/80 absolute inset-0 backdrop-blur-md"
            />
            <motion.article
              layoutId={layoutId}
              role="dialog"
              aria-modal="true"
              aria-labelledby={`${layoutId}-title`}
              data-lenis-prevent
              onClick={(event) => event.stopPropagation()}
              className="border-border bg-background relative z-10 flex max-h-[90vh] w-full max-w-3xl flex-col overflow-y-auto rounded-2xl border shadow-xl"
            >
              <button
                ref={closeButtonRef}
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close project details"
                className="focus-ring bg-background/80 text-foreground border-foreground/10 hover:bg-foreground/10 absolute top-3 right-3 z-20 inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border backdrop-blur-sm transition-colors"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>

              <motion.div
                layoutId={`${layoutId}-image`}
                className="project-card__image ring-foreground/5 bg-foreground/5 relative aspect-[16/9] w-full shrink-0 overflow-hidden ring-1"
              >
                <Image
                  src={project.image}
                  alt={project.imageAlt}
                  fill
                  sizes="(min-width: 768px) 768px, 100vw"
                  className="object-cover"
                />
              </motion.div>

              <div className="flex flex-col gap-4 p-5 sm:p-8">
                <motion.p
                  layoutId={`${layoutId}-meta`}
                  className="text-foreground/55 text-xs font-medium tracking-wide uppercase"
                >
                  {project.meta}
                </motion.p>
                <motion.h3
                  id={`${layoutId}-title`}
                  layoutId={`${layoutId}-title`}
                  className="text-foreground border-border border-b pb-4 text-xl leading-tight font-semibold tracking-tight sm:text-2xl"
                >
                  {project.iconLabel}
                </motion.h3>
                <motion.p
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 8 }}
                  layoutId={`${layoutId}-description-title`}
                  transition={{ delay: 0.15 }}
                  className="text-foreground/75 text-sm leading-relaxed sm:text-base"
                >
                  {project.title}
                </motion.p>
                <p className="text-foreground/65 text-sm leading-relaxed sm:text-base">
                  {project.description}
                </p>
              </div>
            </motion.article>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
