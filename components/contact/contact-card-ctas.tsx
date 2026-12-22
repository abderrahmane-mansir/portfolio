"use client";

import { LayoutGroup, motion } from "motion/react";
import type { ReactNode } from "react";

import { ContactButton } from "./contact-button";
import { SeeProjects } from "./see-projects";

const EASE = [0.22, 1, 0.36, 1] as const;

export function ContactCardCtas(): ReactNode {
  return (
    <LayoutGroup>
      <motion.div
        layout
        transition={{ layout: { duration: 0.55, ease: EASE } }}
        className="@container mt-2 flex flex-wrap items-center gap-2 sm:gap-3"
      >
        <ContactButton glass />

        <motion.div
          layout
          className="flex min-w-39 justify-center sm:min-w-42.5"
          transition={{ layout: { duration: 0.55, ease: EASE } }}
        >
          <SeeProjects />
        </motion.div>
      </motion.div>
    </LayoutGroup>
  );
}
