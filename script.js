// Joel Thomas portfolio (Minimal): reveals, scrollspy, theme, copy, share, progress.
// Motion and helpers only. No content, links or facts are changed by this file.
(function () {
  'use strict';
  var docEl = document.documentElement;
  docEl.classList.add('js');

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---- Theme: toggle, persist, keep the theme-color meta in sync ----
  // The early script in <head> already applied the saved (or system) theme
  // before first paint; this only wires up the toggle and keeps it in sync.
  var themeToggle = document.getElementById('themeToggle');
  var themeMeta = document.getElementById('themeColorMeta');
  function syncToggle(theme) {
    if (!themeToggle) { return; }
    themeToggle.setAttribute('aria-pressed', theme === 'dark' ? 'true' : 'false');
    themeToggle.setAttribute('aria-label', theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
  }
  function applyTheme(theme) {
    docEl.setAttribute('data-theme', theme);
    try { localStorage.setItem('jt-theme', theme); } catch (e) { /* private mode */ }
    if (themeMeta) { themeMeta.setAttribute('content', theme === 'dark' ? '#161513' : '#f5f2ec'); }
    syncToggle(theme);
  }
  if (themeToggle) {
    syncToggle(docEl.getAttribute('data-theme') || 'light');
    themeToggle.addEventListener('click', function () {
      applyTheme(docEl.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
    });
  }

  // ---- Gentle fade/slide reveals, staggered within each sibling group ----
  var revealEls = Array.prototype.slice.call(document.querySelectorAll('[data-reveal]'));
  if (!reduceMotion) {
    var groups = [];
    revealEls.forEach(function (el) {
      var parent = el.parentElement, g = null, i;
      for (i = 0; i < groups.length; i++) { if (groups[i].parent === parent) { g = groups[i]; break; } }
      if (!g) { g = { parent: parent, items: [] }; groups.push(g); }
      g.items.push(el);
    });
    groups.forEach(function (g) {
      g.items.forEach(function (el, idx) {
        if (idx > 0) { el.style.transitionDelay = (Math.min(idx, 4) * 70) + 'ms'; }
      });
    });
  }
  if (reduceMotion || !('IntersectionObserver' in window)) {
    revealEls.forEach(function (el) { el.classList.add('in'); });
  } else {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach(function (el) { observer.observe(el); });
  }

  // ---- Scroll progress hairline ----
  var progress = document.getElementById('scrollProgress');
  function updateProgress() {
    if (!progress) { return; }
    var max = docEl.scrollHeight - docEl.clientHeight;
    var p = max > 0 ? (docEl.scrollTop || document.body.scrollTop) / max : 0;
    progress.style.transform = 'scaleX(' + p + ')';
  }
  window.addEventListener('scroll', updateProgress, { passive: true });
  window.addEventListener('resize', updateProgress);
  updateProgress();

  // ---- Copy helpers (clipboard API with execCommand fallback) ----
  function copyText(text, btn, feedback) {
    var original = btn.getAttribute('data-original') || btn.textContent;
    btn.setAttribute('data-original', original);
    function done() {
      btn.textContent = feedback || 'Copied';
      btn.classList.add('copied');
      window.setTimeout(function () {
        btn.textContent = original;
        btn.classList.remove('copied');
      }, 2000);
    }
    function fallback() {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'absolute';
      ta.style.left = '-9999px';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); done(); } catch (e) { /* clipboard unavailable */ }
      document.body.removeChild(ta);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, fallback);
    } else {
      fallback();
    }
  }
  function bindCopy(id) {
    var btn = document.getElementById(id);
    if (!btn) { return; }
    btn.addEventListener('click', function () { copyText(btn.getAttribute('data-copy'), btn, 'Copied'); });
  }
  bindCopy('copyEmailBtn');
  bindCopy('copyPhoneBtn');

  // ---- Share: native share sheet, clipboard fallback ----
  var shareBtn = document.getElementById('shareBtn');
  if (shareBtn) {
    shareBtn.addEventListener('click', function () {
      var url = window.location.href;
      if (navigator.share) {
        navigator.share({ title: document.title, text: 'Joel Thomas, Accountant, UAE', url: url }).catch(function () { /* dismissed */ });
      } else {
        copyText(url, shareBtn, 'Link copied');
      }
    });
  }

  // ---- Floating pill nav: scrollspy, number bubble, tap bubble for top ----
  var pillNo = document.getElementById('pillNo');
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.pill-nav a[data-spy]'));
  var sectionNos = { about: '01.', expertise: '03.', experience: '04.', skills: '05.', education: '06.', international: '07.', contact: '08.' };
  var spySections = navLinks.map(function (link) {
    return document.getElementById(link.getAttribute('data-spy'));
  }).filter(Boolean);

  function setActive(id) {
    navLinks.forEach(function (link) {
      link.classList.toggle('active', link.getAttribute('data-spy') === id);
    });
    if (pillNo && sectionNos[id]) { pillNo.textContent = sectionNos[id]; }
  }

  if ('IntersectionObserver' in window && spySections.length) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { setActive(entry.target.id); }
      });
    }, { rootMargin: '-30% 0px -55% 0px' });
    spySections.forEach(function (section) { spy.observe(section); });
  }

  // Education (06) and International (07) have no pill link, but the number
  // bubble should still read 06./07. while they are in view, instead of
  // sticking on the previous section's number.
  var numberSections = ['education', 'international'].map(function (id) {
    return document.getElementById(id);
  }).filter(Boolean);
  if ('IntersectionObserver' in window && numberSections.length) {
    var numSpy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting && pillNo && sectionNos[entry.target.id]) {
          pillNo.textContent = sectionNos[entry.target.id];
        }
      });
    }, { rootMargin: '-30% 0px -55% 0px' });
    numberSections.forEach(function (section) { numSpy.observe(section); });
  }

  // Tapping the number bubble scrolls back to the top.
  if (pillNo) {
    pillNo.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
    });
  }
})();
