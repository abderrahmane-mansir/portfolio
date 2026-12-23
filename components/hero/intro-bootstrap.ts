// Runs before React. Nothing in the document depends on this succeeding.
export const introBootstrap = `(() => {
  try {
    // The root layout runs this once per document, including a full reload.
    if (location.pathname !== '/' || location.hash ||
        matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const root = document.documentElement;
    root.dataset.portfolioIntro = 'active';
    const stop = () => {
      const origin = document.querySelector('portfolio-orb')?.getBoundingClientRect();
      delete root.dataset.portfolioIntro;
      clearTimeout(timer);
      document.removeEventListener('click', skip, true);
      document.removeEventListener('keydown', escape);
      window.removeEventListener('pagehide', stop);
      window.removeEventListener('portfolio:intro-end', stop);
      window.dispatchEvent(new CustomEvent('portfolio:intro-dismissed', {detail: origin}));
    };
    const skip = e => { if (e.target.closest('[data-skip-intro],a')) stop(); };
    const escape = e => { if (e.key === 'Escape') stop(); };
    const timer = setTimeout(stop, 5000);
    document.addEventListener('click', skip, true);
    document.addEventListener('keydown', escape);
    window.addEventListener('pagehide', stop);
    window.addEventListener('portfolio:intro-end', stop);
  } catch {}
})();`;
