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
    minisoccer: '/assets/img/mini-soccer.jpg', kertajaya: '/assets/img/gor-kertajaya.jpg'
  };
  // Cadangan bila Supabase tidak terjangkau (sama dengan isi tabel `venues`).
  var FALLBACK_VENUES = [
    { id: 'sudirman', name: 'GOR Sudirman Badminton', area: 'Genteng, Surabaya', region: 'Surabaya Pusat', distance: 1.8, price: 85000, rating: 4.8, reviews: 312, sport: 'Badminton', env: 'Indoor', img: IMG.badminton, courts: 6, open: '06:00–23:00', facilities: ['Parkir Luas', 'Ruang Bilas', 'Mushola', 'Kantin'] },
    { id: 'futsal-merr', name: 'MERR Arena Futsal', area: 'Mulyorejo, Surabaya', region: 'Surabaya Timur', distance: 4.2, price: 150000, rating: 4.7, reviews: 204, sport: 'Futsal', env: 'Indoor', img: IMG.futsal, courts: 3, open: '08:00–24:00', facilities: ['Parkir', 'Ruang Bilas', 'Kafe', 'Wi-Fi'] },
    { id: 'pakuwon-padel', name: 'Pakuwon Padel Club', area: 'Wiyung, Surabaya Barat', region: 'Surabaya Barat', distance: 6.4, price: 260000, rating: 4.9, reviews: 158, sport: 'Padel', env: 'Outdoor', img: IMG.padel, courts: 4, open: '06:00–22:00', facilities: ['Parkir VIP', 'Pro Shop', 'Lounge', 'Shower'] },
    { id: 'dbl-basket', name: 'Surabaya Hoops Arena', area: 'Wonokromo, Surabaya', region: 'Surabaya Selatan', distance: 3.1, price: 220000, rating: 4.8, reviews: 97, sport: 'Basketball', env: 'Indoor', img: IMG.basket, courts: 2, open: '07:00–22:00', facilities: ['AC Penuh', 'Tribun', 'Locker', 'Parkir'] },
    { id: 'kertajaya', name: 'GOR Kertajaya', area: 'Gubeng, Surabaya', region: 'Surabaya Timur', distance: 2.6, price: 180000, rating: 4.6, reviews: 421, sport: 'Basketball', env: 'Indoor', img: IMG.kertajaya, courts: 1, open: '07:00–22:00', facilities: ['Tribun', 'Parkir Luas', 'Kantin', 'Ruang Ganti'] },
    { id: 'citraland-tennis', name: 'Citraland Tennis Center', area: 'Lakarsantri, Surabaya Barat', region: 'Surabaya Barat', distance: 9.3, price: 120000, rating: 4.7, reviews: 88, sport: 'Tennis', env: 'Outdoor', img: IMG.tennis, courts: 5, open: '06:00–21:00', facilities: ['Lampu Malam', 'Parkir', 'Pelatih', 'Kantin'] },
    { id: 'rungkut-volley', name: 'Rungkut Volley Hall', area: 'Rungkut, Surabaya Timur', region: 'Surabaya Timur', distance: 7.1, price: 140000, rating: 4.5, reviews: 63, sport: 'Volleyball', env: 'Indoor', img: IMG.volley, courts: 2, open: '08:00–22:00', facilities: ['Tribun', 'Ruang Bilas', 'Parkir'] },
    { id: 'gayungan-minisoccer', name: 'Gayungan Mini Soccer', area: 'Gayungan, Surabaya Selatan', region: 'Surabaya Selatan', distance: 5.5, price: 450000, rating: 4.8, reviews: 176, sport: 'Mini Soccer', env: 'Outdoor', img: IMG.minisoccer, courts: 2, open: '07:00–24:00', facilities: ['Rumput Sintetis', 'Lampu Malam', 'Parkir', 'Kafe'] },
    { id: 'kenjeran-badminton', name: 'Kenjeran Badminton Center', area: 'Kenjeran, Surabaya Utara', region: 'Surabaya Utara', distance: 8.2, price: 70000, rating: 4.4, reviews: 140, sport: 'Badminton', env: 'Indoor', img: IMG.badminton, courts: 8, open: '06:00–23:00', facilities: ['Parkir', 'Kantin', 'Mushola'] }
  ];

  function sportByName(n) { return SPORTS.filter(function (s) { return s.name === n; })[0]; }
  function sportLabel(n) { var s = sportByName(n); return s ? s.label : n; }
  function rp(n) { return 'Rp ' + Number(n).toLocaleString('id-ID'); }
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
  function client() {
    if (!clientPromise) {
      clientPromise = (window.supabase ? Promise.resolve() : loadScript(SUPABASE_JS)).then(function () {
        return window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { persistSession: true, detectSessionInUrl: true, flowType: 'pkce' } });
      });
    }
    return clientPromise;
  }
  function rest(path) {
    return fetch(SUPABASE_URL + '/rest/v1/' + path, { headers: { apikey: SUPABASE_KEY } })
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); });
  }
  function getVenues() {
    return Promise.all([rest('venues?select=*&order=sort_order'), rest('sports?select=slug,name')]).then(function (res) {
      var bySlug = {}; res[1].forEach(function (s) { bySlug[s.slug] = s.name; });
      if (!res[0].length) return FALLBACK_VENUES;
      return res[0].map(function (x) {
        return { id: x.id, name: x.name, area: x.area, region: x.region || '', distance: Number(x.distance_km), price: x.price_per_hour,
          rating: Number(x.rating), reviews: x.review_count || 0, sport: bySlug[x.sport_slug] || x.sport_slug, env: x.environment,
          img: x.image_url, courts: x.court_count || 1, open: x.open_hours || '', facilities: x.facilities || [] };
      });
    }).catch(function () { return FALLBACK_VENUES; });
  }

  // ---------- Auth ----------
  var DEMO_USER = { name: 'Rizky Pratama', email: 'rizky.pratama@email.com', avatar: '/assets/img/avatar-rizky.svg', demo: true };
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
  function signOut() {
    return client().then(function (c) { return c.auth.signOut(); }).catch(function () {}).then(function () { location.href = '/customer-auth/Auth.html'; });
  }
  function initials(name) { return String(name || '?').split(/\s+/).filter(Boolean).slice(0, 2).map(function (w) { return w[0].toUpperCase(); }).join(''); }
  function avatarHtml(u, size) {
    size = size || 40;
    if (u && u.avatar) return '<img src="' + esc(u.avatar) + '" alt="' + esc(u.name) + '" referrerpolicy="no-referrer" class="w-full h-full object-cover">';
    return '<span class="w-full h-full flex items-center justify-center bg-light-primary text-light-on-primary font-headline" style="font-size:' + Math.round(size * 0.38) + 'px">' + esc(initials(u && u.name)) + '</span>';
  }
  // Isi elemen bertanda data-user-name / data-user-email / data-user-avatar.
  function bindUser(u) {
    document.querySelectorAll('[data-user-name]').forEach(function (el) { el.textContent = el.getAttribute('data-user-name') === 'first' ? String(u.name).split(' ')[0] : u.name; });
    document.querySelectorAll('[data-user-email]').forEach(function (el) { el.textContent = u.email || ''; });
    document.querySelectorAll('[data-user-avatar]').forEach(function (el) { el.innerHTML = avatarHtml(u, el.offsetWidth || 40); });
    document.querySelectorAll('[data-demo-only]').forEach(function (el) { el.classList.toggle('hidden', !u.demo); });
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
  var NOTIFS = [
    { id: 'n1', icon: 'qr_code_2', title: 'Booking terkonfirmasi', body: 'GOR Sudirman Badminton • Sab, 6 Des 19:00 WIB. Tiket QR siap dipakai.', time: '2 jam lalu', href: '/customer-checkout/Pembayaran.html?mode=ticket' },
    { id: 'n2', icon: 'groups', title: 'Blind Game hampir penuh', body: 'Mabar Sabtu Malam Gubeng tinggal 2 slot. Gabung sebelum kehabisan.', time: '5 jam lalu', href: '/customer-blind-game/BlindGame.html' },
    { id: 'n3', icon: 'sell', title: 'Promo GORBARU', body: 'Diskon Rp 25.000 untuk booking pertamamu di Surabaya.', time: 'Kemarin', href: '/customer-explore/CariLapangan.html' },
    { id: 'n4', icon: 'rate_review', title: 'Beri ulasan', body: 'Bagaimana pengalamanmu di MERR Arena Futsal?', time: '3 hari lalu', href: '/customer-bookings/BookingSaya.html' }
  ];
  function readSet() { try { return JSON.parse(localStorage.getItem('courty.notifRead') || '[]'); } catch (e) { return []; } }
  function saveRead(a) { try { localStorage.setItem('courty.notifRead', JSON.stringify(a)); } catch (e) {} }
  function unreadCount() { var r = readSet(); return NOTIFS.filter(function (n) { return r.indexOf(n.id) < 0; }).length; }
  function syncBadges() {
    var c = unreadCount();
    document.querySelectorAll('[data-notif-badge]').forEach(function (b) { b.classList.toggle('hidden', c === 0); if (b.hasAttribute('data-count')) b.textContent = c; });
  }
  function openNotifications() {
    var r = readSet();
    var html = '<div class="flex justify-end -mt-2"><button type="button" data-readall class="font-label text-label-md text-light-primary hover:underline">Tandai semua dibaca</button></div>' +
      '<ul class="flex flex-col divide-y divide-light-outline-variant">' + NOTIFS.map(function (n) {
        var unread = r.indexOf(n.id) < 0;
        return '<li><a href="' + n.href + '" data-nid="' + n.id + '" class="flex gap-gutter-md py-gutter-md hover:bg-light-surface-container-low rounded-md px-2">' +
          '<span class="shrink-0 inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-variant text-light-primary"><span class="material-symbols-outlined text-[20px]" aria-hidden="true">' + n.icon + '</span></span>' +
          '<span class="flex-1 min-w-0"><span class="flex items-center gap-2"><span class="font-title text-title-md text-light-on-surface">' + esc(n.title) + '</span>' + (unread ? '<span class="w-2 h-2 rounded-full bg-light-secondary" aria-label="Belum dibaca"></span>' : '') + '</span>' +
          '<span class="block font-body text-body-md text-light-on-surface-variant">' + esc(n.body) + '</span><span class="block font-label text-label-sm text-light-on-surface-variant mt-0.5">' + n.time + '</span></span></a></li>';
      }).join('') + '</ul>';
    var w = sheet('Notifikasi', html);
    w.querySelector('[data-readall]').addEventListener('click', function () { saveRead(NOTIFS.map(function (n) { return n.id; })); syncBadges(); openNotifications(); });
    w.querySelectorAll('[data-nid]').forEach(function (a) {
      a.addEventListener('click', function () { var s = readSet(); if (s.indexOf(a.getAttribute('data-nid')) < 0) { s.push(a.getAttribute('data-nid')); saveRead(s); } });
    });
  }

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
        '<a href="/index.html" class="flex items-center gap-2 shrink-0" aria-label="Courty — landing page">' + LOGO + '<span class="font-headline text-title-lg text-light-on-surface">Courty</span></a>' +
        '<nav aria-label="Navigasi utama" class="flex items-center gap-1">' + NAV.map(function (n) {
          var on = n.key === active;
          return '<a href="' + n.href + '"' + (on ? ' aria-current="page"' : '') + ' class="inline-flex items-center gap-1.5 min-h-[40px] px-3 rounded-full font-label text-label-lg ' + (on ? 'bg-light-surface-variant text-light-primary' : 'text-light-on-surface-variant hover:text-light-primary hover:bg-light-surface-container-low') + '">' +
            '<span class="material-symbols-outlined text-[20px]" aria-hidden="true"' + (on ? ' style="font-variation-settings:\'FILL\' 1"' : '') + '>' + n.icon + '</span>' + n.label + '</a>';
        }).join('') + '</nav>' +
        '<div class="ml-auto flex items-center gap-gutter-sm">' +
          '<span class="hidden xl:inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-md"><span class="material-symbols-outlined text-[16px]" aria-hidden="true">sell</span>GORBARU −Rp25rb</span>' +
          '<button type="button" data-open-notif aria-label="Notifikasi" class="relative inline-flex items-center justify-center w-11 h-11 rounded-full border border-light-outline-variant hover:bg-light-surface-container-low"><span class="material-symbols-outlined text-[20px]" aria-hidden="true">notifications</span><span data-notif-badge data-count class="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-light-error text-light-on-error text-[10px] font-label flex items-center justify-center">0</span></button>' +
          '<div class="relative" data-menu>' +
            '<button type="button" data-menu-toggle aria-haspopup="menu" aria-expanded="false" class="flex items-center gap-2 min-h-[44px] pl-1 pr-3 rounded-full border border-light-outline-variant hover:bg-light-surface-container-low">' +
              '<span data-user-avatar class="w-9 h-9 rounded-full overflow-hidden inline-block"></span><span data-user-name="first" class="font-label text-label-lg text-light-on-surface">Rizky</span><span class="material-symbols-outlined text-[18px]" aria-hidden="true">expand_more</span></button>' +
            '<div data-menu-panel role="menu" class="hidden absolute right-0 mt-2 w-60 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant shadow-lg p-2">' +
              '<div class="px-3 py-2 border-b border-light-outline-variant mb-1"><p data-user-name class="font-title text-title-md text-light-on-surface truncate"></p><p data-user-email class="font-body text-label-md text-light-on-surface-variant truncate"></p></div>' +
              '<a role="menuitem" href="/customer-profile/Profil.html" class="flex items-center gap-2 px-3 py-2 rounded-md hover:bg-light-surface-container-low font-label text-label-lg"><span class="material-symbols-outlined text-[20px]" aria-hidden="true">person</span>Profil Saya</a>' +
              '<a role="menuitem" href="/customer-bookings/BookingSaya.html" class="flex items-center gap-2 px-3 py-2 rounded-md hover:bg-light-surface-container-low font-label text-label-lg"><span class="material-symbols-outlined text-[20px]" aria-hidden="true">confirmation_number</span>Booking Saya</a>' +
              '<a role="menuitem" href="/index.html" class="flex items-center gap-2 px-3 py-2 rounded-md hover:bg-light-surface-container-low font-label text-label-lg"><span class="material-symbols-outlined text-[20px]" aria-hidden="true">public</span>Landing Page</a>' +
              '<button role="menuitem" type="button" data-signout class="w-full flex items-center gap-2 px-3 py-2 rounded-md hover:bg-light-error-container text-light-error font-label text-label-lg"><span class="material-symbols-outlined text-[20px]" aria-hidden="true">logout</span>Keluar</button>' +
            '</div></div>' +
        '</div></div>';
    document.body.insertBefore(nav, document.body.firstChild);
    var menu = nav.querySelector('[data-menu]'), panel = nav.querySelector('[data-menu-panel]'), tog = nav.querySelector('[data-menu-toggle]');
    tog.addEventListener('click', function (e) { e.stopPropagation(); var open = panel.classList.toggle('hidden') === false; tog.setAttribute('aria-expanded', String(open)); });
    document.addEventListener('click', function (e) { if (!menu.contains(e.target)) { panel.classList.add('hidden'); tog.setAttribute('aria-expanded', 'false'); } });
  }

  // Penyesuaian desktop untuk halaman lama (dari export Stitch) tanpa menulis ulang markup-nya.
  var DESKTOP_CSS =
    '@media (min-width:1024px){' +
      'body[data-app-page] header.sticky:not(#courty-desktop-nav){top:64px}' +
      'body[data-app-page] .app-root{max-width:72rem;min-height:calc(100vh - 64px)}' +
      'body[data-app-page] .app-root.app-narrow{max-width:48rem}' +
      'body[data-app-page] [id$="-modal"]{max-width:none!important;align-items:center!important}' +
      'body[data-app-page] [id$="-modal"]>div{max-width:32rem;border-radius:24px}' +
      'body[data-app-page] .booking-panel.flex,body[data-app-page] #sessions-list{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px;align-items:start}' +
      'body[data-app-page] #floating-pay-bar,body[data-app-page] #floating-booking-bar{left:auto;right:max(2rem,calc((100vw - 72rem)/2));bottom:2rem;margin:0;max-width:400px}' +
      'body[data-app-page] #pay-bar-backdrop{display:none}' +
      'body[data-app-page="venue"] main>section.relative{height:420px;margin:24px 24px 0;border-radius:24px;overflow:hidden}' +
      'body[data-app-page="venue"] main>div.px-page-margin{padding-left:24px;padding-right:24px}' +
    '}';

  // ---------- Page boot ----------
  // <body data-app-page="home|explore|blind|bookings|profile|venue|checkout">
  function boot() {
    var page = document.body.getAttribute('data-app-page');
    if (page) {
      var st = document.createElement('style'); st.textContent = DESKTOP_CSS; document.head.appendChild(st);
      mountDesktopNav(page);
      // Navigasi bawah & gradasinya hanya untuk HP/tablet.
      document.querySelectorAll('nav[aria-label="Navigasi utama"]').forEach(function (n) { if (!n.closest('#courty-desktop-nav')) n.classList.add('lg:hidden'); });
      document.querySelectorAll('div[aria-hidden="true"].fixed.bottom-0').forEach(function (d) { d.classList.add('lg:hidden'); });
    }
    document.addEventListener('click', function (e) {
      var t = e.target.closest('[data-open-notif]'); if (t) { e.preventDefault(); openNotifications(); return; }
      t = e.target.closest('[data-open-sports]'); if (t) { e.preventDefault(); openSportsSheet(window.CourtyOnSportPick || null); return; }
      t = e.target.closest('[data-signout]'); if (t) { e.preventDefault(); signOut(); return; }
    });
    syncBadges();
    if (page) getUser().then(bindUser);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();

  window.Courty = {
    SUPABASE_URL: SUPABASE_URL, SPORTS: SPORTS, REGIONS: REGIONS, TIMES: TIMES, IMG: IMG, FALLBACK_VENUES: FALLBACK_VENUES,
    client: client, rest: rest, getVenues: getVenues, getUser: getUser, signOut: signOut, bindUser: bindUser, avatarHtml: avatarHtml,
    sportByName: sportByName, sportLabel: sportLabel, rp: rp, esc: esc, todayISO: todayISO, fmtDate: fmtDate, slotsLeft: slotsLeft,
    toast: toast, sheet: sheet, closeLayer: closeLayer, openSportsSheet: openSportsSheet, openNotifications: openNotifications, syncBadges: syncBadges
  };
})();
