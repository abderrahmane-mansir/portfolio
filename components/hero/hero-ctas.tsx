"use client";

import { ArrowRight } from "lucide-react";
import { LayoutGroup, motion } from "motion/react";
import { PageLink } from "@/components/layout/page-transition";
import type { ReactNode } from "react";

import { ContactButton } from "@/components/contact/contact-button";
import {
  GlassActionFace,
  glassActionProps,
} from "@/components/contact/glass-action-face";

const EASE = [0.22, 1, 0.36, 1] as const;

export function HeroCtas(): ReactNode {
  return (
    <LayoutGroup>
      <motion.div
        layout
        transition={{ layout: { duration: 0.55, ease: EASE } }}
        className="mt-2 flex flex-wrap items-center gap-3"
      >
        <ContactButton />

        <motion.div
          layout
          transition={{ layout: { duration: 0.55, ease: EASE } }}
        >
          <PageLink
            href="/projects"
            aria-label="View My Work"
            {...glassActionProps}
          >
            <GlassActionFace
              label="View My Work"
              icon={<ArrowRight size={17} strokeWidth={2.5} />}
            />
          </PageLink>
        </motion.div>
      </motion.div>
    </LayoutGroup>
  );
}
