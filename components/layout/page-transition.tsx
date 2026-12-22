"use client";

import { createLiquidWipe } from "@/components/shaders/liquid-wipe";
import { useReducedMotion } from "@/lib/motion";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  createContext,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  type ReactNode,
} from "react";

type Navigate = (href: string, link: HTMLAnchorElement) => boolean;
const Navigation = createContext<Navigate | null>(null);

// Prefetch on actual intent, including touch and keyboard. Next deduplicates
// the route request, and import() shares the Projects page's Three module.
export function useRouteIntent(href: string) {
  const router = useRouter();
  const pathname = usePathname();
  return () => {
    if (href === pathname) return;
    router.prefetch(href);
    if (href === "/projects") {
      void import("@/components/shaders/string-lights").catch(() => {
        // A speculative request must not interfere with normal routing.
      });
    }
  };
}

export function PageLink({
  href,
  children,
  ...attributes
}: {
  href: string;
  className: string;
  children: ReactNode;
  "aria-current"?: "page" | undefined;
  "aria-label"?: string;
  "data-glass-host"?: string;
  "data-glass-tempo"?: string;
}) {
  const navigate = useContext(Navigation);
  const prepare = useRouteIntent(href);
  const link = useRef<HTMLAnchorElement>(null);
  return (
    <Link
      ref={link}
      href={href}
      prefetch={false}
      onPointerEnter={prepare}
      onPointerDown={prepare}
      onFocus={prepare}
      {...attributes}
      onNavigate={(event) => {
        prepare();
        if (link.current && navigate?.(href, link.current))
          event.preventDefault();
      }}
    >
      {children}
    </Link>
  );
}

export function PageTransition({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const reduced = useReducedMotion();
  const canvas = useRef<HTMLCanvasElement>(null);
  const wipe = useRef<ReturnType<typeof createLiquidWipe>>(null);
  const busy = useRef(false);
  const committed = useRef<(() => void) | null>(null);

  useLayoutEffect(() => {
    committed.current?.();
  }, [pathname]);

  useEffect(
    () => () => {
      committed.current?.();
      wipe.current?.dispose();
      wipe.current = null;
    },
    []
  );

  const navigate: Navigate = (href, link) => {
    if (busy.current) return true;
    const layer = canvas.current;
    if (reduced || !layer || pathname === href) return false;
    const effect = (wipe.current ??= createLiquidWipe(layer));
    if (!effect) return false;

    const box = link.getBoundingClientRect();
    const x = (box.left + box.width / 2) / window.innerWidth;
    const y = (box.top + box.height / 2) / window.innerHeight;
    const dark = document.documentElement.classList.contains("dark");
    busy.current = true;
    layer.hidden = false;

    const run = async () => {
      await effect.animate(false, x, y, dark);
      if (!link.isConnected || !layer.isConnected) return;
      // Release the overlay even if the navigation is cancelled.
      await new Promise<void>((resolve) => {
        const timeout = window.setTimeout(resolve, 3000);
        committed.current = () => {
          window.clearTimeout(timeout);
          resolve();
        };
        router.push(href);
      });
      await effect.animate(true, x, y, dark);
    };

    void run().finally(() => {
      committed.current = null;
      layer.hidden = true;
      busy.current = false;
    });
    return true;
  };

  return (
    <Navigation.Provider value={navigate}>
      {children}
      <canvas
        ref={canvas}
        hidden
        aria-hidden="true"
        className="fixed inset-0 z-[10000] h-full w-full"
      />
    </Navigation.Provider>
  );
}
