import { MODE_FRAMES, paintFrame, resolvePreset } from "thinking-orbs/engine";

const states = ["searching", "solving", "listening"] as const;
function chooseState() {
  try {
    const key = "mansir:last-intro-orb";
    const last = sessionStorage.getItem(key);
    const choices = states.filter((s) => s !== last);
    const state = choices[Math.floor(Math.random() * choices.length)]!;
    sessionStorage.setItem(key, state);
    return state;
  } catch {
    return states[0];
  }
}
const state = chooseState();
const root = document.documentElement;
const reduced = matchMedia("(prefers-reduced-motion: reduce)");

class PortfolioOrb extends HTMLElement {
  private canvas = document.createElement("canvas");
  private frame = 0;
  private visible = true;
  private observer = new IntersectionObserver(([entry]) => {
    this.visible = !!entry?.isIntersecting;
    this.draw();
  });
  private theme = new MutationObserver(() => this.draw());
  private large = resolvePreset(state, 64);
  private small = resolvePreset(state, 32);
  private expanded = false;

  constructor() {
    super();
    this.attachShadow({ mode: "open" }).append(this.canvas);
    this.canvas.style.cssText = "display:block;width:100%;height:100%";
  }

  connectedCallback() {
    this.expanded = !!root.dataset.portfolioIntro;
    this.canvas.width = this.canvas.height = this.expanded ? 256 : 64;
    this.visible = true;
    this.draw();
    if (this.expanded) performance.mark("portfolio:intro-start");
    this.observer.observe(this);
    this.theme.observe(root, { attributes: true, attributeFilter: ["class"] });
    reduced.addEventListener("change", this.draw);
    window.addEventListener("portfolio:intro-dismissed", this.land);
  }

  disconnectedCallback() {
    cancelAnimationFrame(this.frame);
    this.observer.disconnect();
    this.theme.disconnect();
    reduced.removeEventListener("change", this.draw);
    window.removeEventListener("portfolio:intro-dismissed", this.land);
  }

  private draw = () => {
    cancelAnimationFrame(this.frame);
    if (!this.visible || !this.isConnected) return;
    const ctx = this.canvas.getContext("2d");
    if (!ctx) return;
    const size = this.expanded ? 64 : 32;
    const { mode, speed, opts } = this.expanded ? this.large : this.small;
    const time = reduced.matches ? 0.6 : (performance.now() * speed) / 1000;
    const scale = this.canvas.width / size;
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.clearRect(0, 0, size, size);
    paintFrame(
      ctx,
      MODE_FRAMES[mode](size, time, opts),
      root.classList.contains("dark")
    );
    if (!reduced.matches) this.frame = requestAnimationFrame(this.draw);
  };

  private land = (event: Event) => {
    if (!this.expanded) return;
    const origin = (event as CustomEvent<DOMRect | undefined>).detail;
    const box = this.getBoundingClientRect();
    const settle = () => {
      this.expanded = false;
      this.canvas.width = this.canvas.height = 64;
      this.draw();
    };
    if (!origin?.width || !box.width || reduced.matches || document.hidden) {
      settle();
      return;
    }
    const x = origin.left + origin.width / 2 - box.left - box.width / 2;
    const y = origin.top + origin.height / 2 - box.top - box.height / 2;
    const flight = this.animate(
      [
        {
          transform: `translate(${x}px,${y}px) scale(${origin.width / box.width})`,
        },
        { transform: "none" },
      ],
      { duration: 420, easing: "cubic-bezier(0.22,1,0.36,1)" }
    );
    flight.onfinish = flight.oncancel = settle;
  };
}
customElements.define("portfolio-orb", PortfolioOrb);
