/* Fundación Work with Nature · species list page (species.html).
   Data: js/species-data.js. Texts: content/content.js (keys starting with "sp."). */
(function () {
  'use strict';
  var root = document.getElementById('sp-app');
  if (!root || !window.WWN_SPECIES) return;
  var C = window.WWN_CONTENT || { en: {}, es: {} };
  var GROUPS = ['bir', 'but', 'rep', 'dra', 'dam', 'amp', 'mam', 'fis'];
  var STAT = ['CR', 'EN', 'VU', 'NT', 'LC', 'DD', 'NE'];
  var SP = window.WWN_SPECIES.map(function (r) { return { g: r[0], en: r[1] || '', sci: r[2], s: r[3] || 'NE', f: r[4] || '', old: r[5] || '' }; });
  var byG = {}; GROUPS.forEach(function (g) { byG[g] = SP.filter(function (s) { return s.g === g; }); });

  /* Photos of threatened species: free licences, credited under each photo. Not taken in the reserve. */
  var PH = {
    'Ara ambiguus': ['ara-ambiguus.jpg', 'John Matthew Erickson', 'CC BY 4.0', 249395442],
    'Procnias tricarunculatus': ['procnias.jpg', 'Лариса Артемьева', 'CC0', 353742446],
    'Alouatta palliata': ['alouatta.jpg', 'Aitor', 'CC BY 4.0', 145127130],
    'Cebus capucinus': ['cebus.jpg', 'Elías Torres Arroyo', 'CC BY 4.0', 67441041],
    'Crypturellus boucardi': ['crypturellus.jpg', 'Trevor Van Loon', 'CC BY 4.0', 105232144],
    'Chaetura pelagica': ['chaetura.jpg', 'Chrissy McClarren and Andy Reago', 'CC0', 87211923],
    'Cypseloides niger': ['cypseloides.jpg', 'davidbroadland', 'CC0', 302286044],
    'Kinosternon angustipons': ['kinosternon.jpg', 'Lasse W.', 'CC BY 4.0', 303110146]
  };
  var st = { g: 'all', q: '', sort: 'g', dir: 1 };
  var lang = document.documentElement.lang === 'es' ? 'es' : 'en';

  function t(k) { var d = C[lang] || {}; return k in d ? d[k] : (C.en && C.en[k]) || k; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function fmt(n) { return lang === 'es' ? String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.') : Number(n).toLocaleString('en-US'); }
  function isT(s) { return s.s === 'CR' || s.s === 'EN' || s.s === 'VU'; }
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
    thr.sort(function (a, b) { return STAT.indexOf(a.s) - STAT.indexOf(b.s) || GROUPS.indexOf(a.g) - GROUPS.indexOf(b.g); });
    var rl = thr.map(function (s) {
      var p = PH[s.sci];
      var img = p ? '<img src="assets/img/species/' + p[0] + '" alt="' + esc(s.en || s.sci) + '" loading="lazy" width="72" height="72">' : '<span class="sp-noimg" aria-hidden="true"><span class="sp-dot" style="background:var(--sp-' + s.g + ')"></span></span>';
      var cr = p ? esc(t('sp.photo')) + ': <a href="https://www.inaturalist.org/observations/' + p[3] + '" target="_blank" rel="noopener">' + esc(p[1]) + '</a>, ' + esc(p[2]) + ', ' + esc(t('sp.via')) : esc(t('sp.nophoto'));
      return '<li class="sp-rl"><div class="sp-thumb">' + img + '</div><div class="sp-rlt">' + chip(s.s) + '<b>' + esc(s.en || s.sci) + '</b><span class="sp-sci">' + sciCell(s) + ' · ' + esc(t('sp.g.' + s.g)) + '</span><span class="sp-credit">' + cr + '</span></div></li>';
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
  }

  function fill() {
    var q = st.q.trim().toLowerCase();
    var L = SP.filter(function (s) { return (st.g === 'all' || s.g === st.g) && (!q || (s.en + ' ' + s.sci + ' ' + s.old + ' ' + s.f).toLowerCase().indexOf(q) > -1); });
    var key = {
      g: function (s) { return String(GROUPS.indexOf(s.g)) + (s.en || '~' + s.sci).toLowerCase(); },
      s: function (s) { return String(STAT.indexOf(s.s)) + (s.en || '~' + s.sci).toLowerCase(); },
      en: function (s) { return (s.en || '~').toLowerCase(); },
      sci: function (s) { return s.sci; },
      f: function (s) { return s.f + ' ' + s.sci; }
    }[st.sort];
    L.sort(function (a, b) { return key(a).localeCompare(key(b)) * st.dir; });
    document.getElementById('sp-b').innerHTML = L.length ? L.map(function (s) {
      return '<tr' + (isT(s) ? ' class="sp-t"' : '') + '><td data-l="' + esc(t('sp.en')) + '">' + esc(s.en || '–') + '</td><td data-l="' + esc(t('sp.sci')) + '">' + sciCell(s) + '</td><td data-l="' + esc(t('sp.fam')) + '">' + esc(s.f) + '</td><td data-l="' + esc(t('sp.st')) + '"><span class="sp-st" title="' + esc(t('sp.s.' + s.s)) + '"><i class="sp-dot" style="background:var(--sp-' + s.s + ')"></i>' + s.s + '</span></td><td data-l="' + esc(t('sp.grp')) + '">' + esc(t('sp.g.' + s.g)) + '</td></tr>';
    }).join('') : '<tr><td colspan="5" class="sp-empty">' + esc(t('sp.none')) + '</td></tr>';
    document.getElementById('sp-n').textContent = t('sp.showing').replace('{n}', fmt(L.length)).replace('{t}', fmt(SP.length));
    document.getElementById('sp-pills').innerHTML = ['all'].concat(GROUPS).map(function (g) {
      return '<button type="button" class="sp-pill" data-g="' + g + '" aria-pressed="' + (st.g === g) + '">' + (g !== 'all' ? '<i class="sp-dot" style="background:var(--sp-' + g + ')"></i>' : '') + esc(g === 'all' ? t('sp.all') : t('sp.g.' + g)) + ' <span>' + fmt(g === 'all' ? SP.length : byG[g].length) + '</span></button>';
    }).join('');
  }

  document.addEventListener('wwn:lang', function (e) { lang = e.detail === 'es' ? 'es' : 'en'; render(); });
  render();
})();
