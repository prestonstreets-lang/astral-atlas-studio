/* nebula-icons.js — Reusable Nebula SVG line-icon kit (cyan, violet, emerald, gold, fried, worked)
   Usage:
     1) Declarative: <span data-nebula-icon="dumbbell" data-color="cyan" data-size="36"></span>
     2) Imperative:  window.nebulaIcon('heart-nebula', { color: 'cyan', size: 42 })
*/
(function () {
  'use strict';

  var ICONS = {
    'dumbbell': {
      label: 'Dumbbell (Strength)',
      defaultColor: 'cyan',
      svg: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">' +
           '<rect x="5" y="17" width="4.5" height="14" rx="2"/><rect x="10.5" y="13" width="5.5" height="22" rx="2.5"/>' +
           '<line x1="16" y1="24" x2="32" y2="24" stroke-width="3"/>' +
           '<rect x="32" y="13" width="5.5" height="22" rx="2.5"/><rect x="38.5" y="17" width="4.5" height="14" rx="2"/>' +
           '</svg>'
    },
    'barbell': {
      label: 'Barbell (HIIT / Heavy Lift)',
      defaultColor: 'cyan',
      svg: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">' +
           '<line x1="3" y1="24" x2="45" y2="24" stroke-width="2.8"/>' +
           '<rect x="6" y="16" width="3.5" height="16" rx="1.5"/><rect x="10.5" y="11" width="4.5" height="26" rx="2"/>' +
           '<rect x="33" y="11" width="4.5" height="26" rx="2"/><rect x="38.5" y="16" width="3.5" height="16" rx="1.5"/>' +
           '</svg>'
    },
    'crossed-dumbbells': {
      label: 'Crossed Dumbbells (Projection)',
      defaultColor: 'gold',
      svg: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">' +
           '<g transform="rotate(-45 24 24)"><line x1="12" y1="24" x2="36" y2="24" stroke-width="2.6"/><rect x="7" y="17" width="5" height="14" rx="2"/><rect x="36" y="17" width="5" height="14" rx="2"/></g>' +
           '<g transform="rotate(45 24 24)"><line x1="12" y1="24" x2="36" y2="24" stroke-width="2.6"/><rect x="7" y="17" width="5" height="14" rx="2"/><rect x="36" y="17" width="5" height="14" rx="2"/></g>' +
           '</svg>'
    },
    'running-shoe': {
      label: 'Running Shoe (Run / Cardio)',
      defaultColor: 'cyan',
      svg: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">' +
           '<path d="M8 29l4-13c2 2 5 3.5 8 2.5l3-4.5c2 4 6.5 7 12.5 8.5 3 .8 5 2.5 5.5 5.5l.5 3.5c.2 1.8-1 3.5-3 3.5H11c-2.5 0-4-2-3-6z"/>' +
           '<path d="M8 31h32"/><path d="M21 19l3 2.5M25 22l3 2"/>' +
           '</svg>'
    },
    'lotus': {
      label: 'Lotus (Yoga / Calm)',
      defaultColor: 'emerald',
      svg: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">' +
           '<path d="M24 11c4.5 6 5.5 13 0 20-5.5-7-4.5-14 0-20z"/>' +
           '<path d="M24 31c-6.5-1.5-11.5-7-12.5-14.5 6.5 2 10.5 6.5 12.5 14.5z"/>' +
           '<path d="M24 31c6.5-1.5 11.5-7 12.5-14.5-6.5 2-10.5 6.5-12.5 14.5z"/>' +
           '<path d="M24 31c-9 1-15-2-17.5-7.5 5.5-1 11.5 1 17.5 7.5z"/>' +
           '<path d="M24 31c9 1 15-2 17.5-7.5-5.5-1-11.5 1-17.5 7.5z"/>' +
           '<path d="M12 36c4 1.5 20 1.5 24 0"/>' +
           '</svg>'
    },
    'torso-core': {
      label: 'Core Torso (Abs / Core)',
      defaultColor: 'violet',
      svg: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">' +
           '<path d="M18 9l-7 4-3 15 3 11 4-1-1-12 2-6 1 19h14l1-19 2 6-1 12 4 1 3-11-3-15-7-4-3 3h-6l-3-3z"/>' +
           '<path d="M19 18c2 1 8 1 10 0M20 24h8M20 29h8M24 18v16"/>' +
           '</svg>'
    },
    'jump-rope': {
      label: 'Jump Rope (Mobility / Conditioning)',
      defaultColor: 'emerald',
      svg: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">' +
           '<rect x="7" y="19" width="10" height="4.5" rx="2" transform="rotate(-24 12 21)"/>' +
           '<rect x="17" y="33" width="10" height="4.5" rx="2" transform="rotate(-24 22 35)"/>' +
           '<path d="M16 19c8-5 20-9 23-3 3 6-4 14-14 18"/>' +
           '</svg>'
    },
    'sprout': {
      label: 'Sprout (Recovery / Growth)',
      defaultColor: 'emerald',
      svg: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">' +
           '<path d="M24 39V22"/><path d="M24 26c-8 0-13-5-13-13 8 0 13 5 13 13z"/>' +
           '<path d="M24 23c7-1 13-6 13-13-7 0-12 5-13 13z"/>' +
           '<path d="M16 39h16"/>' +
           '</svg>'
    },
    'bike': {
      label: 'Bike (Gear / Cycling)',
      defaultColor: 'violet',
      svg: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">' +
           '<circle cx="13" cy="31" r="7"/><circle cx="35" cy="31" r="7"/>' +
           '<path d="M13 31l7-13h9l6 13M20 18l5 13h10M18 15h5M30 14h5l-2 4"/>' +
           '</svg>'
    },
    'heart-nebula': {
      label: 'Nebula Heart (Signature Mark)',
      defaultColor: 'cyan',
      svg: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">' +
           '<path d="M24 39C14 31.5 7 25.5 7 17.5 7 12.2 11 8.5 16 8.5c3.2 0 6.1 1.7 8 4.5 1.9-2.8 4.8-4.5 8-4.5 5 0 9 3.7 9 9 0 8-7 14-17 21.5z"/>' +
           '<path d="M13 17.5c0-3 2.2-5 5-5" opacity="0.7"/>' +
           '</svg>'
    },
    'heart-dumbbell': {
      label: 'Heart & Dumbbell (App Mark)',
      defaultColor: 'cyan',
      svg: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">' +
           '<path d="M24 41C13 33 6 26.5 6 18 6 12.5 10.2 8.5 15.5 8.5c3.4 0 6.4 1.8 8.5 4.8 2.1-3 5.1-4.8 8.5-4.8 5.3 0 9.5 4 9.5 9.5 0 8.5-7 15-18 23z"/>' +
           '<g stroke="#f5c76a"><line x1="17" y1="22" x2="31" y2="22" stroke-width="2.4"/><line x1="17" y1="18.5" x2="17" y2="25.5" stroke-width="3"/><line x1="31" y1="18.5" x2="31" y2="25.5" stroke-width="3"/></g>' +
           '</svg>'
    },
    'pulse-ecg': {
      label: 'Pulse ECG (Biometrics / Set)',
      defaultColor: 'cyan',
      svg: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">' +
           '<polyline points="4 25 14 25 19 11 26 37 31 20 35 25 44 25"/>' +
           '</svg>'
    },
    'crescent-moon': {
      label: 'Crescent Moon (Sleep / Rest)',
      defaultColor: 'cyan',
      svg: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">' +
           '<path d="M33 32A14 14 0 0 1 19 10a14.5 14.5 0 1 0 18.5 20.5A13.8 13.8 0 0 1 33 32z"/>' +
           '</svg>'
    },
    'leaf': {
      label: 'Leaf (Mobility / Recovery)',
      defaultColor: 'emerald',
      svg: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">' +
           '<path d="M11 36C11 20 22 10 38 10c0 16-10 26-27 26z"/><path d="M11 36L28 19"/>' +
           '</svg>'
    },
    'walking': {
      label: 'Walking (Deload Walk)',
      defaultColor: 'cyan',
      svg: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">' +
           '<circle cx="25" cy="10" r="3.5"/><path d="M23 16l-4 10 6 5 2 9M19 26l-5 13M23 17l7 4 4-2M23 17l-6 4-2 5"/>' +
           '</svg>'
    },
    'stretch': {
      label: 'Stretch (Deload Mobility)',
      defaultColor: 'cyan',
      svg: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">' +
           '<circle cx="24" cy="13" r="3.5"/><path d="M15 9l9 12 9-12M24 21v10M14 36c3-3 7-5 10-5s7 2 10 5"/>' +
           '</svg>'
    },
    'lungs': {
      label: 'Lungs (Breathing / Breathwork)',
      defaultColor: 'cyan',
      svg: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">' +
           '<path d="M24 9v14M24 19l-6 4M24 19l6 4"/>' +
           '<path d="M19 16c-6 2-11 10-11 18 0 3 2 5 5 5 4 0 7-3 7-8V19"/>' +
           '<path d="M29 16c6 2 11 10 11 18 0 3-2 5-5 5-4 0-7-3-7-8V19"/>' +
           '</svg>'
    },
    'flame': {
      label: 'Flame (Streak / Calories)',
      defaultColor: 'gold',
      svg: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">' +
           '<path d="M24 7c4 7 12 11 12 20a12 12 0 1 1-24 0c0-5 2.5-9 6-12 0 3.5 1.5 5 3.5 5.5C20 15 21 10.5 24 7z"/>' +
           '<path d="M24 39a5.5 5.5 0 0 0 5.5-5.5c0-3-2.5-5.5-5.5-8.5-3 3-5.5 5.5-5.5 8.5A5.5 5.5 0 0 0 24 39z"/>' +
           '</svg>'
    },
    'trend-up': {
      label: 'Trend Up (+12% Est.)',
      defaultColor: 'cyan',
      svg: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">' +
           '<polyline points="7 34 18 23 26 29 41 13"/><polyline points="31 13 41 13 41 23"/>' +
           '</svg>'
    },
    'shield-check': {
      label: 'Shield Core (Confidence / Plank)',
      defaultColor: 'emerald',
      svg: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">' +
           '<path d="M24 7l14 6v11c0 9-6 15-14 18-8-3-14-9-14-18V13l14-6z"/>' +
           '<polyline points="17 24 22 29 31 19"/>' +
           '</svg>'
    },
    'link': {
      label: 'Source Link (PubMed / CDC)',
      defaultColor: 'cyan',
      svg: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">' +
           '<path d="M20 28l8-8"/><path d="M17 21l-4 4a6 6 0 0 0 8.5 8.5l4-4"/><path d="M31 27l4-4a6 6 0 0 0-8.5-8.5l-4 4"/>' +
           '</svg>'
    },
    'send': {
      label: 'Send Arrow (Coach Chat)',
      defaultColor: 'cyan',
      svg: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">' +
           '<polygon points="8 11 41 24 8 37 15 24 8 11"/><line x1="15" y1="24" x2="29" y2="24"/>' +
           '</svg>'
    },
    'pencil': {
      label: 'Log Pencil (Measurements)',
      defaultColor: 'cyan',
      svg: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">' +
           '<path d="M32 9l7 7-20 20-9 2 2-9L32 9z"/><path d="M27 14l7 7"/>' +
           '</svg>'
    },
    'lock': {
      label: 'Private Lock (Local Storage)',
      defaultColor: 'gold',
      svg: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">' +
           '<rect x="11" y="22" width="26" height="18" rx="4"/><path d="M16 22v-5a8 8 0 0 1 16 0v5"/>' +
           '<circle cx="24" cy="31" r="2.2"/>' +
           '</svg>'
    },
    'knee-joint': {
      label: 'Knee Joint (Mobility)',
      defaultColor: 'cyan',
      svg: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">' +
           '<path d="M19 7v11c0 2 2 3.5 5 3.5s5-1.5 5-3.5V7"/><path d="M19 41V30c0-2 2-3.5 5-3.5s5 1.5 5 3.5v11"/>' +
           '<circle cx="24" cy="24" r="3.5"/><path d="M14 24h4M30 24h4" opacity="0.7"/>' +
           '</svg>'
    },
    'hourglass': {
      label: 'Hourglass (Tempo / Time)',
      defaultColor: 'cyan',
      svg: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">' +
           '<line x1="13" y1="8" x2="35" y2="8"/><line x1="13" y1="40" x2="35" y2="40"/>' +
           '<path d="M16 8v6c0 5 8 8 8 10s-8 5-8 10v6"/><path d="M32 8v6c0 5-8 8-8 10s8 5 8 10v6"/>' +
           '</svg>'
    },
    'brain': {
      label: 'Brain (Mind-Muscle / AI)',
      defaultColor: 'violet',
      svg: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">' +
           '<path d="M24 12a6 6 0 0 0-11 2 6 6 0 0 0-2 11 6 6 0 0 0 5 10h8V12z"/>' +
           '<path d="M24 12a6 6 0 0 1 11 2 6 6 0 0 1 2 11 6 6 0 0 1-5 10h-8V12z"/>' +
           '<path d="M17 20c2 0 3 1 3 3M31 20c-2 0-3 1-3 3M17 28c2 0 3-1 3-2M31 28c-2 0-3-1-3-2"/>' +
           '</svg>'
    },
    'galaxy': {
      label: 'Galaxy Vortex (Nebula)',
      defaultColor: 'gold',
      svg: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">' +
           '<circle cx="24" cy="24" r="3" fill="currentColor"/>' +
           '<path d="M24 24c6-2 10-7 7-12-3-5-12-4-17 2"/><path d="M24 24c-6 2-10 7-7 12 3 5 12 4 17-2"/>' +
           '<ellipse cx="24" cy="24" rx="18" ry="8" transform="rotate(-18 24 24)" opacity="0.6"/>' +
           '</svg>'
    },
    'star-4pt': {
      label: '4-Point Star (Constellation)',
      defaultColor: 'cyan',
      svg: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round">' +
           '<path d="M24 6l4.2 13.8L42 24l-13.8 4.2L24 42l-4.2-13.8L6 24l13.8-4.2L24 6z"/>' +
           '</svg>'
    },
    'check-form': {
      label: 'Form Check (Setup / Cue)',
      defaultColor: 'emerald',
      svg: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">' +
           '<circle cx="24" cy="24" r="16"/><polyline points="16 24 22 30 33 18"/>' +
           '</svg>'
    },
    'x-avoid': {
      label: 'Avoid Warning (Form Fault)',
      defaultColor: 'fried',
      svg: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">' +
           '<rect x="9" y="9" width="30" height="30" rx="6"/><line x1="17" y1="17" x2="31" y2="31"/><line x1="31" y1="17" x2="17" y2="31"/>' +
           '</svg>'
    }
  };

  function nebulaIcon(name, opts) {
    opts = opts || {};
    var def = ICONS[name] || ICONS['star-4pt'];
    var color = opts.color || def.defaultColor || 'cyan';
    var size = Number(opts.size || 28);
    var extra = opts.className ? ' ' + opts.className : '';
    var aria = opts.title ? ' role="img" aria-label="' + opts.title.replace(/"/g, '&quot;') + '"' : ' aria-hidden="true"';
    return '<span class="nebula-svg-icon' + extra + '" data-color="' + color + '" style="width:' + size + 'px;height:' + size + 'px"' + aria + '>' + def.svg + '</span>';
  }

  function hydrateIcons(root) {
    var scope = root || document;
    var nodes = scope.querySelectorAll('[data-nebula-icon]');
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      var name = el.getAttribute('data-nebula-icon');
      var def = ICONS[name] || ICONS['star-4pt'];
      var color = el.getAttribute('data-color') || def.defaultColor || 'cyan';
      var size = Number(el.getAttribute('data-size') || 28);
      el.classList.add('nebula-svg-icon');
      el.setAttribute('data-color', color);
      el.style.width = size + 'px';
      el.style.height = size + 'px';
      if (!el.getAttribute('aria-label')) el.setAttribute('aria-hidden', 'true');
      el.innerHTML = def.svg;
    }
  }

  window.NEBULA_ICONS = ICONS;
  window.NEBULA_ICON_NAMES = Object.keys(ICONS);
  window.nebulaIcon = nebulaIcon;
  window.hydrateNebulaIcons = hydrateIcons;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { hydrateIcons(document); });
  } else {
    hydrateIcons(document);
  }
})();
