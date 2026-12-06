// Joel Thomas portfolio (Minimal): gentle reveals + pill-nav scrollspy.
// Motion only. No content, links or facts are changed by this file.
(function () {
  'use strict';
  var docEl = document.documentElement;
  docEl.classList.add('js');

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Gentle fade/slide reveals. Content stays visible without JS
  // because the hiding styles only apply under html.js.
  var revealEls = Array.prototype.slice.call(document.querySelectorAll('[data-reveal]'));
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

  // Floating pill nav: highlight the section in view and update the
  // number bubble (01. About, 03. Expertise, 04. Experience, 05. Skills, 08. Contact).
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
})();
