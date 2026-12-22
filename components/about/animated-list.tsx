"use client";

import { ArrowUpRight, ChevronRight } from "lucide-react";
import { motion } from "motion/react";
import { useReducedMotion } from "@/lib/motion";
import { useState, type ReactNode } from "react";
import { DetailDialog } from "@/components/ui/detail-dialog";

type Entry = {
  label: string;
  title: string;
  period: string;
  logo: ReactNode;
  summary: string;
  link?: { href: string; label: string };
};

export function AnimatedList({
  heading,
  items,
}: {
  heading: string;
  items: Entry[];
}) {
  const [active, setActive] = useState(-1);
  const reduced = useReducedMotion();
  return (
    <section className="space-y-3">
      <h2 className="text-[15px] font-semibold tracking-tight">{heading}</h2>
      <div className="border-foreground/10 rounded-3xl border bg-white p-2 shadow-sm dark:bg-black">
        <ul
          aria-label={heading}
          onMouseLeave={() => setActive(-1)}
          onKeyDown={(event) => {
            if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
            const buttons = Array.from(
              event.currentTarget.querySelectorAll<HTMLButtonElement>(
                "li > button"
              )
            );
            const index = buttons.indexOf(event.target as HTMLButtonElement);
            if (index < 0) return;
            const next = buttons[index + (event.key === "ArrowDown" ? 1 : -1)];
            if (next) {
              event.preventDefault();
              next.focus();
            }
          }}
          className="relative flex flex-col gap-2"
        >
          {items.map((item, index) => (
            <motion.li
              key={`${item.title}-${index}`}
              className="border-foreground/10 relative flex h-20 items-center rounded-2xl border bg-white shadow-sm dark:bg-black"
              initial={reduced ? false : { opacity: 0, scale: 0.82, y: 12 }}
              whileInView={{ opacity: 1, scale: 1, y: 0 }}
              viewport={{ amount: 0.25 }}
              transition={
                reduced
                  ? { duration: 0 }
                  : {
                      type: "spring",
                      stiffness: 300,
                      damping: 22,
                      delay: Math.min(index, 2) * 0.05,
                    }
              }
              onMouseEnter={() => setActive(index)}
              onFocus={() => setActive(index)}
              onBlur={() => setActive(-1)}
            >
              {active === index && (
                <motion.span
                  aria-hidden
                  layoutId={heading + "-ring"}
                  transition={
                    reduced
                      ? { duration: 0 }
                      : {
                          type: "spring",
                          stiffness: 420,
                          damping: 32,
                        }
                  }
                  className="border-foreground/30 bg-foreground/5 pointer-events-none absolute inset-0 z-10 rounded-2xl border"
                />
              )}
              <DetailDialog
                title={item.label}
                className="flex h-full min-w-0 flex-1 cursor-pointer items-center gap-3 rounded-2xl px-3 text-left focus-visible:ring-2 focus-visible:ring-inset"
                trigger={
                  <>
                    <span
                      aria-hidden
                      className="bg-foreground/5 grid size-10 shrink-0 place-items-center rounded-xl"
                    >
                      {item.logo}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[15px] font-medium">
                        {item.label}
                      </span>
                      <span className="text-foreground/60 text-xs">
                        {item.period}
                      </span>
                    </span>
                    <ChevronRight
                      size={16}
                      className={`shrink-0 opacity-50 ${item.link ? "max-[360px]:hidden" : ""}`}
                    />
                  </>
                }
              >
                <div className="flex items-center gap-4">
                  <span
                    aria-hidden
                    className="bg-foreground/5 grid size-14 shrink-0 place-items-center rounded-2xl"
                  >
                    {item.logo}
                  </span>
                  <div>
                    <h3 className="font-semibold">{item.title}</h3>
                    <p className="text-foreground/60">{item.period}</p>
                  </div>
                </div>
                <p className="text-foreground/75 mt-5">{item.summary}</p>
                {item.link && (
                  <a
                    href={item.link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="focus-ring mt-5 inline-flex items-center gap-1 rounded-md font-medium underline decoration-foreground/30 underline-offset-4 hover:decoration-current"
                  >
                    {item.link.label}
                    <ArrowUpRight aria-hidden size={16} />
                  </a>
                )}
              </DetailDialog>
              {item.link && (
                <a
                  href={item.link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={item.link.label}
                  title={item.link.label}
                  className="focus-ring bg-foreground/5 hover:bg-foreground/10 mr-2 grid size-11 shrink-0 place-items-center rounded-xl transition-colors"
                >
                  <ArrowUpRight aria-hidden size={18} />
                </a>
              )}
            </motion.li>
          ))}
        </ul>
      </div>
    </section>
  );
}
