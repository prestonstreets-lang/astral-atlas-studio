/* brand-type.js — 60fps interactive display letters/words that react to the pointer.
   Honors prefers-reduced-motion and ?motion=reduce dynamically without scroll layout thrashing. */
(function () {
  'use strict';
  var mq = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  function isReduced() {
    return !!(mq && mq.matches) ||
           /[?&]motion=reduce/.test(location.search) ||
           (document.body && document.body.dataset.motion === 'reduce');
  }

  var STRONG = 'h1,h2,.title,.title-carved,[data-fx="strong"]';
  var SOFT = '[data-fx="soft"]';
  var items = [];
  var splitEls = [];
  var mx = -9999, my = -9999, raf = 0, dirty = true;
  var baseScrollX = 0, baseScrollY = 0;

  function getScrollY() {
    var stage = document.getElementById('stage');
    if (stage && stage.scrollTop > 0) return stage.scrollTop;
    return window.scrollY || window.pageYOffset || 0;
  }

  function getScrollX() {
    return window.scrollX || window.pageXOffset || 0;
  }

  function split(el, strong) {
    if (isReduced()) return;
    if (el.dataset.fxDone || el.closest('[data-fx="off"],[hidden],.tile,#host,#gate') ||
        el.querySelector('input,textarea,select,svg,img,video,canvas,button,a')) return;
    var label = el.textContent.trim();
    if (!label || label.length > 80) return;
    el.dataset.fxDone = '1';
    el.dataset.fxOrig = el.innerHTML;
    el.setAttribute('aria-label', label);
    splitEls.push(el);

    var walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), nodes = [], n;
    while ((n = walker.nextNode())) if (n.nodeValue.trim()) nodes.push(n);
    nodes.forEach(function (t) {
      var frag = document.createDocumentFragment();
      var words = t.nodeValue.split(/(\s+)/);
      words.forEach(function (word) {
        if (/^\s+$/.test(word)) { frag.appendChild(document.createTextNode(word)); return; }
        if (!word) return;
        var unit = strong ? document.createElement('span') : frag;
        if (strong) { unit.className = 'fx-unit'; unit.style.display = 'inline-block'; unit.style.whiteSpace = 'nowrap'; }
        (strong ? Array.from(word) : [word]).forEach(function (part) {
          var s = document.createElement('span');
          s.className = strong ? 'fx-char' : 'fx-word';
          s.setAttribute('aria-hidden', 'true');
          s.textContent = part;
          unit.appendChild(s);
          items.push({ el: s, strong: strong, cx: 0, cy: 0, on: false });
        });
        if (strong) frag.appendChild(unit);
      });
      t.parentNode.replaceChild(frag, t);
    });
    dirty = true;
  }

  function revertAll() {
    for (var i = 0; i < splitEls.length; i++) {
      var el = splitEls[i];
      if (el && el.dataset.fxOrig !== undefined) {
        el.innerHTML = el.dataset.fxOrig;
        delete el.dataset.fxDone;
        delete el.dataset.fxOrig;
      }
    }
    splitEls = [];
    items = [];
  }

  function measure() {
    dirty = false;
    baseScrollX = getScrollX();
    baseScrollY = getScrollY();
    items = items.filter(function (it) { return it.el.isConnected; });
    for (var i = 0; i < items.length; i++) {
      var it = items[i];
      var r = it.el.getBoundingClientRect();
      it.cx = r.left + r.width * 0.5;
      it.cy = r.top + r.height * 0.5;
    }
  }

  function frame() {
    raf = 0;
    if (isReduced()) return;
    if (dirty) measure();
    var offX = getScrollX() - baseScrollX;
    var offY = getScrollY() - baseScrollY;
    for (var i = 0; i < items.length; i++) {
      var it = items[i];
      var dx = mx - (it.cx - offX), dy = my - (it.cy - offY);
      if (Math.abs(dx) > 160 || Math.abs(dy) > 160) {
        if (it.on) {
          it.on = false;
          it.el.style.transform = '';
          it.el.removeAttribute('data-hot');
        }
        continue;
      }
      var d = Math.hypot(dx, dy);
      var radius = it.strong ? 130 : 70;
      var k = Math.max(0, 1 - d / radius);
      if (!k && !it.on) continue;
      it.on = k > 0;
      var s = it.el.style;
      if (it.strong) {
        s.transform = k ? 'translate(' + (-dx / (d || 1) * k * 8).toFixed(1) + 'px,' + (-dy / (d || 1) * k * 8 - k * 10).toFixed(1) + 'px) scale(' + (1 + k * 0.35).toFixed(2) + ')' : '';
      } else {
        s.transform = k ? 'translateY(' + (-k * 2).toFixed(1) + 'px)' : '';
      }
      if (k > 0.35) it.el.setAttribute('data-hot', '');
      else it.el.removeAttribute('data-hot');
    }
  }

  function schedule() {
    if (!raf && !isReduced()) raf = requestAnimationFrame(frame);
  }

  function scan(root) {
    if (isReduced()) {
      if (splitEls.length) revertAll();
      return;
    }
    var scope = root || document;
    scope.querySelectorAll(STRONG).forEach(function (e) { split(e, true); });
    scope.querySelectorAll(SOFT).forEach(function (e) { split(e, false); });
    dirty = true;
  }

  addEventListener('pointermove', function (e) {
    if (isReduced()) return;
    mx = e.clientX;
    my = e.clientY;
    schedule();
  }, { passive: true });
  addEventListener('pointerleave', function () {
    mx = my = -9999;
    schedule();
  }, { passive: true });
  addEventListener('resize', function () { dirty = true; }, { passive: true });

  if (mq) {
    var onMq = function () {
      if (isReduced()) revertAll();
      else scan(document);
    };
    if (mq.addEventListener) mq.addEventListener('change', onMq);
    else if (mq.addListener) mq.addListener(onMq);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { scan(document); });
  } else {
    scan(document);
  }
  window.AstralType = { scan: scan, revert: revertAll };
})();
