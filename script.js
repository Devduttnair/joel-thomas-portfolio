// Joel Thomas portfolio — nav toggle, scroll reveals, counters, language bars.
// Design/motion only: no content, links or facts are changed by this file.
(function () {
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.documentElement.classList.add('js');

  // --- Mobile nav toggle (unchanged behaviour) ---
  var toggle = document.querySelector('.nav-toggle');
  var links = document.getElementById('nav-links');
  if (toggle && links) {
    toggle.addEventListener('click', function () {
      var open = links.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    });
    links.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () {
        links.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // --- Header shadow once scrolled ---
  var header = document.querySelector('.site-header');
  function onScroll() {
    if (header) header.classList.toggle('scrolled', window.scrollY > 8);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // --- Scroll progress bar (gold, top edge) ---
  var progress = document.querySelector('.scroll-progress');
  var ticking = false;
  function updateProgress() {
    ticking = false;
    if (!progress) return;
    var max = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.width = (max > 0 ? (window.scrollY / max) * 100 : 0) + '%';
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; requestAnimationFrame(updateProgress); }
  }, { passive: true });
  updateProgress();

  // --- Hero parallax: photo drifts with the pointer, glow drifts opposite ---
  // Fine pointers only, never with reduced motion. Applied to the figure
  // (not the wrap, which runs the entrance animation).
  var hero = document.querySelector('.hero');
  var heroPhoto = document.querySelector('.hero-photo');
  var aurora = document.querySelector('.hero-aurora');
  if (hero && heroPhoto && !reduceMotion && window.matchMedia('(pointer: fine)').matches) {
    hero.addEventListener('pointermove', function (e) {
      var r = hero.getBoundingClientRect();
      var nx = (e.clientX - r.left) / r.width - 0.5;
      var ny = (e.clientY - r.top) / r.height - 0.5;
      heroPhoto.style.transform = 'translate(' + (nx * 10) + 'px,' + (ny * 7) + 'px)';
      if (aurora) aurora.style.transform = 'translate(' + (nx * -16) + 'px,' + (ny * -10) + 'px)';
    });
    hero.addEventListener('pointerleave', function () {
      heroPhoto.style.transform = '';
      if (aurora) aurora.style.transform = '';
    });
  }

  // --- Staggered reveals for list items (class added by JS only,
  // so no-JS still shows everything) ---
  document.querySelectorAll('.tag-list, .check-list, .why-hire ul, .lang-list').forEach(function (list) {
    list.querySelectorAll(':scope > li').forEach(function (li, i) {
      li.classList.add('reveal');
      li.style.transitionDelay = (i * 70) + 'ms';
    });
  });

  // --- Scroll reveal (buttery ease, staggered via CSS delays) ---
  var revealEls = document.querySelectorAll('.reveal, .glance-item');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('visible'); io.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('visible'); });
  }

  // --- Section heading entrance: sections get .in-view as they arrive ---
  if ('IntersectionObserver' in window) {
    var secObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in-view'); secObs.unobserve(e.target); }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -4% 0px' });
    document.querySelectorAll('.section, .glance').forEach(function (s) { secObs.observe(s); });
  } else {
    document.querySelectorAll('.section, .glance').forEach(function (s) { s.classList.add('in-view'); });
  }

  // --- Active nav link for the section in view ---
  var navAnchors = links ? links.querySelectorAll('a[href^="#"]') : [];
  var sections = [];
  navAnchors.forEach(function (a) {
    var sec = document.querySelector(a.getAttribute('href'));
    if (sec) sections.push({ link: a, sec: sec });
  });
  if ('IntersectionObserver' in window && sections.length) {
    var so = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          navAnchors.forEach(function (a) { a.classList.remove('active'); });
          sections.forEach(function (s) {
            if (s.sec === e.target) s.link.classList.add('active');
          });
        }
      });
    }, { rootMargin: '-30% 0px -60% 0px' });
    sections.forEach(function (s) { so.observe(s.sec); });
  }

  // --- Animated counters: only for text that starts with a number
  // (e.g. "5+ years"). Final text is restored exactly as written.
  function animateCount(el) {
    var original = el.textContent;
    var m = original.match(/^\s*(\d+)/);
    if (!m) return;
    var target = parseInt(m[1], 10);
    var prefix = original.slice(0, m.index);
    var suffix = original.slice(m.index + m[1].length);
    if (reduceMotion) return; // leave the original text untouched
    var start = null, dur = 1200;
    function tick(ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = prefix + Math.round(target * eased) + suffix;
      if (p < 1) requestAnimationFrame(tick);
      else el.textContent = original;
    }
    requestAnimationFrame(tick);
  }
  var counters = [];
  document.querySelectorAll('.glance-item strong, .hero-facts dd').forEach(function (el) {
    if (/^\s*\d/.test(el.textContent)) counters.push(el);
  });
  if (counters.length) {
    if ('IntersectionObserver' in window) {
      var co = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) { animateCount(e.target); co.unobserve(e.target); }
        });
      }, { threshold: 0.4 });
      counters.forEach(function (el) { co.observe(el); });
    }
  }

  // --- Language bars grow from 0 to their written width when in view ---
  var bars = document.querySelectorAll('.lang-bar span');
  bars.forEach(function (bar) {
    bar.dataset.targetWidth = bar.style.width || '100%';
    if (!reduceMotion) {
      bar.style.transition = 'none';
      bar.style.width = '0';
      void bar.offsetWidth; // reflow so the grow animates from 0
      bar.style.transition = '';
    }
  });
  if (bars.length && !reduceMotion && 'IntersectionObserver' in window) {
    var bo = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.style.width = e.target.dataset.targetWidth;
          bo.unobserve(e.target);
        }
      });
    }, { threshold: 0.5 });
    bars.forEach(function (bar) { bo.observe(bar); });
  }
})();
