"use client";

import { PageTransition } from "@/components/layout/page-transition";
import { ContactConfetti } from "@/components/contact/contact-confetti";
import { ReducedMotionProvider } from "@/lib/motion";
import { SmoothScroll } from "@/components/layout/smooth-scroll";
import { ThemeProvider } from "next-themes";
import type { ReactNode } from "react";

export function Providers({ children }: { children: ReactNode }): ReactNode {
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
    >
      <ReducedMotionProvider>
        <SmoothScroll>
          <PageTransition>
            <ContactConfetti>{children}</ContactConfetti>
          </PageTransition>
        </SmoothScroll>
      </ReducedMotionProvider>
    </ThemeProvider>
  );
}
