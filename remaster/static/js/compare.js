// Before/after comparison sliders and the tab groups that switch their images.
//
// <div class="cmp" data-start="50">
//   <img class="cmp-after" src="ours.jpg">          right side, always fully drawn
//   <img class="cmp-before" src="baseline.jpg">     left side, clipped at the handle
//   <span class="cmp-label cmp-label-l">Baseline</span>
//   <span class="cmp-label cmp-label-r">Ours</span>
// </div>
//
// A tab group points at one slider (data-target) and every tab carries the two
// image sources and the two labels in data-before / data-after / data-lbefore / data-lafter.
(function () {
  function setPos(el, pct) {
    pct = Math.max(0, Math.min(100, pct));
    el.style.setProperty('--pos', pct + '%');
    el.dataset.pos = pct;
    el.setAttribute('aria-valuenow', Math.round(pct));
  }

  function initSlider(el) {
    setPos(el, parseFloat(el.dataset.start || 50));
    if (!el.querySelector('.cmp-handle')) {
      var h = document.createElement('div');
      h.className = 'cmp-handle';
      h.innerHTML = '<span class="cmp-knob" aria-hidden="true">&#x2039;&#x203A;</span>';
      el.appendChild(h);
    }
    el.setAttribute('role', 'slider');
    el.setAttribute('tabindex', '0');
    el.setAttribute('aria-valuemin', '0');
    el.setAttribute('aria-valuemax', '100');
    if (!el.getAttribute('aria-label')) el.setAttribute('aria-label', 'Comparison slider');

    var dragging = false;
    function fromEvent(e) {
      var r = el.getBoundingClientRect();
      setPos(el, ((e.clientX - r.left) / r.width) * 100);
    }
    el.addEventListener('pointerdown', function (e) {
      dragging = true;
      el.classList.add('touched');
      el.setPointerCapture(e.pointerId);
      fromEvent(e);
    });
    el.addEventListener('pointermove', function (e) {
      // a mouse follows the cursor without a click; touch and pen need a drag
      if (dragging || e.pointerType === 'mouse') {
        el.classList.add('touched');
        fromEvent(e);
      }
    });
    function stop() { dragging = false; }
    el.addEventListener('pointerup', stop);
    el.addEventListener('pointercancel', stop);
    el.addEventListener('keydown', function (e) {
      var p = parseFloat(el.dataset.pos);
      if (e.key === 'ArrowLeft') { setPos(el, p - 5); e.preventDefault(); }
      if (e.key === 'ArrowRight') { setPos(el, p + 5); e.preventDefault(); }
    });

    // One gentle sweep the first time the slider scrolls into view, to show it can be dragged.
    if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting) return;
          io.disconnect();
          var t0 = null, base = parseFloat(el.dataset.pos);
          function step(ts) {
            if (el.classList.contains('touched')) return;
            if (t0 === null) t0 = ts;
            var t = (ts - t0) / 1600;
            if (t >= 1) { setPos(el, base); return; }
            setPos(el, base + 22 * Math.sin(t * 2 * Math.PI));
            requestAnimationFrame(step);
          }
          setTimeout(function () { requestAnimationFrame(step); }, 350);
        });
      }, { threshold: 0.6 });
      io.observe(el);
    }
  }

  function initTabs(group) {
    var target = document.getElementById(group.dataset.target);
    if (!target) return;
    var tabs = group.querySelectorAll('[data-before]');
    tabs.forEach(function (tab) {
      // warm the cache so a switch does not flash
      [tab.dataset.before, tab.dataset.after].forEach(function (src) { var i = new Image(); i.src = src; });
      tab.addEventListener('click', function () {
        tabs.forEach(function (t) { t.classList.remove('is-active'); t.setAttribute('aria-pressed', 'false'); });
        tab.classList.add('is-active');
        tab.setAttribute('aria-pressed', 'true');
        target.querySelector('.cmp-before').src = tab.dataset.before;
        target.querySelector('.cmp-after').src = tab.dataset.after;
        if (tab.dataset.lbefore) target.querySelector('.cmp-label-l').textContent = tab.dataset.lbefore;
        if (tab.dataset.lafter) target.querySelector('.cmp-label-r').textContent = tab.dataset.lafter;
        var cap = group.dataset.caption && document.getElementById(group.dataset.caption);
        if (cap && tab.dataset.note) cap.innerHTML = tab.dataset.note;
      });
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    document.querySelectorAll('.cmp').forEach(initSlider);
    document.querySelectorAll('.cmp-tabs').forEach(initTabs);
  });
})();
