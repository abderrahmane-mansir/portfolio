import { createElement } from "react";

export function PortfolioOrb() {
  return (
    <span className="greeting-orb" aria-hidden="true">
      {createElement("portfolio-orb")}
    </span>
  );
}
