"use client";

import { motion, useMotionValue, useSpring, useTransform } from "motion/react";
import { useRef, useState, type ReactNode } from "react";
import FlexCarousel from "./flex-carousel";

import Image from "next/image";

const PHOTOS = [
  {
    src: "/about/portrait.webp",
    title: "Studio portrait",
    alt: "Studio portrait of Abderrahmane Mansir",
    rotate: -4,
  },
  {
    src: "/about/hackathon-1.jpg",
    title: "Hackathon FPK",
    alt: "Hackathon FPK",
    rotate: -6,
  },
  {
    src: "/about/presentation.webp",
    title: "Classroom presentation",
    alt: "Presenting programming languages in a classroom",
    rotate: -8,
  },
  {
    src: "/about/hackathon-2.JPG",
    alt: "Hackathon ENSAKh",
    rotate: -5,
  },
];
type Polaroid = (typeof PHOTOS)[number];

const EASE = [0.22, 1, 0.36, 1] as const;

function PolaroidCard({
  photo,
  index,
}: {
  photo: Polaroid;
  index: number;
}): ReactNode {
  const ref = useRef<HTMLDivElement | null>(null);
  const [loaded, setLoaded] = useState(false);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 220, damping: 18, mass: 0.6 });
  const sy = useSpring(my, { stiffness: 220, damping: 18, mass: 0.6 });
  const tx = useTransform(sx, (v) => `${v}px`);
  const ty = useTransform(sy, (v) => `${v}px`);

  const handleMove = (e: React.PointerEvent<HTMLDivElement>): void => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = e.clientX - cx;
    const dy = e.clientY - cy;
    const max = 18;
    const k = 0.25;
    mx.set(Math.max(-max, Math.min(max, dx * k)));
    my.set(Math.max(-max, Math.min(max, dy * k)));
  };

  const handleLeave = (): void => {
    mx.set(0);
    my.set(0);
  };

  return (
    <motion.div
      ref={ref}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      initial={{
        opacity: 0,
        y: -120,
        filter: "blur(18px)",
        rotate: photo.rotate,
      }}
      animate={{
        opacity: 1,
        y: 0,
        filter: "blur(0px)",
        rotate: photo.rotate,
        transitionEnd: { filter: "none" },
      }}
      transition={{
        duration: 0.9,
        delay: 0.05 + index * 0.08,
        ease: EASE,
      }}
      style={{
        x: tx,
        y: ty,
        rotate: photo.rotate,
      }}
      className="relative aspect-[3/4] w-full overflow-hidden rounded-2xl border-2 border-neutral-300/40 bg-white p-1 pb-2 sm:border-4 sm:p-2 sm:pb-4 dark:border-white/15 dark:bg-neutral-900"
    >
      <div className="relative h-full overflow-hidden rounded-xl bg-neutral-200/70 dark:bg-neutral-800">
        <div
          aria-hidden="true"
          className={`absolute inset-0 bg-neutral-200/80 transition-opacity duration-500 dark:bg-neutral-800 ${
            loaded ? "pointer-events-none opacity-0" : "animate-pulse opacity-100"
          }`}
        />
        <Image
          src={photo.src}
          alt={photo.alt}
          fill
          unoptimized
          loading="lazy"
          decoding="async"
          onLoad={() => setLoaded(true)}
          className={`object-cover transition-all duration-700 ease-out ${
            loaded
              ? "scale-100 opacity-100 blur-0"
              : "scale-[1.03] opacity-0 blur-sm"
          }`}
        />
      </div>
    </motion.div>
  );
}

export function PolaroidStrip(): ReactNode {
  return (
    <FlexCarousel items={PHOTOS}>
      <div className="mx-auto grid w-full max-w-lg grid-cols-2 gap-x-3 gap-y-6 px-6 md:max-w-5xl md:grid-cols-4 md:gap-4 md:px-8">
        {PHOTOS.map((photo, i) => (
          <PolaroidCard key={photo.src} photo={photo} index={i} />
        ))}
      </div>
    </FlexCarousel>
  );
}
