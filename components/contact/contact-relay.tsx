"use client";

import { CodeXml, Mail, SquareUserRound } from "lucide-react";
import Image from "next/image";
import { useState, type CSSProperties } from "react";
import styles from "./contact-relay.module.css";

// Adapted from React Bits' AgentRelay. Keep the SVG endpoints aligned with
// the centers of the links even when the wire column gets narrower.
const segments = [0.36, 0.22, 0.11, 0.04];
const height = 56;
const gap = 12;
const channels = [
  {
    name: "Gmail",
    task: "Email me",
    tint: "#ea4335",
    logo: "/logos/gmail.svg",
    hub: Mail,
  },
  {
    name: "LinkedIn",
    task: "Connect",
    tint: "#007ebb",
    logo: "/logos/linkedin.svg",
    hub: SquareUserRound,
  },
  {
    name: "GitHub",
    task: "View code",
    tint: "light-dark(#000, #fff)",
    logo: "/logos/github.svg",
    hub: CodeXml,
  },
] as const;

const total = channels.length * (height + gap) - gap;
function wire(index: number) {
  const y = index * (height + gap) + height / 2;
  return `M0 ${total / 2} C68 ${total / 2} 52 ${y} 120 ${y}`;
}

export function ContactRelay({
  email,
  github,
}: {
  email: string;
  github: string;
}) {
  const links = {
    Gmail: `mailto:${email}`,
    LinkedIn: "https://www.linkedin.com/in/abderrahmane-mansir",
    GitHub: github,
  };
  const [selected, setSelected] = useState<number | null>(null);
  const active = selected ?? 0;
  const { hub: Hub, tint: activeTint } = channels[active] ?? channels[0];
  const path = wire(active);

  return (
    <nav
      aria-label="Contact links"
      className={styles.relay}
      style={{ "--tint": activeTint } as CSSProperties}
    >
      <div className={styles.source} aria-hidden="true">
        <Hub key={selected} size={26} />
      </div>
      <svg
        className={styles.wires}
        viewBox={`0 0 120 ${total}`}
        height={total}
        preserveAspectRatio="none"
        aria-hidden="true"
        fill="none"
      >
        {channels.map(({ name }, i) => (
          <path
            key={name}
            d={wire(i)}
            stroke="currentColor"
            opacity=".14"
            strokeWidth="1.4"
          />
        ))}
        <g key={selected} stroke="var(--tint)" strokeLinecap="round">
          <path d={path} opacity=".82" strokeWidth="1.6" />
          {segments.map((length, i) => (
            <path
              className={styles.pulse}
              key={length}
              d={path}
              pathLength="1"
              stroke={i === 3 ? "white" : undefined}
              strokeOpacity={i === 3 ? 0.9 : 0.34 + i * 0.25}
              strokeWidth={4 - i * 0.62}
              strokeDasharray={`${length} 2`}
              style={{ "--length": length } as CSSProperties}
              opacity="0"
            />
          ))}
        </g>
      </svg>
      <div className={styles.list} style={{ gap }}>
        {channels.map(({ name, logo, task, tint }, i) => (
          <a
            key={name}
            href={links[name]}
            target={name === "Gmail" ? undefined : "_blank"}
            rel={name === "Gmail" ? undefined : "noopener noreferrer"}
            className={`focus-ring ${styles.option}`}
            style={{ "--tint": tint, height } as CSSProperties}
            data-active={active === i}
            onPointerEnter={() => setSelected(i)}
            onFocus={() => setSelected(i)}
          >
            <span className={styles.mark} aria-hidden="true">
              <Image
                src={logo}
                alt=""
                width={24}
                height={24}
                className={name === "GitHub" ? "dark:invert" : undefined}
              />
            </span>
            <span>
              {name}
              <span className={styles.task}>{task}</span>
            </span>
            <span className={styles.indicator} aria-hidden="true" />
          </a>
        ))}
      </div>
    </nav>
  );
}
