/* Fundación Work with Nature · interactive 3D map of the reserve (map.html).
   Uses MapLibre GL (self-hosted in assets/vendor/maplibre), free Esri satellite images
   and free AWS terrain tiles. No API key needed. Boundaries come from js/reserve-data.js. */
(function () {
  'use strict';
  var el = document.getElementById('rmap');
  if (!el) return;
  var D = window.WWN_MAP, C = window.WWN_CONTENT || {};
  var shell = el.closest('.map-shell');
  var loadingEl = shell.querySelector('[data-map-loading]');
  var errEl = shell.querySelector('[data-map-err]');
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function lang() { return document.documentElement.lang === 'es' ? 'es' : 'en'; }
  function tr(k) { var d = C[lang()] || {}; return k in d ? d[k] : ((C.en || {})[k] || ''); }
  function fail() { if (loadingEl) loadingEl.hidden = true; if (errEl) errEl.hidden = false; }

  if (!window.maplibregl || !D) { fail(); return; }
  var ml = window.maplibregl;
  ml.setWorkerUrl('assets/vendor/maplibre/maplibre-gl-csp-worker.js?v=5');

  var ESRI = 'https://server.arcgisonline.com/ArcGIS/rest/services/';
  var feat = function (f) { return { type: 'geojson', data: f }; };

  /* Bounding box of the reserve, for the 3D view */
  var ring = D.reserve.geometry.coordinates[0], bb = [180, 90, -180, -90];
  ring.forEach(function (p) { bb[0] = Math.min(bb[0], p[0]); bb[1] = Math.min(bb[1], p[1]); bb[2] = Math.max(bb[2], p[0]); bb[3] = Math.max(bb[3], p[1]); });
  var centre = [(bb[0] + bb[2]) / 2, (bb[1] + bb[3]) / 2];
  /* Middle of the reserve: the centre of its area (lies inside the boundary) */
  var middle = D.middle || centre;
  var CR = [[-85.95, 8.03], [-82.55, 11.22]];   // Costa Rica

  var style = {
    version: 8,
    projection: { type: 'globe' },
    sources: {
      sat: { type: 'raster', tileSize: 256, maxzoom: 19, tiles: [ESRI + 'World_Imagery/MapServer/tile/{z}/{y}/{x}'],
        attribution: 'Images © <a href="https://www.esri.com" target="_blank" rel="noopener">Esri</a>, Maxar, Earthstar Geographics' },
      places: { type: 'raster', tileSize: 256, maxzoom: 19, tiles: [ESRI + 'Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}'] },
      roads: { type: 'raster', tileSize: 256, maxzoom: 19, tiles: [ESRI + 'Reference/World_Transportation/MapServer/tile/{z}/{y}/{x}'] },
      dem: { type: 'raster-dem', encoding: 'terrarium', tileSize: 256, maxzoom: 15, tiles: ['https://elevation-tiles-prod.s3.amazonaws.com/terrarium/{z}/{x}/{y}.png'],
        attribution: 'Elevation: <a href="https://registry.opendata.aws/terrain-tiles/" target="_blank" rel="noopener">Mapzen terrain tiles</a>' },
      reserve: feat(D.reserve), barbilla: feat(D.barbilla), chirripo: feat(D.chirripo)
    },
    sky: {
      'sky-color': '#7FB4E6', 'horizon-color': '#E9F1F4', 'fog-color': '#E9F1F4',
      'sky-horizon-blend': 0.6, 'horizon-fog-blend': 0.7, 'fog-ground-blend': 0.75,
      'atmosphere-blend': ['interpolate', ['linear'], ['zoom'], 0, 1, 8, 1, 11, 0]
    },
    terrain: { source: 'dem', exaggeration: 1.5 },
    layers: [
      { id: 'bg', type: 'background', paint: { 'background-color': '#0B110D' } },
      { id: 'sat', type: 'raster', source: 'sat', paint: { 'raster-saturation': 0.08, 'raster-contrast': 0.06 } },
      { id: 'barbilla-fill', type: 'fill', source: 'barbilla', paint: { 'fill-color': '#4BBC60', 'fill-opacity': 0.24 } },
      { id: 'barbilla-line', type: 'line', source: 'barbilla', layout: { 'line-join': 'round' }, paint: { 'line-color': '#9ADCA6', 'line-width': ['interpolate', ['linear'], ['zoom'], 8, 1.5, 14, 3.5], 'line-dasharray': [3, 1.5] } },
      { id: 'chirripo-fill', type: 'fill', source: 'chirripo', paint: { 'fill-color': '#E8A35C', 'fill-opacity': 0.24 } },
      { id: 'chirripo-line', type: 'line', source: 'chirripo', layout: { 'line-join': 'round' }, paint: { 'line-color': '#F5C48A', 'line-width': ['interpolate', ['linear'], ['zoom'], 8, 1.5, 14, 3.5], 'line-dasharray': [1.5, 1.2] } },
      { id: 'roads', type: 'raster', source: 'roads', minzoom: 9, paint: { 'raster-opacity': 0.7 } },
      { id: 'places', type: 'raster', source: 'places', paint: { 'raster-opacity': 0.95 } },
      { id: 'reserve-fill', type: 'fill', source: 'reserve', paint: { 'fill-color': '#CAE260', 'fill-opacity': ['interpolate', ['linear'], ['zoom'], 9, 0.55, 13, 0.14] } },
      { id: 'reserve-casing', type: 'line', source: 'reserve', paint: { 'line-color': '#0B110D', 'line-opacity': 0.55, 'line-width': ['interpolate', ['linear'], ['zoom'], 10, 3, 15, 8] } },
      { id: 'reserve-line', type: 'line', source: 'reserve', layout: { 'line-join': 'round' }, paint: { 'line-color': '#CAE260', 'line-width': ['interpolate', ['linear'], ['zoom'], 10, 1.5, 15, 4] } }
    ]
  };

  var map;
  try {
    map = new ml.Map({
      container: el, style: style, center: [-80, 8], zoom: 1.6, pitch: 0, bearing: 0,
      maxPitch: 80, attributionControl: false, dragRotate: true, touchPitch: true,
      fadeDuration: 150
    });
  } catch (e) { fail(); return; }

  map.addControl(new ml.NavigationControl({ visualizePitch: true }), 'top-right');
  map.addControl(new ml.FullscreenControl({ container: shell }), 'top-right');
  map.addControl(new ml.ScaleControl({ unit: 'metric' }), 'bottom-left');
  map.addControl(new ml.AttributionControl({ compact: true, customAttribution: 'Boundaries © Fundación Work with Nature' }), 'bottom-right');

  /* ---------- Markers (HTML, so they use the site fonts) ---------- */
  function marker(cls, html, lngLat, anchor) {
    var m = document.createElement('div');
    m.className = 'mk ' + cls;
    m.innerHTML = html;
    new ml.Marker({ element: m, anchor: anchor || 'bottom' }).setLngLat(lngLat).addTo(map);
    return m;
  }
  var pin = marker('mk-pin', '<span class="mk-dot" aria-hidden="true"></span><span class="mk-l" data-k="map.pin"></span>', middle, 'bottom');
  pin.setAttribute('role', 'button');
  pin.tabIndex = 0;
  pin.addEventListener('click', function () { go('reserve'); });
  pin.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go('reserve'); } });
  /* Name labels for the national park and the indigenous territory */
  var areaEls = {};
  ['barbilla', 'chirripo'].forEach(function (k) {
    if (!D.labels || !D.labels[k]) return;
    areaEls[k] = marker('mk-area mk-area-' + k, '<span class="mk-l" data-k="' + (k === 'barbilla' ? 'map.lBarbilla' : 'map.lChirripo') + '"></span>', D.labels[k], 'center');
  });
  /* Keep the area names inside the map when their spot is close to the edge */
  function keepInside() {
    var box = el.getBoundingClientRect();
    Object.keys(areaEls).forEach(function (k) {
      var m = areaEls[k], r = m.getBoundingClientRect(), dx = 0;
      if (r.left < box.left + 8) dx = box.left + 8 - r.left;
      else if (r.right > box.right - 8) dx = box.right - 8 - r.right;
      m.firstChild.style.transform = dx ? 'translateX(' + Math.round(dx) + 'px)' : '';
    });
  }
  map.on('render', keepInside);
  var placeEls = (D.places || []).map(function (p) {
    var m = marker('mk-place', '<span class="mk-l" data-k="map.p.' + p.key + '" data-fallback="' + p.name + '"></span><span class="mk-stem" aria-hidden="true"></span>', p.lngLat, 'bottom');
    return m;
  });
  function labelMarkers() {
    shell.querySelectorAll('.mk-l[data-k]').forEach(function (s) { s.textContent = tr(s.getAttribute('data-k')) || s.getAttribute('data-fallback') || ''; });
    pin.setAttribute('aria-label', tr('map.pinAria'));
  }
  labelMarkers();
  document.addEventListener('wwn:lang', labelMarkers);

  function zoomClass() {
    var z = map.getZoom();
    shell.setAttribute('data-z', z < 10.5 ? 'far' : z < 13 ? 'mid' : 'near');
  }
  map.on('zoom', zoomClass);
  zoomClass();

  /* ---------- Views ---------- */
  function isPhone() { return el.clientWidth < 640; }
  function pad() { return isPhone() ? { top: 60, bottom: 110, left: 24, right: 24 } : { top: 80, bottom: 110, left: 300, right: 80 }; }
  function view(name) {
    if (name === 'world') return { center: [-82, 9], zoom: isPhone() ? 1.2 : 1.9, pitch: 0, bearing: 0 };
    if (name === 'country') {
      var c = map.cameraForBounds(CR, { padding: pad() }) || { center: [-84.1, 9.7], zoom: 6.5 };
      return { center: c.center, zoom: c.zoom, pitch: 0, bearing: 0 };
    }
    /* End like Google Earth at about 1 km eye height above the middle of the reserve,
       looking at it from the side, with the middle of the reserve in the centre of the screen.
       MapLibre: camera-to-centre distance = 1.5 x map height (in pixels) at its default field of view. */
    var PITCH = 55, EYE = 1000;
    var dist = EYE / Math.cos(PITCH * Math.PI / 180);
    var mpp0 = 40075016.686 * Math.cos(middle[1] * Math.PI / 180) / 512;   // metres per pixel at zoom 0
    var zoom = Math.log(1.5 * el.clientHeight * mpp0 / dist) / Math.LN2;
    return { center: middle, zoom: zoom, pitch: PITCH, bearing: -28 };
  }
  var btns = shell.querySelectorAll('[data-view]');
  function mark(name) { btns.forEach(function (b) { b.classList.toggle('is-on', b.getAttribute('data-view') === name); }); }
  function go(name, opts) {
    stopRotate();
    mark(name);
    var v = view(name);
    touched = false;
    if (name === 'reserve') map.once('moveend', function () { settle(2); });
    if (reduce) { map.jumpTo(v); return; }
    map.flyTo(Object.assign(v, { duration: name === 'reserve' ? 5200 : 3200, curve: 1.5, essential: true }, opts || {}));
  }
  /* With 3D terrain the ground height under the target is only known once its tiles have
     loaded, so after the flight we nudge the view until the middle of the reserve sits
     exactly in the centre of the screen. */
  var touched = false;
  function settle(tries) {
    if (!tries || rotating || touched) return;
    var p = map.project(middle), dx = p.x - el.clientWidth / 2, dy = p.y - el.clientHeight / 2;
    if (Math.abs(dx) < 3 && Math.abs(dy) < 3) return;
    map.panBy([dx, dy], { duration: reduce ? 0 : 700 });
    map.once('moveend', function () { settle(tries - 1); });
  }
  btns.forEach(function (b) { b.addEventListener('click', function () { intro = false; go(b.getAttribute('data-view')); }); });

  /* ---------- Fly around (slow orbit) ---------- */
  var rotBtn = shell.querySelector('[data-rotate]'), rotating = false, last = 0, raf = 0;
  function spin(t) {
    if (!rotating) return;
    if (last) map.setBearing(map.getBearing() + (t - last) * 0.006);
    last = t;
    raf = requestAnimationFrame(spin);
  }
  function stopRotate() { rotating = false; last = 0; cancelAnimationFrame(raf); if (rotBtn) rotBtn.setAttribute('aria-pressed', 'false'); }
  if (rotBtn) {
    if (reduce) rotBtn.hidden = true;
    rotBtn.addEventListener('click', function () {
      if (rotating) { stopRotate(); return; }
      intro = false;
      var start = function () { rotating = true; rotBtn.setAttribute('aria-pressed', 'true'); raf = requestAnimationFrame(spin); };
      if (map.getZoom() < 12.5 || map.getPitch() < 30) { go('reserve'); map.once('moveend', start); }
      else start();
    });
  }

  /* Stop automatic movement as soon as the visitor takes over */
  var intro = !reduce;
  /* (MapLibre itself cancels a running flight when a gesture starts; calling map.stop() here
     would also cancel the visitor's own drag or pinch, so we only clear our own flags.) */
  ['mousedown', 'touchstart', 'wheel'].forEach(function (ev) {
    el.addEventListener(ev, function () { intro = false; touched = true; stopRotate(); }, { passive: true });
  });

  /* ---------- Legend toggles ---------- */
  var groups = {
    reserve: ['reserve-fill', 'reserve-casing', 'reserve-line'],
    barbilla: ['barbilla-fill', 'barbilla-line'],
    chirripo: ['chirripo-fill', 'chirripo-line'],
    labels: ['places', 'roads']
  };
  shell.querySelectorAll('[data-layer]').forEach(function (cb) {
    cb.addEventListener('change', function () {
      var k = cb.getAttribute('data-layer'), vis = cb.checked ? 'visible' : 'none';
      if (k === 'places') { placeEls.forEach(function (m) { m.style.display = cb.checked ? '' : 'none'; }); return; }
      if (k === 'reserve') pin.style.display = cb.checked ? '' : 'none';
      if (areaEls[k]) areaEls[k].style.display = cb.checked ? '' : 'none';
      (groups[k] || []).forEach(function (id) { if (map.getLayer(id)) map.setLayoutProperty(id, 'visibility', vis); });
    });
  });
  var lgBtn = shell.querySelector('[data-map-legend-btn]'), panel = shell.querySelector('[data-map-panel]');
  if (lgBtn) {
    if (isPhone()) { panel.classList.add('is-closed'); lgBtn.setAttribute('aria-expanded', 'false'); }
    lgBtn.addEventListener('click', function () {
      var open = panel.classList.toggle('is-closed') === false;
      lgBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  /* ---------- Start: globe, then Costa Rica, then the reserve in 3D ---------- */
  map.on('error', function (e) { if (window.console) console.warn('[map]', e && e.error && e.error.message); });
  var started = false;
  function begin() {
    if (started) return;
    started = true;
    if (loadingEl) loadingEl.hidden = true;
    /* Keep the credits folded into the (i) button so they do not cover the view buttons */
    var at = shell.querySelector('.maplibregl-ctrl-attrib.maplibregl-compact-show');
    if (at && isPhone()) at.classList.remove('maplibregl-compact-show');
    /* On phones, bring the whole map into view (unless the visitor already scrolled) */
    if (isPhone() && window.scrollY < 40) {
      var top = shell.getBoundingClientRect().top + window.scrollY - 72;
      var room = window.innerHeight - 72;
      var y = shell.offsetHeight <= room ? top - (room - shell.offsetHeight) / 2 : top;
      window.scrollTo({ top: Math.max(0, y), behavior: reduce ? 'auto' : 'smooth' });
    }
    if (reduce) { map.jumpTo(view('reserve')); mark('reserve'); return; }
    mark('country');
    setTimeout(function () {
      if (!intro) return;
      map.flyTo(Object.assign(view('country'), { duration: 3400, curve: 1.4, essential: true }));
      map.once('moveend', function () {
        if (!intro) return;
        setTimeout(function () { if (intro) go('reserve'); }, 700);
      });
    }, 700);
  }
  map.once('load', begin);
  /* If some tiles are slow or fail, start anyway once the map has drawn */
  map.once('idle', begin);
  setTimeout(begin, 6000);
})();
