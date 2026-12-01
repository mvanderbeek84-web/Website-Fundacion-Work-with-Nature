/* Fundación Work with Nature · page behaviour (no libraries) */
(function () {
  'use strict';
  var C = window.WWN_CONTENT || { settings: {}, en: {}, es: {} };
  var S = C.settings || {};
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------- Review mode: ?review outlines every placeholder / draft text ---------- */
  if (/[?&]review\b/.test(location.search)) {
    var st = document.createElement('style');
    st.textContent = '[data-todo]{outline:2px dashed #D97706!important;outline-offset:2px}';
    document.head.appendChild(st);
  }

  /* ---------- Map: Google Maps only loads after a click ---------- */
  $$('[data-map-load]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var box = btn.parentNode, f = document.createElement('iframe');
      f.src = box.getAttribute('data-map-src');
      f.title = tr('con.map'); f.setAttribute('data-i18n-title', 'con.map');
      f.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
      f.setAttribute('allowfullscreen', '');
      box.replaceChild(f, btn);
    });
  });

  /* ---------- Hero background video ---------- */
  (function () {
    var v = document.getElementById('heroVideo'), btn = document.getElementById('heroPause');
    if (!v) return;
    var saveData = navigator.connection && navigator.connection.saveData;
    if (reduce || saveData) return; // the still photo stays
    v.src = 'assets/video/hero-loop-' + (Math.max(screen.width, screen.height) * (window.devicePixelRatio || 1) > 1600 && window.innerWidth > 700 ? '1080p' : '720p') + '.mp4';
    v.addEventListener('playing', function () { v.classList.add('on'); if (btn) btn.hidden = false; });
    var p = v.play(); if (p && p.catch) p.catch(function () {});
    if (btn) btn.addEventListener('click', function () {
      if (v.paused) { v.play(); btn.setAttribute('aria-pressed', 'false'); } else { v.pause(); btn.setAttribute('aria-pressed', 'true'); }
    });
  })();

  /* ---------- Language (EN / ES) ---------- */
  var lang = 'en';
  try { lang = localStorage.getItem('wwn-lang') || ''; } catch (e) {}
  if (!lang) lang = /^es\b/i.test(navigator.language || '') ? 'es' : 'en';
  if (lang !== 'en' && lang !== 'es') lang = 'en';

  function tr(key) { var d = C[lang] || {}; return key in d ? d[key] : (C.en[key] || ''); }
  function fmt(n) { return lang === 'es' ? String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.') : Number(n).toLocaleString('en-US'); }

  function applyLang() {
    document.documentElement.lang = lang;
    $$('[data-i18n]').forEach(function (el) {
      var v = tr(el.getAttribute('data-i18n'));
      if (el.hasAttribute('data-year')) v = v.replace('{year}', new Date().getFullYear());
      el.textContent = v;
    });
    $$('[data-i18n-html]').forEach(function (el) { el.innerHTML = tr(el.getAttribute('data-i18n-html')); });
    $$('[data-i18n-alt]').forEach(function (el) { el.alt = tr(el.getAttribute('data-i18n-alt')); });
    $$('[data-i18n-aria]').forEach(function (el) { el.setAttribute('aria-label', tr(el.getAttribute('data-i18n-aria'))); });
    $$('[data-i18n-title]').forEach(function (el) { el.title = tr(el.getAttribute('data-i18n-title')); });
    $$('[data-lang-toggle] [data-l]').forEach(function (s) { s.setAttribute('aria-current', s.getAttribute('data-l') === lang ? 'true' : 'false'); });
    $$('[data-adopt]').forEach(function (a) { a.href = (lang === 'es' && S.adoptUrlEs) || S.adoptUrl || a.href; });
    $$('[data-tours]').forEach(function (a) { if (S.toursUrl) a.href = S.toursUrl; });
    $$('.figs .num, .donate-figs b').forEach(function (b) { if (/^[\d,.]+\+?$/.test(b.textContent)) { var raw = b.textContent.replace(/[^\d]/g, ''); b.textContent = fmt(raw) + (/\+$/.test(b.textContent) ? '+' : ''); } });
    updateAdopt();
    renderCount(countK);
  }
  $$('[data-lang-toggle]').forEach(function (b) {
    b.addEventListener('click', function () {
      lang = lang === 'en' ? 'es' : 'en';
      try { localStorage.setItem('wwn-lang', lang); } catch (e) {}
      applyLang();
    });
  });

  /* ---------- Mobile menu ---------- */
  var menuBtn = $('.menu-btn'), nav = $('#nav');
  if (menuBtn && nav) {
    var setMenu = function (open) { nav.classList.toggle('open', open); menuBtn.setAttribute('aria-expanded', String(open)); };
    menuBtn.addEventListener('click', function () { setMenu(!nav.classList.contains('open')); });
    $$('a', nav).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); menuBtn.focus(); } });
  }

  /* ---------- Hero count-up ---------- */
  var counters = $$('[data-count]'), countK = 1, raf = 0;
  function renderCount(k) {
    counters.forEach(function (el) {
      var target = +el.getAttribute('data-count'), suf = el.getAttribute('data-suffix') || '';
      if (el.hasAttribute('data-kids') && lang === 'es') { el.textContent = k >= 1 ? 'Cientos' : fmt(Math.round(target * k)); return; }
      el.textContent = fmt(Math.round(target * k)) + suf;
    });
  }
  function runCount(delay) {
    cancelAnimationFrame(raf);
    var start = performance.now() + (delay || 0), dur = 2200;
    countK = 0; renderCount(0);
    var step = function (now) {
      var t = Math.min(1, Math.max(0, (now - start) / dur));
      countK = 1 - Math.pow(1 - t, 3); renderCount(countK);
      if (t < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
  }
  var stats = $('#heroStats');
  if (stats && !reduce && 'IntersectionObserver' in window) {
    var first = true;
    new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { runCount(first ? 1100 : 150); first = false; }
        else { cancelAnimationFrame(raf); countK = 0; renderCount(0); }
      });
    }, { threshold: 0.4 }).observe(stats);
  }

  /* ---------- Pillar rows: side arrows, keyboard ---------- */
  $$('.row').forEach(function (row) {
    var track = $('.track', row), prev = $('.side-l', row), next = $('.side-r', row);
    if (!track) return;
    var update = function () {
      var max = track.scrollWidth - track.clientWidth - 4;
      if (prev) prev.disabled = track.scrollLeft <= 4;
      if (next) next.disabled = track.scrollLeft >= max;
    };
    var go = function (dir) {
      var blocks = $$('.blk', track), left = track.scrollLeft, pad = parseFloat(getComputedStyle(track).paddingLeft) || 0, target = null;
      if (dir > 0) { for (var i = 0; i < blocks.length; i++) { var x = blocks[i].offsetLeft - pad; if (x > left + 8) { target = x; break; } } }
      else { for (var j = blocks.length - 1; j >= 0; j--) { var y = blocks[j].offsetLeft - pad; if (y < left - 8) { target = y; break; } } }
      if (target === null) target = dir > 0 ? track.scrollWidth : 0;
      track.scrollTo({ left: target, behavior: reduce ? 'auto' : 'smooth' });
    };
    [prev, next].forEach(function (b) { if (b) b.addEventListener('click', function () { go(+b.getAttribute('data-dir')); }); });
    track.addEventListener('keydown', function (e) {
      if (e.target !== track) return;
      if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
    });
    track.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
  });

  /* ---------- Video lightbox ---------- */
  var lb = $('#lightbox'), lbVideo = $('#lbVideo'), lbTitle = $('#lbTitle'), opener = null;
  function closeLb() {
    if (!lb) return;
    lbVideo.pause(); lbVideo.innerHTML = ''; lbVideo.removeAttribute('src'); lbVideo.load();
    if (lb.open && lb.close) lb.close(); else lb.removeAttribute('open');
    document.body.style.overflow = '';
    if (opener) opener.focus();
  }
  if (S.showVideos === false) {
    $$('[data-video]').forEach(function (btn) {
      btn.classList.add('vid-off'); btn.disabled = true; btn.removeAttribute('aria-haspopup');
      var sm = $('.vcap small', btn); if (sm) sm.setAttribute('data-i18n', 'c.soon');
      var sr = $('.sr-only', btn); if (sr) sr.remove();
      btn.removeAttribute('data-video');
    });
  }
  $$('[data-video]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      if (!lb) return;
      opener = btn;
      var name = btn.getAttribute('data-video');
      lbTitle.textContent = tr(btn.getAttribute('data-title-key'));
      lbVideo.poster = 'assets/video/' + name + '-poster.jpg';
      lbVideo.innerHTML = '';
      (S.videoFolders || ['assets/video/']).forEach(function (dir) {
        var src = document.createElement('source'); src.src = dir + name + '-720p.mp4'; src.type = 'video/mp4'; lbVideo.appendChild(src);
      });
      lbVideo.load();
      if (lb.showModal) lb.showModal(); else lb.setAttribute('open', '');
      document.body.style.overflow = 'hidden';
      var p = lbVideo.play(); if (p && p.catch) p.catch(function () {});
      $('[data-close]', lb).focus();
    });
  });
  /* Research films: always playable, portrait */
  $$('[data-film]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      if (!lb) return;
      opener = btn;
      var name = btn.getAttribute('data-film');
      lbTitle.textContent = tr(btn.getAttribute('data-title-key'));
      if (!btn.classList.contains('cam')) lb.classList.add('lb-portrait');
      lbVideo.poster = 'assets/video/' + name + '-poster.jpg';
      lbVideo.innerHTML = '';
      var src = document.createElement('source'); src.src = 'assets/video/' + name + '-720p.mp4'; src.type = 'video/mp4'; lbVideo.appendChild(src);
      lbVideo.load();
      if (lb.showModal) lb.showModal(); else lb.setAttribute('open', '');
      document.body.style.overflow = 'hidden';
      var p = lbVideo.play(); if (p && p.catch) p.catch(function () {});
      $('[data-close]', lb).focus();
    });
  });
  if (lb) {
    lb.addEventListener('close', function () { lb.classList.remove('lb-portrait'); });
    $('[data-close]', lb).addEventListener('click', closeLb);
    lb.addEventListener('cancel', function (e) { e.preventDefault(); closeLb(); });
    lb.addEventListener('click', function (e) { if (e.target === lb) closeLb(); });
  }

  /* ---------- Photo gallery: click a photo to see it large ---------- */
  var galRows = $('[data-gallery]'), plb = $('#photoLb');
  if (galRows && plb) {
    var gal = JSON.parse(galRows.getAttribute('data-gallery') || '[]'), gi = 0, galOpener = null;
    var plbImg = $('#plbImg'), plbCap = $('#plbCap');
    var showPhoto = function (i) {
      gi = (i + gal.length) % gal.length;
      var f = gal[gi], isGal = typeof f === 'string', cap = tr(isGal ? 'gal.' + f : f[1]);
      plbImg.src = isGal ? 'assets/img/gallery/' + f + '-l.jpg' : f[0]; plbImg.alt = cap; plbCap.textContent = cap;
    };
    var closePlb = function () {
      if (plb.open && plb.close) plb.close(); else plb.removeAttribute('open');
      document.body.style.overflow = '';
      if (galOpener) galOpener.focus();
    };
    $$('.gal-item', galRows).forEach(function (b) {
      b.addEventListener('click', function () {
        galOpener = b.getAttribute('aria-hidden') ? null : b;
        showPhoto(+b.getAttribute('data-gal'));
        if (plb.showModal) plb.showModal(); else plb.setAttribute('open', '');
        document.body.style.overflow = 'hidden';
        $('[data-close]', plb).focus();
      });
    });
    $$('[data-gal-step]', plb).forEach(function (b) { b.addEventListener('click', function () { showPhoto(gi + +b.getAttribute('data-gal-step')); }); });
    $('[data-close]', plb).addEventListener('click', closePlb);
    plb.addEventListener('cancel', function (e) { e.preventDefault(); closePlb(); });
    plb.addEventListener('click', function (e) { if (e.target === plb) closePlb(); });
    plb.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); showPhoto(gi + 1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); showPhoto(gi - 1); }
    });
  }

  /* ---------- Adopt selector ---------- */
  function updateAdopt() {
    var btn = $('#adoptBtn'); if (!btn) return;
    var sel = $('#adoptForm input[name="m2"]:checked'), m = sel ? +sel.value : 40;
    var eur = m * (S.pricePerM2 || 2.5);
    var eurTxt = lang === 'es' ? String(eur).replace('.', ',') : String(eur);
    btn.textContent = tr('don.cta').replace('{m}', m).replace('{eur}', eurTxt);
  }
  $$('#adoptForm input[name="m2"]').forEach(function (r) { r.addEventListener('change', updateAdopt); });
  var adoptForm = $('#adoptForm'); if (adoptForm) adoptForm.addEventListener('submit', function (e) { e.preventDefault(); });

  /* ---------- Contact form (opens the visitor's email app until a form service is connected) ---------- */
  var form = $('#contactForm');
  if (form) {
    var fields = [['f-name', 'e-name', 'con.errName', function (v) { return v.trim().length > 0; }],
      ['f-email', 'e-email', 'con.errEmail', function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()); }],
      ['f-msg', 'e-msg', 'con.errMsg', function (v) { return v.trim().length > 0; }]];
    var check = function (f, show) {
      var input = document.getElementById(f[0]), err = document.getElementById(f[1]), ok = f[3](input.value);
      if (ok) { input.removeAttribute('aria-invalid'); err.textContent = ''; }
      else if (show) { input.setAttribute('aria-invalid', 'true'); err.textContent = tr(f[2]); }
      return ok;
    };
    fields.forEach(function (f) {
      var input = document.getElementById(f[0]);
      input.addEventListener('blur', function () { if (input.value) check(f, true); });
      input.addEventListener('input', function () { if (input.getAttribute('aria-invalid')) check(f, false); });
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var bad = fields.filter(function (f) { return !check(f, true); });
      if (bad.length) { document.getElementById(bad[0][0]).focus(); return; }
      var note = $('#formNote'); note.hidden = false;
      if (!S.contactEmail) { note.textContent = tr('con.noMail'); return; }
      var name = document.getElementById('f-name').value.trim().slice(0, 100), body = document.getElementById('f-msg').value.trim().slice(0, 1500) + '\n\n' + name + ' <' + document.getElementById('f-email').value.trim().slice(0, 254) + '>';
      location.href = 'mailto:' + S.contactEmail + '?subject=' + encodeURIComponent('Website: ' + name) + '&body=' + encodeURIComponent(body);
      note.textContent = tr('con.ok');
    });
  }

  /* ---------- Reveal on scroll ---------- */
  var rev = $$('.reveal');
  if (reduce || !('IntersectionObserver' in window)) rev.forEach(function (el) { el.classList.add('in'); });
  else {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.08 });
    rev.forEach(function (el) { io.observe(el); });
  }

  applyLang();
})();

/* Hero parallax: the photo scrolls a little slower than the page */
(function () {
  var ph = document.querySelector('.hero-photo');
  if (!ph || !window.matchMedia || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var ticking = false;
  function upd() { ticking = false; var y = window.scrollY; if (y < window.innerHeight * 1.2) ph.style.setProperty('--hero-par', (y * 0.3).toFixed(1) + 'px'); }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(upd); } }, { passive: true });
})();
