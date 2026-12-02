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
      /* Phones: the embedded map is cramped and fights with page scrolling, so open Google Maps (app) instead */
      var open = $('[data-map-open]', btn.closest('.contact-card') || document);
      if (open && window.matchMedia('(max-width: 700px), (hover: none) and (pointer: coarse)').matches) { window.open(open.href, '_blank', 'noopener'); return; }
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
    try { document.dispatchEvent(new CustomEvent('wwn:lang', { detail: lang })); } catch (e) {}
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
    menuBtn.addEventListener('click', function () { var o = !nav.classList.contains('open'); setMenu(o); if (o) { var l = $('a', nav); if (l) l.focus(); } });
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
      var blocks = $$('.blk', track), left = goal !== null ? goal : track.scrollLeft, pad = parseFloat(getComputedStyle(track).paddingLeft) || 0, target = null;
      if (dir > 0) { for (var i = 0; i < blocks.length; i++) { var x = blocks[i].offsetLeft - pad; if (x > left + 8) { target = x; break; } } }
      else { for (var j = blocks.length - 1; j >= 0; j--) { var y = blocks[j].offsetLeft - pad; if (y < left - 8) { target = y; break; } } }
      if (target === null) target = dir > 0 ? track.scrollWidth : 0;
      glide(Math.max(0, Math.min(target, track.scrollWidth - track.clientWidth)));
    };
    /* Gentle glide (ease in-out, about 0.8 s) instead of the browser's quick snap */
    var anim = 0, goal = null;
    var glide = function (to) {
      if (reduce) { track.scrollLeft = to; return; }
      cancelAnimationFrame(anim);
      var from = track.scrollLeft, dist = to - from, t0 = performance.now();
      var dur = Math.min(1000, Math.max(650, Math.abs(dist) * 1.2));
      goal = to; track.style.scrollSnapType = 'none';
      var tick = function (now) {
        var t = Math.min(1, (now - t0) / dur), e = t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
        track.scrollLeft = from + dist * e;
        if (t < 1) anim = requestAnimationFrame(tick); else { goal = null; track.style.scrollSnapType = ''; }
      };
      anim = requestAnimationFrame(tick);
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
    /* Phones: a "swipe" hint and one gentle nudge the first time the row comes into view */
    if (window.matchMedia('(max-width: 800px)').matches && 'IntersectionObserver' in window) {
      var hint = document.createElement('span');
      hint.className = 'swipe-hint'; hint.setAttribute('aria-hidden', 'true');
      hint.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
      row.appendChild(hint);
      var hideHint = function () { if (track.scrollLeft > 30) { hint.classList.add('gone'); track.removeEventListener('scroll', hideHint); } };
      track.addEventListener('scroll', hideHint, { passive: true });
      var nudged = false;
      new IntersectionObserver(function (es, ob) {
        es.forEach(function (e) {
          if (!e.isIntersecting || nudged) return;
          nudged = true; ob.disconnect();
          hint.classList.add('pulse');
          if (reduce || track.scrollLeft > 4) return;
          setTimeout(function () {
            track.removeEventListener('scroll', hideHint);
            glide(70);
            setTimeout(function () { glide(0); setTimeout(function () { track.addEventListener('scroll', hideHint, { passive: true }); }, 900); }, 560);
          }, 500);
        });
      }, { threshold: 0.6 }).observe(track);
    }
  });

  /* ---------- Lightbox motion: the frame grows out of the clicked tile and shrinks back into it ---------- */
  var LB_EASE = 'cubic-bezier(.2,.8,.2,1)', LB_MS = 460;
  function lbVisible(el) {
    if (!el || !el.getBoundingClientRect) return null;
    var r = el.getBoundingClientRect();
    if (r.width < 8 || r.bottom < 0 || r.top > innerHeight || r.right < 0 || r.left > innerWidth) return null;
    return r;
  }
  function lbFrames(o, el) {
    var t = el.getBoundingClientRect();
    if (!t.width || !t.height) return null;
    var s = Math.max(o.width / t.width, o.height / t.height);
    var ix = Math.max(0, (t.width - o.width / s) / 2), iy = Math.max(0, (t.height - o.height / s) / 2);
    var dx = (o.left + o.width / 2) - (t.left + t.width / 2), dy = (o.top + o.height / 2) - (t.top + t.height / 2);
    var rad = Math.round(14 / s);
    return [
      { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(' + s + ')', clipPath: 'inset(' + iy + 'px ' + ix + 'px round ' + rad + 'px)' },
      { transform: 'none', clipPath: 'inset(0px 0px round 20px)' }
    ];
  }
  function lbOpen(dlg, el, from) {
    if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', '');
    document.body.style.overflow = 'hidden';
    var go = function () {
      dlg.classList.add('lb-on');
      var r = from && lbVisible(from), f = r && !reduce && el.animate && lbFrames(r, el);
      if (f) el.animate(f, { duration: LB_MS, easing: LB_EASE });
      else if (el.animate) el.animate([{ opacity: 0, transform: reduce ? 'none' : 'scale(.96)' }, { opacity: 1, transform: 'none' }], { duration: reduce ? 160 : 300, easing: LB_EASE });
    };
    if (el.tagName === 'IMG' && !el.complete && el.decode) {
      var done = false, once = function () { if (!done) { done = true; go(); } };
      el.decode().then(once, once); setTimeout(once, 700);
    } else go();
  }
  function lbClose(dlg, el, to, after) {
    if (dlg.getAttribute('data-closing')) return;
    dlg.setAttribute('data-closing', '1');
    var fin = function () {
      dlg.removeAttribute('data-closing');
      if (dlg.open && dlg.close) dlg.close(); else dlg.removeAttribute('open');
      document.body.style.overflow = '';
      if (after) after();
    };
    dlg.classList.remove('lb-on');
    var r = to && lbVisible(to), f = r && !reduce && el.animate && lbFrames(r, el), a = null;
    if (f) a = el.animate([f[1], f[0]], { duration: 360, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'forwards' });
    else if (el.animate) a = el.animate([{ opacity: 1 }, { opacity: 0, transform: reduce ? 'none' : 'scale(.96)' }], { duration: reduce ? 120 : 220, fill: 'forwards' });
    if (a) a.onfinish = function () { fin(); a.cancel(); }; else fin();
  }

  /* ---------- Video lightbox ---------- */
  var lb = $('#lightbox'), lbVideo = $('#lbVideo'), lbYt = $('#lbYt'), lbTitle = $('#lbTitle'), opener = null;
  function closeLb() {
    if (!lb) return;
    lbVideo.pause();
    var yt = lbYt && !lbYt.hidden;
    lbClose(lb, yt ? lbYt : lbVideo, opener && ($('img', opener) || opener), function () {
      lbVideo.innerHTML = ''; lbVideo.removeAttribute('src'); lbVideo.load(); dropBlob();
      if (lbYt) { lbYt.innerHTML = ''; lbYt.hidden = true; lbVideo.hidden = false; }
      lb.classList.remove('lb-portrait');
      if (opener) opener.focus();
    });
  }
  /* Videos hosted on YouTube: privacy-enhanced player, only loaded after a click */
  function playYt(btn, id, portrait) {
    if (!lb || !lbYt) return;
    opener = btn;
    lbTitle.textContent = tr(btn.getAttribute('data-title-key'));
    lb.classList.toggle('lb-portrait', !!portrait);
    lbVideo.hidden = true; lbYt.hidden = false;
    var f = document.createElement('iframe');
    f.src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(id) + '?autoplay=1&rel=0&playsinline=1&cc_load_policy=0&iv_load_policy=3&enablejsapi=1&origin=' + encodeURIComponent(location.origin);
    f.title = lbTitle.textContent;
    f.setAttribute('allow', 'autoplay; encrypted-media; picture-in-picture; fullscreen');
    f.setAttribute('allowfullscreen', '');
    f.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
    /* Our films have Spanish subtitles in the picture itself; switch YouTube's own (English) captions off */
    f.addEventListener('load', function () {
      var send = function (func, args) { try { f.contentWindow.postMessage(JSON.stringify({ event: 'command', func: func, args: args || [] }), 'https://www.youtube-nocookie.com'); } catch (e) {} };
      try { f.contentWindow.postMessage(JSON.stringify({ event: 'listening', id: 'wwn' }), 'https://www.youtube-nocookie.com'); } catch (e) {}
      [300, 1200, 2500, 5000, 9000].forEach(function (ms) { setTimeout(function () { send('unloadModule', ['captions']); send('unloadModule', ['cc']); send('setOption', ['captions', 'track', {}]); }, ms); });
    });
    lbYt.innerHTML = ''; lbYt.appendChild(f);
    lbOpen(lb, lbYt, $('img', btn) || btn);
    $('[data-close]', lb).focus();
  }
  $$('[data-yt]').forEach(function (btn) {
    btn.addEventListener('click', function (e) {
      e.stopImmediatePropagation();
      playYt(btn, btn.getAttribute('data-yt'), btn.hasAttribute('data-portrait'));
    });
  });
  if (S.showVideos === false) {
    $$('[data-video]:not([data-yt])').forEach(function (btn) {
      btn.classList.add('vid-off'); btn.disabled = true; btn.removeAttribute('aria-haspopup');
      var sm = $('.vcap small', btn); if (sm) sm.setAttribute('data-i18n', 'c.soon');
      var sr = $('.sr-only', btn); if (sr) sr.remove();
      btn.removeAttribute('data-video');
    });
  }
  /* Seeking: some hosts don't answer partial (range) requests, so the browser can't jump ahead.
     If the video turns out not to be seekable, load it whole in the background and swap it in. */
  var blobUrl = null, seekTok = 0;
  function dropBlob() { seekTok++; if (blobUrl) { URL.revokeObjectURL(blobUrl); blobUrl = null; } }
  function seekFix(url) {
    dropBlob();
    var tok = seekTok;
    lbVideo.addEventListener('loadedmetadata', function check() {
      lbVideo.removeEventListener('loadedmetadata', check);
      if (tok !== seekTok || !window.fetch || !window.URL) return;
      var d = lbVideo.duration, sk = lbVideo.seekable;
      if (sk.length && sk.end(sk.length - 1) >= d - 0.5) return; // seeking works already
      fetch(url, { cache: 'no-store' }).then(function (r) { return r.ok ? r.blob() : null; }).then(function (b) {
        if (!b || tok !== seekTok) return;
        var t = lbVideo.currentTime, paused = lbVideo.paused;
        blobUrl = URL.createObjectURL(b);
        lbVideo.innerHTML = ''; lbVideo.src = blobUrl;
        lbVideo.addEventListener('loadedmetadata', function back() {
          lbVideo.removeEventListener('loadedmetadata', back);
          try { lbVideo.currentTime = t; } catch (e) {}
          if (!paused) { var q = lbVideo.play(); if (q && q.catch) q.catch(function () {}); }
        });
      }).catch(function () {});
    });
  }
  function playIn(btn, name, sources, portrait) {
    if (!lb) return;
    opener = btn;
    lbTitle.textContent = tr(btn.getAttribute('data-title-key'));
    lb.classList.toggle('lb-portrait', !!portrait);
    lbVideo.poster = 'assets/video/' + name + '-poster.jpg';
    lbVideo.innerHTML = '';
    sources.forEach(function (u) { var src = document.createElement('source'); src.src = u; src.type = 'video/mp4'; lbVideo.appendChild(src); });
    lbVideo.load();
    seekFix(sources[0]);
    lbOpen(lb, lbVideo, $('img', btn) || btn);
    var p = lbVideo.play(); if (p && p.catch) p.catch(function () {});
    $('[data-close]', lb).focus();
  }
  $$('[data-video]:not([data-yt])').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var name = btn.getAttribute('data-video');
      playIn(btn, name, (S.videoFolders || ['assets/video/']).map(function (dir) { return dir + name + '-720p.mp4'; }), false);
    });
  });
  /* Research films (portrait) and trail cams (landscape) */
  $$('[data-film]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var name = btn.getAttribute('data-film');
      playIn(btn, name, ['assets/video/' + name + '-720p.mp4'], !btn.classList.contains('cam'));
    });
  });
  if (lb) {
    $('[data-close]', lb).addEventListener('click', closeLb);
    lb.addEventListener('cancel', function (e) { e.preventDefault(); closeLb(); });
    lb.addEventListener('click', function (e) { if (e.target === lb || e.target === $('.lb-in', lb)) closeLb(); });
  }

  /* ---------- Gallery spotlight: one big photo, thumbnails, arrows, gentle auto-advance ---------- */
  (function () {
    var box = $('.spot'); if (!box) return;
    var list = JSON.parse(box.getAttribute('data-gallery') || '[]'), cur = 0, timer = null, user = false, want = null;
    var stage = $('.spot-open', box), cap = document.getElementById('spotCap'), cnt = document.getElementById('spotCount');
    var thumbs = $$('.spot-thumb', box), strip = $('.spot-strip', box);
    var go = function (i, dir) {
      i = (i + list.length) % list.length; if (i === cur) return;
      var n = list[i];
      var im = new Image(); im.className = 'spot-img'; im.width = 1800; im.height = 1200; im.decoding = 'async';
      im.alt = tr('gal.' + n); im.src = 'assets/img/gallery/' + n + '-l.jpg';
      want = im;
      var show = function () {
        if (want !== im) return;
        stage.appendChild(im);
        if (im.animate && !reduce) {
          im.animate([{ opacity: 0, transform: 'scale(1.04) translateX(' + (dir * 24) + 'px)' }, { opacity: 1, transform: 'none' }], { duration: 700, easing: 'cubic-bezier(.2,.7,.2,1)' }).onfinish = function () { if (want === im) $$('.spot-img', stage).forEach(function (x) { if (x !== im) x.remove(); }); };
        } else if (want === im) $$('.spot-img', stage).forEach(function (x) { if (x !== im) x.remove(); });
      };
      if (im.decode) im.decode().then(show, show); else show();
      cur = i; stage.setAttribute('data-gal', i);
      cap.setAttribute('data-i18n', 'gal.' + n); cap.textContent = tr('gal.' + n);
      cnt.textContent = (i + 1) + ' / ' + list.length;
      thumbs.forEach(function (t, k) { t.classList.toggle('on', k === i); if (k === i) t.setAttribute('aria-current', 'true'); else t.removeAttribute('aria-current'); });
      var t = thumbs[i]; if (t) strip.scrollTo({ left: t.offsetLeft - strip.clientWidth / 2 + t.offsetWidth / 2, behavior: reduce ? 'auto' : 'smooth' });
    };
    var stop = function () { user = true; clearInterval(timer); };
    $$('[data-spot]', box).forEach(function (b) { b.addEventListener('click', function () { stop(); var d = +b.getAttribute('data-spot'); go(cur + d, d); }); });
    thumbs.forEach(function (t) { t.addEventListener('click', function () { stop(); var i = +t.getAttribute('data-i'); go(i, i > cur ? 1 : -1); }); });
    box.addEventListener('keydown', function (e) {
      if (e.target.closest('dialog')) return;
      if (e.key === 'ArrowRight') { stop(); go(cur + 1, 1); }
      if (e.key === 'ArrowLeft') { stop(); go(cur - 1, -1); }
    });
    var sx = null;
    stage.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
    stage.addEventListener('touchend', function (e) { if (sx === null) return; var dx = e.changedTouches[0].clientX - sx; sx = null; if (Math.abs(dx) > 50) { stop(); go(cur + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1); } }, { passive: true });
    /* Auto-advance every 6 s while the gallery is on screen, until the visitor takes over */
    if (!reduce && 'IntersectionObserver' in window) {
      var hover = false;
      box.addEventListener('mouseenter', function () { hover = true; }); box.addEventListener('mouseleave', function () { hover = false; });
      new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          clearInterval(timer);
          if (e.isIntersecting && !user) timer = setInterval(function () { if (!hover && !document.hidden && !box.contains(document.activeElement)) go(cur + 1, 1); }, 6000);
        });
      }, { threshold: 0.5 }).observe(box);
    }
  })();

  /* ---------- Photo gallery: click a photo to see it large ---------- */
  /* Moving ribbon: only the first photo is in the tab order; the viewer's arrows reach the rest */
  var firstTab = true;
  $$('.gal-rows .gal-item').forEach(function (b) { if (firstTab && !b.getAttribute('aria-hidden')) firstTab = false; else b.setAttribute('tabindex', '-1'); });
  var galRows = $('[data-gallery]'), plb = $('#photoLb');
  if (galRows && plb) {
    var gal = JSON.parse(galRows.getAttribute('data-gallery') || '[]'), gi = 0, galOpener = null, openGi = 0;
    var plbImg = $('#plbImg'), plbCap = $('#plbCap'), plbCount = $('#plbCount');
    var srcOf = function (f) { return typeof f === 'string' ? 'assets/img/gallery/' + f + '-l.jpg' : f[0]; };
    var stepTok = 0;
    var showPhoto = function (i, dir) {
      gi = (i + gal.length) % gal.length;
      var f = gal[gi], cap = tr(typeof f === 'string' ? 'gal.' + f : f[1]), src = srcOf(f);
      if (plbCount) plbCount.textContent = (gi + 1) + ' / ' + gal.length;
      [1, -1].forEach(function (d) { var im = new Image(); im.src = srcOf(gal[(gi + d + gal.length) % gal.length]); });
      if (!dir || !plbImg.animate) { plbImg.src = src; plbImg.alt = cap; plbCap.textContent = cap; return; }
      /* Smooth step: load the next photo first, then cross-fade and slide it over the previous one */
      var tok = ++stepTok, pre = new Image(); pre.src = src;
      var swap = function () {
        if (tok !== stepTok) return;
        var fig = plbImg.parentNode, fr = fig.getBoundingClientRect(), r = plbImg.getBoundingClientRect();
        $$('.plb-ghost', fig).forEach(function (g) { g.remove(); });
        var ghost = plbImg.cloneNode(false);
        ghost.removeAttribute('id'); ghost.className = 'plb-ghost'; ghost.alt = ''; ghost.setAttribute('aria-hidden', 'true');
        ghost.style.cssText = 'position:absolute;left:' + (r.left - fr.left) + 'px;top:' + (r.top - fr.top) + 'px;width:' + r.width + 'px;height:' + r.height + 'px;max-width:none;max-height:none;pointer-events:none';
        fig.appendChild(ghost);
        plbImg.src = src; plbImg.alt = cap; plbCap.textContent = cap;
        var ms = reduce ? 200 : 620, ease = 'cubic-bezier(.45,0,.2,1)', shift = reduce ? 0 : 60;
        ghost.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateX(' + (-dir * shift) + 'px) scale(.97)' }], { duration: ms, easing: ease, fill: 'forwards' }).onfinish = function () { ghost.remove(); };
        plbImg.animate([{ opacity: 0, transform: 'translateX(' + (dir * shift) + 'px) scale(.97)' }, { opacity: 1, transform: 'none' }], { duration: ms, easing: ease });
      };
      if (pre.decode) pre.decode().then(swap, swap); else { pre.onload = swap; pre.onerror = swap; }
    };
    var tileFor = function () {
      if (gi === openGi && galOpener) return $('img', galOpener) || galOpener;
      var c = $$('.gal-item[data-gal="' + gi + '"]').filter(function (b) { return lbVisible(b); })[0];
      return c ? ($('img', c) || c) : null;
    };
    var closePlb = function () {
      lbClose(plb, plbImg, tileFor(), function () { if (galOpener && !galOpener.getAttribute('aria-hidden')) galOpener.focus(); });
    };
    $$('.gal-item').forEach(function (b) {
      b.addEventListener('click', function () {
        galOpener = b; openGi = +b.getAttribute('data-gal');
        showPhoto(openGi);
        lbOpen(plb, plbImg, $('img', b) || b);
        $('[data-close]', plb).focus();
      });
    });
    $$('[data-gal-step]', plb).forEach(function (b) { b.addEventListener('click', function () { var d = +b.getAttribute('data-gal-step'); showPhoto(gi + d, d); }); });
    $('[data-close]', plb).addEventListener('click', closePlb);
    plb.addEventListener('cancel', function (e) { e.preventDefault(); closePlb(); });
    plb.addEventListener('click', function (e) { if (e.target === plb || e.target === $('.lb-in', plb) || e.target === $('figure', plb)) closePlb(); });
    plb.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); showPhoto(gi + 1, 1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); showPhoto(gi - 1, -1); }
    });
    /* Swipe on phones */
    var sx = null, sy = 0;
    plb.addEventListener('touchstart', function (e) { if (e.touches.length === 1) { sx = e.touches[0].clientX; sy = e.touches[0].clientY; } }, { passive: true });
    plb.addEventListener('touchend', function (e) {
      if (sx === null) return;
      var dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy; sx = null;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) showPhoto(gi + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
    }, { passive: true });
  }

  /* ---------- Instagram: latest posts, copied to this site once a day (no outside requests) ---------- */
  (function () {
    var grid = document.getElementById('igGrid'), fb = document.getElementById('igFallback');
    if (!grid || !window.fetch) return;
    fetch(grid.getAttribute('data-feed'), { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (d) {
      var posts = d && d.posts ? d.posts.slice(0, 6) : [];
      if (!posts.length) return;
      posts.forEach(function (p) {
        var a = document.createElement('a');
        a.className = 'ig-post'; a.href = /^https:\/\/www\.instagram\.com\//.test(p.permalink) ? p.permalink : 'https://www.instagram.com/adoptrainforest/';
        a.target = '_blank'; a.rel = 'noopener';
        var im = document.createElement('img');
        im.src = 'assets/instagram/' + String(p.file).replace(/[^\w.-]/g, ''); im.alt = (p.alt || p.caption || '').slice(0, 200);
        im.loading = 'lazy'; im.decoding = 'async'; im.width = 700; im.height = 700;
        a.appendChild(im);
        if (p.video) { var v = document.createElement('span'); v.className = 'ig-badge'; v.textContent = tr('ig.video'); a.appendChild(v); }
        var c = document.createElement('span'); c.className = 'ig-cap';
        var txt = (p.caption || '').replace(/\s+/g, ' ').trim();
        c.textContent = txt.length > 110 ? txt.slice(0, 107).replace(/\s\S*$/, '') + '…' : txt;
        var dt = document.createElement('span'); dt.className = 'ig-date';
        var when = new Date(p.timestamp);
        dt.textContent = isNaN(when) ? '' : when.toLocaleDateString(lang === 'es' ? 'es-CR' : 'en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
        c.appendChild(dt); a.appendChild(c);
        a.setAttribute('aria-label', tr('ig.open') + ': ' + (txt.slice(0, 80) || '@adoptrainforest'));
        grid.appendChild(a);
      });
      grid.hidden = false; if (fb) fb.hidden = true;
    }).catch(function () {});
  })();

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
