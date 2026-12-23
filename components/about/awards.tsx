"use client";

import Image from "next/image";
import { Rotate3D } from "lucide-react";
import {
  animate,
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "motion/react";
import { useRef, useState, type PointerEvent } from "react";
import styles from "./awards.module.css";

const awards = [
  {
    title: "Vibe Coding Hackathon",
    project: "AI-Powered Cancer Support Platform",
    school: "FPK",
    logo: "/logos/fpk.png",
    photo: "/about/hackathon-1.jpg",
    place: "1st place",
    metal: "gold",
  },
  {
    title: "Ethical AI Hackathon",
    project: "Cyber Security Threat Detection with AI",
    school: "ENSA Khouribga",
    logo: "/logos/ensakh.png",
    photo: "/about/hackathon-2.JPG",
    place: "3rd place",
    metal: "bronze",
  },
];

const spring = { stiffness: 240, damping: 24, mass: 0.6 };
const isBack = (angle: number) => Math.abs(Math.round(angle / 180)) % 2 === 1;

// React Bits FlipCard adapted for landscape photos and a native button.
function AwardCard({ award: a }: { award: (typeof awards)[number] }) {
  const reduced = useReducedMotion();
  const [back, setBack] = useState(false);
  const target = useRef(0);
  const grip = useRef<{
    id: number;
    x: number;
    base: number;
    dragging: boolean;
    last: number;
  } | null>(null);
  const suppressClick = useRef(false);
  const turn = useMotionValue(0);
  const tiltX = useSpring(0, spring),
    tiltY = useSpring(0, spring);
  const lift = useSpring(1, { stiffness: 320, damping: 26 });
  const x = useSpring(50, spring),
    y = useSpring(50, spring),
    sheen = useSpring(0, spring);
  const rotation = useTransform(() => turn.get() + tiltY.get());
  const transform = useMotionTemplate`perspective(1100px) scale(${lift}) rotateX(${tiltX}deg) rotateY(${rotation}deg)`;
  const glare = useMotionTemplate`radial-gradient(circle at ${x}% ${y}%,#ffffff38,transparent 70%)`;
  const spread = useTransform(
    turn,
    (t) => 0.08 + 0.92 * Math.abs(Math.cos((t * Math.PI) / 180))
  );
  function settle(to: number, velocity = 0) {
    target.current = to;
    setBack(isBack(to));
    if (reduced) turn.jump(to);
    else
      animate(turn, to, {
        type: "spring",
        stiffness: 170,
        damping: 20,
        velocity,
      });
  }
  function rest() {
    lift.set(1);
    tiltX.set(0);
    tiltY.set(0);
    sheen.set(0);
  }
  function move(e: PointerEvent<HTMLButtonElement>) {
    if (reduced) return;
    const g = grip.current;
    const r = e.currentTarget.getBoundingClientRect();
    if (g) {
      if (g.id !== e.pointerId) return;
      const dx = e.clientX - g.x;
      if (!g.dragging && Math.abs(dx) < (e.pointerType === "touch" ? 8 : 4))
        return;
      g.dragging = true;
      g.last = performance.now();
      rest();
      lift.set(1.03);
      turn.set(g.base + (180 * dx) / r.width);
    } else if (e.pointerType !== "touch") {
      const px = (e.clientX - r.left) / r.width,
        py = (e.clientY - r.top) / r.height;
      tiltX.set((0.5 - py) * 24);
      tiltY.set((px - 0.5) * 24);
      x.set(px * 100);
      y.set(py * 100);
      lift.set(1.03);
      sheen.set(1);
    }
  }
  function release(e: PointerEvent<HTMLButtonElement>, cancel = false) {
    const g = grip.current;
    if (!g || g.id !== e.pointerId) return;
    grip.current = null;
    rest();
    suppressClick.current = g.dragging || cancel;
    if (cancel || !g.dragging) {
      settle(target.current);
      return;
    }
    const velocity = performance.now() - g.last < 60 ? turn.getVelocity() : 0;
    const angle = turn.get();
    const nearest = Math.round(angle / 180);
    const snap = Math.round((angle + velocity * 0.16) / 180);
    settle(180 * Math.max(nearest - 1, Math.min(nearest + 1, snap)), velocity);
  }
  return (
    <button
      type="button"
      className={styles.card}
      data-disable-splash-cursor
      aria-label={`${a.title}, ${a.school}, ${a.place}. ${back ? "Show award details" : a.project + ". Show photo"}`}
      aria-pressed={back}
      onPointerDown={(e) => {
        if (e.button !== 0 || grip.current) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        suppressClick.current = false;
        turn.stop();
        grip.current = {
          id: e.pointerId,
          x: e.clientX,
          base: turn.get(),
          dragging: false,
          last: 0,
        };
        if (!reduced) lift.set(0.985);
      }}
      onPointerMove={move}
      onPointerLeave={() => {
        if (!grip.current) rest();
      }}
      onPointerUp={(e) => release(e)}
      onPointerCancel={(e) => release(e, true)}
      onLostPointerCapture={(e) => release(e, true)}
      onClick={(e) => {
        if (e.detail && suppressClick.current) return;
        settle(target.current + (isBack(target.current) ? -180 : 180));
      }}
    >
      <motion.span className={styles.shadow} style={{ scaleX: spread }} />
      <motion.span className={styles.rotor} style={{ transform }}>
        <span
          className={styles.face + " " + styles.details}
          data-metal={a.metal}
          aria-hidden={back}
        >
          <span className={styles.copy}>
            <span className={styles.logo}>
              <Image
                src={a.logo}
                alt={a.school}
                fill
                sizes="52px"
                className="object-contain"
              />
            </span>
            <span className={styles.place}>{a.place}</span>
            <span className="font-serif">{a.title}</span>
            <span className={styles.project}>{a.project}</span>
          </span>
          <Image
            src={`/about/${a.metal}-cup.webp`}
            alt=""
            width={480}
            height={533}
            className={styles.cup}
            unoptimized
          />
          <FlipHint />
          <motion.span
            className={styles.glare}
            style={{ background: glare, opacity: sheen }}
          />
        </span>
        <span className={styles.face + " " + styles.photo} aria-hidden={!back}>
          <Image
            src={a.photo}
            alt={a.title + " award ceremony"}
            fill
            sizes="(max-width:639px) 46vw, 272px"
            draggable={false}
            className="object-cover"
          />

          <FlipHint />
          <motion.span
            className={styles.glare}
            style={{ background: glare, opacity: sheen }}
          />
        </span>
      </motion.span>
    </button>
  );
}
function FlipHint() {
  return (
    <span className={styles.hint} aria-hidden="true">
      <Rotate3D size={16} />
      Flip
    </span>
  );
}

export function Awards() {
  return (
    <div className="grid grid-cols-2 gap-2.5 sm:gap-4">
      {awards.map((a) => (
        <AwardCard key={a.title} award={a} />
      ))}
    </div>
  );
}
