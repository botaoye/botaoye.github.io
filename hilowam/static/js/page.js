// HiLo-WAM page: grow the bar charts when they scroll into view, play only the videos on screen,
// and switch the real-robot task shown in the side-by-side player.
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function grow(root) {
    root.querySelectorAll('[data-w]').forEach(function (el) { el.style.width = el.dataset.w; });
    root.querySelectorAll('[data-h]').forEach(function (el) { el.style.height = el.dataset.h; });
  }

  document.addEventListener('DOMContentLoaded', function () {
    var charts = document.querySelectorAll('.bars, .stairs');
    if (!('IntersectionObserver' in window) || reduce) {
      charts.forEach(grow);
    } else {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { grow(en.target); io.unobserve(en.target); }
        });
      }, { threshold: 0.3 });
      charts.forEach(function (c) { io.observe(c); });
    }

    // autoplaying loops only while visible (the clips of one row have equal length, so loops stay aligned)
    var vids = document.querySelectorAll('video[data-autoplay]');
    if ('IntersectionObserver' in window) {
      var vio = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          var v = en.target;
          if (en.isIntersecting && !reduce) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
          else v.pause();
        });
      }, { threshold: 0.15 });
      vids.forEach(function (v) { vio.observe(v); });
    }
    // real-robot task tabs
    var tabs = document.querySelectorAll('#robot-tabs button');
    var left = document.getElementById('robot-fw');
    var right = document.getElementById('robot-hl');
    var note = document.getElementById('robot-note');
    tabs.forEach(function (b) {
      b.addEventListener('click', function () {
        tabs.forEach(function (x) { x.classList.remove('is-active'); x.setAttribute('aria-pressed', 'false'); });
        b.classList.add('is-active'); b.setAttribute('aria-pressed', 'true');
        var k = b.dataset.task;
        left.poster = './assets/video/robot_' + k + '_fastwam.jpg';
        right.poster = './assets/video/robot_' + k + '_hilo.jpg';
        left.src = './assets/video/robot_' + k + '_fastwam.mp4';
        right.src = './assets/video/robot_' + k + '_hilo.mp4';
        note.innerHTML = b.dataset.note;
        if (!reduce) { left.play().catch(function () {}); right.play().catch(function () {}); }
      });
    });
  });
})();
