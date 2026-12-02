/* Fundación Work with Nature · species list pages (species.html = animals, plants.html = plants).
   Data: js/species-data.js and js/plants-data.js.
   Texts: content/content.js (keys starting with "sp." for both pages, "pl." where the plant page differs). */
(function () {
  'use strict';
  var root = document.getElementById('sp-app');
  if (!root) return;
  var PLANTS = root.getAttribute('data-kind') === 'plants';
  var raw = PLANTS ? window.WWN_PLANTS : window.WWN_SPECIES;
  if (!raw) return;
  var C = window.WWN_CONTENT || { en: {}, es: {} };
  var GROUPS = PLANTS ? ['tre', 'pal', 'shr', 'her', 'vin', 'epi', 'gra', 'fer'] : ['bir', 'but', 'rep', 'dra', 'dam', 'amp', 'mam', 'fis'];
  var STAT = ['CR', 'EN', 'VU', 'NT', 'LC', 'DD', 'NE'];
  var SP = raw.map(function (r) {
    return PLANTS
      ? { g: r[0], en: r[1] || '', es: r[2] || '', sci: r[3], s: r[4] || 'NE', f: r[5] || '', old: r[6] || '' }
      : { g: r[0], en: r[1] || '', es: '', sci: r[2], s: r[3] || 'NE', f: r[4] || '', old: r[5] || '' };
  });
  var byG = {}; GROUPS.forEach(function (g) { byG[g] = SP.filter(function (s) { return s.g === g; }); });

  /* Photos of threatened species: free licences, credited under each photo. Not taken in the reserve.
     [file, photographer, licence, iNaturalist observation] */
  var PH = PLANTS ? {
    'Cedrela odorata': ['cedrela-odorata.jpg', 'Neptalí Ramírez Marcial', 'CC BY 4.0', 6002069],
    'Caryocar costaricense': ['caryocar-costaricense.jpg', 'Chris D Thomas', 'CC BY 4.0', 260202677],
    'Coffea arabica': ['coffea-arabica.jpg', 'Damien Wallace', 'CC0', 267257197],
    'Dalbergia retusa': ['dalbergia-retusa.jpg', 'Yu', 'CC BY-SA 4.0', 343908080],
    'Eucalyptus deglupta': ['eucalyptus-deglupta.jpg', 'steve b', 'CC0', 145410521],
    'Euphorbia geroldii': ['euphorbia-geroldii.jpg', 'Louis Aureglia', 'CC BY 4.0', 215574932],
    'Parmentiera valerii': ['parmentiera-valerii.jpg', 'Dan MacNeal', 'CC BY 4.0', 201568492],
    'Phragmipedium humboldtii': ['phragmipedium-humboldtii.jpg', 'Kai Squires', 'CC BY 4.0', 117615340],
    'Swietenia humilis': ['swietenia-humilis.jpg', 'Neptalí Ramírez Marcial', 'CC BY 4.0', 4984178],
    'Swietenia macrophylla': ['swietenia-macrophylla.jpg', 'Alaina Krakowiak', 'CC BY 4.0', 147848865],
    'Tachigali versicolor': ['tachigali-versicolor.jpg', 'Geoff Shuetrim', 'CC BY 4.0', 19498306],
    'Tectona grandis': ['tectona-grandis.jpg', 'Meng-Ying Tsai', 'CC0', 190538882],
    'Vanilla planifolia': ['vanilla-planifolia.jpg', 'Aldous13', 'CC BY 4.0', 213494308],
    'Cassipourea elliptica': ['cassipourea-elliptica.jpg', 'ritirene', 'CC BY 4.0', 98869511]
  } : {
    'Ara ambiguus': ['ara-ambiguus.jpg', 'John Matthew Erickson', 'CC BY 4.0', 249395442],
    'Procnias tricarunculatus': ['procnias.jpg', 'Лариса Артемьева', 'CC0', 353742446],
    'Alouatta palliata': ['alouatta.jpg', 'Aitor', 'CC BY 4.0', 145127130],
    'Cebus capucinus': ['cebus.jpg', 'Elías Torres Arroyo', 'CC BY 4.0', 67441041],
    'Crypturellus boucardi': ['crypturellus.jpg', 'Trevor Van Loon', 'CC BY 4.0', 105232144],
    'Chaetura pelagica': ['chaetura-2.jpg', 'Sam Taylor', 'CC BY 4.0', 81380229],
    'Cypseloides niger': ['cypseloides.jpg', 'davidbroadland', 'CC0', 302286044],
    'Kinosternon angustipons': ['kinosternon.jpg', 'Lasse W.', 'CC BY 4.0', 303110146]
  };
  var IMG = PLANTS ? 'assets/img/plants/' : 'assets/img/species/';
  /* Globally threatened, but planted here and not native to Costa Rica */
  var PLANTED = PLANTS ? { 'Coffea arabica': 1, 'Eucalyptus deglupta': 1, 'Euphorbia geroldii': 1, 'Tectona grandis': 1 } : {};

  var st = { g: 'all', q: '', sort: 'g', dir: 1 };
  var lang = document.documentElement.lang === 'es' ? 'es' : 'en';

  function t(k) {
    var d = C[lang] || {}, e = C.en || {};
    if (PLANTS && k.indexOf('sp.') === 0) { var p = 'pl.' + k.slice(3); if (p in d) return d[p]; if (p in e) return e[p]; }
    return k in d ? d[k] : e[k] || k;
  }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function fmt(n) { return lang === 'es' ? String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.') : Number(n).toLocaleString('en-US'); }
  function isT(s) { return s.s === 'CR' || s.s === 'EN' || s.s === 'VU'; }
  function nm(s) { return PLANTS && lang === 'es' ? (s.es || s.en) : s.en; }
  function chip(s) { return '<span class="sp-chip" style="background:var(--sp-' + s + ')">' + s + ' · ' + esc(t('sp.s.' + s)) + '</span>'; }
  function counts(list) { var c = {}; STAT.forEach(function (k) { c[k] = 0; }); list.forEach(function (s) { c[s.s]++; }); return c; }
  function sciCell(s) { return '<i>' + esc(s.sci) + '</i>' + (s.old ? '<span class="sp-was">' + esc(t('sp.was')) + ' <i>' + esc(s.old) + '</i></span>' : ''); }

  function render() {
    var thr = SP.filter(isT), nt = SP.filter(function (s) { return s.s === 'NT'; }).length;
    var max = Math.max.apply(null, GROUPS.map(function (g) { return byG[g].length; }));
    var bars = GROUPS.map(function (g) {
      var n = byG[g].length, c = counts(byG[g]);
      return '<div class="sp-row"><div class="sp-lab"><span class="sp-dot" style="background:var(--sp-' + g + ')"></span>' + esc(t('sp.g.' + g)) + '</div>' +
        '<div><div class="sp-stack" style="width:' + (n / max * 100) + '%">' + STAT.map(function (k) { return c[k] ? '<i style="width:' + (c[k] / n * 100) + '%;background:var(--sp-' + k + ')" title="' + esc(t('sp.s.' + k)) + ': ' + c[k] + '"></i>' : ''; }).join('') + '</div></div>' +
        '<div class="sp-num">' + fmt(n) + '</div></div>';
    }).join('');
    thr.sort(function (a, b) { return STAT.indexOf(a.s) - STAT.indexOf(b.s) || (PLANTED[a.sci] ? 1 : 0) - (PLANTED[b.sci] ? 1 : 0) || GROUPS.indexOf(a.g) - GROUPS.indexOf(b.g); });
    var rl = thr.map(function (s) {
      var p = PH[s.sci];
      var img = p ? '<img src="' + IMG + p[0] + '" alt="' + esc(nm(s) || s.sci) + '" loading="lazy" width="72" height="72">' : '<span class="sp-noimg" aria-hidden="true"><span class="sp-dot" style="background:var(--sp-' + s.g + ')"></span></span>';
      var cr = p ? esc(t('sp.photo')) + ': <a href="https://www.inaturalist.org/observations/' + p[3] + '" target="_blank" rel="noopener">' + esc(p[1]) + '</a>, ' + esc(p[2]) + ', ' + esc(t('sp.via')) : esc(t('sp.nophoto'));
      return '<li class="sp-rl"><div class="sp-thumb">' + img + '</div><div class="sp-rlt">' + chip(s.s) + '<b>' + esc(nm(s) || s.sci) + '</b><span class="sp-sci">' + sciCell(s) + ' · ' + esc(t('sp.g.' + s.g)) + '</span>' +
        (PLANTED[s.sci] ? '<span class="sp-planted">' + esc(t('pl.planted')) + '</span>' : '') + '<span class="sp-credit">' + cr + '</span></div></li>';
    }).join('');
    var heads = [['en', 'sp.en'], ['sci', 'sp.sci'], ['f', 'sp.fam'], ['s', 'sp.st'], ['g', 'sp.grp']].map(function (h) {
      var on = st.sort === h[0];
      return '<th scope="col"' + (on ? ' aria-sort="' + (st.dir > 0 ? 'ascending' : 'descending') + '"' : '') + '><button type="button" data-sort="' + h[0] + '">' + esc(t(h[1])) + (on ? (st.dir > 0 ? ' ↑' : ' ↓') : '') + '</button></th>';
    }).join('');
    root.innerHTML =
      '<div class="sp-top"><div><div class="sp-big">' + fmt(SP.length) + '</div><p class="sp-bigl">' + esc(t('sp.recorded')) + '</p>' +
      '<div class="sp-kv"><div><b>' + GROUPS.length + '</b><span>' + esc(t('sp.groups')) + '</span></div><div><b style="color:var(--sp-CR)">' + thr.length + '</b><span>' + esc(t('sp.threat')) + '</span></div><div><b style="color:var(--sp-NT)">' + nt + '</b><span>' + esc(t('sp.nt')) + '</span></div></div></div>' +
      '<div class="card sp-card"><h2 class="sp-h3">' + esc(t('sp.byStatus')) + '</h2>' + bars + '<div class="sp-legend">' + STAT.map(function (k) { return '<span><i class="sp-dot" style="background:var(--sp-' + k + ')"></i>' + esc(t('sp.s.' + k)) + '</span>'; }).join('') + '</div></div></div>' +
      '<section class="sp-sec" aria-labelledby="sp-rl-h"><h2 class="sp-h3" id="sp-rl-h">' + esc(t('sp.rlTitle')) + '</h2><ul class="sp-rls">' + rl + '</ul><p class="sp-note">' + esc(t('sp.rlPhotoNote')) + '</p></section>' +
      '<section class="sp-sec" aria-labelledby="sp-list-h"><h2 class="sp-h3" id="sp-list-h">' + esc(t('sp.checklist')) + '</h2>' +
      '<div class="sp-tools"><div class="sp-pills" id="sp-pills"></div><label class="sr-only" for="sp-q">' + esc(t('sp.search')) + '</label><input type="search" id="sp-q" placeholder="' + esc(t('sp.search')) + '" value="' + esc(st.q) + '" autocomplete="off"></div>' +
      '<p class="sp-count" id="sp-n" aria-live="polite"></p><div class="sp-tbl"><table><thead><tr>' + heads + '</tr></thead><tbody id="sp-b"></tbody></table></div>' +
      '<p class="sp-note">' + esc(t('sp.source')) + '</p></section>';
    fill();
    var q = document.getElementById('sp-q');
    q.addEventListener('input', function () { st.q = q.value; fill(); });
    document.getElementById('sp-pills').addEventListener('click', function (e) { var b = e.target.closest('[data-g]'); if (b) { st.g = b.getAttribute('data-g'); fill(); } });
    root.querySelectorAll('[data-sort]').forEach(function (b) { b.addEventListener('click', function () { var k = b.getAttribute('data-sort'); st.dir = st.sort === k ? -st.dir : 1; st.sort = k; render(); root.querySelector('[data-sort="' + k + '"]').focus(); }); });
    topLabel();
  }

  function fill() {
    var q = st.q.trim().toLowerCase();
    var L = SP.filter(function (s) { return (st.g === 'all' || s.g === st.g) && (!q || (s.en + ' ' + s.es + ' ' + s.sci + ' ' + s.old + ' ' + s.f).toLowerCase().indexOf(q) > -1); });
    var key = {
      g: function (s) { return String(GROUPS.indexOf(s.g)) + (nm(s) || '~' + s.sci).toLowerCase(); },
      s: function (s) { return String(STAT.indexOf(s.s)) + (nm(s) || '~' + s.sci).toLowerCase(); },
      en: function (s) { return (nm(s) || '~').toLowerCase(); },
      sci: function (s) { return s.sci; },
      f: function (s) { return s.f + ' ' + s.sci; }
    }[st.sort];
    L.sort(function (a, b) { return key(a).localeCompare(key(b)) * st.dir; });
    document.getElementById('sp-b').innerHTML = L.length ? L.map(function (s) {
      return '<tr' + (isT(s) ? ' class="sp-t"' : '') + '><td data-l="' + esc(t('sp.en')) + '">' + esc(nm(s) || '–') + '</td><td data-l="' + esc(t('sp.sci')) + '">' + sciCell(s) + '</td><td data-l="' + esc(t('sp.fam')) + '">' + esc(s.f) + '</td><td data-l="' + esc(t('sp.st')) + '"><span class="sp-st" title="' + esc(t('sp.s.' + s.s)) + '"><i class="sp-dot" style="background:var(--sp-' + s.s + ')"></i>' + s.s + '</span></td><td data-l="' + esc(t('sp.grp')) + '">' + esc(t('sp.g.' + s.g)) + '</td></tr>';
    }).join('') : '<tr><td colspan="5" class="sp-empty">' + esc(t('sp.none')) + '</td></tr>';
    document.getElementById('sp-n').textContent = t('sp.showing').replace('{n}', fmt(L.length)).replace('{t}', fmt(SP.length));
    document.getElementById('sp-pills').innerHTML = ['all'].concat(GROUPS).map(function (g) {
      return '<button type="button" class="sp-pill" data-g="' + g + '" aria-pressed="' + (st.g === g) + '">' + (g !== 'all' ? '<i class="sp-dot" style="background:var(--sp-' + g + ')"></i>' : '') + esc(g === 'all' ? t('sp.all') : t('sp.g.' + g)) + ' <span>' + fmt(g === 'all' ? SP.length : byG[g].length) + '</span></button>';
    }).join('');
  }

  /* Back-to-top button: appears after scrolling down */
  var top = document.createElement('button');
  top.type = 'button'; top.className = 'sp-top-btn'; top.hidden = true;
  top.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg><span></span>';
  document.body.appendChild(top);
  function topLabel() { top.querySelector('span').textContent = t('sp.top'); top.setAttribute('aria-label', t('sp.top')); }
  top.addEventListener('click', function () {
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
    var h = document.querySelector('h1'); if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
  });
  var ticking = false;
  window.addEventListener('scroll', function () {
    if (ticking) return; ticking = true;
    requestAnimationFrame(function () { top.hidden = window.scrollY < 700; ticking = false; });
  }, { passive: true });

  document.addEventListener('wwn:lang', function (e) { lang = e.detail === 'es' ? 'es' : 'en'; render(); });
  render();
})();
