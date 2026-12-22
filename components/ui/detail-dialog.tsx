"use client";

import { X } from "lucide-react";
import { useRef, type ReactNode } from "react";
import { useSmoothScroll } from "@/components/layout/smooth-scroll";

export function DetailDialog({
  title,
  trigger,
  children,
  className,
}: {
  title: string;
  trigger: ReactNode;
  children: ReactNode;
  className: string;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const scroll = useSmoothScroll();
  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        className={className}
        onClick={(event) => {
          const panel = dialog.current!;
          const origin = event.currentTarget.getBoundingClientRect();
          panel.showModal();
          body.current?.scrollTo(0, 0);
          scroll.stop();
          const rect = panel.getBoundingClientRect();
          if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
            const dx =
              origin.left + origin.width / 2 - rect.left - rect.width / 2;
            const dy =
              origin.top + origin.height / 2 - rect.top - rect.height / 2;
            panel.animate(
              [
                {
                  opacity: 0,
                  transform: `translate(${dx}px,${dy}px) scale(.65)`,
                },
                { opacity: 1, transform: "none" },
              ],
              { duration: 360, easing: "cubic-bezier(.2,.9,.28,1.15)" }
            );
          }
        }}
      >
        {trigger}
      </button>
      <dialog
        ref={dialog}
        aria-label={title}
        data-lenis-prevent
        onClose={() => scroll.start()}
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
        className="border-foreground/15 text-foreground m-auto max-h-[88dvh] w-[min(38rem,92vw)] max-w-none overflow-hidden rounded-3xl border bg-white shadow-2xl backdrop:bg-black/45 backdrop:backdrop-blur-md dark:bg-black"
      >
        <div className="flex max-h-[86dvh] flex-col">
          <header className="border-border flex shrink-0 items-center justify-between gap-4 border-b p-5 sm:px-7">
            <h2 className="font-serif text-xl sm:text-2xl">
              {title}
            </h2>
            <button
              type="button"
              className="focus-ring bg-foreground/5 hover:bg-foreground/10 grid size-9 shrink-0 cursor-pointer place-items-center rounded-full"
              aria-label="Close details"
              onClick={() => dialog.current?.close()}
            >
              <X size={18} />
            </button>
          </header>
          <div
            ref={body}
            className="overflow-y-auto overscroll-contain p-5 text-sm leading-relaxed sm:p-7 sm:text-base"
          >
            {children}
          </div>
        </div>
      </dialog>
    </>
  );
}
