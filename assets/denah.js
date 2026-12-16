/* Courty — denah lapangan interaktif (Konva, konvajs/konva).
 *
 * CourtyDenah.mount(el, { type, onPick, editable, onMove }) -> { update(state), destroy() }
 *   editable : true untuk editor admin — lapangan bisa diseret; onMove(courtId, xPersen, yPersen) saat dilepas
 *   type   : badminton | padel | basket | futsal | voli | tenis  (gambar garis lapangan)
 *   onPick : function (courtId) — dipanggil saat lapangan diketuk
 * update({ courts: [{ id, name, layout, type? }], selectedId, status: { [id]: { state: 'free'|'full', label } } })
 *
 * Posisi memakai model yang sama dengan editor "Tata Letak GOR" di panel admin:
 * x/y dalam persen lantai, lapangan tegak (rasio 60x100), orient 'back' = diputar 90°, rot = kemiringan tambahan.
 */
(function () {
  var KONVA_JS = '/assets/vendor/konva-10.14.0.min.js';
  var FLOOR_RATIO = 0.64;            // tinggi lantai / lebar (lantai admin ±720×460)
  var COURT_W = 0.2, COURT_H = 0.287; // ukuran lapangan relatif tinggi lantai (admin: 92×132 di lantai 460)

  function load() {
    if (window.Konva) return Promise.resolve(window.Konva);
    return new Promise(function (res, rej) {
      var s = document.createElement('script'); s.src = KONVA_JS; s.async = true;
      s.onload = function () { res(window.Konva); }; s.onerror = rej; document.head.appendChild(s);
    });
  }
  function reduced() { return !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); }
  function cssRgb(name, fallback) {
    var v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
    return 'rgb(' + (v ? v.split(/\s+/).join(',') : fallback) + ')';
  }
  function rgba(rgb, a) { return rgb.replace('rgb(', 'rgba(').replace(')', ',' + a + ')'); }
  function palette() {
    return {
      primary: cssRgb('--c-light-primary', '0,81,55'), onPrimary: cssRgb('--c-light-on-primary', '255,255,255'),
      surface: cssRgb('--c-light-surface-container-lowest', '255,255,255'), floor: cssRgb('--c-light-surface-container-low', '241,245,240'),
      outline: cssRgb('--c-light-outline', '111,122,114'), outlineVar: cssRgb('--c-light-outline-variant', '190,201,193'),
      text: cssRgb('--c-light-on-surface', '24,29,26'), textVar: cssRgb('--c-light-on-surface-variant', '63,73,67'),
      success: cssRgb('--c-success', '21,128,61'), error: cssRgb('--c-light-error', '186,26,26'), lime: 'rgb(132,204,22)'
    };
  }
  function defaultLayout(i, n) {
    var cols = Math.min(4, Math.max(1, Math.ceil(Math.sqrt(n * 1.6)))), r = Math.floor(i / cols), c = i % cols, rows = Math.ceil(n / cols);
    return { x: (c + 0.5) / cols * 100, y: (r + 0.5) / rows * 100, rot: 0, orient: 'side' };
  }

  // Garis lapangan per cabang, dalam koordinat 60×100 (sama dengan ikon di panel admin).
  function courtLines(K, type, color) {
    var g = new K.Group(), sw = 2;
    function line(pts, dash, w) { g.add(new K.Line({ points: pts, stroke: color, strokeWidth: w || sw, dash: dash, listening: false })); }
    function circle(x, y, r) { g.add(new K.Circle({ x: x, y: y, radius: r, stroke: color, strokeWidth: sw, listening: false })); }
    function arc(x, y, r, rot) { g.add(new K.Arc({ x: x, y: y, innerRadius: r, outerRadius: r, angle: 180, rotation: rot, stroke: color, strokeWidth: sw, listening: false })); }
    function rect(x, y, w, h) { g.add(new K.Rect({ x: x, y: y, width: w, height: h, stroke: color, strokeWidth: sw, listening: false })); }
    switch (type) {
      case 'padel': line([4, 50, 56, 50], [2, 2], 2.4); line([4, 28, 56, 28]); line([4, 72, 56, 72]); line([30, 28, 30, 72]); break;
      case 'basket': line([4, 50, 56, 50]); circle(30, 50, 8); rect(20, 4, 20, 20); rect(20, 76, 20, 20); arc(30, 4, 18, 0); arc(30, 96, 18, 180); break;
      case 'futsal': line([4, 50, 56, 50]); circle(30, 50, 9); arc(30, 4, 14, 0); arc(30, 96, 14, 180); rect(24, 1, 12, 3); rect(24, 96, 12, 3); break;
      case 'voli': line([4, 50, 56, 50], null, 2.6); line([4, 38, 56, 38]); line([4, 62, 56, 62]); break;
      case 'tenis': line([4, 50, 56, 50], [2, 2], 2.4); line([10, 4, 10, 96]); line([50, 4, 50, 96]); line([10, 28, 50, 28]); line([10, 72, 50, 72]); line([30, 28, 30, 72]); break;
      default: /* badminton */ line([4, 50, 56, 50], [2, 2], 2.4); line([4, 36, 56, 36]); line([4, 64, 56, 64]); line([30, 4, 30, 36]); line([30, 64, 30, 96]); line([9, 4, 9, 96]); line([51, 4, 51, 96]);
    }
    return g;
  }

  function mount(el, opts) {
    opts = opts || {};
    var K = null, stage = null, layer = null, world = null, nodes = {}, state = { courts: [], selectedId: null, status: {} };
    var pulse = null, destroyed = false, ro = null, lastW = 0, zoom = 1, courtsKey = '';

    el.style.touchAction = 'pan-y';                       // gulir halaman tetap jalan; geser denah hanya saat diperbesar
    var controls = document.createElement('div');
    controls.className = 'flex justify-end gap-1';            // di bawah denah agar tidak menutupi lapangan
    controls.innerHTML = ['add', 'remove', 'fit_screen'].map(function (ic, i) {
      return '<button type="button" data-z="' + i + '" aria-label="' + ['Perbesar denah', 'Perkecil denah', 'Kembalikan ukuran denah'][i] + '" class="w-9 h-9 rounded-full bg-light-surface-container-lowest/90 border border-light-outline-variant shadow-sm flex items-center justify-center text-light-on-surface"><span class="material-symbols-outlined text-[20px]" aria-hidden="true">' + ic + '</span></button>';
    }).join('');
    var host = document.createElement('div'); host.className = 'absolute inset-0'; host.setAttribute('aria-hidden', 'true');
    el.appendChild(host); el.parentNode.insertBefore(controls, el.nextSibling);

    function setZoom(z, cx, cy) {
      if (!stage) return;
      z = Math.max(1, Math.min(2.5, z));
      var W = stage.width(), H = stage.height(); cx = cx == null ? W / 2 : cx; cy = cy == null ? H / 2 : cy;
      var old = world.scaleX(), p = { x: (cx - world.x()) / old, y: (cy - world.y()) / old };
      var nx = cx - p.x * z, ny = cy - p.y * z;
      zoom = z; world.draggable(z > 1); el.style.touchAction = z > 1 ? 'none' : 'pan-y';
      var b = clampPos(nx, ny, z);
      if (reduced()) { world.setAttrs({ scaleX: z, scaleY: z, x: b.x, y: b.y }); return; }
      world.to({ scaleX: z, scaleY: z, x: b.x, y: b.y, duration: 0.25, easing: K.Easings.EaseOut });
    }
    function clampPos(x, y, z) {
      var W = stage.width(), H = stage.height();
      return { x: Math.min(0, Math.max(W - W * z, x)), y: Math.min(0, Math.max(H - H * z, y)) };
    }
    controls.addEventListener('click', function (e) {
      var b = e.target.closest('[data-z]'); if (!b) return;
      var i = +b.getAttribute('data-z'); setZoom(i === 0 ? zoom * 1.4 : i === 1 ? zoom / 1.4 : 1);
    });

    function build() {
      if (destroyed || !K) return;
      var W = Math.round(el.clientWidth); if (!W) return;
      var H = Math.round(W * FLOOR_RATIO);
      courtsKey = JSON.stringify(state.courts.map(function (c) { return [c.id, c.name, c.layout, c.type]; }));
      el.style.height = H + 'px'; lastW = W;
      if (stage) stage.destroy();
      stage = new K.Stage({ container: host, width: W, height: H });
      layer = new K.Layer(); stage.add(layer);
      world = new K.Group({ draggable: false, dragBoundFunc: function (pos) { return clampPos(pos.x, pos.y, zoom); } });
      layer.add(world); zoom = 1;
      var P = palette();
      // lantai GOR: latar + kisi halus
      world.add(new K.Rect({ x: 0, y: 0, width: W, height: H, fill: P.floor }));
      var grid = Math.max(16, Math.round(W / 24));
      for (var gx = grid; gx < W; gx += grid) world.add(new K.Line({ points: [gx, 0, gx, H], stroke: rgba(P.outlineVar, 0.35), strokeWidth: 1, listening: false }));
      for (var gy = grid; gy < H; gy += grid) world.add(new K.Line({ points: [0, gy, W, gy], stroke: rgba(P.outlineVar, 0.35), strokeWidth: 1, listening: false }));

      nodes = {};
      var cw = H * COURT_W, ch = H * COURT_H, n = state.courts.length;
      state.courts.forEach(function (c, i) {
        var l = Object.assign(defaultLayout(i, n), c.layout || {});
        var deg = (l.orient === 'back' ? 90 : 0) + (+l.rot || 0);
        var g = new K.Group({ x: l.x / 100 * W, y: l.y / 100 * H, rotation: deg, name: 'court' });
        var bodyG = new K.Group({ x: -cw / 2, y: -ch / 2, scaleX: cw / 60, scaleY: ch / 100 });
        var bg = new K.Rect({ x: 4, y: 4, width: 52, height: 92, cornerRadius: 2, strokeWidth: 2.2, shadowColor: 'black', shadowBlur: 0, shadowOpacity: 0.25, shadowOffsetY: 2 });
        bodyG.add(bg);
        // venue multi-cabang: tiap lapangan bisa beda jenis garis
        var lines = courtLines(K, c.type || opts.type, P.outline); bodyG.add(lines);
        g.add(bodyG);
        // label tetap tegak walau lapangan diputar
        var lab = new K.Group({ rotation: -deg, listening: false });
        var name = String(c.name || '').replace(/^Lapangan\s*/i, 'L');
        var t1 = new K.Text({ text: name, fontFamily: 'Mulish, sans-serif', fontStyle: 'bold', fontSize: Math.max(11, Math.round(ch * 0.16)), align: 'center' });
        var t2 = new K.Text({ text: '', fontFamily: 'Instrument Sans, sans-serif', fontStyle: '600', fontSize: Math.max(9, Math.round(ch * 0.1)), align: 'center' });
        var pill = new K.Rect({ cornerRadius: 999 });
        lab.add(pill, t1, t2); g.add(lab);
        // area sentuh lebih besar dari lapangan agar mudah diketuk di HP
        g.add(new K.Rect({ x: -cw / 2 - 6, y: -ch / 2 - 6, width: cw + 12, height: ch + 12, fill: 'transparent' }));
        g.on('mouseenter', function () { stage.container().style.cursor = opts.editable ? 'grab' : 'pointer'; if (!reduced() && !g.isDragging()) g.to({ scaleX: 1.06, scaleY: 1.06, duration: 0.15 }); });
        g.on('mouseleave', function () { stage.container().style.cursor = ''; if (!reduced()) g.to({ scaleX: 1, scaleY: 1, duration: 0.15 }); });
        g.on('click tap', function () { if (world.isDragging() || g.isDragging()) return; if (opts.onPick) opts.onPick(c.id); });
        if (opts.editable) {
          // Mode editor: seret lapangan; posisi dibatasi di dalam lantai (x 6–94%, y 10–90%, sama dengan editor lama).
          g.draggable(true);
          g.on('dragstart', function () { stage.container().style.cursor = 'grabbing'; g.moveToTop(); if (opts.onPick && String(state.selectedId) !== String(c.id)) { state.selectedId = c.id; paint(true); opts.onPick(c.id); } });
          g.dragBoundFunc(function (pos) {
            var t = world.getAbsoluteTransform(), inv = t.copy().invert(), q = inv.point(pos);
            q.x = Math.max(0.06 * W, Math.min(0.94 * W, q.x)); q.y = Math.max(0.10 * H, Math.min(0.90 * H, q.y));
            return t.point(q);
          });
          g.on('dragend', function () {
            stage.container().style.cursor = 'grab';
            var x = Math.round(g.x() / W * 1000) / 10, y = Math.round(g.y() / H * 1000) / 10;
            c.layout = Object.assign({}, l, c.layout || {}, { x: x, y: y });
            if (opts.onMove) opts.onMove(c.id, x, y);
          });
        }
        world.add(g);
        nodes[c.id] = { g: g, bg: bg, lines: lines, t1: t1, t2: t2, pill: pill, lab: lab, ch: ch };
      });
      // pinch zoom (dua jari)
      var lastDist = 0;
      stage.on('touchmove', function (e) {
        var t = e.evt.touches; if (!t || t.length !== 2) { lastDist = 0; return; }
        e.evt.preventDefault();
        var r = host.getBoundingClientRect(), d = Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
        if (lastDist) {
          var cx = (t[0].clientX + t[1].clientX) / 2 - r.left, cy = (t[0].clientY + t[1].clientY) / 2 - r.top;
          var z = Math.max(1, Math.min(2.5, zoom * d / lastDist)), old = world.scaleX(), p = { x: (cx - world.x()) / old, y: (cy - world.y()) / old };
          zoom = z; world.scale({ x: z, y: z }); world.position(clampPos(cx - p.x * z, cy - p.y * z, z)); world.draggable(z > 1);
          el.style.touchAction = z > 1 ? 'none' : 'pan-y';
        }
        lastDist = d;
      });
      stage.on('touchend', function () { lastDist = 0; });
      paint(true);
    }

    // Warnai lapangan sesuai status: dipilih / kosong / penuh.
    function paint(instant) {
      if (!stage) return;
      var P = palette();
      if (pulse) { pulse.stop(); pulse = null; }
      Object.keys(nodes).forEach(function (id) {
        var nd = nodes[id], st = state.status[id] || {}, on = String(state.selectedId) === String(id), full = st.state === 'full';
        var ed = !!opts.editable;
        var fill = on ? P.primary : ed ? P.surface : full ? rgba(P.outlineVar, 0.35) : rgba(P.success, 0.12);
        var stroke = on ? P.primary : ed ? P.outline : full ? P.outlineVar : P.success;
        var lineC = on ? rgba(P.onPrimary, 0.75) : ed ? rgba(P.primary, 0.75) : full ? rgba(P.outline, 0.45) : rgba(P.success, 0.7);
        nd.bg.setAttrs({ fill: fill, stroke: stroke, shadowBlur: on ? 12 : 0 });
        nd.lines.getChildren().forEach(function (s) { s.stroke(lineC); });
        nd.g.opacity(full && !on ? 0.75 : 1);
        nd.t1.setAttrs({ fill: on ? P.onPrimary : P.text });
        nd.t2.setAttrs({ text: on && !ed ? 'Dipilih' : (st.label || ''), fill: on ? P.onPrimary : ed ? P.textVar : full ? P.error : P.success });
        // susun label di tengah lapangan dengan latar pil agar terbaca di atas garis
        var gap = 2, w = Math.max(nd.t1.width(), nd.t2.width()) + 10, h = nd.t1.height() + (nd.t2.text() ? nd.t2.height() + gap : 0) + 6;
        nd.t1.setAttrs({ x: -nd.t1.width() / 2, y: -h / 2 + 3 });
        nd.t2.setAttrs({ x: -nd.t2.width() / 2, y: -h / 2 + 3 + nd.t1.height() + gap });
        nd.pill.setAttrs({ x: -w / 2, y: -h / 2, width: w, height: h, cornerRadius: 8, fill: on ? P.primary : rgba(P.surface, 0.92), stroke: on ? rgba(P.onPrimary, 0.35) : null, strokeWidth: on ? 1 : 0 });
        if (on) nd.g.moveToTop();
      });
      var sel = state.selectedId != null && nodes[state.selectedId];
      if (sel && !reduced()) {
        if (!instant) { sel.g.scale({ x: 0.9, y: 0.9 }); sel.g.to({ scaleX: 1, scaleY: 1, duration: 0.45, easing: K.Easings.ElasticEaseOut }); }
        // cahaya berdenyut halus di lapangan terpilih
        pulse = new K.Animation(function (f) { sel.bg.shadowBlur(10 + 8 * (0.5 + 0.5 * Math.sin(f.time / 380))); }, layer);
        pulse.start();
      }
      layer.batchDraw();
    }

    function update(next) {
      // Bandingkan dengan salinan teks terakhir (bukan objek lama) — pemanggil boleh mengubah objek layout yang sama.
      var key = JSON.stringify((next.courts || []).map(function (c) { return [c.id, c.name, c.layout, c.type]; }));
      var rebuild = !stage || key !== courtsKey; courtsKey = key;
      var selChanged = String(next.selectedId) !== String(state.selectedId);
      state = { courts: next.courts || [], selectedId: next.selectedId, status: next.status || {} };
      if (!K) return;
      if (rebuild) build(); else paint(!selChanged);
    }

    load().then(function (k) {
      if (destroyed) return; K = k; build();
      if (window.ResizeObserver) { ro = new ResizeObserver(function () { if (Math.abs(el.clientWidth - lastW) > 4) build(); }); ro.observe(el); }
      window.addEventListener('courty-theme', themeChange);
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (!destroyed) paint(true); });
    }).catch(function () { el.innerHTML = '<p class="p-4 font-body text-body-md text-light-on-surface-variant">Denah tidak bisa dimuat. Pilih lapangan dari daftar di atas.</p>'; });
    function themeChange() { setTimeout(function () { build(); }, 50); }

    return {
      update: update,
      destroy: function () { destroyed = true; controls.remove(); if (pulse) pulse.stop(); if (ro) ro.disconnect(); window.removeEventListener('courty-theme', themeChange); if (stage) stage.destroy(); el.innerHTML = ''; }
    };
  }

  window.CourtyDenah = { mount: mount, defaultLayout: defaultLayout };
})();
