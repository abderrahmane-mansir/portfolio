"use client";

import { useTheme } from "next-themes";
import { useEffect, useRef, useState } from "react";
import type ElasticMesh from "./ElasticMesh";

const title = "Open To Work";

export function PfeHeading() {
  const heading = useRef<HTMLDivElement>(null);
  const [Mesh, setMesh] = useState<typeof ElasticMesh | null>(null);
  const { resolvedTheme } = useTheme();

  useEffect(() => {
    if (!heading.current || !("IntersectionObserver" in window)) return;
    let disposed = false;
    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        near.disconnect();
        void import("./ElasticMesh")
          .then(({ default: Mesh }) => {
            if (!disposed) setMesh(() => Mesh);
          })
          .catch(() => {
            // The static text stays visible if the effect cannot load.
          });
      },
      { rootMargin: "120px 0px" }
    );
    near.observe(heading.current);
    return () => {
      disposed = true;
      near.disconnect();
    };
  }, []);

  return (
    <div className="pfe-heading" ref={heading}>
      <p>{title}</p>
      {Mesh && (
        <Mesh
          aria-hidden="true"
          text={title}
          color={resolvedTheme === "dark" ? "#ff3643" : "#0a6cff"}
          material="balloon"
          theme={resolvedTheme ?? "light"}
        />
      )}
    </div>
  );
}
