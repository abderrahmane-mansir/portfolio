"use client";

import { useEffect, useRef } from "react";

export function ProjectVideo({ src }: { src: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const video = ref.current!;
    const prepare = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        if (!video.src) video.src = src;
        prepare.disconnect();
      },
      { rootMargin: "450px 0px" }
    );
    const playback = new IntersectionObserver(([entry]) => {
      if (!entry?.isIntersecting) {
        video.pause();
        return;
      }
      if (!video.src) video.src = src;
      video.muted = true;
      void video.play().catch(() => {
        /* Keep the poster if autoplay is blocked. */
      });
    });
    prepare.observe(video);
    playback.observe(video);
    return () => {
      prepare.disconnect();
      playback.disconnect();
      video.pause();
    };
  }, [src]);
  return (
    <video
      ref={ref}
      poster={src.replace(/\.mp4$/, ".webp")}
      preload="auto"
      muted
      loop
      playsInline
      className="size-full object-cover"
    />
  );
}
