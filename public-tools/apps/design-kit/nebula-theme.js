/* nebula-theme.js — Live editable design tokens, dynamic prefers-reduced-motion compliance,
   lazy video loop gating, and accessible modal theme drawer (shared across design-kit, fitness, homebase) */
(function () {
  'use strict';

  var STORAGE_KEY = 'nebula_theme_v1';
  var motionQuery = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  var userToggledLoopsInSession = false;

  function isReducedMotion() {
    return !!(motionQuery && motionQuery.matches) ||
           /[?&]motion=reduce/.test(location.search) ||
           (document.body && document.body.dataset.motion === 'reduce');
  }

  var DEFAULTS = {
    cyan: '#5ee7ff',
    violet: '#8b5cf6',
    emerald: '#4df0b0',
    gold: '#f5c76a',
    glow: 1,
    loops: true,
    backdrop: 'b',
    preset: 'nebula',
    density: 'comfortable'
  };

  var PRESETS = {
    nebula:   { label: 'Nebula Lock',   cyan: '#5ee7ff', violet: '#8b5cf6', emerald: '#4df0b0', gold: '#f5c76a', glow: 1,    backdrop: 'b' },
    dusk:     { label: 'Rooftop Dusk',  cyan: '#7dd3fc', violet: '#d946ef', emerald: '#fbbf24', gold: '#ff9b6a', glow: 1.15, backdrop: 'dusk' },
    surge:    { label: 'Emerald Surge', cyan: '#38f2ff', violet: '#6366f1', emerald: '#34f5a8', gold: '#ffd166', glow: 1.35, backdrop: 'a' },
    obsidian: { label: 'Astral Gold',   cyan: '#60d6ff', violet: '#a78bfa', emerald: '#5eead4', gold: '#f7c957', glow: 0.85, backdrop: 'b' }
  };

  function loadState() {
    var s = Object.assign({}, DEFAULTS);
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (raw) Object.assign(s, JSON.parse(raw));
    } catch (_) {}
    if (isReducedMotion()) {
      s.loops = false;
    }
    return s;
  }

  function saveState(state) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (_) {}
  }

  function applyState(state) {
    var root = document.documentElement;
    root.style.setProperty('--cyan', state.cyan);
    root.style.setProperty('--violet', state.violet);
    root.style.setProperty('--emerald', state.emerald);
    root.style.setProperty('--gold', state.gold);
    root.style.setProperty('--glow-strength', String(state.glow));

    var reduced = isReducedMotion();
    var effectiveLoops = Boolean(state.loops) && (!reduced || userToggledLoopsInSession);

    if (document.body) {
      document.body.classList.remove('nebula-alt', 'nebula-dusk');
      if (state.backdrop === 'a') document.body.classList.add('nebula-alt');
      if (state.backdrop === 'dusk') document.body.classList.add('nebula-dusk');
      document.body.setAttribute('data-loops', effectiveLoops ? 'on' : 'off');
      if (reduced) document.body.dataset.motion = 'reduce';
    }

    var vids = document.querySelectorAll('video.nebula-bg-video');
    for (var i = 0; i < vids.length; i++) {
      var v = vids[i];
      if (!effectiveLoops) {
        try { v.pause(); } catch (_) {}
      } else if (v.dataset.inView === 'true' && (v.currentSrc || v.getAttribute('src'))) {
        try { v.play().catch(function () {}); } catch (_) {}
      }
    }

    var payload = Object.assign({}, state, {
      loops: effectiveLoops,
      reducedMotion: reduced
    });
    document.dispatchEvent(new CustomEvent('nebula:theme', { detail: payload }));
  }

  function buildPanelMarkup(state, idPrefix, isModal) {
    var p = idPrefix || 'nt';
    var presetBtns = Object.keys(PRESETS).map(function (k) {
      return '<button type="button" class="theme-preset-btn" data-preset="' + k + '">' + PRESETS[k].label + '</button>';
    }).join('');
    var closeBtn = isModal
      ? '<button type="button" class="btn btn-ghost" data-theme-close aria-label="Close theme customizer" style="padding:.3rem .65rem;font-size:.76rem">✕ Close</button>'
      : '';

    return '' +
      '<div style="display:flex;align-items:center;justify-content:space-between;gap:.5rem;margin-bottom:.6rem">' +
        '<div><span class="kicker" style="display:block;font-size:.72rem">Mini Universe</span>' +
        '<strong style="font-size:1rem;color:var(--thread)">Live Theme Tokens</strong></div>' +
        '<div style="display:flex;gap:.35rem">' +
          '<button type="button" class="btn btn-ghost" data-theme-reset style="padding:.3rem .65rem;font-size:.76rem">Reset</button>' +
          closeBtn +
        '</div>' +
      '</div>' +
      '<div class="theme-presets">' + presetBtns + '</div>' +
      '<div class="theme-row"><label for="' + p + '-cyan">Ion Cyan (--cyan)</label><input id="' + p + '-cyan" type="color" data-token="cyan" value="' + state.cyan + '"></div>' +
      '<div class="theme-row"><label for="' + p + '-violet">Nebula Violet (--violet)</label><input id="' + p + '-violet" type="color" data-token="violet" value="' + state.violet + '"></div>' +
      '<div class="theme-row"><label for="' + p + '-emerald">Emerald (--emerald)</label><input id="' + p + '-emerald" type="color" data-token="emerald" value="' + state.emerald + '"></div>' +
      '<div class="theme-row"><label for="' + p + '-gold">Solar Gold (--gold)</label><input id="' + p + '-gold" type="color" data-token="gold" value="' + state.gold + '"></div>' +
      '<div class="theme-row"><label for="' + p + '-glow">Glow Strength (<span data-glow-readout>' + Math.round(state.glow * 100) + '%</span>)</label>' +
        '<input id="' + p + '-glow" type="range" min="0" max="2" step="0.05" data-token="glow" value="' + state.glow + '"></div>' +
      '<div class="theme-row"><label for="' + p + '-backdrop">Backdrop Flavour</label>' +
        '<select id="' + p + '-backdrop" data-token="backdrop" style="padding:.3rem .55rem;border-radius:8px;border:1px solid var(--gold);background:var(--navy);color:var(--thread);font-size:.8rem">' +
          '<option value="b"' + (state.backdrop === 'b' ? ' selected' : '') + '>Nebula B (Violet/Emerald)</option>' +
          '<option value="a"' + (state.backdrop === 'a' ? ' selected' : '') + '>Nebula A (Cyan/Magenta)</option>' +
          '<option value="dusk"' + (state.backdrop === 'dusk' ? ' selected' : '') + '>Rooftop Dusk</option>' +
        '</select></div>' +
      '<div class="theme-row"><label for="' + p + '-loops">Background Video Loops</label>' +
        '<input id="' + p + '-loops" type="checkbox" data-token="loops"' + (state.loops ? ' checked' : '') + ' style="width:18px;height:18px;accent-color:var(--emerald)"></div>' +
      '<div style="display:flex;gap:.5rem;margin-top:.8rem">' +
        '<button type="button" class="btn btn-primary" data-copy-css style="flex:1;padding:.48rem .75rem;font-size:.78rem">Copy CSS Tokens</button>' +
        '<button type="button" class="btn btn-secondary" data-export-json style="padding:.48rem .75rem;font-size:.78rem">JSON</button>' +
      '</div>' +
      '<p data-theme-msg aria-live="polite" style="margin:.5rem 0 0;font-size:.76rem;color:var(--emerald);min-height:1em"></p>';
  }

  function wirePanel(container, state, closeDrawerFn) {
    function syncInputs() {
      var inputs = container.querySelectorAll('[data-token]');
      for (var i = 0; i < inputs.length; i++) {
        var el = inputs[i];
        var key = el.getAttribute('data-token');
        if (el.type === 'checkbox') el.checked = !!state[key];
        else el.value = state[key];
      }
      var readout = container.querySelector('[data-glow-readout]');
      if (readout) readout.textContent = Math.round(state.glow * 100) + '%';
    }

    function onTokenInput(e) {
      var t = e.target;
      var key = t.getAttribute && t.getAttribute('data-token');
      if (!key) return;
      if (key === 'loops') userToggledLoopsInSession = true;
      else state.preset = 'custom';
      state[key] = t.type === 'checkbox' ? t.checked : (key === 'glow' ? parseFloat(t.value) : t.value);
      saveState(state);
      applyState(state);
      document.dispatchEvent(new CustomEvent('nebula:theme-sync'));
    }

    container.addEventListener('input', onTokenInput);
    container.addEventListener('change', onTokenInput);

    container.addEventListener('click', function (e) {
      if (e.target.closest && e.target.closest('[data-theme-close]')) {
        if (closeDrawerFn) closeDrawerFn();
        return;
      }
      var presetBtn = e.target.closest && e.target.closest('[data-preset]');
      if (presetBtn) {
        var pk = presetBtn.getAttribute('data-preset');
        var pr = PRESETS[pk];
        if (pr) {
          state.cyan = pr.cyan; state.violet = pr.violet; state.emerald = pr.emerald;
          state.gold = pr.gold; state.glow = pr.glow; state.backdrop = pr.backdrop;
          state.preset = pk;
          saveState(state); applyState(state);
          document.dispatchEvent(new CustomEvent('nebula:theme-sync'));
        }
        return;
      }
      if (e.target.closest && e.target.closest('[data-theme-reset]')) {
        userToggledLoopsInSession = false;
        Object.assign(state, DEFAULTS);
        if (isReducedMotion()) state.loops = false;
        saveState(state); applyState(state);
        document.dispatchEvent(new CustomEvent('nebula:theme-sync'));
        var msg = container.querySelector('[data-theme-msg]');
        if (msg) msg.textContent = 'Restored Brand Lock defaults.';
        return;
      }
      if (e.target.closest && e.target.closest('[data-copy-css]')) {
        var css = ':root {\n  --cyan: ' + state.cyan + ';\n  --violet: ' + state.violet + ';\n  --emerald: ' + state.emerald + ';\n  --gold: ' + state.gold + ';\n  --glow-strength: ' + state.glow + ';\n}';
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(css).catch(function () {});
        }
        var m1 = container.querySelector('[data-theme-msg]');
        if (m1) m1.textContent = 'CSS tokens copied to clipboard.';
        return;
      }
      if (e.target.closest && e.target.closest('[data-export-json]')) {
        var blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
        var a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = 'nebula-theme-tokens.json';
        a.click();
        setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
        var m2 = container.querySelector('[data-theme-msg]');
        if (m2) m2.textContent = 'Downloaded nebula-theme-tokens.json.';
      }
    });

    document.addEventListener('nebula:theme-sync', syncInputs);
    syncInputs();
  }

  function init() {
    var state = loadState();
    applyState(state);

    if (motionQuery) {
      var onMotionChange = function () {
        if (!userToggledLoopsInSession) {
          state.loops = !isReducedMotion();
          applyState(state);
          document.dispatchEvent(new CustomEvent('nebula:theme-sync'));
        }
      };
      if (motionQuery.addEventListener) motionQuery.addEventListener('change', onMotionChange);
      else if (motionQuery.addListener) motionQuery.addListener(onMotionChange);
    }

    var inlines = document.querySelectorAll('[data-nebula-theme-inline]');
    for (var i = 0; i < inlines.length; i++) {
      inlines[i].innerHTML = buildPanelMarkup(state, 'nti' + i, false);
      wirePanel(inlines[i], state, null);
    }

    if (!document.body || document.body.getAttribute('data-theme-fab') === 'off') return;
    if (document.getElementById('nebulaThemeFab')) return;

    var fab = document.createElement('button');
    fab.id = 'nebulaThemeFab';
    fab.type = 'button';
    fab.className = 'nebula-theme-fab';
    fab.setAttribute('aria-expanded', 'false');
    fab.setAttribute('aria-controls', 'nebulaThemeDrawer');
    fab.innerHTML = '<span style="color:var(--gold)">✦</span> Theme Kit';

    var drawer = document.createElement('aside');
    drawer.id = 'nebulaThemeDrawer';
    drawer.className = 'nebula-theme-drawer';
    drawer.setAttribute('role', 'dialog');
    drawer.setAttribute('aria-modal', 'true');
    drawer.setAttribute('aria-label', 'Live theme token customizer');
    drawer.hidden = true;
    drawer.innerHTML = buildPanelMarkup(state, 'ntd', true);

    var inertedSiblings = [];
    function openDrawer() {
      drawer.hidden = false;
      fab.setAttribute('aria-expanded', 'true');
      inertedSiblings = [];
      var children = document.body.children;
      for (var c = 0; c < children.length; c++) {
        var el = children[c];
        if (el !== drawer && el !== fab && el.tagName !== 'SCRIPT' && !el.inert) {
          el.inert = true;
          inertedSiblings.push(el);
        }
      }
      var firstBtn = drawer.querySelector('button, input, select');
      if (firstBtn) firstBtn.focus();
    }

    function closeDrawer() {
      if (drawer.hidden) return;
      drawer.hidden = true;
      fab.setAttribute('aria-expanded', 'false');
      for (var c = 0; c < inertedSiblings.length; c++) {
        inertedSiblings[c].inert = false;
      }
      inertedSiblings = [];
      fab.focus();
    }

    fab.addEventListener('click', function () {
      if (drawer.hidden) openDrawer();
      else closeDrawer();
    });

    drawer.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeDrawer();
        return;
      }
      if (e.key === 'Tab') {
        var focusables = Array.prototype.slice.call(
          drawer.querySelectorAll('button:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])')
        );
        if (!focusables.length) return;
        var first = focusables[0];
        var last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !drawer.hidden) {
        e.preventDefault();
        closeDrawer();
      }
    });

    document.body.appendChild(fab);
    document.body.appendChild(drawer);
    wirePanel(drawer, state, closeDrawer);

    window.NEBULA_THEME = {
      get: function () { return Object.assign({}, state); },
      set: function (patch) {
        if (patch && Object.prototype.hasOwnProperty.call(patch, 'loops')) {
          userToggledLoopsInSession = true;
        }
        Object.assign(state, patch);
        saveState(state);
        applyState(state);
        document.dispatchEvent(new CustomEvent('nebula:theme-sync'));
      },
      reset: function () {
        userToggledLoopsInSession = false;
        Object.assign(state, DEFAULTS);
        if (isReducedMotion()) state.loops = false;
        saveState(state);
        applyState(state);
        document.dispatchEvent(new CustomEvent('nebula:theme-sync'));
      }
    };
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
