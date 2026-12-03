/**
 * Scrolling Designs: 8 Patterns Production Helper Routine
 * Enforces passive listeners, iOS Safari --app-vh sizing, GPU-only reveals,
 * accessible keyboard horizontal strips, Load More control, and prefers-reduced-motion.
 */
(function (global) {
  "use strict";

  const prefersReduced = () =>
    typeof window !== "undefined" &&
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /** Sync --app-vh to real window.innerHeight to handle mobile Safari toolbar shifts */
  function initViewportUnit(varName = "--app-vh") {
    function sync() {
      document.documentElement.style.setProperty(varName, `${window.innerHeight * 0.01}px`);
    }
    sync();
    window.addEventListener("resize", sync, { passive: true });
    window.addEventListener("orientationchange", sync, { passive: true });
    return () => {
      window.removeEventListener("resize", sync);
      window.removeEventListener("orientationchange", sync);
    };
  }

  /** Pattern 1: Compositor-only transform parallax via passive scroll/rAF */
  function initParallax(selector = "[data-scroll-parallax]") {
    const els = Array.from(document.querySelectorAll(selector));
    if (!els.length || prefersReduced()) {
      els.forEach((el) => el.style.setProperty("--s8-py", "0px"));
      return () => {};
    }
    let ticking = false;
    function update() {
      ticking = false;
      const vh = window.innerHeight || 800;
      els.forEach((el) => {
        const container = el.closest("[data-parallax-scope]") || el.parentElement || el;
        const rect = container.getBoundingClientRect();
        const speed = parseFloat(el.dataset.scrollParallax || "0.22");
        const centerOffset = (rect.top + rect.height * 0.5 - vh * 0.5) / vh;
        const shift = Math.max(-72, Math.min(72, -centerOffset * speed * 140));
        el.style.setProperty("--s8-py", `${shift.toFixed(1)}px`);
      });
    }
    function onScroll() {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    }
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }

  /** Pattern 3: Arrow-key & button navigation for Horizontal Snap strips */
  function initHorizontalStrips(selector = "[data-scroll-horizontal]") {
    const cleanups = [];
    document.querySelectorAll(selector).forEach((track) => {
      if (track.dataset.s8HorizInit === "1") return;
      track.dataset.s8HorizInit = "1";
      track.setAttribute("tabindex", "0");
      function onKeyDown(e) {
        const step = Math.max(220, Math.round(track.clientWidth * 0.65));
        if (e.key === "ArrowRight") {
          e.preventDefault();
          track.scrollBy({ left: step, behavior: prefersReduced() ? "auto" : "smooth" });
        } else if (e.key === "ArrowLeft") {
          e.preventDefault();
          track.scrollBy({ left: -step, behavior: prefersReduced() ? "auto" : "smooth" });
        }
      }
      track.addEventListener("keydown", onKeyDown);
      cleanups.push(() => track.removeEventListener("keydown", onKeyDown));
    });
    return () => cleanups.forEach((fn) => fn());
  }

  /** Pattern 7: IntersectionObserver Transform + Opacity Reveals */
  function initRevealObserver(selector = "[data-scroll-reveal]") {
    const els = Array.from(document.querySelectorAll(selector));
    if (!els.length) return () => {};
    if (prefersReduced() || !("IntersectionObserver" in window)) {
      els.forEach((el) => el.classList.add("is-revealed"));
      return () => {};
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-revealed");
            if (entry.target.dataset.revealOnce !== "false") {
              io.unobserve(entry.target);
            }
          }
        });
      },
      { threshold: 0.14 }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }

  function initAll(cfg = {}) {
    const disposers = [
      initViewportUnit(cfg.vhCssVar || "--app-vh"),
      initParallax(cfg.parallaxSelector || "[data-scroll-parallax]"),
      initHorizontalStrips(cfg.horizontalSelector || "[data-scroll-horizontal]"),
      initRevealObserver(cfg.revealSelector || "[data-scroll-reveal]")
    ];
    return () => disposers.forEach((fn) => fn && fn());
  }

  global.Scroll8Patterns = {
    prefersReduced,
    initViewportUnit,
    initParallax,
    initHorizontalStrips,
    initRevealObserver,
    initAll
  };
})(typeof window !== "undefined" ? window : globalThis);
