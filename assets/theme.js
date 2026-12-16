/* Courty — tema terang/gelap. Dimuat di <head> agar tidak berkedip saat halaman dibuka. */
(function () {
  var KEY = 'courty-theme', root = document.documentElement;
  var mq = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  function stored() { try { var v = localStorage.getItem(KEY); return v === 'dark' || v === 'light' ? v : null; } catch (e) { return null; } }
  function current() { return stored() || (mq && mq.matches ? 'dark' : 'light'); }
  function apply(t) {
    root.classList.toggle('dark', t === 'dark');
    var m = document.querySelector('meta[name="theme-color"]');
    if (!m && document.head) { m = document.createElement('meta'); m.name = 'theme-color'; document.head.appendChild(m); }
    if (m) m.content = t === 'dark' ? '#0F1311' : '#F7FAF5';
    var sw = document.querySelectorAll('.courty-theme-switch');
    for (var i = 0; i < sw.length; i++) { sw[i].setAttribute('aria-checked', String(t === 'dark')); sw[i].title = t === 'dark' ? 'Mode gelap aktif' : 'Mode terang aktif'; }
  }
  function set(t) {
    try { localStorage.setItem(KEY, t); } catch (e) {}
    root.classList.add('theme-anim'); apply(t);
    clearTimeout(set._t); set._t = setTimeout(function () { root.classList.remove('theme-anim'); }, 420);
    try { window.dispatchEvent(new CustomEvent('courty-theme', { detail: t })); } catch (e) {}
  }
  var SUN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
  var MOON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/></svg>';
  function make(extra) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'courty-theme-switch' + (extra ? ' ' + extra : '');
    b.setAttribute('role', 'switch'); b.setAttribute('aria-label', 'Mode gelap');
    b.innerHTML = '<span class="cts-ico cts-sun">' + SUN + '</span><span class="cts-ico cts-moon">' + MOON + '</span><span class="cts-knob"><span class="k-sun">' + SUN + '</span><span class="k-moon">' + MOON + '</span></span>';
    b.addEventListener('click', function (e) { e.stopPropagation(); set(root.classList.contains('dark') ? 'light' : 'dark'); });
    return b;
  }
  function mount(scope) {
    var slots = (scope || document).querySelectorAll('[data-theme-slot]:not([data-theme-mounted])');
    for (var i = 0; i < slots.length; i++) { slots[i].setAttribute('data-theme-mounted', ''); slots[i].appendChild(make(slots[i].getAttribute('data-theme-slot'))); }
    apply(current());
  }
  apply(current());
  if (mq && mq.addEventListener) mq.addEventListener('change', function () { if (!stored()) apply(current()); });
  window.addEventListener('storage', function (e) { if (e.key === KEY) apply(current()); });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { mount(); }); else mount();
  window.CourtyTheme = { get: current, set: set, toggle: function () { set(current() === 'dark' ? 'light' : 'dark'); }, mount: mount, make: make };
})();
