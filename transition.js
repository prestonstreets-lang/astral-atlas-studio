/* The personal Alter Ego portfolio opens case files with two lock shutters.
   Its external and ordinary page links use a rising diagonal blade. */
(() => {
  'use strict';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const storageKey = 'astral:route-arrival';
  const glyphs = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ01/#<>XK_';
  let committedHref = "";
  let overlay, current = 0, animations = [], scrambleFrame = 0;

  function element(className) {
    const el = document.createElement('div');
    el.className = className;
    return el;
  }
  function surface(kind, label) {
    if (!overlay) {
      overlay = element('alter-transition');
      overlay.hidden = true;
      overlay.setAttribute('aria-hidden', 'true');
      overlay.append(element('alter-band upper'), element('alter-band lower'), element('alter-blade'));
      const center = element('alter-lock');
      center.append(element('alter-lock-label'), element('alter-lock-title'));
      overlay.append(center);
      document.body.append(overlay);
    }
    overlay.dataset.kind = kind;
    overlay.querySelector('.alter-lock-label').textContent = kind === 'case' ? 'CASE FILE / ACCESS' : 'ASTRAL ATLAS';
    overlay.querySelector('.alter-lock-title').textContent = label;
    overlay.hidden = false;
    return overlay;
  }
  function clear() {
    current++;
    animations.forEach(a => a.cancel());
    animations = [];
    cancelAnimationFrame(scrambleFrame);
    if (overlay) overlay.hidden = true;
  }
  function run(el, frames, duration, easing, delay = 0) {
    const animation = el.animate(frames, {duration, easing, delay, fill:'both'});
    animations.push(animation);
    return animation.finished.catch(() => {});
  }
  const closed = 'polygon(0% 0%,100% 0%,100% 100%,0% 100%)';
  const incoming = 'polygon(0% 100%,100% 112%,100% 100%,0% 100%)';
  const outgoing = 'polygon(0% 0%,100% 0%,100% -12%,0% 0%)';
  const inOut = 'cubic-bezier(.76,0,.24,1)', out = 'cubic-bezier(.22,1,.36,1)';
  function scramble(title) {
    const el = overlay.querySelector('.alter-lock-title');
    const start = performance.now();
    function tick(time) {
      const split = Math.min(title.length, Math.floor((time-start) / 340 * title.length));
      el.textContent = title.substring(0,split) + [...title.substring(split)].map(c => c === ' ' ? c : glyphs[Math.floor(Math.random()*glyphs.length)]).join('');
      if (split < title.length) scrambleFrame = requestAnimationFrame(tick);
    }
    scrambleFrame = requestAnimationFrame(tick);
  }
  function shutter(opening) {
    const duration = opening ? 320 : 240, delay = opening ? 60 : 0;
    const parts = ['.upper','.lower'].map((name,i) => {
      const off = 'translateY('+(i ? 105 : -105)+'%)';
      return run(overlay.querySelector(name), {transform:opening ? ['translateY(0)',off] : [off,'translateY(0)']}, duration, opening ? out : inOut, delay);
    });
    parts.push(run(overlay.querySelector('.alter-lock'),
      {opacity:opening ? [1,0]:[0,1],transform:opening ? ['scale(1)','scale(.95)']:['scale(1.08)','scale(1)']},
      opening ? 220 : 200, out, opening ? 0 : 80));
    return Promise.all(parts);
  }
  function blade(opening) {
    return run(overlay.querySelector('.alter-blade'),{clipPath:opening?[closed,outgoing]:[incoming,closed]},opening?320:240,opening?out:inOut,opening?60:0);
  }
  async function open(kind, token) {
    if (kind==='case') await shutter(true);
    else await blade(true);
    if (token===current) clear();
  }
  function remember(dest, kind, label) {
    if (dest.origin!==location.origin) return;
    try { sessionStorage.setItem(storageKey,JSON.stringify({href:dest.href, kind, label, until:Date.now()+5000})); } catch {}
  }
  function enter(options={}) {
    let pending;
    try {
      const data=JSON.parse(sessionStorage.getItem(storageKey)||'null');
      if (data && data.until>Date.now() && data.href===location.href) pending=data;
      if (data) sessionStorage.removeItem(storageKey);
    } catch {}
    const arrival=pending||options;
    if (!arrival.kind || reduced.matches || typeof Element.prototype.animate!=='function') return;
    clear();const token=current;
    const kind=arrival.kind==='case'?'case':'page';
    surface(kind, String(arrival.label||'').slice(0,100));
    open(kind,token);
  }
  async function go(href, options={}) {
    let dest;
    try { dest=new URL(href,location.href); } catch { return; }
    if (!['http:','https:','file:'].includes(dest.protocol) || dest.href===location.href) return;
    const same=dest.origin===location.origin && dest.pathname===location.pathname && dest.search===location.search;
    const kind=options.kind==='case'?'case':'page',label=String(options.label||'').slice(0,100);
    if (reduced.matches || typeof Element.prototype.animate!=='function') { clear(); location.assign(dest.href); return; }
    clear();const token=current;
    surface(kind,label);
    if (kind==='case') { scramble(label); await shutter(false); }
    else await blade(false);
    if(token!==current) return;
    if (!same) remember(dest,kind,label);
    if (same) committedHref=dest.href;
    location.assign(dest.href);
    if(same) await open(kind,token);
  }
  addEventListener('pagehide',clear);
  addEventListener('pageshow',e=>{if(e.persisted) clear();});
  addEventListener('popstate',()=>{
    if (committedHref===location.href) {committedHref='';return;}
    if(overlay&&!overlay.hidden) clear();
  });
  window.AlterTransition = {go,enter,clear};
})();
