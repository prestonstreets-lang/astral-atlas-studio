/**
 * AtlasMotion-style Scroll World Starter Routine (AM-01 .. AM-08)
 * Clean, zero-dependency baseline (works standalone or paired with GSAP / Three.js).
 */
(function (global) {
  "use strict";

  const prefersReduced = () =>
    typeof window !== "undefined" &&
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /** AM-01: Render fixed architectural hairline column rules & square anchor dots */
  function initBackgroundGrid(selector = "#background-grid", opts = {}) {
    const canvas = typeof selector === "string" ? document.querySelector(selector) : selector;
    if (!canvas || !canvas.getContext) return () => {};
    const ctx = canvas.getContext("2d");
    const cols = opts.columns || 4;
    const rows = opts.rows || 4;
    const stroke = opts.stroke || "rgba(244, 241, 234, 0.08)";
    const nodeColor = opts.nodeColor || "rgba(244, 241, 234, 0.34)";

    function draw() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.clientWidth || window.innerWidth;
      const h = canvas.clientHeight || window.innerHeight;
      canvas.width = Math.max(1, Math.round(w * dpr));
      canvas.height = Math.max(1, Math.round(h * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      ctx.strokeStyle = stroke;
      ctx.lineWidth = 1;
      const colStep = w / cols;
      const rowStep = h / rows;

      for (let c = 1; c < cols; c++) {
        const x = Math.round(colStep * c) + 0.5;
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      for (let r = 1; r < rows; r++) {
        const y = Math.round(rowStep * r) + 0.5;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }

      ctx.fillStyle = nodeColor;
      for (let c = 1; c < cols; c++) {
        for (let r = 1; r < rows; r++) {
          ctx.fillRect(Math.round(colStep * c) - 2, Math.round(rowStep * r) - 2, 5, 5);
        }
      }
    }

    draw();
    window.addEventListener("resize", draw, { passive: true });
    return () => window.removeEventListener("resize", draw);
  }

  /** AM-02: Upgrade CTA buttons/links with vertical roll clone layers */
  function initFlippers(selector = ".is-flipper") {
    document.querySelectorAll(selector).forEach((el) => {
      if (el.dataset.amFlipInit === "1") return;
      const label = (el.textContent || "").trim();
      if (!label) return;
      el.dataset.amFlipInit = "1";
      el.setAttribute("aria-label", label);
      const track = document.createElement("span");
      track.className = "am-flip-track";
      track.setAttribute("aria-hidden", "true");

      const primary = document.createElement("span");
      primary.className = "am-flip-primary";
      primary.textContent = label;

      const clone = document.createElement("span");
      clone.className = "am-flip-clone";
      clone.textContent = label;

      track.append(primary, clone);
      el.textContent = "";
      el.appendChild(track);
    });
  }

  /** AM-03: Split text into ARIA-safe .am-char nodes + IntersectionObserver stagger */
  function initCharReveals(selector = "[data-am-chars]") {
    const reduced = prefersReduced();
    const targets = Array.from(document.querySelectorAll(selector));

    targets.forEach((el) => {
      if (el.dataset.amCharsInit === "1") return;
      const raw = (el.dataset.amText || el.textContent || "").trim();
      el.dataset.amCharsInit = "1";
      el.dataset.amText = raw;
      el.setAttribute("aria-label", raw);
      el.textContent = "";

      const words = raw.split(/\s+/);
      let idx = 0;
      words.forEach((word, wIdx) => {
        const wordSpan = document.createElement("span");
        wordSpan.style.display = "inline-block";
        wordSpan.style.whiteSpace = "nowrap";
        wordSpan.setAttribute("aria-hidden", "true");
        for (const ch of word) {
          const wrap = document.createElement("span");
          wrap.className = "am-char-wrap";
          const span = document.createElement("span");
          span.className = reduced ? "am-char" : "am-char is-pending";
          span.textContent = ch;
          span.style.transitionDelay = `${Math.min(idx * 16, 420)}ms`;
          wrap.appendChild(span);
          wordSpan.appendChild(wrap);
          idx++;
        }
        el.appendChild(wordSpan);
        if (wIdx < words.length - 1) {
          el.appendChild(document.createTextNode(" "));
        }
      });
    });

    if (reduced || !("IntersectionObserver" in window)) {
      targets.forEach((el) => el.querySelectorAll(".am-char").forEach((c) => c.classList.remove("is-pending")));
      return () => {};
    }

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.querySelectorAll(".am-char").forEach((c) => c.classList.remove("is-pending"));
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.2 }
    );
    targets.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }

  /** Replay helper for kinetic char headlines */
  function replayChars(elOrSelector) {
    const el = typeof elOrSelector === "string" ? document.querySelector(elOrSelector) : elOrSelector;
    if (!el) return;
    const chars = el.querySelectorAll(".am-char");
    chars.forEach((c) => c.classList.add("is-pending"));
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        chars.forEach((c) => c.classList.remove("is-pending"));
      });
    });
  }

  /** AM-07: Add 4 square corner anchor nodes to framing cards */
  function initCornerNodes(selector = ".am-anchor-card") {
    document.querySelectorAll(selector).forEach((card) => {
      if (card.dataset.amCorners === "1") return;
      card.dataset.amCorners = "1";
      ["tl", "tr", "bl", "br"].forEach((pos) => {
        const dot = document.createElement("span");
        dot.className = `am-corner-node ${pos}`;
        dot.setAttribute("aria-hidden", "true");
        card.appendChild(dot);
      });
    });
  }

  function initAll(cfg = {}) {
    const cleanups = [
      initBackgroundGrid(cfg.gridCanvas || "#background-grid", cfg.gridOptions),
      initCharReveals(cfg.charTargetSelector || "[data-am-chars]")
    ];
    initFlippers(cfg.flipperSelector || ".is-flipper");
    initCornerNodes(cfg.cornerCardSelector || ".am-anchor-card");
    return () => cleanups.forEach((fn) => fn && fn());
  }

  global.AtlasMotionRoutine = {
    initBackgroundGrid,
    initFlippers,
    initCharReveals,
    replayChars,
    initCornerNodes,
    initAll
  };
})(typeof window !== "undefined" ? window : globalThis);
