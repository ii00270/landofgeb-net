/* Page transitions. Loaded in <head> so the curtain is up before the first paint of the next page. */
(function () {
  var root = document.documentElement, KEY = 'lg-tr';
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) return;
  var go = false;
  try { go = sessionStorage.getItem(KEY) === '1'; sessionStorage.removeItem(KEY); } catch (e) {}
  if (go) {
    root.classList.add('lg-cover');
    var lift = function () { requestAnimationFrame(function () { requestAnimationFrame(function () {
      root.classList.add('lg-arrive');
      setTimeout(function () { root.classList.remove('lg-cover', 'lg-arrive'); }, 1100);
    }); }); };
    if (document.readyState === 'complete') lift(); else window.addEventListener('load', lift);
    setTimeout(function () { root.classList.remove('lg-cover', 'lg-arrive'); }, 3500);   // never trap the page
  }
  // back/forward cache: a page restored from memory must not keep a curtain
  window.addEventListener('pageshow', function (e) { if (e.persisted) root.classList.remove('lg-leaving', 'lg-cover', 'lg-arrive'); });
  document.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a || a.target || a.hasAttribute('download')) return;
    var u; try { u = new URL(a.href, location.href); } catch (x) { return; }
    if (u.origin !== location.origin || !/^https?:$/.test(u.protocol)) return;
    if (u.pathname === location.pathname && u.search === location.search) return;   // same page, in-page anchors
    e.preventDefault();
    try { sessionStorage.setItem(KEY, '1'); } catch (x) {}
    root.classList.add('lg-leaving');
    setTimeout(function () { location.href = u.href; }, 520);
  });
})();
