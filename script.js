// Joel Thomas portfolio: nav, theme, loader, reveals, counters, cursor, parallax.
// Design and motion only. No content, links or facts are changed by this file.
(function () {
  'use strict';
  var docEl = document.documentElement;
  docEl.classList.add('js');
  var body = document.body;
  body.classList.add('loading');
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(pointer: fine)').matches;
  var hasGsap = typeof window.gsap !== 'undefined';
  var hasST = hasGsap && typeof window.ScrollTrigger !== 'undefined';
  if (hasST) { window.gsap.registerPlugin(window.ScrollTrigger); }

  // Loader: hide on load, or after 1.4s at the latest, then start the hero.
  var loader = document.getElementById('loader');
  var loaded = false;
  function finishLoad() {
    if (loaded) return;
    loaded = true;
    if (loader) loader.classList.add('done');
    body.classList.remove('loading');
    body.classList.add('hero-ready');
  }
  window.addEventListener('load', function () { setTimeout(finishLoad, 350); });
  setTimeout(finishLoad, 1400);

  // Theme toggle: dark default, light on request, remembered locally.
  var themeToggle = document.getElementById('themeToggle');
  try {
    var saved = window.localStorage.getItem('jt-theme');
    if (saved === 'light' || saved === 'dark') docEl.setAttribute('data-theme', saved);
  } catch (e) { /* storage unavailable, keep default */ }
  function syncThemeBtn() {
    if (!themeToggle) return;
    var light = docEl.getAttribute('data-theme') === 'light';
    themeToggle.setAttribute('aria-pressed', light ? 'true' : 'false');
    themeToggle.setAttribute('aria-label', light ? 'Switch to dark theme' : 'Switch to light theme');
  }
  if (themeToggle) {
    themeToggle.addEventListener('click', function () {
      var next = docEl.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
      docEl.setAttribute('data-theme', next);
      try { window.localStorage.setItem('jt-theme', next); } catch (e) { /* ignore */ }
      syncThemeBtn();
    });
    syncThemeBtn();
  }

  // Mobile nav toggle.
  var toggle = document.getElementById('navToggle');
  var links = document.getElementById('navLinks');
  if (toggle && links) {
    toggle.addEventListener('click', function () {
      var open = links.classList.toggle('open');
      toggle.classList.toggle('open', open);
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    });
    links.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () {
        links.classList.remove('open');
        toggle.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
        toggle.setAttribute('aria-label', 'Open menu');
      });
    });
  }

  // Header state and scroll progress bar.
  var header = document.querySelector('.site-header');
  var progress = document.getElementById('scrollProgress');
  var ticking = false;
  function onScroll() {
    ticking = false;
    if (header) header.classList.toggle('scrolled', window.scrollY > 8);
    if (progress) {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      progress.style.width = (max > 0 ? (window.scrollY / max) * 100 : 0) + '%';
    }
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
  }, { passive: true });
  onScroll();

  // Lenis smooth scroll when available, skipped for reduced motion.
  var lenis = null;
  if (!reduceMotion && typeof window.Lenis !== 'undefined') {
    try {
      lenis = new window.Lenis({ duration: 1.15, smoothWheel: true });
      var rafLenis = function (time) { lenis.raf(time); requestAnimationFrame(rafLenis); };
      requestAnimationFrame(rafLenis);
      if (hasST) {
        lenis.on('scroll', window.ScrollTrigger.update);
        window.gsap.ticker.add(function (time) { lenis.raf(time * 1000); });
        window.gsap.ticker.lagSmoothing(0);
      }
    } catch (e) { lenis = null; }
  }

  // Anchor links: route through Lenis when it is running.
  document.querySelectorAll('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var id = a.getAttribute('href');
      if (id.length < 2) return;
      var target = document.querySelector(id);
      if (!target) return;
      if (lenis) {
        e.preventDefault();
        lenis.scrollTo(target, { offset: -72 });
      }
    });
  });

  // Scroll reveals.
  var revealEls = document.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window && !reduceMotion) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { entry.target.classList.add('in'); io.unobserve(entry.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('in'); });
  }

  // Active nav link for the section in view.
  var navAnchors = links ? links.querySelectorAll('a[data-spy]') : [];
  var spySections = [];
  navAnchors.forEach(function (a) {
    var sec = document.getElementById(a.getAttribute('data-spy'));
    if (sec) spySections.push({ link: a, sec: sec });
  });
  if ('IntersectionObserver' in window && spySections.length) {
    var so = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          navAnchors.forEach(function (a) { a.classList.remove('active'); });
          spySections.forEach(function (s) { if (s.sec === entry.target) s.link.classList.add('active'); });
        }
      });
    }, { rootMargin: '-30% 0px -60% 0px' });
    spySections.forEach(function (s) { so.observe(s.sec); });
  }

  // Animated counters: .count spans count 0 to data-count once, then rest exactly.
  function animateCount(el) {
    var target = parseInt(el.getAttribute('data-count'), 10);
    if (isNaN(target)) return;
    if (reduceMotion) { el.textContent = String(target); return; }
    var start = null, dur = 1400;
    function tick(ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = String(Math.round(target * eased));
      if (p < 1) requestAnimationFrame(tick);
      else el.textContent = String(target);
    }
    requestAnimationFrame(tick);
  }
  var counters = document.querySelectorAll('.count');
  if (counters.length && 'IntersectionObserver' in window) {
    var co = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { animateCount(entry.target); co.unobserve(entry.target); }
      });
    }, { threshold: 0.4 });
    counters.forEach(function (el) { co.observe(el); });
  }

  // About statement: words light up one by one as you scroll.
  var statement = document.getElementById('statement');
  if (statement) {
    var words = statement.querySelectorAll('.w');
    if (hasST && !reduceMotion) {
      window.gsap.to(words, {
        color: '#172235', stagger: 0.08, ease: 'none',
        scrollTrigger: { trigger: statement, start: 'top 78%', end: 'bottom 45%', scrub: true }
      });
    } else if ('IntersectionObserver' in window && !reduceMotion) {
      var wo = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          words.forEach(function (w, i) { setTimeout(function () { w.classList.add('lit'); }, i * 70); });
          wo.disconnect();
        });
      }, { threshold: 0.4 });
      wo.observe(statement);
    } else {
      words.forEach(function (w) { w.classList.add('lit'); });
    }
  }

  // Experience timeline: gold line draws as you scroll.
  var timeline = document.getElementById('timeline');
  if (timeline) {
    var line = document.createElement('div');
    line.className = 'timeline-progress';
    line.setAttribute('aria-hidden', 'true');
    timeline.appendChild(line);
    if (hasST && !reduceMotion) {
      window.gsap.fromTo(line, { scaleY: 0 }, {
        scaleY: 1, ease: 'none',
        scrollTrigger: { trigger: timeline, start: 'top 75%', end: 'bottom 60%', scrub: true }
      });
    } else if (!reduceMotion) {
      var updateLine = function () {
        var r = timeline.getBoundingClientRect();
        var total = r.height - window.innerHeight * 0.25;
        var done = Math.min(Math.max((window.innerHeight * 0.75 - r.top) / total, 0), 1);
        line.style.transform = 'scaleY(' + done + ')';
      };
      window.addEventListener('scroll', function () { requestAnimationFrame(updateLine); }, { passive: true });
      updateLine();
    } else {
      line.style.transform = 'scaleY(1)';
    }
    // Stagger duty bullets in as each role card arrives.
    if ('IntersectionObserver' in window && !reduceMotion) {
      var doObs = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.querySelectorAll('.exp-duties li').forEach(function (li, i) {
            li.style.opacity = '0';
            li.style.transform = 'translateX(12px)';
            li.style.transition = 'opacity .5s ease ' + (i * 60) + 'ms, transform .5s ease ' + (i * 60) + 'ms';
            requestAnimationFrame(function () { li.style.opacity = '1'; li.style.transform = 'none'; });
          });
          doObs.unobserve(entry.target);
        });
      }, { threshold: 0.2 });
      timeline.querySelectorAll('.timeline-item').forEach(function (item) { doObs.observe(item); });
    }
  }

  // Hero parallax: photo drifts with the pointer, glow drifts opposite.
  var hero = document.getElementById('hero');
  var heroPhoto = document.getElementById('heroPhoto');
  var heroGlow = document.querySelector('.hero-glow');
  if (hero && heroPhoto && !reduceMotion && finePointer) {
    hero.addEventListener('pointermove', function (e) {
      var r = hero.getBoundingClientRect();
      var nx = (e.clientX - r.left) / r.width - 0.5;
      var ny = (e.clientY - r.top) / r.height - 0.5;
      heroPhoto.style.transform = 'translate(' + (nx * 10) + 'px,' + (ny * 7) + 'px)';
      if (heroGlow) heroGlow.style.transform = 'translate(' + (nx * -18) + 'px,' + (ny * -12) + 'px)';
    });
    hero.addEventListener('pointerleave', function () {
      heroPhoto.style.transform = '';
      if (heroGlow) heroGlow.style.transform = '';
    });
  }

  // Magnetic buttons, fine pointers only.
  if (!reduceMotion && finePointer) {
    document.querySelectorAll('.btn.magnetic').forEach(function (btn) {
      btn.addEventListener('pointermove', function (e) {
        var r = btn.getBoundingClientRect();
        var x = e.clientX - (r.left + r.width / 2);
        var y = e.clientY - (r.top + r.height / 2);
        btn.style.transform = 'translate(' + (x * 0.18) + 'px,' + (y * 0.28) + 'px)';
      });
      btn.addEventListener('pointerleave', function () { btn.style.transform = ''; });
    });
  }

  // Bento cards: tilt plus a spotlight glow that follows the cursor.
  if (!reduceMotion && finePointer) {
    document.querySelectorAll('[data-tilt]').forEach(function (card) {
      card.addEventListener('pointermove', function (e) {
        var r = card.getBoundingClientRect();
        var px = e.clientX - r.left;
        var py = e.clientY - r.top;
        card.style.setProperty('--mx', px + 'px');
        card.style.setProperty('--my', py + 'px');
        var rx = ((py / r.height) - 0.5) * -4;
        var ry = ((px / r.width) - 0.5) * 4;
        card.style.transform = 'perspective(900px) rotateX(' + rx + 'deg) rotateY(' + ry + 'deg) translateY(-4px)';
      });
      card.addEventListener('pointerleave', function () { card.style.transform = ''; });
    });
  }

  // Custom cursor, desktop fine pointers only.
  var dot = document.getElementById('cursorDot');
  var ring = document.getElementById('cursorRing');
  if (dot && ring && !reduceMotion && finePointer) {
    body.classList.add('has-cursor');
    var mx = -100, my = -100, rx = -100, ry = -100;
    document.addEventListener('pointermove', function (e) { mx = e.clientX; my = e.clientY; }, { passive: true });
    (function loopCursor() {
      rx += (mx - rx) * 0.16;
      ry += (my - ry) * 0.16;
      dot.style.transform = 'translate(' + (mx - 4) + 'px,' + (my - 4) + 'px)';
      var half = ring.classList.contains('grow') ? 32 : 18;
      ring.style.transform = 'translate(' + (rx - half) + 'px,' + (ry - half) + 'px)';
      requestAnimationFrame(loopCursor);
    })();
    document.querySelectorAll('a, button, [data-cursor="grow"]').forEach(function (el) {
      el.addEventListener('pointerenter', function () { ring.classList.add('grow'); });
      el.addEventListener('pointerleave', function () { ring.classList.remove('grow'); });
    });
  }

  // Back to top.
  var toTop = document.getElementById('toTop');
  if (toTop) {
    toTop.addEventListener('click', function () {
      if (lenis) lenis.scrollTo(0);
      else window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
    });
  }
})();
