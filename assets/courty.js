/* Courty — shared app script: data, Supabase auth, desktop navbar, notifications, sports sheet, toast. */
(function () {
  'use strict';

  var SUPABASE_URL = 'https://hochqqhgpwqkyyypldzt.supabase.co';
  var SUPABASE_KEY = 'sb_publishable_uB4s3otfW5NFp9MYuRKcaQ_JoW_Qaau';
  var SUPABASE_JS = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.js';

  // ---------- Data ----------
  // `name` = nilai filter (?sport=), `label` = tampilan, `ready` = sudah ada venue mitra.
  var SPORTS = [
    { name: 'Badminton', label: 'Badminton', icon: 'sports_tennis', ready: true },
    { name: 'Futsal', label: 'Futsal', icon: 'sports_soccer', ready: true },
    { name: 'Basketball', label: 'Basket', icon: 'sports_basketball', ready: true },
    { name: 'Padel', label: 'Padel', icon: 'sports_baseball', ready: true },
    { name: 'Tennis', label: 'Tenis', icon: 'sports_tennis', ready: true },
    { name: 'Volleyball', label: 'Voli', icon: 'sports_volleyball', ready: true },
    { name: 'Mini Soccer', label: 'Mini Soccer', icon: 'stadium', ready: true },
    { name: 'Table Tennis', label: 'Tenis Meja', icon: 'table_restaurant', ready: false },
    { name: 'Football', label: 'Sepak Bola', icon: 'sports_soccer', ready: false },
    { name: 'Squash', label: 'Squash', icon: 'sports_handball', ready: false },
    { name: 'Swimming', label: 'Renang', icon: 'pool', ready: false },
    { name: 'Billiard', label: 'Biliar', icon: 'circle', ready: false },
    { name: 'Bowling', label: 'Bowling', icon: 'sports', ready: false },
    { name: 'Pickleball', label: 'Pickleball', icon: 'sports_tennis', ready: false },
    { name: 'Golf', label: 'Golf / Driving Range', icon: 'golf_course', ready: false },
    { name: 'Archery', label: 'Panahan', icon: 'adjust', ready: false },
    { name: 'Climbing', label: 'Panjat Tebing', icon: 'landscape', ready: false },
    { name: 'Gym', label: 'Gym & Fitness', icon: 'fitness_center', ready: false },
    { name: 'Martial Arts', label: 'Bela Diri', icon: 'sports_martial_arts', ready: false },
    { name: 'Esports', label: 'E-Sports Arena', icon: 'sports_esports', ready: false }
  ];
  var REGIONS = ['Surabaya Pusat', 'Surabaya Timur', 'Surabaya Barat', 'Surabaya Selatan', 'Surabaya Utara'];
  var TIMES = ['06:00', '07:00', '08:00', '09:00', '10:00', '15:00', '16:00', '17:00', '18:00', '19:00', '20:00', '21:00', '22:00'];

  var IMG = {
    badminton: '/assets/img/badminton-hall.jpg', futsal: '/assets/img/futsal-indoor.jpg', basket: '/assets/img/basketball-court.jpg',
    padel: '/assets/img/padel-court.jpg', tennis: '/assets/img/tennis-court.jpg', volley: '/assets/img/volleyball-indoor.jpg',
    minisoccer: '/assets/img/mini-soccer.jpg', kertajaya: '/assets/img/gor-kertajaya.jpg', djarum: '/assets/img/gor-djarum.jpg'
  };
  // Cadangan bila Supabase tidak terjangkau (sama dengan isi tabel `venues`).
  var FALLBACK_VENUES = [
    { id: 'sudirman', name: 'GOR Sudirman Badminton', area: 'Genteng, Surabaya', region: 'Surabaya Pusat', distance: 1.8, price: 85000, rating: 4.8, reviews: 312, sport: 'Badminton', env: 'Indoor', img: IMG.badminton, courts: 6, open: '06:00–23:00', facilities: ['Parkir Luas', 'Ruang Bilas', 'Mushola', 'Kantin'] },
    { id: 'futsal-merr', name: 'MERR Arena Futsal', area: 'Mulyorejo, Surabaya', region: 'Surabaya Timur', distance: 4.2, price: 150000, rating: 4.7, reviews: 204, sport: 'Futsal', env: 'Indoor', img: IMG.futsal, courts: 3, open: '08:00–24:00', facilities: ['Parkir', 'Ruang Bilas', 'Kafe', 'Wi-Fi'] },
    { id: 'pakuwon-padel', name: 'Pakuwon Padel Club', area: 'Wiyung, Surabaya Barat', region: 'Surabaya Barat', distance: 6.4, price: 260000, rating: 4.9, reviews: 158, sport: 'Padel', env: 'Outdoor', img: IMG.padel, courts: 4, open: '06:00–22:00', facilities: ['Parkir VIP', 'Pro Shop', 'Lounge', 'Shower'] },
    { id: 'dbl-basket', name: 'Surabaya Hoops Arena', area: 'Wonokromo, Surabaya', region: 'Surabaya Selatan', distance: 3.1, price: 220000, rating: 4.8, reviews: 97, sport: 'Basketball', env: 'Outdoor', img: IMG.basket, courts: 2, open: '07:00–22:00', facilities: ['Lampu Malam', 'Tribun', 'Locker', 'Parkir'] },
    { id: 'kertajaya', name: 'GOR Kertajaya', area: 'Gubeng, Surabaya', region: 'Surabaya Timur', distance: 2.6, price: 180000, rating: 4.6, reviews: 421, sport: 'Basketball', env: 'Indoor', img: IMG.kertajaya, courts: 1, open: '07:00–22:00', facilities: ['Tribun', 'Parkir Luas', 'Kantin', 'Ruang Ganti'] },
    { id: 'citraland-tennis', name: 'Citraland Tennis Center', area: 'Lakarsantri, Surabaya Barat', region: 'Surabaya Barat', distance: 9.3, price: 120000, rating: 4.7, reviews: 88, sport: 'Tennis', env: 'Outdoor', img: IMG.tennis, courts: 5, open: '06:00–21:00', facilities: ['Lampu Malam', 'Parkir', 'Pelatih', 'Kantin'] },
    { id: 'rungkut-volley', name: 'Rungkut Volley Court', area: 'Rungkut, Surabaya Timur', region: 'Surabaya Timur', distance: 7.1, price: 140000, rating: 4.5, reviews: 63, sport: 'Volleyball', env: 'Outdoor', img: IMG.volley, courts: 2, open: '08:00–22:00', facilities: ['Tribun', 'Ruang Bilas', 'Parkir'] },
    { id: 'gayungan-minisoccer', name: 'Gayungan Mini Soccer', area: 'Gayungan, Surabaya Selatan', region: 'Surabaya Selatan', distance: 5.5, price: 450000, rating: 4.8, reviews: 176, sport: 'Mini Soccer', env: 'Outdoor', img: IMG.minisoccer, courts: 2, open: '07:00–24:00', facilities: ['Rumput Sintetis', 'Lampu Malam', 'Parkir', 'Kafe'] },
    { id: 'kenjeran-badminton', name: 'Kenjeran Badminton Center', area: 'Kenjeran, Surabaya Utara', region: 'Surabaya Utara', distance: 8.2, price: 70000, rating: 4.4, reviews: 140, sport: 'Badminton', env: 'Indoor', img: IMG.djarum, courts: 8, open: '06:00–23:00', facilities: ['Parkir', 'Kantin', 'Mushola'] }
  ];

  function sportByName(n) { return SPORTS.filter(function (s) { return s.name === n; })[0]; }
  function sportLabel(n) { var s = sportByName(n); return s ? s.label : n; }
  // Format harga: selalu "Rp" + titik pemisah ribuan (tidak bergantung pada locale browser)
  function dots(n) { n = Math.round(Number(n) || 0); return (n < 0 ? '−' : '') + String(Math.abs(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }
  function rp(n) { n = Math.round(Number(n) || 0); return (n < 0 ? '−' : '') + 'Rp ' + dots(Math.abs(n)); }

  // ---------- Kolom isian harga: tampil "Rp 85.000", nilai yang dikirim tetap angka ----------
  var MONEY_NAME = /^(price|price_per_hour|price_night|price_weekend|max_discount|p_price|service_fee|amount)$/;
  function moneyInputs(root) {
    (root || document).querySelectorAll('input[type=number]').forEach(function (src) {
      if (src.dataset.moneyDone || !(src.hasAttribute('data-money') || MONEY_NAME.test(src.name))) return;
      src.dataset.moneyDone = '1';
      var vis = document.createElement('input'), wrap = document.createElement('span');
      wrap.className = 'relative flex items-center ' + (/(^|\s)w-/.test(src.className) ? 'shrink-0' : 'w-full');
      vis.type = 'text'; vis.inputMode = 'numeric'; vis.autocomplete = 'off';
      vis.className = src.className + ' pl-10 min-w-0' + (/(^|\s)w-/.test(src.className) ? '' : ' w-full'); vis.style.cssText = src.style.cssText;
      if (src.id) { vis.id = src.id; src.removeAttribute('id'); }
      ['aria-label', 'aria-describedby', 'title'].forEach(function (a) { if (src.hasAttribute(a)) vis.setAttribute(a, src.getAttribute(a)); });
      var ph = src.getAttribute('placeholder'); vis.placeholder = ph && /^\d+$/.test(ph) ? dots(ph) : (ph || '');
      var req = src.required, min = src.min === '' ? null : +src.min, max = src.max === '' ? null : +src.max;
      src.parentNode.insertBefore(wrap, src);
      wrap.innerHTML = '<span aria-hidden="true" class="absolute left-3.5 font-label text-label-md text-light-on-surface-variant pointer-events-none">Rp</span>';
      wrap.appendChild(vis); wrap.appendChild(src);
      src.type = 'hidden'; src.removeAttribute('required');   // nilai asli tetap di input ini (dibaca form seperti biasa)
      function show() { vis.value = src.value === '' ? '' : dots(src.value); }
      function check() {
        var v = src.value === '' ? null : +src.value, msg = '';
        if (v == null) { if (req) msg = 'Wajib diisi.'; }
        else if (min != null && v < min) msg = 'Minimal ' + rp(min) + '.';
        else if (max != null && v > max) msg = 'Maksimal ' + rp(max) + '.';
        vis.setCustomValidity(msg);
      }
      vis.addEventListener('input', function () {
        var digits = vis.value.replace(/\D/g, '').replace(/^0+(?=\d)/, '').slice(0, 10), fromEnd = vis.value.length - (vis.selectionEnd || 0);
        src.value = digits; show(); check();
        var pos = Math.max(0, vis.value.length - fromEnd); try { vis.setSelectionRange(pos, pos); } catch (e) {}
        src.dispatchEvent(new Event('input', { bubbles: true })); src.dispatchEvent(new Event('change', { bubbles: true }));
      });
      show(); check();
    });
  }
  if (typeof MutationObserver !== 'undefined') {
    var moneyTimer = null;
    new MutationObserver(function () { clearTimeout(moneyTimer); moneyTimer = setTimeout(function () { moneyInputs(document); }, 0); }).observe(document.documentElement, { childList: true, subtree: true });
    document.addEventListener('DOMContentLoaded', function () { moneyInputs(document); });
  }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function todayISO(offset) { var d = new Date(); d.setDate(d.getDate() + (offset || 0)); return d.toISOString().slice(0, 10); }
  function fmtDate(iso) {
    try { return new Date(iso + 'T00:00:00').toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric', month: 'short' }); } catch (e) { return iso; }
  }
  // Ketersediaan simulasi yang stabil per venue+tanggal+jam (0..courts).
  function slotsLeft(venue, dateISO, time) {
    var key = venue.id + '|' + (dateISO || '') + '|' + (time || ''), h = 0;
    for (var i = 0; i < key.length; i++) h = (h * 31 + key.charCodeAt(i)) >>> 0;
    var courts = Number(venue.courts) || 1;
    return h % (courts + 2) === 0 ? 0 : 1 + (h % courts);
  }

  // ---------- Supabase ----------
  var clientPromise = null;
  function loadScript(src) {
    return new Promise(function (res, rej) {
      var s = document.createElement('script'); s.src = src; s.async = true;
      s.onload = res; s.onerror = function () { rej(new Error('Gagal memuat ' + src)); };
      document.head.appendChild(s);
    });
  }
  // "Ingat saya": sesi disimpan di localStorage (tetap masuk walau browser ditutup) atau sessionStorage (keluar otomatis saat tab ditutup).
  var AUTH_KEY = 'sb-hochqqhgpwqkyyypldzt-auth-token';
  function remembered() { try { return localStorage.getItem('courty.remember') !== '0'; } catch (e) { return true; } }
  function authStorage() { try { return remembered() ? window.localStorage : window.sessionStorage; } catch (e) { return undefined; } }
  function setRemember(on) {
    try {
      localStorage.setItem('courty.remember', on ? '1' : '0');
      (on ? sessionStorage : localStorage).removeItem(AUTH_KEY);
    } catch (e) {}
    clientPromise = null;
  }
  function client() {
    if (!clientPromise) {
      clientPromise = (window.supabase ? Promise.resolve() : loadScript(SUPABASE_JS)).then(function () {
        return window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, flowType: 'pkce', storage: authStorage() } });
      });
    }
    return clientPromise;
  }
  function rest(path) {
    return fetch(SUPABASE_URL + '/rest/v1/' + path, { headers: { apikey: SUPABASE_KEY } })
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); });
  }
  var venuesPromise = null;
  function getVenues() {
    if (venuesPromise) return venuesPromise;
    venuesPromise = Promise.all([rest('venues?select=*&order=sort_order'), rest('sports?select=slug,name,is_active'), getConfig()]).then(function (res) {
      var bySlug = {}, off = {}; res[1].forEach(function (s) { bySlug[s.slug] = s.name; if (s.is_active === false) off[s.slug] = 1; });
      res[0] = res[0].filter(function (x) { return !off[x.sport_slug]; });
      if (!res[0].length) return FALLBACK_VENUES;
      return res[0].map(function (x) {
        return { id: x.id, name: x.name, area: x.area, region: x.region || '', distance: Number(x.distance_km), price: x.price_per_hour,
          rating: Number(x.rating), reviews: x.review_count || 0, sport: bySlug[x.sport_slug] || x.sport_slug, env: x.environment,
          img: x.image_url, courts: x.court_count || 1, open: x.open_hours || '', facilities: x.facilities || [],
          lat: x.lat, lng: x.lng, address: x.address || x.area, description: x.description || '', nightStart: x.night_start == null ? 18 : x.night_start, layout: x.layout || null, sport_slug: x.sport_slug, reschedule_extend: !!x.reschedule_extend };
      });
    }).catch(function () { return FALLBACK_VENUES; });
    return venuesPromise;
  }
  function getVenue(id) { return getVenues().then(function (l) { return l.filter(function (v) { return v.id === id; })[0] || null; }); }
  function getCourts(venueId) {
    return rest('courts?select=*&is_active=eq.true&image_url=not.is.null&venue_id=eq.' + encodeURIComponent(venueId) + '&order=sort_order')
      .catch(function () { return getVenue(venueId).then(function (v) { var n = (v && v.courts) || 1, a = []; for (var i = 1; i <= n; i++) a.push({ id: 'local-' + venueId + '-' + i, venue_id: venueId, name: 'Lapangan ' + i, price_per_hour: v ? v.price : 0, position_note: '' }); return a; }); });
  }

  // ---------- Booking ----------
  // Booking akun tersimpan di Supabase (tabel bookings). Tanpa login, booking disimpan di perangkat ini (localStorage).
  var SPORT_NAMES = { badminton: 'Badminton', futsal: 'Futsal', basketball: 'Basket', padel: 'Padel', tennis: 'Tenis', volleyball: 'Voli', 'mini-soccer': 'Mini Soccer' };
  // Add-on tanpa batasan cabang cocok untuk semua lapangan; selain itu hanya untuk cabang yang dipilih pemilik.
  function addonFits(a, sport) { return !a.sports || !a.sports.length || !sport || a.sports.indexOf(sport) >= 0; }
  function courtSport(venueId, courtId) {
    var cs = /^\d+$/.test(String(courtId)) ? rest('courts?select=sport_slug&id=eq.' + courtId).catch(function () { return []; }) : Promise.resolve([]);
    return Promise.all([cs, getVenue(venueId)]).then(function (r) { return (r[0][0] && r[0][0].sport_slug) || (r[1] && r[1].sport_slug) || null; });
  }
  // Add-on yang relevan untuk lapangan tertentu (mis. lapangan padel → raket padel, bukan raket badminton)
  function addonsFor(venueId, courtId) {
    return Promise.all([getAddons(venueId), courtSport(venueId, courtId)]).then(function (r) { return r[0].filter(function (a) { return addonFits(a, r[1]); }); });
  }
  var LOCAL_KEY = 'courty.localBookings';
  // Tambah add-on ke booking yang sudah ada. Server menghitung harga dari katalog venue booking itu.
  function addBookingAddons(b, items) {
    items = (items || []).filter(function (x) { return x.qty > 0; });
    if (!items.length) return Promise.reject(new Error('Pilih minimal satu add-on.'));
    if (!b.local) return rpc('add_booking_addons', { p_id: b.id, p_addons: items.map(function (x) { return { id: x.id, qty: x.qty }; }) }).then(normBooking);
    return addonsFor(b.venue_id, b.court_id).then(function (cat) {
      var list = localBookings(), x = list.filter(function (y) { return y.id === b.id; })[0];
      if (!x) throw new Error('Booking tidak ditemukan.');
      var cur = x.addons || [], added = 0;
      items.forEach(function (it) {
        var a = cat.filter(function (c) { return String(c.id) === String(it.id); })[0]; if (!a) return;
        var q = Math.min(20, Math.max(0, it.qty | 0)), same = cur.filter(function (c) { return String(c.id) === String(a.id) && c.price === a.price; })[0];
        if (same) { q = Math.min(q, 20 - same.qty); same.qty += q; } else cur.push({ id: a.id, name: a.name, price: a.price, qty: q });
        added += a.price * q;
      });
      if (!added) throw new Error('Add-on tidak tersedia.');
      x.addons = cur; x.addons_total = (x.addons_total || 0) + added; x.total += added; saveLocal(list); return x;
    });
  }
  function localBookings() { try { return JSON.parse(localStorage.getItem(LOCAL_KEY) || '[]'); } catch (e) { return []; } }
  function saveLocal(list) { try { localStorage.setItem(LOCAL_KEY, JSON.stringify(list)); } catch (e) {} }
  function rpc(name, args, anon) {
    if (anon) return fetch(SUPABASE_URL + '/rest/v1/rpc/' + name, { method: 'POST', headers: { apikey: SUPABASE_KEY, 'Content-Type': 'application/json' }, body: JSON.stringify(args) })
      .then(function (r) { return r.json().then(function (j) { if (!r.ok) throw new Error(j.message || ('HTTP ' + r.status)); return j; }); });
    return client().then(function (c) { return c.rpc(name, args); }).then(function (r) { if (r.error) throw new Error(r.error.message); return r.data; });
  }
  function bookedSlots(venueId, dateISO) {
    var local = localBookings().filter(function (b) { return b.venue_id === venueId && b.play_date === dateISO && b.status !== 'cancelled'; })
      .map(function (b) { return { court_id: b.court_id, start_hour: b.start_hour, hours: b.hours, kind: 'booking' }; });
    return rpc('booked_slots', { p_venue: venueId, p_date: dateISO }, true).catch(function () { return []; }).then(function (r) { return r.map(function (x) { x.hours = Number(x.hours); return normBooking(x); }).concat(local); });
  }
  function session() { return client().then(function (c) { return c.auth.getSession(); }).then(function (r) { return r.data.session; }).catch(function () { return null; }); }
  var SERVICE_FEE = 0;   // biaya admin platform ditanggung venue, pelanggan tidak dikenai biaya layanan
  // Tarif siang/malam: jam >= venue.nightStart memakai court.price_night (jika diisi pemilik venue).
  function nightStartOf(venue) { return venue && venue.nightStart != null ? venue.nightStart : (venue && venue.night_start != null ? venue.night_start : 18); }
  function isNight(venue, h) { return h >= nightStartOf(venue); }
  function isWeekend(dateISO) { if (!dateISO) return false; var d = new Date(dateISO + 'T00:00:00').getDay(); return d === 0 || d === 6; }
  // Urutan tarif (sama dengan court_hour_price di server): akhir pekan → malam → siang.
  function hourPrice(court, venue, h, dateISO) {
    if (court.price_weekend != null && court.price_weekend !== '' && isWeekend(dateISO)) return Number(court.price_weekend);
    return court.price_night != null && court.price_night !== '' && isNight(venue, h) ? Number(court.price_night) : Number(court.price_per_hour);
  }
  function courtSubtotal(court, venue, start, hours, dateISO) { var t = 0; for (var h = start; h < start + hours; h++) t += hourPrice(court, venue, h, dateISO); return t; }
  function courtPriceLabel(court, venue) {
    var s0 = rp(court.price_per_hour) + (court.price_night == null || Number(court.price_night) === Number(court.price_per_hour) ? '/jam' : ' · malam ' + rp(court.price_night));
    return s0 + (court.price_weekend != null ? ' · akhir pekan ' + rp(court.price_weekend) : '');
  }
  // Konfigurasi platform (diatur Admin Master): biaya layanan, durasi hold slot, komisi.
  var CFG = { service_fee: 3000, hold_minutes: 10, commission_pct: 8, max_upcoming_bookings: 10 }, cfgPromise = null;
  function getConfig() {
    if (!cfgPromise) cfgPromise = rest('platform_config?select=key,value').then(function (rows) { rows.forEach(function (r) { CFG[r.key] = Number(r.value); }); return CFG; }).catch(function () { return CFG; });
    return cfgPromise;
  }
  function venuePromos(venueId) { return rest('venue_promos?select=code,title,discount_pct,max_discount,from_hour,to_hour,valid_until,max_uses,used_count&is_active=eq.true&venue_id=eq.' + encodeURIComponent(venueId)).catch(function () { return []; }); }
  function getAddons(venueId) { if (!venueId) return Promise.resolve([]); return rest('addons?select=id,name,category,price,icon,image_url,sports&is_active=eq.true&venue_id=eq.' + encodeURIComponent(venueId) + '&order=sort_order,id').catch(function () { return []; }); }
  // ctx (opsional): { promos: [...promo venue], start: jam mulai desimal, date: 'YYYY-MM-DD' }
  function quote(sub, promo, isFirst, ctx) { return priceQuote(sub, 1, promo, isFirst, ctx); }
  function priceQuote(pricePerHour, hours, promo, isFirst, ctx) {
    var sub = pricePerHour * hours, disc = 0, err = null, p = String(promo || '').trim().toUpperCase(), label = '';
    if (p === 'GORBARU') { if (isFirst) { disc = Math.min(25000, sub); label = 'GORBARU'; } else err = 'Kode GORBARU hanya berlaku untuk booking pertama.'; }
    else if (p) {
      var pr = ((ctx && ctx.promos) || []).filter(function (x) { return x.code === p; })[0];
      if (!pr) err = 'Kode promo tidak valid.';
      else if (pr.valid_until && ctx.date && ctx.date > pr.valid_until) err = 'Kode promo sudah berakhir.';
      else if (pr.max_uses != null && pr.used_count >= pr.max_uses) err = 'Kuota kode promo habis.';
      else if (pr.from_hour != null && ctx.start != null && (ctx.start < pr.from_hour || ctx.start >= (pr.to_hour || 24))) err = 'Promo ' + pr.code + ' hanya untuk jam ' + hourLabel(pr.from_hour) + '–' + hourLabel(pr.to_hour || 24) + ' WIB.';
      else { disc = Math.round(sub * pr.discount_pct / 100); if (pr.max_discount != null) disc = Math.min(disc, pr.max_discount); label = pr.title || pr.code; }
    }
    return { subtotal: sub, fee: SERVICE_FEE, discount: disc, total: sub + SERVICE_FEE - disc, error: err, label: label };
  }
  function qrPayload(b) { return 'COURTY|' + b.code + (b.qr_token ? '|' + String(b.qr_token).replace(/-/g, '') : ''); }
  // Jam mulai bisa :00 atau :30. Di klien disimpan sebagai jam desimal (8.5 = 08:30); di database start_hour + start_minute.
  function normBooking(b) {
    if (!b || b._norm) return b;
    if (b.start_minute) b.start_hour = Number(b.start_hour) + b.start_minute / 60;
    if (b.rescheduled_from && b.rescheduled_from.start_minute) b.rescheduled_from.start_hour = Number(b.rescheduled_from.start_hour) + b.rescheduled_from.start_minute / 60;
    b._norm = true; return b;
  }
  function splitStart(t) { var h = Math.floor(t + 1e-9); return { hour: h, minute: Math.round((t - h) * 60) }; }
  function hm(t) { var x = splitStart(t); return String(x.hour).padStart(2, '0') + ':' + String(x.minute).padStart(2, '0'); }
  function startDate(b) { return new Date(b.play_date + 'T' + hm(b.start_hour) + ':00+07:00'); }
  function endDate(b) { return new Date(startDate(b).getTime() + b.hours * 3600000); }
  // Kebijakan pembatalan (sama dengan fungsi cancel_booking di server).
  function refundPolicy(b) {
    var hrs = (startDate(b) - Date.now()) / 3600000, base = b.total - (b.service_fee || 0) - (b.reschedule_fee || 0);
    if (b.status !== 'confirmed') return { allowed: false, reason: 'Booking ini tidak bisa dibatalkan.' };
    if (hrs >= 24) return { allowed: true, refund: base, pct: 100, hrs: hrs, note: 'Lebih dari 24 jam sebelum main: pembayaran dikembalikan penuh' + ((b.service_fee || b.reschedule_fee) ? ', kecuali ' + [b.service_fee ? 'biaya layanan ' + rp(b.service_fee) : '', b.reschedule_fee ? 'biaya reschedule ' + rp(b.reschedule_fee) : ''].filter(Boolean).join(' dan ') : '') + '.' };
    if (hrs >= 2) return { allowed: true, refund: Math.round(base * 0.5), pct: 50, hrs: hrs, note: '2–24 jam sebelum main: 50% harga sewa dikembalikan.' };
    return { allowed: false, hrs: hrs, reason: hrs > 0 ? 'Pembatalan ditutup 2 jam sebelum jadwal main.' : 'Jadwal main sudah lewat.' };
  }
  // Siapa cepat dia dapat: tidak ada antrean/penahanan slot. Cek tepat sebelum bayar; server tetap jadi penentu akhir.
  function checkSlot(courtId, dateISO, start, hours) {
    if (!/^\d+$/.test(String(courtId))) return Promise.resolve('free');
    var st = splitStart(start);
    return rpc('check_slot', { p_court: Number(courtId), p_date: dateISO, p_start: st.hour, p_minute: st.minute, p_hours: hours }, true).catch(function () { return 'free'; });
  }
  function slotTakenMessage(courtName, dateISO, start, hours, blocked) {
    var d = new Date(dateISO + 'T00:00:00').toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    return 'Mohon maaf, ' + (courtName || 'lapangan ini') + (blocked ? ' sedang ditutup (maintenance) pada ' : ' sudah dibooking pada ') + d + ' pukul ' + hourLabel(start) + '–' + hourLabel(start + hours) + ' WIB. Silakan pilih jam atau lapangan lain.';
  }
  // ---------- Akun Google: masuk, sambungkan, putuskan ----------
  function authErrorText(err) {
    var m = String((err && (err.message || err.error_description || err.msg)) || err || '');
    if (/provider is not enabled|Unsupported provider|validation_failed.*provider/i.test(m)) return 'Login Google belum diaktifkan oleh pengelola Courty. Coba lagi nanti atau masuk dengan email.';
    if (/manual linking is disabled|manual_linking_disabled/i.test(m)) return 'Fitur sambungkan akun belum diaktifkan oleh pengelola Courty.';
    if (/already linked|identity_already_exists|already been linked/i.test(m)) return 'Akun Google ini sudah dipakai oleh akun Courty lain. Masuk dengan akun Google tersebut, atau pilih akun Google lain.';
    if (/single_identity_not_deletable|at least 1 identity|at least one identity/i.test(m)) return 'Tidak bisa diputus: ini satu-satunya cara masuk ke akunmu.';
    if (/access_denied|cancel/i.test(m)) return 'Proses masuk dengan Google dibatalkan.';
    return m || 'Terjadi kesalahan saat menghubungkan akun.';
  }
  function identities() {
    return client().then(function (c) { return c.auth.getUserIdentities(); }).then(function (r) { if (r.error) throw r.error; return (r.data && r.data.identities) || []; });
  }
  function linkGoogle(back) {
    return client().then(function (c) {
      return c.auth.linkIdentity({ provider: 'google', options: { redirectTo: location.origin + (back || '/customer-profile/Profil.html') + '?linked=google', skipBrowserRedirect: true, queryParams: { prompt: 'select_account' } } });
    }).then(function (r) { if (r.error) throw r.error; if (!r.data || !r.data.url) throw new Error('Tidak mendapat tautan Google.'); location.href = r.data.url; });
  }
  function unlinkIdentity(identity) {
    return client().then(function (c) { return c.auth.unlinkIdentity(identity); }).then(function (r) { if (r.error) throw r.error; return client().then(function (c) { return c.auth.refreshSession(); }); });
  }
  // Galat OAuth yang dikembalikan lewat URL (mis. ?error_description=...) ditampilkan sebagai toast lalu URL dibersihkan
  function handleOAuthReturn() {
    try {
      var q = new URLSearchParams(location.search), h = new URLSearchParams(location.hash.replace(/^#/, ''));
      var desc = q.get('error_description') || h.get('error_description') || q.get('error') || h.get('error');
      if (!desc) return;
      setTimeout(function () { toast(authErrorText(desc.replace(/\+/g, ' ')), 'error'); }, 300);
      ['error', 'error_code', 'error_description'].forEach(function (k) { q.delete(k); });
      history.replaceState(null, '', location.pathname + (q.toString() ? '?' + q : ''));
    } catch (e) {}
  }
  function createBooking(o) {
    // o: { venue, court, date, start, hours, method, promo }
    return session().then(function (s) {
      if (!s) { var e = new Error('Masuk dulu untuk membayar, supaya slot tercatat atas namamu dan tidak bentrok dengan pemain lain.'); e.code = 'LOGIN_REQUIRED'; throw e; }
      var st = splitStart(o.start);
      var addons = (o.addons || []).filter(function (a) { return a.qty > 0; });
      if (s) return rpc('create_booking', { p_court: Number(o.court.id), p_date: o.date, p_start: st.hour, p_minute: st.minute, p_hours: o.hours, p_method: o.method, p_promo: o.promo || null, p_addons: addons.map(function (a) { return { id: a.id, qty: a.qty }; }) })
        .then(function (b) { return normBooking(Object.assign(b, { local: false })); });
      var mine = localBookings(), isFirst = !mine.some(function (b) { return b.status !== 'cancelled'; });
      var sub0 = courtSubtotal(o.court, o.venue, o.start, o.hours, o.date);
      var q = quote(sub0, o.promo, isFirst, { promos: o.promos, start: o.start, date: o.date }); if (q.error) throw new Error(q.error);
      var adTotal = addons.reduce(function (t, a) { return t + a.price * a.qty; }, 0);
      return bookedSlots(o.venue.id, o.date).then(function (taken) {
        var clash = taken.some(function (t) { return String(t.court_id) === String(o.court.id) && o.start < t.start_hour + t.hours && t.start_hour < o.start + o.hours; });
        if (clash) throw new Error('Slot ini sudah terisi. Pilih jam atau lapangan lain.');
        var b = { id: 'L' + Date.now().toString(36), code: o.venue.id.replace(/[^a-z]/gi, '').slice(0, 3).toUpperCase() + '-' + String(Math.floor(Math.random() * 100000)).padStart(5, '0'),
          venue_id: o.venue.id, court_id: o.court.id, play_date: o.date, start_hour: o.start, hours: o.hours, price_per_hour: Math.round(sub0 / o.hours),
          subtotal: q.subtotal, service_fee: q.fee, discount: q.discount, total: q.total + adTotal, promo_code: o.promo || null, payment_method: o.method,
          addons: addons.map(function (a) { return { id: a.id, name: a.name, price: a.price, qty: a.qty }; }), addons_total: adTotal, qr_token: (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : String(Math.random()).slice(2),
          status: 'confirmed', created_at: new Date().toISOString(), local: true,
          venues: { name: o.venue.name, area: o.venue.area, image_url: o.venue.img, address: o.venue.address }, courts: { name: o.court.name, position_note: o.court.position_note } };
        mine.unshift(b); saveLocal(mine); return b;
      });
    });
  }
  function myBookings() {
    return session().then(function (s) {
      var remote = s ? client().then(function (c) {
        return c.from('bookings').select('*,venues(name,area,image_url,address,lat,lng),courts(name,position_note)').eq('user_id', s.user.id).order('play_date', { ascending: false });
      }).then(function (r) { if (r.error) throw r.error; return r.data.map(function (b) { b.local = false; return normBooking(b); }); }) : Promise.resolve([]);
      return remote.then(function (rem) { return rem.concat(localBookings()); });
    });
  }
  // ---------- Pembayaran PayKita (QRIS) ----------
  function paykitaEnabled() { return getConfig().then(function (c) { return Number(c.paykita_enabled) === 1; }).catch(function () { return false; }); }
  // Minta tagihan QRIS ke server (Edge Function); API key PayKita tidak pernah ada di browser.
  // kind: 'booking' (default) atau 'participant' (kursi Blind Game)
  function paykitaOrder(id, kind) {
    var body = kind === 'participant' ? { participant_id: id } : { booking_id: id };
    return client().then(function (c) { return c.functions.invoke('paykita-create-order', { body: body }); }).then(function (r) {
      if (r.error) {
        var ctx = r.error.context;
        return (ctx && ctx.json ? ctx.json() : Promise.resolve(null)).catch(function () { return null; }).then(function (j) {
          var e = new Error((j && j.message) || 'Tagihan QRIS gagal dibuat. Coba lagi.'); e.code = j && j.error; throw e;
        });
      }
      if (!r.data || !r.data.ok) { var e = new Error((r.data && r.data.message) || 'Tagihan QRIS gagal dibuat.'); e.code = r.data && r.data.error; throw e; }
      return r.data.data;
    });
  }
  function bookingStatus(id) {
    return client().then(function (c) { return c.from('bookings').select('id,status,paid_at,payment_expires_at').eq('id', id).maybeSingle(); }).then(function (r) { if (r.error) throw r.error; return r.data; });
  }
  function cancelPending(id) { return rpc('cancel_pending_booking', { p_id: id }); }
  function findBooking(id) { return myBookings().then(function (l) { return l.filter(function (b) { return String(b.id) === String(id) || b.code === id; })[0] || null; }); }
  function cancelBooking(b, reason) {
    if (!b.local) return rpc('cancel_booking', { p_id: b.id, p_reason: reason });
    var pol = refundPolicy(b); if (!pol.allowed) return Promise.reject(new Error(pol.reason));
    var list = localBookings(), x = list.filter(function (y) { return y.id === b.id; })[0];
    Object.assign(x, { status: 'cancelled', cancel_reason: reason, cancelled_by: 'customer', cancelled_at: new Date().toISOString(), refund_amount: pol.refund, refund_status: pol.refund > 0 ? 'diproses' : 'tidak_ada' });
    saveLocal(list); return Promise.resolve(x);
  }
  // Reschedule: 1 kali, ≥24 jam gratis, 6–24 jam biaya Rp 10.000, <6 jam tidak bisa (sama dengan reschedule_booking di server).
  var RESCHEDULE_FEE = 10000;
  function reschedulePolicy(b) {
    var hrs = (startDate(b) - Date.now()) / 3600000;
    if (b.status !== 'confirmed') return { allowed: false, reason: 'Hanya booking terkonfirmasi yang bisa diubah jadwalnya.' };
    if ((b.reschedule_count || 0) >= 1) return { allowed: false, reason: 'Jadwal booking ini sudah pernah diubah. Reschedule hanya bisa 1 kali per booking.' };
    if (hrs < 6) return { allowed: false, reason: hrs > 0 ? 'Reschedule ditutup 6 jam sebelum jadwal main.' : 'Jadwal main sudah lewat.' };
    return { allowed: true, fee: hrs >= 24 ? 0 : RESCHEDULE_FEE, hrs: hrs, maxDate: (function () { var d = new Date(b.play_date + 'T00:00:00'); d.setDate(d.getDate() + 30); return d.toISOString().slice(0, 10); })() };
  }
  // hours: durasi baru (hanya boleh sama atau lebih panjang; server yang menegakkan aturannya).
  function rescheduleBooking(b, court, dateISO, start, hours) {
    hours = Math.max(b.hours, hours || b.hours);
    if (!b.local) { var ss = splitStart(start); return rpc('reschedule_booking', { p_id: b.id, p_court: Number(court.id), p_date: dateISO, p_start: ss.hour, p_minute: ss.minute, p_hours: hours }).then(normBooking); }
    var pol = reschedulePolicy(b); if (!pol.allowed) return Promise.reject(new Error(pol.reason));
    return Promise.all([bookedSlots(b.venue_id, dateISO), getVenue(b.venue_id)]).then(function (rr) {
      var taken = rr[0], venue = rr[1];
      var clash = taken.some(function (t) { return !(dateISO === b.play_date && String(t.court_id) === String(b.court_id) && t.start_hour === b.start_hour) && String(t.court_id) === String(court.id) && start < t.start_hour + t.hours && t.start_hour < start + b.hours; });
      if (clash) throw new Error('Slot baru sudah terisi. Pilih jam atau lapangan lain.');
      var list = localBookings(), x = list.filter(function (y) { return y.id === b.id; })[0];
      var newSub = courtSubtotal(court, venue, start, hours, dateISO), diff = Math.max(0, newSub - x.subtotal);
      Object.assign(x, { rescheduled_from: { court_id: x.court_id, play_date: x.play_date, start_hour: x.start_hour, court_name: (x.courts || {}).name }, court_id: court.id, play_date: dateISO, start_hour: start,
        hours: hours, price_per_hour: Math.max(x.price_per_hour, Math.round(newSub / hours)), reschedule_count: 1, reschedule_fee: pol.fee, extra_paid: diff, total: x.total + pol.fee + diff, rescheduled_at: new Date().toISOString(),
        courts: { name: court.name, position_note: court.position_note } });
      saveLocal(list); return x;
    });
  }


  // ---------- Galeri foto: geser otomatis, swipe, thumbnail, lompat ke foto tertentu ----------
  // items: [{ url, caption, key }] • opts: { interval, thumbs (elemen), onChange }
  function mountGallery(root, items, opts) {
    opts = opts || {};
    var i = 0, timer = null, paused = false, interval = opts.interval || 4500;
    root.classList.add('relative', 'overflow-hidden', 'select-none');
    root.innerHTML = '<div data-gt class="flex h-full transition-transform duration-500 ease-[cubic-bezier(.2,0,0,1)]"></div>' +
      '<span data-gcap class="absolute left-3 bottom-3 max-w-[70%] truncate px-3 py-1 rounded-full bg-black/55 text-white font-label text-label-md backdrop-blur-sm transition-opacity"></span>' +
      '<span data-gcount class="absolute bottom-3 right-3 px-3 py-1 rounded-full bg-black/55 text-white font-mono text-mono-sm"></span>' +
      '<button type="button" data-gprev aria-label="Foto sebelumnya" class="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/85 text-[#181D1A] shadow flex items-center justify-center"><span class="material-symbols-outlined" aria-hidden="true">chevron_left</span></button>' +
      '<button type="button" data-gnext aria-label="Foto berikutnya" class="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/85 text-[#181D1A] shadow flex items-center justify-center"><span class="material-symbols-outlined" aria-hidden="true">chevron_right</span></button>' +
      '<div data-gbar class="absolute top-0 inset-x-0 flex gap-1 p-2"></div>';
    var track = root.querySelector('[data-gt]'), cap = root.querySelector('[data-gcap]'), cnt = root.querySelector('[data-gcount]'), bar = root.querySelector('[data-gbar]');
    function draw() {
      track.innerHTML = items.map(function (ph, k) { return '<img src="' + esc(ph.url) + '" alt="' + esc(ph.caption || '') + '" draggable="false" ' + (k > 1 ? 'loading="lazy" ' : '') + 'class="w-full h-full object-cover shrink-0">'; }).join('');
      var many = items.length > 1;
      root.querySelector('[data-gprev]').classList.toggle('hidden', !many); root.querySelector('[data-gnext]').classList.toggle('hidden', !many);
      bar.innerHTML = many ? items.map(function () { return '<span class="flex-1 h-[3px] rounded-full bg-white/40 overflow-hidden"><span class="block h-full bg-white" style="width:0"></span></span>'; }).join('') : '';
      go(Math.min(i, items.length - 1), true);
    }
    function go(k, instant) {
      if (!items.length) return;
      i = (k + items.length) % items.length;
      if (instant) { track.style.transition = 'none'; }
      track.style.transform = 'translateX(' + (-i * 100) + '%)';
      if (instant) { void track.offsetWidth; track.style.transition = ''; }
      var it = items[i] || {};
      cap.textContent = it.caption || ''; cap.style.opacity = it.caption ? '1' : '0';
      cnt.textContent = (i + 1) + ' / ' + items.length;
      Array.prototype.forEach.call(bar.children, function (b, n) {
        var f = b.firstChild; f.style.transition = 'none'; f.style.width = n < i ? '100%' : '0';
        if (n === i && !paused && items.length > 1) { void f.offsetWidth; f.style.transition = 'width ' + interval + 'ms linear'; f.style.width = '100%'; }
      });
      if (opts.thumbs) {
        opts.thumbs.innerHTML = items.map(function (ph, n) { return '<button type="button" data-gi="' + n + '" aria-label="' + esc(ph.caption || 'Foto ' + (n + 1)) + '" class="relative shrink-0 w-24 h-16 rounded-md overflow-hidden border-2 ' + (n === i ? 'border-light-primary' : 'border-transparent opacity-70 hover:opacity-100') + '"><img src="' + esc(ph.url) + '" alt="" class="w-full h-full object-cover">' + (ph.key && ph.key.indexOf('court-') === 0 ? '<span class="absolute inset-x-0 bottom-0 bg-black/55 text-white text-[10px] font-label truncate px-1">' + esc(ph.caption) + '</span>' : '') + '</button>'; }).join('');
        opts.thumbs.querySelectorAll('[data-gi]').forEach(function (b) { b.onclick = function () { go(+b.getAttribute('data-gi')); restart(); }; });
      }
      if (opts.onChange) opts.onChange(it, i);
    }
    function restart() { clearInterval(timer); if (items.length > 1 && !paused) timer = setInterval(function () { go(i + 1); }, interval); }
    function pause(on) { paused = on; if (on) { clearInterval(timer); Array.prototype.forEach.call(bar.children, function (b, n) { if (n === i) { var f = b.firstChild, w = getComputedStyle(f).width; f.style.transition = 'none'; f.style.width = w; } }); } else { go(i); restart(); } }
    root.querySelector('[data-gprev]').onclick = function () { go(i - 1); restart(); };
    root.querySelector('[data-gnext]').onclick = function () { go(i + 1); restart(); };
    var x0 = null, y0 = null;
    root.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; clearInterval(timer); }, { passive: true });
    root.addEventListener('touchend', function (e) {
      if (x0 == null) return; var dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) go(i + (dx < 0 ? 1 : -1)); x0 = null; restart();
    });
    root.addEventListener('mouseenter', function () { pause(true); });
    root.addEventListener('mouseleave', function () { pause(false); });
    document.addEventListener('visibilitychange', function () { if (document.hidden) clearInterval(timer); else restart(); });
    draw(); restart();
    return {
      set: function (list) { items = list; draw(); restart(); },
      goTo: function (keyOrIndex) { var k = typeof keyOrIndex === 'number' ? keyOrIndex : items.findIndex(function (x) { return x.key === keyOrIndex; }); if (k >= 0) { go(k); restart(); } return k >= 0; },
      current: function () { return items[i]; }
    };
  }

  // ---------- Foto venue & ulasan ----------
  function venuePhotos(venueId) { return rest('venue_photos?select=*&venue_id=eq.' + encodeURIComponent(venueId) + '&order=sort_order,created_at').catch(function () { return []; }); }
  function venueReviews(venueId) { return rest('reviews?select=*&venue_id=eq.' + encodeURIComponent(venueId) + '&order=created_at.desc').catch(function () { return []; }); }
  function submitReview(venueId, rating, comment) { return rpc('submit_review', { p_venue: venueId, p_rating: rating, p_comment: comment }); }
  function refundDestination(b) {
    return b.payment_method === 'qris' ? 'e-wallet atau rekening yang dipakai untuk membayar QRIS'
      : 'rekening ' + (b.payment_method === 'va_bca' ? 'BCA' : b.payment_method === 'va_mandiri' ? 'Mandiri' : '') + ' yang dipakai untuk membayar Virtual Account';
  }

  // Booking menunggu pembayaran QRIS (PayKita) yang lewat batas waktu dianggap batal.
  function paymentExpired(b) { return b.status === 'pending_payment' && b.payment_expires_at && new Date(b.payment_expires_at) <= new Date(); }
  function bookingState(b) {
    if (b.status === 'cancelled' || paymentExpired(b)) return 'cancelled';
    if (b.status === 'completed' || endDate(b) < new Date()) return 'completed';
    return 'upcoming';
  }
  function hourLabel(h) { return hm(Number(h)); }
  function timeRange(b) { return hourLabel(b.start_hour) + '–' + hourLabel(b.start_hour + b.hours) + ' WIB'; }
  var METHOD_LABEL = { qris: 'QRIS', va_bca: 'Virtual Account BCA', va_mandiri: 'Virtual Account Mandiri', patungan: 'QRIS patungan (Blind Game)' };

  // ---------- Peta (Leaflet + OpenStreetMap) ----------
  var leafletPromise = null;
  function loadLeaflet() {
    if (!leafletPromise) {
      var css = document.createElement('link'); css.rel = 'stylesheet'; css.href = 'https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.css'; document.head.appendChild(css);
      leafletPromise = window.L ? Promise.resolve(window.L) : loadScript('https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.js').then(function () { return window.L; });
    }
    return leafletPromise;
  }
  function makeMap(el, center, zoom) {
    return loadLeaflet().then(function (L) {
      var m = L.map(el, { scrollWheelZoom: false, zoomControl: true }).setView(center || [-7.2754, 112.7417], zoom || 12);
      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
      }).addTo(m);
      return m;
    });
  }
  function priceMarker(L, label, active) {
    return L.divIcon({ className: '', iconSize: null, html: '<span class="courty-pin' + (active ? ' is-active' : '') + '">' + label + '</span>' });
  }
  function gmapsUrl(v) { return 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(v.lat + ',' + v.lng); }

  // ---------- Navigasi kembali ----------
  // Kembali ke halaman asal (Beranda/Cari/dll.) bila datang dari situs ini; bila tidak, ke fallback.
  function goBack(fallback) {
    try { if (document.referrer && new URL(document.referrer).origin === location.origin && history.length > 1) { history.back(); return; } } catch (e) {}
    location.href = fallback || '/customer-home/Beranda.html';
  }

  // ---------- Auth ----------
  // Pengunjung yang belum masuk ditampilkan sebagai Tamu (bukan akun contoh) agar tidak dikira akun orang lain.
  var DEMO_USER = { name: 'Tamu', email: 'Belum masuk', avatar: '', demo: true, guest: true };
  var currentUser = null;
  function toProfile(u) {
    if (!u) return null;
    var m = u.user_metadata || {};
    return { id: u.id, name: m.full_name || m.name || (u.email || '').split('@')[0], email: u.email, avatar: m.avatar_url || m.picture || '', provider: (u.app_metadata || {}).provider || 'email', demo: false };
  }
  function getUser() {
    return client().then(function (c) { return c.auth.getSession(); })
      .then(function (r) { currentUser = toProfile(r.data && r.data.session && r.data.session.user) || DEMO_USER; return currentUser; })
      .catch(function () { currentUser = DEMO_USER; return currentUser; });
  }
  // Admin Master: dicek dari tabel master_admins (RLS hanya mengizinkan baris milik sendiri).
  var masterPromise = null;
  function isMaster() {
    if (!masterPromise) masterPromise = session().then(function (s) {
      if (!s) return false;
      return client().then(function (c) { return c.from('master_admins').select('user_id').eq('user_id', s.user.id).maybeSingle(); }).then(function (r) { return !!(r && r.data); });
    }).catch(function () { return false; });
    return masterPromise;
  }
  function signOut() {
    try { localStorage.removeItem(FAV_KEY); } catch (e) {}                 // favorit milik akun, jangan tertinggal di perangkat
    return client().then(function (c) { return c.auth.signOut({ scope: 'local' }); }).catch(function () {}).then(function () { location.href = '/customer-auth/Auth.html'; });
  }
  function initials(name) { return String(name || '?').split(/\s+/).filter(Boolean).slice(0, 2).map(function (w) { return w[0].toUpperCase(); }).join(''); }
  function avatarHtml(u, size) {
    size = size || 40;
    if (u && u.guest) return '<span class="w-full h-full flex items-center justify-center bg-light-surface-container-high text-light-on-surface-variant"><span class="material-symbols-outlined" style="font-size:' + Math.round(size * 0.6) + 'px" aria-hidden="true">person</span></span>';
    if (u && u.avatar) return '<img src="' + esc(u.avatar) + '" alt="' + esc(u.name) + '" referrerpolicy="no-referrer" class="w-full h-full object-cover">';
    return '<span class="w-full h-full flex items-center justify-center bg-light-primary text-light-on-primary font-headline" style="font-size:' + Math.round(size * 0.38) + 'px">' + esc(initials(u && u.name)) + '</span>';
  }
  // Isi elemen bertanda data-user-name / data-user-email / data-user-avatar.
  function bindUser(u) {
    document.querySelectorAll('[data-user-name]').forEach(function (el) { el.textContent = el.getAttribute('data-user-name') === 'first' ? String(u.name).split(' ')[0] : u.name; });
    document.querySelectorAll('[data-user-email]').forEach(function (el) { el.textContent = u.email || ''; });
    document.querySelectorAll('[data-user-avatar]').forEach(function (el) { el.innerHTML = avatarHtml(u, el.offsetWidth || 40); });
    document.querySelectorAll('[data-demo-only],[data-guest-only]').forEach(function (el) { el.classList.toggle('hidden', !u.demo); });
    document.querySelectorAll('[data-auth-only]').forEach(function (el) { el.classList.toggle('hidden', !!u.demo); });
  }

  // ---------- Olahraga favorit ----------
  // Tamu: disimpan di perangkat (localStorage). Sudah masuk: disimpan di akun (user_metadata.favorite_sports)
  // sehingga ikut ke perangkat lain; pilihan yang dibuat sebelum masuk dipindahkan ke akun saat login.
  var FAV_KEY = 'courty.sportFavs';
  function isSport(n) { return SPORTS.some(function (s) { return s.name === n; }); }
  function cleanFavs(list) { var out = []; (Array.isArray(list) ? list : []).forEach(function (n) { if (isSport(n) && out.indexOf(n) < 0) out.push(n); }); return out; }
  function localFavs() { try { var v = JSON.parse(localStorage.getItem(FAV_KEY)); return Array.isArray(v) ? cleanFavs(v) : null; } catch (e) { return null; } }
  function writeLocalFavs(list) {
    var before = JSON.stringify(localFavs() || []);
    try { localStorage.setItem(FAV_KEY, JSON.stringify(list)); } catch (e) {}
    if (before !== JSON.stringify(list)) { try { window.dispatchEvent(new CustomEvent('courty-sport-favs', { detail: list })); } catch (e) {} }
  }
  function sportFavs() { return localFavs() || []; }
  function isFavSport(name) { return sportFavs().indexOf(name) >= 0; }
  // Urutkan daftar agar olahraga favorit di depan (urutan lain tetap).
  function favFirst(list, sportOf) {
    var f = sportFavs(); if (!f.length) return list.slice();
    function rank(x) { var i = f.indexOf(sportOf(x)); return i < 0 ? f.length : i; }
    return list.map(function (x, i) { return [x, i]; }).sort(function (a, b) { return rank(a[0]) - rank(b[0]) || a[1] - b[1]; }).map(function (p) { return p[0]; });
  }
  function setSportFavs(list) {
    list = cleanFavs(list); writeLocalFavs(list);
    return session().then(function (s) {
      if (!s) return 'device';
      return client().then(function (c) { return c.auth.updateUser({ data: { favorite_sports: list } }); })
        .then(function (r) { if (r.error) throw r.error; return 'account'; });
    });
  }
  var favSynced = false;
  function syncSportFavs() {
    if (favSynced) return Promise.resolve(); favSynced = true;
    return client().then(function (c) { return c.auth.getUser(); }).then(function (r) {
      var u = r && r.data && r.data.user; if (!u) return;
      var acc = (u.user_metadata || {}).favorite_sports, loc = localFavs();
      if (Array.isArray(acc)) writeLocalFavs(cleanFavs(acc));                       // akun yang berlaku
      else if (loc && loc.length) return setSportFavs(loc);                           // pindahkan pilihan tamu ke akun
    }).catch(function () { favSynced = false; });
  }
  function favChipClass(on) { return 'inline-flex items-center gap-1 min-h-[40px] px-3 rounded-full border font-label text-label-md transition-colors ' + (on ? 'bg-light-primary text-light-on-primary border-light-primary' : 'border-light-outline-variant text-light-on-surface'); }
  function openSportFavs(onSaved) {
    var sel = sportFavs();
    var w = sheet('Olahraga Favorit',
      '<p class="font-body text-body-md text-light-on-surface-variant -mt-2">Pilih satu atau lebih. Venue dan sesi Blind Game cabang favoritmu akan ditampilkan lebih dulu.</p>' +
      '<div class="flex flex-wrap gap-2">' + SPORTS.filter(function (s) { return s.ready; }).map(function (s) {
        var on = sel.indexOf(s.name) >= 0;
        return '<button type="button" data-s="' + esc(s.name) + '" aria-pressed="' + on + '" class="' + favChipClass(on) + '"><span class="material-symbols-outlined text-[18px]" aria-hidden="true">' + s.icon + '</span>' + esc(s.label) + '</button>';
      }).join('') + '</div>' +
      '<p data-fav-note class="font-body text-label-sm text-light-on-surface-variant"></p>' +
      '<button type="button" data-save class="w-full min-h-[48px] rounded-full bg-light-primary text-light-on-primary font-label text-label-lg">Simpan</button>');
    session().then(function (s) { var n = w.querySelector('[data-fav-note]'); if (n) n.textContent = s ? 'Tersimpan di akunmu, jadi ikut di perangkat lain.' : 'Tersimpan di perangkat ini. Masuk agar tersimpan di akunmu.'; });
    w.querySelectorAll('[data-s]').forEach(function (b) {
      b.onclick = function () { var on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', on); b.className = favChipClass(on); };
    });
    var save = w.querySelector('[data-save]');
    save.onclick = function () {
      var list = Array.prototype.map.call(w.querySelectorAll('[data-s][aria-pressed=true]'), function (b) { return b.getAttribute('data-s'); });
      btnBusy(save, true, 'Menyimpan…');
      setSportFavs(list).then(function (where) {
        closeLayer(); toast(list.length ? (where === 'account' ? 'Olahraga favorit disimpan ke akunmu' : 'Olahraga favorit disimpan') : 'Olahraga favorit dikosongkan');
        if (onSaved) onSaved(list);
      }).catch(function () { btnBusy(save, false); toast('Gagal menyimpan ke akun. Coba lagi.', 'error'); });
    };
    return w;
  }

  // ---------- UI helpers ----------
  function toast(msg, kind) {
    var host = document.getElementById('courty-toast-host');
    if (!host) {
      host = document.createElement('div'); host.id = 'courty-toast-host';
      host.className = 'fixed z-[80] left-1/2 -translate-x-1/2 bottom-28 lg:bottom-8 flex flex-col items-center gap-2 pointer-events-none px-4 w-full max-w-md';
      host.setAttribute('role', 'status'); host.setAttribute('aria-live', 'polite');
      document.body.appendChild(host);
    }
    var t = document.createElement('div');
    t.className = 'pointer-events-auto px-4 py-3 rounded-full shadow-lg font-label text-label-lg transition-all duration-surface-enter opacity-0 translate-y-2 ' +
      (kind === 'error' ? 'bg-light-error text-light-on-error' : 'bg-light-inverse-surface text-light-inverse-on-surface');
    t.textContent = msg; host.appendChild(t);
    requestAnimationFrame(function () { t.classList.remove('opacity-0', 'translate-y-2'); });
    setTimeout(function () { t.classList.add('opacity-0'); setTimeout(function () { t.remove(); }, 250); }, 3200);
  }

  var openLayer = null;
  function closeLayer() { if (openLayer) { openLayer.remove(); openLayer = null; document.body.style.overflow = ''; } }
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeLayer(); });
  // Sheet di HP (dari bawah), dialog di tengah layar di PC.
  function sheet(title, bodyHtml, opts) {
    closeLayer(); opts = opts || {};
    var wrap = document.createElement('div');
    wrap.className = 'fixed inset-0 z-[70] bg-light-on-surface/45 flex items-end lg:items-center justify-center';
    wrap.innerHTML =
      '<div role="dialog" aria-modal="true" aria-label="' + esc(title) + '" class="courty-sheet w-full max-w-md lg:max-w-' + (opts.wide ? '3xl' : 'lg') + ' max-h-[85vh] overflow-y-auto bg-light-surface-container-lowest rounded-t-xl lg:rounded-xl p-gutter-xl flex flex-col gap-gutter-lg shadow-lg">' +
        '<div class="flex items-center justify-between gap-gutter-md">' +
          '<h3 class="font-headline text-title-lg text-light-on-surface">' + esc(title) + '</h3>' +
          '<button type="button" data-close aria-label="Tutup" class="w-10 h-10 rounded-full flex items-center justify-center hover:bg-light-surface-container-low"><span class="material-symbols-outlined" aria-hidden="true">close</span></button>' +
        '</div>' + bodyHtml + '</div>';
    wrap.addEventListener('click', function (e) { if (e.target === wrap || e.target.closest('[data-close]')) closeLayer(); });
    document.body.appendChild(wrap); document.body.style.overflow = 'hidden'; openLayer = wrap;
    return wrap;
  }

  // ---------- Sports sheet ("Lihat Semua" / "Lainnya") ----------
  function openSportsSheet(onPick) {
    var html = '<p class="font-body text-body-md text-light-on-surface-variant -mt-2">Pilih cabang olahraga. Cabang bertanda <b>Segera</b> sedang menambah venue mitra di Surabaya.</p>' +
      '<input type="search" data-sport-search placeholder="Cari cabang olahraga..." class="w-full min-h-[44px] px-4 rounded-full bg-light-surface-container-low border border-light-outline-variant font-body text-body-md focus:border-light-primary focus:outline-none">' +
      '<div data-sport-list class="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-5 gap-gutter-sm">' +
      SPORTS.map(function (s) {
        return '<button type="button" data-pick="' + esc(s.name) + '" data-label="' + esc(s.label.toLowerCase()) + '" class="relative flex flex-col items-center gap-1.5 p-3 rounded-md bg-light-surface-container-lowest border border-light-outline-variant hover:border-light-primary text-center">' +
          '<span class="inline-flex items-center justify-center w-10 h-10 rounded-full ' + (s.ready ? 'bg-light-surface-variant text-light-primary' : 'bg-light-surface-container-high text-light-on-surface-variant') + '"><span class="material-symbols-outlined text-[20px]" aria-hidden="true">' + s.icon + '</span></span>' +
          '<span class="font-label text-label-sm text-light-on-surface leading-tight">' + esc(s.label) + '</span>' +
          (s.ready ? '' : '<span class="absolute top-1.5 right-1.5 px-1.5 rounded-full bg-light-tertiary-container text-light-on-tertiary-container text-[9px] font-label">Segera</span>') +
        '</button>';
      }).join('') + '</div>';
    var w = sheet('Semua Cabang Olahraga', html, { wide: true });
    w.querySelector('[data-sport-search]').addEventListener('input', function (e) {
      var q = e.target.value.toLowerCase();
      w.querySelectorAll('[data-pick]').forEach(function (b) { b.classList.toggle('hidden', q && b.getAttribute('data-label').indexOf(q) < 0 && b.getAttribute('data-pick').toLowerCase().indexOf(q) < 0); });
    });
    w.querySelectorAll('[data-pick]').forEach(function (b) {
      b.addEventListener('click', function () {
        var name = b.getAttribute('data-pick'); closeLayer();
        if (onPick) onPick(name); else location.href = '/customer-explore/CariLapangan.html?sport=' + encodeURIComponent(name);
      });
    });
  }

  // ---------- Notifications ----------
  // Notifikasi: info promo statis + notifikasi akun dari server (booking terkonfirmasi, add-on dibayar) secara real-time.
  var STATIC_NOTIFS = [
    { id: 'n3', icon: 'sell', title: 'Promo GORBARU', body: 'Diskon Rp 25.000 untuk booking pertamamu di Surabaya.', time: 'Info', href: '/customer-explore/CariLapangan.html' }
  ];
  var NOTIFS = STATIC_NOTIFS.slice(), userNotifCh = null;
  function readSet() { try { return JSON.parse(localStorage.getItem('courty.notifRead') || '[]'); } catch (e) { return []; } }
  function saveRead(a) { try { localStorage.setItem('courty.notifRead', JSON.stringify(a)); } catch (e) {} }
  function isUnread(n) { return n.sid ? !n.read : readSet().indexOf(n.id) < 0; }
  function unreadCount() { return NOTIFS.filter(isUnread).length; }
  function agoLabel(t) { var m = Math.round((Date.now() - new Date(t)) / 60000); return m < 1 ? 'Baru saja' : m < 60 ? m + ' menit lalu' : m < 1440 ? Math.floor(m / 60) + ' jam lalu' : m < 2880 ? 'Kemarin' : new Date(t).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' }); }
  function mapUserNotif(n) {
    var bg = /^bg_/.test(n.kind || '');
    var icon = bg ? ({ bg_cancelled: 'event_busy', bg_rescheduled: 'event_repeat', bg_pay_now: 'payments', bg_booked: 'verified', bg_claim: 'fact_check', bg_rejected: 'block', bg_payout: 'account_balance_wallet' }[n.kind] || 'groups') : n.kind === 'addon_paid' ? 'add_shopping_cart' : n.kind === 'booking_cancelled_venue' ? 'event_busy' : 'confirmation_number';
    var href = bg ? '/customer-blind-game/BlindGame.html?session=' + encodeURIComponent(n.session_id || '') : '/customer-checkout/Pembayaran.html?ticket=' + encodeURIComponent(n.booking_id);
    return { id: 'u' + n.id, sid: n.id, icon: icon, title: n.title, body: n.body || '', time: agoLabel(n.created_at), href: href, read: !!n.read_at };
  }
  function markServerRead(ids) {
    ids = ids.filter(Boolean); if (!ids.length) return;
    NOTIFS.forEach(function (n) { if (ids.indexOf(n.sid) >= 0) n.read = true; });
    client().then(function (c) { return c.from('user_notifications').update({ read_at: new Date().toISOString() }).in('id', ids).is('read_at', null); }).catch(function () {});
  }
  function loadUserNotifs(uid) {
    client().then(function (c) {
      return c.from('user_notifications').select('*').eq('user_id', uid).order('id', { ascending: false }).limit(20).then(function (r) {
        if (r.error) return;
        NOTIFS = r.data.map(mapUserNotif).concat(STATIC_NOTIFS); syncBadges(); if (notifPanel) renderNotifList(notifPanel);
        if (userNotifCh) return;
        userNotifCh = c.channel('user-notif-' + uid).on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'user_notifications', filter: 'user_id=eq.' + uid }, function (p) {
          var n = p.new; if (!n || NOTIFS.some(function (x) { return x.sid === n.id; })) return;
          NOTIFS.unshift(mapUserNotif(n)); syncBadges(); if (notifPanel) renderNotifList(notifPanel);
          toast(n.title + (n.kind === 'booking_confirmed' ? ' — tiket QR siap' : n.kind === 'booking_cancelled_venue' ? ' — refund penuh diproses' : ''), n.kind === 'booking_cancelled_venue' ? 'error' : undefined);
          document.querySelectorAll('[data-open-notif] .material-symbols-outlined').forEach(function (ic) { ic.classList.remove('courty-ring'); void ic.offsetWidth; ic.classList.add('courty-ring'); });
          try { if (window.Notification && Notification.permission === 'granted' && (document.hidden || !document.hasFocus())) new Notification('Courty • ' + n.title, { body: n.body || '', icon: '/favicon.svg', tag: 'courty-user-' + n.id }); } catch (e) {}
          try { window.dispatchEvent(new CustomEvent('courty-notif', { detail: n })); } catch (e) {}
        }).subscribe();
      });
    }).catch(function () {});
  }
  function syncBadges() {
    var c = unreadCount();
    document.querySelectorAll('[data-notif-badge]').forEach(function (b) { b.classList.toggle('hidden', c === 0); if (b.hasAttribute('data-count')) b.textContent = c; });
  }
  // Panel notifikasi: turun dari lonceng (dropdown), bukan pop-up.
  var notifPanel = null, notifAnchor = null;
  function closeNotifications() {
    if (!notifPanel) return;
    var p = notifPanel; notifPanel = null;
    if (notifAnchor) notifAnchor.setAttribute('aria-expanded', 'false');
    p.classList.add('courty-drop-out');
    setTimeout(function () { p.remove(); }, 180);
  }
  function renderNotifList(panel) {
    var r = readSet();
    if (!NOTIFS.length) { panel.querySelector('[data-notif-list]').innerHTML = '<li class="px-3 py-6 text-center font-body text-body-md text-light-on-surface-variant">Belum ada notifikasi.</li>'; return; }
    panel.querySelector('[data-notif-list]').innerHTML = NOTIFS.map(function (n) {
      var unread = isUnread(n);
      return '<li><a href="' + n.href + '" data-nid="' + n.id + '" class="flex gap-3 px-3 py-3 rounded-md hover:bg-light-surface-container-low ' + (unread ? 'bg-light-surface-variant/40' : '') + '">' +
        '<span class="shrink-0 inline-flex items-center justify-center w-9 h-9 rounded-full bg-light-surface-variant text-light-primary"><span class="material-symbols-outlined text-[18px]" aria-hidden="true">' + n.icon + '</span></span>' +
        '<span class="flex-1 min-w-0"><span class="flex items-center gap-2"><span class="font-label text-label-lg text-light-on-surface">' + esc(n.title) + '</span>' + (unread ? '<span class="w-2 h-2 rounded-full bg-light-error" aria-label="Belum dibaca"></span>' : '') + '</span>' +
        '<span class="block font-body text-body-md text-light-on-surface-variant leading-snug">' + esc(n.body) + '</span><span class="block font-label text-label-sm text-light-on-surface-variant mt-0.5">' + n.time + '</span></span></a></li>';
    }).join('');
    panel.querySelectorAll('[data-nid]').forEach(function (a) {
      a.addEventListener('click', function () { var id = a.getAttribute('data-nid'), n = NOTIFS.filter(function (x) { return x.id === id; })[0]; if (n && n.sid) { markServerRead([n.sid]); return; } var s2 = readSet(); if (s2.indexOf(id) < 0) { s2.push(id); saveRead(s2); } });
    });
  }
  function openNotifications(anchor) {
    if (notifPanel) { var same = notifAnchor === anchor; closeNotifications(); if (same) return; }
    anchor = anchor || document.querySelector('[data-open-notif]');
    notifAnchor = anchor;
    var icon = anchor && anchor.querySelector('.material-symbols-outlined');
    if (icon) { icon.classList.remove('courty-ring'); void icon.offsetWidth; icon.classList.add('courty-ring'); }
    var rect = anchor ? anchor.getBoundingClientRect() : { bottom: 64, right: innerWidth - 16 };
    var width = Math.min(380, innerWidth - 16);
    var right = Math.max(8, Math.min(innerWidth - rect.right, innerWidth - width - 8));
    var p = document.createElement('div');
    p.setAttribute('role', 'dialog'); p.setAttribute('aria-label', 'Notifikasi');
    p.className = 'courty-drop fixed z-[75] bg-light-surface-container-lowest border border-light-outline-variant rounded-lg shadow-lg overflow-hidden';
    p.style.cssText = 'top:' + (rect.bottom + 10) + 'px;right:' + right + 'px;width:' + width + 'px';
    p.style.transformOrigin = 'calc(100% - ' + Math.max(16, (innerWidth - right) - (rect.left + rect.width / 2)) + 'px) 0';
    p.innerHTML =
      '<span aria-hidden="true" class="absolute -top-1.5 w-3 h-3 rotate-45 bg-light-surface-container-lowest border-l border-t border-light-outline-variant" style="right:' + Math.max(12, (innerWidth - right) - (rect.left + rect.width / 2) - 6) + 'px"></span>' +
      '<div class="relative flex items-center justify-between px-4 pt-3 pb-2"><span class="font-headline text-title-md text-light-on-surface">Notifikasi</span>' +
        '<button type="button" data-readall class="font-label text-label-md text-light-primary hover:underline">Tandai semua dibaca</button></div>' +
      '<ul data-notif-list class="relative max-h-[60vh] overflow-y-auto px-1 pb-2"></ul>' +
      '<a href="/customer-bookings/BookingSaya.html" class="relative block text-center font-label text-label-md text-light-primary py-2.5 border-t border-light-outline-variant hover:bg-light-surface-container-low">Lihat booking saya</a>';
    document.body.appendChild(p); notifPanel = p;
    if (anchor) anchor.setAttribute('aria-expanded', 'true');
    renderNotifList(p);
    p.querySelector('[data-readall]').addEventListener('click', function (e) { e.stopPropagation(); saveRead(NOTIFS.filter(function (n) { return !n.sid; }).map(function (n) { return n.id; }).concat(readSet())); markServerRead(NOTIFS.filter(function (n) { return n.sid && !n.read; }).map(function (n) { return n.sid; })); syncBadges(); renderNotifList(p); });
  }
  document.addEventListener('click', function (e) {
    if (notifPanel && !notifPanel.contains(e.target) && !e.target.closest('[data-open-notif]')) closeNotifications();
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeNotifications(); });
  window.addEventListener('resize', closeNotifications);
  window.addEventListener('scroll', function () { if (notifPanel && innerWidth >= 900) closeNotifications(); }, { passive: true });

  // ---------- Desktop navbar ----------
  var NAV = [
    { key: 'home', label: 'Beranda', href: '/customer-home/Beranda.html', icon: 'home' },
    { key: 'explore', label: 'Cari Lapangan', href: '/customer-explore/CariLapangan.html', icon: 'explore' },
    { key: 'blind', label: 'Blind Game', href: '/customer-blind-game/BlindGame.html', icon: 'groups' },
    { key: 'bookings', label: 'Booking Saya', href: '/customer-bookings/BookingSaya.html', icon: 'confirmation_number' }
  ];
  var LOGO = '<span class="inline-flex items-center justify-center w-9 h-9 rounded-full bg-light-primary text-light-on-primary"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M18 6.5C16.5 5 14.4 4 12 4C7.58 4 4 7.58 4 12C4 16.42 7.58 20 12 20C14.4 20 16.5 19 18 17.5" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"></path><path d="M9 12H16" stroke="currentColor" stroke-width="2" stroke-linecap="round"></path><circle cx="18.5" cy="12" r="2.2" fill="#ACF847"></circle></svg></span>';
  function mountDesktopNav(active) {
    var nav = document.createElement('header');
    nav.id = 'courty-desktop-nav';
    nav.className = 'hidden lg:block sticky top-0 z-40 bg-light-surface-container-lowest/95 backdrop-blur-md border-b border-light-outline-variant';
    nav.innerHTML =
      '<div class="max-w-6xl mx-auto px-6 h-16 flex items-center gap-gutter-xl">' +
        '<a href="/customer-home/Beranda.html" data-logo class="flex items-center gap-2 shrink-0" aria-label="Courty — Beranda">' + LOGO + '<span class="font-headline text-title-lg text-light-on-surface">Courty</span></a>' +
        '<nav aria-label="Navigasi utama" class="flex items-center gap-1">' + NAV.map(function (n) {
          var on = n.key === active;
          return '<a href="' + n.href + '"' + (on ? ' aria-current="page"' : '') + ' class="inline-flex items-center gap-1.5 min-h-[40px] px-3 rounded-full whitespace-nowrap font-label text-label-lg ' + (on ? 'bg-light-surface-variant text-light-primary' : 'text-light-on-surface-variant hover:text-light-primary hover:bg-light-surface-container-low') + '">' +
            '<span class="material-symbols-outlined text-[20px]" aria-hidden="true"' + (on ? ' style="font-variation-settings:\'FILL\' 1"' : '') + '>' + n.icon + '</span>' + n.label + '</a>';
        }).join('') + '</nav>' +
        '<div class="ml-auto flex items-center gap-gutter-sm">' +
          '<span class="hidden 2xl:inline-flex whitespace-nowrap items-center gap-1 px-3 py-1.5 rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-md"><span class="material-symbols-outlined text-[16px]" aria-hidden="true">sell</span>GORBARU −Rp 25.000</span>' +
          '<span data-theme-slot class="inline-flex"></span>' +
          '<button type="button" data-open-notif aria-label="Notifikasi" class="relative inline-flex items-center justify-center w-11 h-11 rounded-full border border-light-outline-variant hover:bg-light-surface-container-low"><span class="material-symbols-outlined text-[20px]" aria-hidden="true">notifications</span><span data-notif-badge data-count class="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-light-error text-light-on-error text-[10px] font-label flex items-center justify-center">0</span></button>' +
          '<div class="relative" data-menu>' +
            '<button type="button" data-menu-toggle aria-haspopup="menu" aria-expanded="false" class="flex items-center gap-2 min-h-[44px] pl-1 pr-3 rounded-full border border-light-outline-variant hover:bg-light-surface-container-low">' +
              '<span data-user-avatar class="w-9 h-9 rounded-full overflow-hidden inline-block"></span><span data-user-name="first" class="font-label text-label-lg text-light-on-surface"></span><span class="material-symbols-outlined text-[18px]" aria-hidden="true">expand_more</span></button>' +
            '<div data-menu-panel role="menu" class="hidden absolute right-0 mt-2 w-60 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant shadow-lg p-2">' +
              '<div class="px-3 py-2 border-b border-light-outline-variant mb-1"><p data-user-name class="font-title text-title-md text-light-on-surface truncate"></p><p data-user-email class="font-body text-label-md text-light-on-surface-variant truncate"></p></div>' +
              '<a role="menuitem" href="/customer-profile/Profil.html" class="flex items-center gap-2 px-3 py-2 rounded-md hover:bg-light-surface-container-low font-label text-label-lg"><span class="material-symbols-outlined text-[20px]" aria-hidden="true">person</span>Profil Saya</a>' +
              '<a role="menuitem" href="/customer-bookings/BookingSaya.html" class="flex items-center gap-2 px-3 py-2 rounded-md hover:bg-light-surface-container-low font-label text-label-lg"><span class="material-symbols-outlined text-[20px]" aria-hidden="true">confirmation_number</span>Booking Saya</a>' +
              '<a role="menuitem" href="/index.html?stay=1" class="flex items-center gap-2 px-3 py-2 rounded-md hover:bg-light-surface-container-low font-label text-label-lg"><span class="material-symbols-outlined text-[20px]" aria-hidden="true">public</span>Landing Page</a>' +
              '<a role="menuitem" href="/admin/master.html" data-master-only class="hidden flex items-center gap-2 px-3 py-2 rounded-md hover:bg-light-surface-container-low font-label text-label-lg text-light-tertiary"><span class="material-symbols-outlined text-[20px]" aria-hidden="true">admin_panel_settings</span>Admin Master</a>' +
              '<a role="menuitem" href="/admin/" class="flex items-center gap-2 px-3 py-2 rounded-md hover:bg-light-surface-container-low font-label text-label-lg"><span class="material-symbols-outlined text-[20px]" aria-hidden="true">storefront</span>Panel Mitra Venue</a>' +
              '<a role="menuitem" data-guest-only href="/customer-auth/Auth.html" class="hidden flex items-center gap-2 px-3 py-2 rounded-md bg-light-primary text-light-on-primary font-label text-label-lg"><span class="material-symbols-outlined text-[20px]" aria-hidden="true">login</span>Masuk / Daftar</a>' +
              '<button role="menuitem" type="button" data-auth-only data-signout class="w-full flex items-center gap-2 px-3 py-2 rounded-md hover:bg-light-error-container text-light-error font-label text-label-lg"><span class="material-symbols-outlined text-[20px]" aria-hidden="true">logout</span>Keluar</button>' +
            '</div></div>' +
        '</div></div>';
    document.body.insertBefore(nav, document.body.firstChild);
    if (window.CourtyTheme) window.CourtyTheme.mount(nav);
    var menu = nav.querySelector('[data-menu]'), panel = nav.querySelector('[data-menu-panel]'), tog = nav.querySelector('[data-menu-toggle]');
    tog.addEventListener('click', function (e) { e.stopPropagation(); var open = panel.classList.toggle('hidden') === false; tog.setAttribute('aria-expanded', String(open)); });
    document.addEventListener('click', function (e) { if (!menu.contains(e.target)) { panel.classList.add('hidden'); tog.setAttribute('aria-expanded', 'false'); } });
  }

  // Penyesuaian desktop untuk halaman lama (dari export Stitch) tanpa menulis ulang markup-nya.
  var DESKTOP_CSS =
    '@media (min-width:900px){' +
      'body[data-app-page] header.sticky:not(#courty-desktop-nav){top:64px}' +
      'body[data-app-page] .app-root{max-width:72rem;min-height:calc(100vh - 64px)}' +
      'body[data-app-page] .app-root.app-narrow{max-width:48rem}' +
      'body[data-app-page] [id$="-modal"]{max-width:none!important;align-items:center!important}' +
      'body[data-app-page] [id$="-modal"]>div{max-width:32rem;border-radius:24px}' +
      'body[data-app-page] .booking-panel.flex,body[data-app-page] #sessions-list{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px;align-items:start}' +
      'body[data-app-page] #floating-pay-bar,body[data-app-page] #floating-booking-bar{left:auto;right:max(2rem,calc((100vw - 72rem)/2));bottom:2rem;margin:0;max-width:400px}' +
      'body[data-app-page] #pay-bar-backdrop{display:none}' +
    '}';

  var BASE_CSS =
    '.courty-drop{animation:courtyDrop 220ms cubic-bezier(.2,0,0,1)}' +
    '.courty-drop-out{animation:courtyDropOut 170ms ease-in forwards}' +
    '@keyframes courtyDrop{from{opacity:0;transform:translateY(-8px) scale(.92)}to{opacity:1;transform:none}}' +
    '@keyframes courtyDropOut{to{opacity:0;transform:translateY(-6px) scale(.95)}}' +
    '.courty-ring{animation:courtyRing 700ms cubic-bezier(.36,.07,.19,.97);transform-origin:50% 10%}' +
    '@keyframes courtyRing{0%{transform:rotate(0)}15%{transform:rotate(28deg)}30%{transform:rotate(-24deg)}45%{transform:rotate(18deg)}60%{transform:rotate(-12deg)}75%{transform:rotate(6deg)}100%{transform:rotate(0)}}' +
    '.courty-pin{display:inline-block;transform:translate(-50%,-100%);white-space:nowrap;padding:4px 10px;border-radius:9999px;background:rgb(var(--c-light-surface-container-lowest,255 255 255));color:rgb(var(--c-light-on-surface,24 29 26));border:1px solid rgb(var(--c-light-outline-variant,190 201 193));font:600 12px/1.4 "Source Code Pro",monospace;box-shadow:0 2px 6px rgba(0,0,0,.18);cursor:pointer}' +
    '.courty-pin.is-active{background:rgb(var(--c-light-primary,0 81 55));color:rgb(var(--c-light-on-primary,255 255 255));border-color:rgb(var(--c-light-on-primary,255 255 255));z-index:2}' +
    '.leaflet-container{font-family:"Instrument Sans",sans-serif;z-index:0}' +
    // Dropdown Courty: daftar pilihan bergaya Courty menggantikan daftar bawaan sistem (lihat mountSelects).
    '.cs-back{position:fixed;inset:0;z-index:96;background:rgb(0 0 0 / .4);opacity:0;transition:opacity 180ms}.cs-back.is-on{opacity:1}' +
    '.cs-pop{position:fixed;z-index:97;display:flex;flex-direction:column;background:rgb(var(--c-light-surface-container-lowest,255 255 255));color:rgb(var(--c-light-on-surface,24 29 26));border:1px solid rgb(var(--c-light-outline-variant,190 201 193));box-shadow:0 12px 32px rgb(0 0 0 / .18);opacity:0;transition:opacity 160ms,transform 200ms cubic-bezier(.2,0,0,1)}' +
    '.cs-pop.is-on{opacity:1;transform:none}' +
    '.cs-pop.cs-sheet{left:0;right:0;bottom:0;max-height:min(72vh,560px);border-radius:24px 24px 0 0;transform:translateY(24px);padding-bottom:env(safe-area-inset-bottom)}' +
    '.cs-pop.cs-drop{border-radius:16px;max-height:340px;transform:translateY(-6px)}' +
    '.cs-head{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:14px 16px 8px;font:700 16px/1.3 Mulish,sans-serif}' +
    '.cs-head::before{content:"";position:absolute;left:50%;top:6px;width:36px;height:4px;margin-left:-18px;border-radius:9px;background:rgb(var(--c-light-outline-variant,190 201 193))}' +
    '.cs-x{width:36px;height:36px;border-radius:9999px;display:inline-flex;align-items:center;justify-content:center;background:rgb(var(--c-light-surface-container-low,241 245 240))}' +
    '.cs-list{overflow-y:auto;overscroll-behavior:contain;padding:6px;outline:none}' +
    '.cs-group{padding:10px 12px 4px;font:600 12px/1.2 "Instrument Sans",sans-serif;letter-spacing:.02em;text-transform:uppercase;color:rgb(var(--c-light-on-surface-variant,63 73 67))}' +
    '.cs-opt{display:flex;align-items:center;gap:10px;width:100%;min-height:44px;padding:10px 12px;border-radius:12px;text-align:left;font:500 15px/1.35 "Instrument Sans",sans-serif;color:inherit;background:none;border:0;cursor:pointer}' +
    '.cs-sheet .cs-opt{min-height:52px;font-size:16px}' +
    '.cs-opt .cs-tick{margin-left:auto;font-size:20px;color:rgb(var(--c-light-primary,0 81 55));visibility:hidden}' +
    '.cs-opt[aria-selected=true]{background:rgb(var(--c-light-primary,0 81 55) / .1);color:rgb(var(--c-light-primary,0 81 55));font-weight:600}.cs-opt[aria-selected=true] .cs-tick{visibility:visible}' +
    '.cs-opt.is-active{outline:2px solid rgb(var(--c-light-primary,0 81 55) / .5);outline-offset:-2px}' +
    '@media (hover:hover){.cs-opt:not([aria-disabled=true]):hover{background:rgb(var(--c-light-surface-container-low,241 245 240))}.cs-opt[aria-selected=true]:hover{background:rgb(var(--c-light-primary,0 81 55) / .14)}}' +
    '.cs-opt[aria-disabled=true]{opacity:.4;cursor:not-allowed}' +
    'select:not([multiple]):not([size]){cursor:pointer}' +
    '@media (prefers-reduced-motion:reduce){.cs-pop,.cs-back{transition:none}}' +
    '.courty-loader{display:inline-flex;flex-direction:column;align-items:center;gap:10px;color:rgb(var(--c-light-on-surface-variant,64 73 63))}' +
    '.courty-loader svg{overflow:visible}' +
    '.courty-loader .cl-bg{transform-origin:12px 12px;animation:clPulse 1.6s ease-in-out infinite}' +
    '.courty-loader .cl-arc{stroke-dasharray:100;animation:clArc 1.6s cubic-bezier(.65,0,.35,1) infinite}' +
    '.courty-loader .cl-bar{stroke-dasharray:100;animation:clBar 1.6s cubic-bezier(.65,0,.35,1) infinite}' +
    '.courty-loader .cl-ball{transform-box:fill-box;transform-origin:center;animation:clBall 1.6s cubic-bezier(.65,0,.35,1) infinite}' +
    '.courty-loader .cl-dots::after{content:"";animation:clDots 1.2s steps(4) infinite}' +
    '@keyframes clArc{0%{stroke-dashoffset:100}45%,60%{stroke-dashoffset:0}100%{stroke-dashoffset:-100}}' +
    '@keyframes clBar{0%,20%{stroke-dashoffset:100}55%,65%{stroke-dashoffset:0}100%{stroke-dashoffset:100}}' +
    '@keyframes clBall{0%,25%{transform:scale(0)}50%{transform:scale(1.35)}60%,80%{transform:scale(1)}100%{transform:scale(0)}}' +
    '@keyframes clPulse{0%,100%{transform:scale(1)}50%{transform:scale(1.06)}}' +
    '@keyframes clDots{0%{content:""}25%{content:"."}50%{content:".."}75%{content:"..."}}' +
    '#courty-loading{position:fixed;inset:0;z-index:90;display:flex;align-items:center;justify-content:center;background:rgb(var(--c-light-surface,247 250 245) / .82);backdrop-filter:blur(3px);opacity:0;transition:opacity 220ms;pointer-events:none}' +
    '#courty-loading.is-on{opacity:1;pointer-events:auto}' +
    '#courty-loading.is-boot{background:rgb(var(--c-light-surface,247 250 245));backdrop-filter:none}' +
    '#courty-loading .courty-loader{transition:opacity 160ms}#courty-loading.cl-wait .courty-loader{opacity:0}' +
    '.material-symbols-outlined{flex-shrink:0}' +
    '.courty-btn-busy{pointer-events:none;opacity:.85}' +
    '@media (prefers-reduced-motion:reduce){.courty-loader .cl-arc,.courty-loader .cl-bar,.courty-loader .cl-ball,.courty-loader .cl-bg{animation-duration:3s}}' +
    '.courty-dock-ind{position:absolute;z-index:0;border-radius:9999px;background:rgb(var(--c-light-primary,0 81 55) / .14);transition:transform 320ms cubic-bezier(.3,1.4,.5,1),width 320ms;pointer-events:none}' +
    '.courty-dock>a,.courty-dock>button{position:relative;z-index:1;transition:color 200ms}' +
    '.courty-dock .material-symbols-outlined{transition:transform 260ms cubic-bezier(.3,1.6,.5,1)}' +
    '.courty-dock .is-on .material-symbols-outlined{transform:translateY(-2px) scale(1.12)}' +
    '@media (prefers-reduced-motion:reduce){.courty-drop,.courty-drop-out,.courty-ring{animation:none}.courty-dock-ind,.courty-dock .material-symbols-outlined{transition:none}}';


  // ---------- Animasi loading dari logo Courty ----------
  function logoSvg(size, onDark) {
    return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none" aria-hidden="true">' +
      '<circle class="cl-bg" cx="12" cy="12" r="12" style="fill:' + (onDark ? 'rgba(255,255,255,.18)' : 'rgb(var(--c-light-primary,0 81 55))') + '"/>' +
      '<g transform="translate(2.4 2.4) scale(.8)"><path class="cl-arc" pathLength="100" d="M18 6.5C16.5 5 14.4 4 12 4C7.58 4 4 7.58 4 12C4 16.42 7.58 20 12 20C14.4 20 16.5 19 18 17.5" stroke-width="2.5" stroke-linecap="round" style="stroke:' + (onDark ? '#fff' : 'rgb(var(--c-light-on-primary,255 255 255))') + '"/>' +
      '<path class="cl-bar" pathLength="100" d="M9 12H16" stroke-width="2" stroke-linecap="round" style="stroke:' + (onDark ? '#fff' : 'rgb(var(--c-light-on-primary,255 255 255))') + '"/><circle class="cl-ball" cx="18.5" cy="12" r="2.2" fill="#84CC16"/></g></svg>';
  }
  function loaderHTML(label, size) {
    size = size || 48;
    return '<div class="courty-loader" role="status" aria-live="polite">' + logoSvg(size) + (label === false ? '<span class="sr-only">Memuat</span>' : '<span class="font-label text-label-md cl-dots">' + esc(label || 'Memuat') + '</span>') + '</div>';
  }
  function loaderBlock(label) { return '<div class="w-full flex justify-center py-10">' + loaderHTML(label) + '</div>'; }
  // Tombol yang sedang memproses: ganti isi dengan logo kecil beranimasi.
  function btnBusy(btn, on, label) {
    if (!btn) return;
    if (on) {
      if (btn.dataset.busy) return; btn.dataset.busy = '1'; btn.dataset.html = btn.innerHTML; btn.disabled = true; btn.classList.add('courty-btn-busy');
      btn.innerHTML = '<span class="courty-loader" style="flex-direction:row;gap:8px;color:inherit">' + logoSvg(20, true) + '<span>' + esc(label || 'Memproses…') + '</span></span>';
    } else if (btn.dataset.busy) {
      btn.innerHTML = btn.dataset.html; delete btn.dataset.busy; btn.disabled = false; btn.classList.remove('courty-btn-busy');
    }
  }
  // Overlay saat halaman masih memuat data: muncul bila memuat > 250 ms, hilang saat semua request Supabase selesai.
  var pending = 0, overlay = null, overlayTimer = null, settleTimer = null, firstLoad = true;
  function ensureOverlay() {
    if (overlay) return overlay;
    overlay = document.createElement('div'); overlay.id = 'courty-loading'; overlay.innerHTML = loaderHTML('Memuat', 64);
    document.body.appendChild(overlay); return overlay;
  }
  function showLoading(label) { ensureOverlay(); overlay.querySelector('.cl-dots').textContent = label || 'Memuat'; requestAnimationFrame(function () { overlay.classList.add('is-on'); }); }
  function hideLoading() {
    clearTimeout(overlayTimer); firstLoad = false; document.documentElement.classList.remove('courty-boot');
    if (!overlay) return;
    overlay.classList.remove('is-on');
    setTimeout(function () { overlay.classList.remove('is-boot', 'cl-wait'); }, 240);   // muatan berikutnya (showLoading) kembali semi-transparan
  }
  function settle() {
    clearTimeout(settleTimer);
    settleTimer = setTimeout(function () { if (pending <= 0 && document.readyState === 'complete' && firstLoad) hideLoading(); }, 180);
  }
  (function trackFetch() {
    if (!window.fetch || window.fetch.__courty) return;
    var orig = window.fetch.bind(window);
    var f = function (input) {
      var url = typeof input === 'string' ? input : (input && input.url) || '';
      var track = firstLoad && url.indexOf(SUPABASE_URL) === 0;
      if (!track) return orig.apply(null, arguments);
      pending++;
      return orig.apply(null, arguments).finally(function () { pending--; settle(); });
    };
    f.__courty = true; window.fetch = f;
  })();
  function startPageLoading() {
    // Layar loading langsung tampil penuh (tanpa jeda & tanpa fade-in) menggantikan penutup dari theme.js,
    // jadi isi halaman tidak sempat terlihat sebelum loading muncul.
    // Logo loading baru tampil bila halaman belum siap setelah 300 ms; halaman yang cepat siap langsung tampil tanpa loading.
    ensureOverlay(); overlay.classList.add('is-boot', 'cl-wait');
    overlay.style.transition = 'none'; overlay.classList.add('is-on'); void overlay.offsetWidth; overlay.style.transition = '';
    document.documentElement.classList.remove('courty-boot');
    overlayTimer = setTimeout(function () { if (firstLoad) overlay.classList.remove('cl-wait'); }, 300);
    setTimeout(hideLoading, 8000);
    addEventListener('load', settle);
    settle();
  }

  // ---------- Dock (navigasi bawah HP) dengan indikator yang bergeser ----------
  function mountDock() {
    document.querySelectorAll('nav[aria-label="Navigasi utama"]').forEach(function (nav) {
      if (nav.closest('#courty-desktop-nav') || nav.querySelector('.courty-dock-ind')) return;
      var items = Array.prototype.slice.call(nav.children).filter(function (el) { return el.matches('a,button'); });
      var cur = items.findIndex(function (el) { return el.getAttribute('aria-current') === 'page'; });
      nav.classList.add('courty-dock'); if (getComputedStyle(nav).position === 'static') nav.style.position = 'fixed';
      var ind = document.createElement('span'); ind.className = 'courty-dock-ind'; ind.setAttribute('aria-hidden', 'true'); nav.insertBefore(ind, nav.firstChild);
      function place(i, instant) {
        var el = items[i]; if (!el) { ind.style.opacity = '0'; return; }
        if (instant) ind.style.transition = 'none';
        ind.style.opacity = '1'; ind.style.width = el.offsetWidth + 'px'; ind.style.height = el.offsetHeight + 'px';
        ind.style.top = el.offsetTop + 'px'; ind.style.left = '0px'; ind.style.transform = 'translateX(' + el.offsetLeft + 'px)';
        if (instant) { void ind.offsetWidth; ind.style.transition = ''; }
        items.forEach(function (it, k) { it.classList.toggle('is-on', k === i); });
      }
      // Animasi geser hanya terjadi sekali, saat menu diketuk (di halaman lama). Di halaman baru indikator
      // langsung berada di menu aktif; memutar ulang animasinya membuat dock terlihat bergeser dua kali.
      try { sessionStorage.removeItem('courty.dockFrom'); } catch (e) {}
      place(cur, true);
      // Tailwind CDN & font ikon dimuat belakangan: hitung ulang posisi (tanpa animasi) setiap ukuran dock/ikon berubah.
      function replace() { place(cur, true); }
      addEventListener('resize', function () { place(cur, true); });
      addEventListener('load', replace);
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(replace);
      if (window.ResizeObserver) { var ro = new ResizeObserver(replace); ro.observe(nav); items.forEach(function (it) { ro.observe(it); }); }
      items.forEach(function (el, i) {
        el.addEventListener('click', function (e) {
          if (i === cur || e.metaKey || e.ctrlKey || e.shiftKey || !el.href) return;
          e.preventDefault();
          items[cur] && items[cur].classList.remove('text-light-primary');
          el.classList.add('text-light-primary'); cur = i; place(i);
          var href = el.href; setTimeout(function () { location.href = href; }, 230);
        });
      });
    });
  }

  // ---------- Animasi (Motion — motion.dev, disimpan di /assets/vendor) ----------
  // Kartu muncul halus (naik + memudar, berurutan) saat masuk layar, dan tombol mengecil sedikit saat ditekan.
  // Elemen yang sudah terlihat di layar tidak pernah disembunyikan ulang, jadi tidak ada konten yang "berkedip".
  var MOTION_JS = '/assets/vendor/motion-15.0.3.js';
  var CARD_SEL = 'main article, main .rounded-lg.border, main .rounded-xl.border, main [data-reveal]';
  var PRESS_SEL = 'button, a.rounded-full, a.rounded-lg, [role=button]';
  function reducedMotion() { return !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); }
  function motionLib() { return window.Motion ? Promise.resolve(window.Motion) : loadScript(MOTION_JS).then(function () { return window.Motion; }); }
  function mountMotion() {
    if (reducedMotion() || !document.querySelector('main')) return;
    motionLib().then(function (M) {
      if (!M || !M.animate) return;
      var seen = new WeakSet();
      function cards(root) {
        var list = [];
        (root.matches && root.matches(CARD_SEL) ? [root] : []).concat(Array.prototype.slice.call(root.querySelectorAll ? root.querySelectorAll(CARD_SEL) : [])).forEach(function (el) {
          if (seen.has(el) || el.closest('[id$="-modal"],.fixed,.sticky,[aria-hidden="true"]')) return;
          var p = el.parentElement && el.parentElement.closest(CARD_SEL);
          if (p && p.closest('main')) return;                       // hanya kartu terluar, bukan kartu di dalam kartu
          seen.add(el); list.push(el);
        });
        return list;
      }
      function onScreen(el) { var r = el.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; }
      function reveal(els, immediate) {
        var later = [], now = [];
        els.forEach(function (el) {
          var r = el.getBoundingClientRect(); if (!r.width && !r.height) return;   // tersembunyi (tab lain, dll.)
          if (onScreen(el)) { if (immediate) now.push(el); } else later.push(el);
        });
        if (now.length) {
          now.forEach(function (el) { el.style.opacity = '0'; });
          M.animate(now, { opacity: [0, 1], y: [14, 0] }, { duration: 0.45, delay: M.stagger(0.05, { startDelay: 0.02 }), ease: [0.22, 1, 0.36, 1] });
        }
        later.forEach(function (el) {
          el.style.opacity = '0';
          M.inView(el, function () { M.animate(el, { opacity: [0, 1], y: [18, 0] }, { duration: 0.5, ease: [0.22, 1, 0.36, 1] }); }, { margin: '0px 0px -8% 0px' });
        });
      }
      // Muatan pertama: kartu yang terlihat ikut muncul berurutan tepat saat layar loading menghilang.
      var first = cards(document.querySelector('main'));
      if (firstLoad && overlay && overlay.classList.contains('is-on')) {
        first.forEach(function (el) { if (onScreen(el)) el.style.opacity = '0'; });
        var wait = setInterval(function () { if (!firstLoad) { clearInterval(wait); reveal(first, true); } }, 40);
        setTimeout(function () { clearInterval(wait); first.forEach(function (el) { if (el.style.opacity === '0' && onScreen(el)) el.style.opacity = ''; }); }, 9000);
      } else reveal(first, false);
      // Kartu yang dirender belakangan (data dari server, ganti filter/tab) muncul berurutan.
      var queue = [], qT = null;
      new MutationObserver(function (muts) {
        muts.forEach(function (m) { m.addedNodes.forEach(function (n) { if (n.nodeType === 1) queue = queue.concat(cards(n)); }); });
        if (!queue.length) return;
        clearTimeout(qT); qT = setTimeout(function () { var q = queue; queue = []; reveal(q, !firstLoad); }, 16);
      }).observe(document.querySelector('main'), { childList: true, subtree: true });
      // Umpan balik tekan: tombol mengecil sedikit lalu memantul kembali.
      if (M.press) M.press(PRESS_SEL, function (el) {
        if (el.disabled || el.closest('.courty-dock')) return;
        M.animate(el, { scale: 0.96 }, { type: 'spring', stiffness: 600, damping: 30 });
        return function () { M.animate(el, { scale: 1 }, { type: 'spring', stiffness: 500, damping: 18 }); };
      });
    }).catch(function () {});
  }

  // ---------- Animasi perayaan (Lottie — airbnb/lottie-web, build ringan tanpa expressions) ----------
  // Lingkaran hijau + centang + konfeti untuk momen sukses (booking berhasil, gabung/buat sesi Blind Game).
  var LOTTIE_JS = '/assets/vendor/lottie_light-5.13.0.min.js', SUCCESS_JSON = '/assets/anim/success.json';
  function lottieLib() { return window.lottie ? Promise.resolve(window.lottie) : loadScript(LOTTIE_JS).then(function () { return window.lottie; }); }
  // Putar di elemen `el`; isi lama elemen (ikon cadangan) baru diganti bila animasi berhasil dimuat.
  function playSuccess(el) {
    if (!el) return Promise.resolve(null);
    return lottieLib().then(function (L) {
      var fallback = el.innerHTML; el.innerHTML = '';
      var a = L.loadAnimation({ container: el, renderer: 'svg', loop: false, autoplay: !reducedMotion(), path: SUCCESS_JSON, rendererSettings: { progressiveLoad: false } });
      a.addEventListener('data_failed', function () { el.innerHTML = fallback; });
      if (reducedMotion()) a.addEventListener('DOMLoaded', function () { a.goToAndStop(a.totalFrames - 1, true); });
      return a;
    }).catch(function () { return null; });
  }
  // Perayaan singkat di tengah layar, hilang sendiri.
  function celebrate() {
    var box = document.createElement('div');
    box.setAttribute('aria-hidden', 'true');
    box.style.cssText = 'position:fixed;left:50%;top:42%;width:160px;height:160px;margin:-80px 0 0 -80px;z-index:95;pointer-events:none;transition:opacity 250ms';
    document.body.appendChild(box);
    playSuccess(box).then(function (a) {
      function done() { box.style.opacity = '0'; setTimeout(function () { box.remove(); }, 260); }
      if (!a) return box.remove();
      a.addEventListener('complete', function () { setTimeout(done, 250); });
      setTimeout(done, 2500);                                                   // pengaman
    });
  }

  // ---------- Dropdown Courty ----------
  // Semua <select> tetap elemen asli (nilai & event 'change' tetap dipakai kode halaman), tetapi daftar pilihannya
  // diganti panel bergaya Courty: lembar dari bawah di HP, panel dropdown di desktop. Pakai data-native untuk mengecualikan.
  var csOpen = null;
  function csLabel(sel) {
    var t = sel.getAttribute('aria-label') || '';
    if (!t && sel.id) { var l = document.querySelector('label[for="' + sel.id + '"]'); if (l) t = l.textContent; }
    if (!t) { var lab = sel.closest('label'); if (lab) { var c = lab.cloneNode(true); c.querySelectorAll('select,option').forEach(function (x) { x.remove(); }); t = c.textContent; } }
    if (!t) { var prev = sel.parentElement && sel.parentElement.querySelector('span,p'); if (prev && !prev.contains(sel)) t = prev.textContent; }
    t = String(t || '').replace(/\s+/g, ' ').trim();
    return t.length > 60 ? t.slice(0, 60) + '…' : (t || 'Pilih');
  }
  function csClose(focusBack) {
    if (!csOpen) return; var o = csOpen; csOpen = null;
    o.pop.classList.remove('is-on'); if (o.back) o.back.classList.remove('is-on');
    document.removeEventListener('keydown', o.onKey, true); window.removeEventListener('resize', o.onResize); window.removeEventListener('scroll', o.onScroll, true);
    setTimeout(function () { o.pop.remove(); if (o.back) o.back.remove(); }, 220);
    if (o.sheet) document.body.style.overflow = o.prevOverflow;
    if (focusBack) try { o.sel.focus({ preventScroll: true }); } catch (e) {}
  }
  function csChoose(sel, idx) {
    var op = sel.options[idx]; if (!op || op.disabled) return;
    if (sel.selectedIndex !== idx) {
      sel.selectedIndex = idx;
      sel.dispatchEvent(new Event('input', { bubbles: true }));
      sel.dispatchEvent(new Event('change', { bubbles: true }));
    }
    csClose(true);
  }
  function csOpenFor(sel) {
    if (csOpen) { var same = csOpen.sel === sel; csClose(false); if (same) return; }
    if (sel.disabled || !sel.options.length) return;
    var sheet = !matchMedia('(min-width:900px)').matches;
    var pop = document.createElement('div'); pop.className = 'cs-pop ' + (sheet ? 'cs-sheet' : 'cs-drop');
    var listId = 'cs-list-' + Math.random().toString(36).slice(2, 8);
    var html = '', i = 0;
    Array.prototype.forEach.call(sel.children, function (ch) {
      function opt(o) {
        var k = o.index;
        html += '<button type="button" role="option" class="cs-opt" data-i="' + k + '" id="' + listId + '-' + k + '" aria-selected="' + (o.selected) + '"' + (o.disabled ? ' aria-disabled="true" tabindex="-1"' : ' tabindex="-1"') + '>' +
          '<span>' + esc(o.textContent.trim() || '—') + '</span><span class="material-symbols-outlined cs-tick" aria-hidden="true">check</span></button>';
      }
      if (ch.tagName === 'OPTGROUP') { html += '<div class="cs-group" role="presentation">' + esc(ch.label) + '</div>'; Array.prototype.forEach.call(ch.children, opt); }
      else if (ch.tagName === 'OPTION' && !ch.hidden) opt(ch);
    });
    pop.innerHTML = (sheet ? '<div class="cs-head" style="position:relative"><span>' + esc(csLabel(sel)) + '</span><button type="button" class="cs-x" data-cs-x aria-label="Tutup"><span class="material-symbols-outlined text-[20px]" aria-hidden="true">close</span></button></div>' : '') +
      '<div class="cs-list" role="listbox" id="' + listId + '" aria-label="' + esc(csLabel(sel)) + '" tabindex="0">' + html + '</div>';
    var back = null;
    if (sheet) { back = document.createElement('div'); back.className = 'cs-back'; document.body.appendChild(back); back.addEventListener('click', function () { csClose(true); }); }
    document.body.appendChild(pop);
    var list = pop.querySelector('.cs-list');
    function place() {
      if (sheet) return;
      var r = sel.getBoundingClientRect(), w = Math.max(r.width, 200), left = Math.min(Math.max(8, r.left), innerWidth - w - 8);
      pop.style.width = w + 'px'; pop.style.left = left + 'px';
      var below = innerHeight - r.bottom - 12, above = r.top - 12, h = Math.min(340, pop.scrollHeight);
      if (below < Math.min(h, 220) && above > below) { pop.style.top = ''; pop.style.bottom = (innerHeight - r.top + 6) + 'px'; pop.style.maxHeight = Math.min(340, above) + 'px'; }
      else { pop.style.bottom = ''; pop.style.top = (r.bottom + 6) + 'px'; pop.style.maxHeight = Math.min(340, below) + 'px'; }
    }
    place();
    var opts = Array.prototype.slice.call(pop.querySelectorAll('.cs-opt'));
    var active = Math.max(0, opts.findIndex(function (b) { return +b.getAttribute('data-i') === sel.selectedIndex; }));
    function setActive(n, scroll) {
      if (!opts.length) return; active = (n + opts.length) % opts.length;
      opts.forEach(function (b, k) { b.classList.toggle('is-active', k === active); });
      list.setAttribute('aria-activedescendant', opts[active].id);
      if (scroll) opts[active].scrollIntoView({ block: 'nearest' });
    }
    function step(d) { for (var t = 0; t < opts.length; t++) { setActive(active + d, true); if (opts[active].getAttribute('aria-disabled') !== 'true') return; } }
    var typed = '', typedT = null;
    var o = { sel: sel, pop: pop, back: back, sheet: sheet, prevOverflow: document.body.style.overflow,
      onKey: function (e) {
        if (e.key === 'Escape') { e.preventDefault(); csClose(true); }
        else if (e.key === 'ArrowDown') { e.preventDefault(); step(1); }
        else if (e.key === 'ArrowUp') { e.preventDefault(); step(-1); }
        else if (e.key === 'Home') { e.preventDefault(); setActive(0, true); }
        else if (e.key === 'End') { e.preventDefault(); setActive(opts.length - 1, true); }
        else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (opts[active]) csChoose(sel, +opts[active].getAttribute('data-i')); }
        else if (e.key === 'Tab') { csClose(false); }
        else if (e.key.length === 1 && /\S/.test(e.key)) {
          typed += e.key.toLowerCase(); clearTimeout(typedT); typedT = setTimeout(function () { typed = ''; }, 600);
          var hit = opts.findIndex(function (b) { return b.textContent.trim().toLowerCase().indexOf(typed) === 0 && b.getAttribute('aria-disabled') !== 'true'; });
          if (hit >= 0) setActive(hit, true);
        }
      },
      onResize: function () { if (!sheet) place(); },
      onScroll: function (e) { if (!sheet && !pop.contains(e.target)) csClose(false); } };
    csOpen = o;
    if (sheet) document.body.style.overflow = 'hidden';
    pop.addEventListener('click', function (e) {
      if (e.target.closest('[data-cs-x]')) return csClose(true);
      var b = e.target.closest('.cs-opt'); if (b && b.getAttribute('aria-disabled') !== 'true') csChoose(sel, +b.getAttribute('data-i'));
    });
    document.addEventListener('keydown', o.onKey, true);
    window.addEventListener('resize', o.onResize); window.addEventListener('scroll', o.onScroll, true);
    setActive(active, false);
    requestAnimationFrame(function () {
      pop.classList.add('is-on'); if (back) back.classList.add('is-on');
      if (opts[active]) opts[active].scrollIntoView({ block: sheet ? 'center' : 'nearest' });
      try { list.focus({ preventScroll: true }); } catch (e) {}
    });
  }
  function csEligible(t) { return t && t.tagName === 'SELECT' && !t.multiple && !(t.size > 1) && !t.hasAttribute('data-native') && !t.disabled; }
  function mountSelects() {
    // Tangkap sebelum browser membuka daftar bawaannya.
    function down(e) {
      var t = e.target; if (!csEligible(t)) return;
      if (e.type === 'mousedown' && e.button !== 0) return;
      e.preventDefault(); t.focus({ preventScroll: true }); csOpenFor(t);
    }
    document.addEventListener('mousedown', down, true);
    // Sentuhan: buka hanya bila jari tidak bergeser (bukan gerakan menggulir halaman).
    var t0 = null;
    document.addEventListener('touchstart', function (e) { var t = e.touches[0]; t0 = csEligible(e.target) && t ? { x: t.clientX, y: t.clientY, el: e.target } : null; }, { capture: true, passive: true });
    document.addEventListener('touchend', function (e) {
      if (!t0 || !csEligible(e.target) || e.target !== t0.el) return;
      var t = e.changedTouches[0], moved = t ? Math.hypot(t.clientX - t0.x, t.clientY - t0.y) : 0; t0 = null;
      e.preventDefault();
      if (moved < 10) csOpenFor(e.target);
    }, { capture: true, passive: false });
    document.addEventListener('keydown', function (e) {
      var t = e.target; if (!csEligible(t) || csOpen) return;
      if (e.key === 'Enter' || e.key === ' ' || ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && e.altKey) || e.key === 'F4') { e.preventDefault(); csOpenFor(t); }
    }, true);
    document.addEventListener('mousedown', function (e) { if (csOpen && !csOpen.pop.contains(e.target) && e.target !== csOpen.sel) csClose(false); }, true);
  }

  // ---------- Page boot ----------
  // <body data-app-page="home|explore|blind|bookings|profile|venue|checkout">
  function boot() {
    var page = document.body.getAttribute('data-app-page');
    var bst = document.createElement('style'); bst.textContent = BASE_CSS; document.head.appendChild(bst);
    if (document.body.hasAttribute('data-app-page') || document.body.hasAttribute('data-loading')) startPageLoading();
    if (page) {
      var st = document.createElement('style'); st.textContent = DESKTOP_CSS; document.head.appendChild(st);
      mountDesktopNav(page);
      // Navigasi bawah & gradasinya hanya untuk HP/tablet.
      document.querySelectorAll('nav[aria-label="Navigasi utama"]').forEach(function (n) { if (!n.closest('#courty-desktop-nav')) n.classList.add('lg:hidden'); });
      document.querySelectorAll('div[aria-hidden="true"].fixed.bottom-0').forEach(function (d) { d.classList.add('lg:hidden'); });
      mountDock();
    }
    mountMotion();
    mountSelects();
    document.addEventListener('click', function (e) {
      var t = e.target.closest('[data-open-notif]'); if (t) { e.preventDefault(); openNotifications(t); return; }
      t = e.target.closest('[data-logo]'); if (t && location.pathname === '/customer-home/Beranda.html') { e.preventDefault(); location.reload(); return; }
      t = e.target.closest('[data-open-sports]'); if (t) { e.preventDefault(); openSportsSheet(window.CourtyOnSportPick || null); return; }
      t = e.target.closest('[data-signout]'); if (t) { e.preventDefault(); signOut(); return; }
    });
    syncBadges(); handleOAuthReturn();
    if (page) {
      getUser().then(function (u) { bindUser(u); if (!u.demo) syncSportFavs(); if (!u.demo) loadUserNotifs(u.id); if (!u.demo) isMaster().then(function (m) { if (m) document.querySelectorAll('[data-master-only]').forEach(function (el) { el.classList.remove('hidden'); }); }); });
      // Ikuti status login dari tab lain (masuk/keluar/perpanjang sesi) tanpa perlu muat ulang.
      client().then(function (c) {
        c.auth.onAuthStateChange(function (ev, sess) {
          if (ev === 'INITIAL_SESSION') return;
          var u = toProfile(sess && sess.user) || DEMO_USER;
          if (ev === 'SIGNED_IN' && !u.demo) { favSynced = false; syncSportFavs(); }
          if (!currentUser || u.id !== currentUser.id || u.name !== currentUser.name) { currentUser = u; bindUser(u); }
        });
      }).catch(function () {});
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();

  window.Courty = {
    SUPABASE_URL: SUPABASE_URL, SPORTS: SPORTS, sportFavs: sportFavs, setSportFavs: setSportFavs, openSportFavs: openSportFavs, playSuccess: playSuccess, celebrate: celebrate, favFirst: favFirst, isFavSport: isFavSport, REGIONS: REGIONS, TIMES: TIMES, IMG: IMG, FALLBACK_VENUES: FALLBACK_VENUES,
    client: client, rest: rest, getVenues: getVenues, getUser: getUser, signOut: signOut, bindUser: bindUser, avatarHtml: avatarHtml,
    sportByName: sportByName, sportLabel: sportLabel, rp: rp, dots: dots, moneyInputs: moneyInputs, esc: esc, todayISO: todayISO, fmtDate: fmtDate, slotsLeft: slotsLeft,
    toast: toast, sheet: sheet, getVenue: getVenue, getCourts: getCourts, bookedSlots: bookedSlots, session: session, priceQuote: priceQuote,
    setRemember: setRemember, isMaster: isMaster, getConfig: getConfig, CFG: CFG, venuePromos: venuePromos, getAddons: getAddons, qrPayload: qrPayload, isWeekend: isWeekend, loaderHTML: loaderHTML, loaderBlock: loaderBlock, btnBusy: btnBusy, showLoading: showLoading, hideLoading: hideLoading, remembered: remembered, createBooking: createBooking, normBooking: normBooking, splitStart: splitStart, mountGallery: mountGallery, hourPrice: hourPrice, courtSubtotal: courtSubtotal, courtPriceLabel: courtPriceLabel, isNight: isNight, nightStartOf: nightStartOf, quote: quote, reschedulePolicy: reschedulePolicy, rescheduleBooking: rescheduleBooking, venuePhotos: venuePhotos, venueReviews: venueReviews, submitReview: submitReview, refundDestination: refundDestination, myBookings: myBookings, findBooking: findBooking, cancelBooking: cancelBooking, refundPolicy: refundPolicy, bookingState: bookingState,
    paykitaEnabled: paykitaEnabled, paykitaOrder: paykitaOrder, bookingStatus: bookingStatus, cancelPending: cancelPending, paymentExpired: paymentExpired,
    startDate: startDate, endDate: endDate, hourLabel: hourLabel, timeRange: timeRange, METHOD_LABEL: METHOD_LABEL, rpc: rpc, addBookingAddons: addBookingAddons, identities: identities, linkGoogle: linkGoogle, unlinkIdentity: unlinkIdentity, authErrorText: authErrorText, checkSlot: checkSlot, slotTakenMessage: slotTakenMessage, addonsFor: addonsFor, addonFits: addonFits, SPORT_NAMES: SPORT_NAMES,
    loadLeaflet: loadLeaflet, makeMap: makeMap, priceMarker: priceMarker, gmapsUrl: gmapsUrl, goBack: goBack, closeNotifications: closeNotifications, closeLayer: closeLayer, openSportsSheet: openSportsSheet, openNotifications: openNotifications, syncBadges: syncBadges
  };
})();
