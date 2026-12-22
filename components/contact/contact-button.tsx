"use client";

import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, Check, Copy, Mail } from "lucide-react";
import { useContactConfetti } from "./contact-confetti";
import { GlassActionFace, glassActionProps } from "./glass-action-face";
import { useState } from "react";
import type { ReactNode } from "react";

const EMAIL = "mansir.0.abderrahmane@gmail.com";
const EASE = [0.22, 1, 0.36, 1] as const;

export function ContactButton({
  mailto,
  glass = false,
}: {
  mailto?: string;
  glass?: boolean;
}): ReactNode {
  const celebrate = useContactConfetti();
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleCopy = async (): Promise<void> => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = EMAIL;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand("copy");
        setCopied(true);
        window.setTimeout(() => setCopied(false), 1600);
      } catch {}
      document.body.removeChild(ta);
    }
  };

  const shared = {
    layout: true,
    onHoverStart: () => setOpen(true),
    onHoverEnd: () => setOpen(false),
    onFocus: () => setOpen(true),
    onBlur: () => setOpen(false),
    transition: { layout: { duration: 0.55, ease: EASE } },
    ...(glass
      ? {
          ...glassActionProps,
          "data-email-open": open,
          className:
            glassActionProps.className +
            " cursor-pointer data-[email-open=true]:pr-12 data-[email-open=true]:pl-3 data-[email-open=true]:text-[length:min(12px,calc((100cqw_-_62px)/17))]",
        }
      : {
          style: { borderRadius: 12 },
          className:
            "focus-ring bg-foreground text-background relative inline-flex h-11 cursor-pointer items-center justify-center px-5 text-sm font-medium",
        }),
  };
  const label = mailto ? "Get in touch" : "Contact";
  const Icon = open ? (mailto ? ArrowUpRight : copied ? Check : Copy) : Mail;
  const content = glass ? (
    <GlassActionFace
      label={open ? EMAIL : label}
      merged={open}
      icon={<Icon size={17} strokeWidth={2.5} />}
    />
  ) : (
    <motion.span
      layout="position"
      className="relative inline-flex items-center"
    >
      <AnimatePresence initial={false} mode="popLayout">
        {open ? (
          <motion.span
            key="email"
            layout="position"
            initial={{ opacity: 0, filter: "blur(8px)" }}
            animate={{ opacity: 1, filter: "blur(0px)" }}
            exit={{ opacity: 0, filter: "blur(8px)" }}
            transition={{ duration: 0.35, ease: EASE }}
            className="inline-flex items-center gap-2 whitespace-nowrap"
          >
            <span className="relative inline-flex h-4 w-4 shrink-0 items-center justify-center">
              <AnimatePresence initial={false} mode="wait">
                {mailto ? (
                  <ArrowUpRight className="h-4 w-4" aria-hidden />
                ) : copied ? (
                  <motion.span
                    key="check"
                    initial={{ scale: 0.5, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.5, opacity: 0 }}
                    transition={{ duration: 0.2, ease: EASE }}
                    className="inline-flex"
                  >
                    <Check className="h-4 w-4" aria-hidden="true" />
                  </motion.span>
                ) : (
                  <motion.span
                    key="copy"
                    initial={{ scale: 0.5, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.5, opacity: 0 }}
                    transition={{ duration: 0.2, ease: EASE }}
                    className="inline-flex"
                  >
                    <Copy className="h-4 w-4" aria-hidden="true" />
                  </motion.span>
                )}
              </AnimatePresence>
            </span>
            <span className="tabular-nums">{EMAIL}</span>
          </motion.span>
        ) : (
          <motion.span
            key="contact"
            layout="position"
            initial={{ opacity: 0, filter: "blur(8px)" }}
            animate={{ opacity: 1, filter: "blur(0px)" }}
            exit={{ opacity: 0, filter: "blur(8px)" }}
            transition={{ duration: 0.35, ease: EASE }}
            className="inline-flex items-center gap-2 whitespace-nowrap"
          >
            <Mail className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{label}</span>
          </motion.span>
        )}
      </AnimatePresence>
    </motion.span>
  );
  if (mailto) {
    return (
      <motion.a
        {...shared}
        href={mailto}
        aria-label={open ? `Email ${EMAIL}` : label}
        onClick={(event) => celebrate(event.currentTarget)}
      >
        {content}
      </motion.a>
    );
  }
  return (
    <motion.button
      {...shared}
      type="button"
      onClick={(event) => {
        void handleCopy();
        celebrate(event.currentTarget);
      }}
      aria-label={
        copied
          ? "Email copied"
          : open
            ? `Copy ${EMAIL}`
            : "Contact — show email"
      }
    >
      {content}
    </motion.button>
  );
}
