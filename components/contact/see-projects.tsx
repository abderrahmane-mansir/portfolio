"use client";

import { ArrowRight, Check, LoaderCircle } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useLayoutEffect, useRef, useState } from "react";
import { useReducedMotion } from "@/lib/motion";
import { useRouteIntent } from "@/components/layout/page-transition";

import { GlassActionFace, glassActionProps } from "./glass-action-face";

const BLUE = ["#0b3fb8", "#0a6cff", "#5aa9ff", "#d6e9ff"];
const RED = ["#850d21", "#e51c34", "#ff6565", "#ffe0da"];

// The Action Button's droplet on a real link, so opening a new tab and
// navigating without JavaScript still work.
export function SeeProjects() {
  const link = useRef<HTMLAnchorElement>(null);
  const spacer = useRef<HTMLSpanElement>(null);
  const committed = useRef<(() => void) | null>(null);
  const router = useRouter();
  const pathname = usePathname();
  const prepare = useRouteIntent("/projects");
  const reduced = useReducedMotion();
  const [state, setState] = useState<"idle" | "opening" | "ready">("idle");
  const busy = state !== "idle";
  const label =
    state === "opening"
      ? "Opening"
      : state === "ready"
        ? "Projects"
        : "See projects";
  const Icon =
    state === "opening" ? LoaderCircle : state === "ready" ? Check : ArrowRight;

  // The contact card is part of each page. Its unmount tells the wave
  // when Next has committed the destination and it can capture the new view.
  useLayoutEffect(() => () => committed.current?.(), []);

  async function openProjects(host: HTMLAnchorElement) {
    setState("opening");
    const change = () => {
      if (link.current !== host) return;
      if (pathname === "/projects") {
        window.scrollTo({ top: 0, behavior: "instant" });
        setState("idle");
        return;
      }
      setState("ready");
      return new Promise<void>((resolve) => {
        // Also release the effect if a navigation is interrupted.
        const timeout = window.setTimeout(() => {
          committed.current = null;
          setState("idle");
          resolve();
        }, 3000);
        committed.current = () => {
          window.clearTimeout(timeout);
          committed.current = null;
          resolve();
        };
        router.push("/projects");
      });
    };
    try {
      const { sweepPage, sweepFrom } =
        await import("@/components/liquid-glass/glass-sweep");
      if (link.current !== host) return;
      const dark = document.documentElement.classList.contains("dark");
      if (
        sweepPage({
          ...sweepFrom(host, "center"),
          colors: dark ? RED : BLUE,
          work: Promise.allSettled(
            spacer.current?.getAnimations().map((a) => a.finished) ?? []
          ),
          tune: { gather: 300 },
          change,
        })
      )
        return;
    } catch {
      // A failed effect must never prevent navigation.
      host.inert = false;
    }
    void change();
  }

  return (
    <Link
      ref={link}
      href="/projects"
      prefetch={false}
      onPointerEnter={prepare}
      onPointerDown={prepare}
      onFocus={prepare}
      {...glassActionProps}
      aria-label="See projects"
      aria-busy={busy}
      onNavigate={(event) => {
        prepare();
        const host = link.current;
        if (busy) return event.preventDefault();
        if (!host || reduced || !host.hasAttribute("data-glass-ready")) {
          if (pathname === "/projects") {
            event.preventDefault();
            window.scrollTo({ top: 0, behavior: "instant" });
          }
          return;
        }
        event.preventDefault();
        void openProjects(host);
      }}
    >
      <GlassActionFace
        label={label}
        icon={
          <Icon
            size={17}
            strokeWidth={2.5}
            className={state === "opening" ? "motion-safe:animate-spin" : ""}
          />
        }
        merged={busy}
        spacer={spacer}
      />
    </Link>
  );
}
