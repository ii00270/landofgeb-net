/* Page transitions. Loaded in <head> so the curtain is up before the first paint of the next page.
   The koi is a 20,000-point sketch (400 x 400 space), drawn one frame per animation tick. */
(function () {
  var root = document.documentElement, KEY = 'lg-tr', TKEY = 'lg-koi-t';
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var go = false, t = 0, art = 0;
  try { go = sessionStorage.getItem(KEY) === '1'; sessionStorage.removeItem(KEY); t = parseFloat(sessionStorage.getItem(TKEY)) || 0; art = parseInt(sessionStorage.getItem('lg-art'), 10) || 0; } catch (e) {}

  var curtain = null, ctx = null, raf = 0, S = 400, scale = 1;
  function build() {
    if (curtain) return;
    curtain = document.createElement('div'); curtain.id = 'lg-curtain'; curtain.setAttribute('aria-hidden', 'true');
    var cv = document.createElement('canvas');
    var size = Math.min(Math.min(innerWidth, innerHeight) * .78, 440), dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = cv.height = Math.round(size * dpr);
    scale = cv.width / S;
    ctx = cv.getContext('2d');
    curtain.appendChild(cv);
    root.appendChild(curtain);
    loop();
  }
  // Six koi layouts. Every fish is the same point-cloud sketch (20,000 points in a 400 x 400 space)
  // drawn through its own position, turn, size, time offset and tint. i runs 19999..0.
  var WHITE = '255,255,255', CORAL = '232,101,83', GOLD = '243,229,22';
  function koiPt(i, t) {          // the original koi, y = i/898
    var sin = Math.sin, cos = Math.cos, y = i / 898;
    var k = ((y > 9 ? 4 : 8 - y) + sin(y)) * cos(i / 7), e = y / 5 - 9, d = Math.sqrt(k * k + e * e) - 4, c = d / 2 - t / 4;
    return [(89 + k * k * 2) * sin(c) + 200, 79 * cos(c) + 200 + d * d * sin(t * 3 - d * 2) + 6 * sin(3 * k) + y / 19 * k * e * (1 - sin(e * 3 - d * 2))];
  }
  function ribbonPt(i, t) {       // the second fish, y = i/598
    var sin = Math.sin, cos = Math.cos, y = i / 598;
    var k = (4 + sin(y * 2)) * cos(i / 7), e = y / 5 - 11, d = Math.sqrt(k * k + e * e);
    var q = 99 + 3 * sin(3 * k) + y / 18 * k * (e + 2 * sin(t * 3 - d) + sin(e * 9)), c = d / 6 - e / 9 - t / 3 + sin(t * 3 - e * 3 - d * 2) / 9;
    return [q * sin(c) + 200, q * cos(c) + 200];
  }
  var PI = Math.PI;
  var SKETCHES = [
    { step: PI / 90,  fish: [{ f: koiPt, a: .18 }] },                                                              // 1 · the original
    { step: PI / 120, fish: [{ f: ribbonPt, a: .26 }] },                                                           // 2 · the second fish
    { step: PI / 90,  fish: [{ f: koiPt, s: .7, n: 2, a: .3 }, { f: koiPt, r: PI, s: .7, ph: 1.3, n: 2, a: .3, col: CORAL }] },   // 3 · a pair circling
    { step: PI / 90,  fish: [{ f: koiPt, x: 150, y: 140, r: -.5, s: .5, n: 4, a: .5 }, { f: koiPt, x: 250, y: 230, r: 2.4, s: .55, ph: 2, n: 4, a: .5, col: GOLD }, { f: koiPt, x: 170, y: 290, r: .4, s: .42, ph: 4, n: 4, a: .5, col: CORAL }] },   // 4 · a school of three
    { step: PI / 90,  fish: [{ f: koiPt, x: 190, y: 190, r: .3, s: .85, n: 2, a: .26, col: CORAL }, { f: koiPt, x: 215, y: 215, r: .45, s: .7, ph: 2.5, n: 2, a: .2 }] },   // 5 · orange koi, white koi
    { step: PI / 90,  fish: [{ f: koiPt, x: 120, y: 120, r: .8, s: .38, n: 4, a: .5, col: CORAL }, { f: koiPt, x: 285, y: 110, r: 2.6, s: .45, ph: 1.5, n: 4, a: .5 }, { f: koiPt, x: 110, y: 280, r: -1.4, s: .4, ph: 3, n: 4, a: .5, col: CORAL }, { f: koiPt, x: 270, y: 285, r: -2.5, s: .5, ph: 4.5, n: 4, a: .5 }] }   // 6 · a pond of four
  ];
  function frame() {
    var sk = SKETCHES[art] || SKETCHES[0];
    t += sk.step;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    for (var n = 0; n < sk.fish.length; n++) {
      var o = sk.fish[n], tt = t + (o.ph || 0), st = o.n || 1;
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      ctx.translate(o.x || 200, o.y || 200); ctx.rotate(o.r || 0); ctx.scale(o.s || 1, o.s || 1); ctx.translate(-200, -200);
      ctx.fillStyle = 'rgba(' + (o.col || WHITE) + ',' + o.a + ')';
      for (var i = 19999; i >= 0; i -= st) { var p = o.f(i, tt); ctx.fillRect(p[0], p[1], 1, 1); }
    }
  }
  function loop() { frame(); raf = requestAnimationFrame(loop); }
  function remove() { cancelAnimationFrame(raf); if (curtain && curtain.parentNode) curtain.parentNode.removeChild(curtain); curtain = null; root.classList.remove('lg-leaving', 'lg-cover', 'lg-arrive'); }

  if (go) {
    root.classList.add('lg-cover');
    build();
    var lift = function () {
      setTimeout(function () {
        root.classList.add('lg-arrive');
        setTimeout(remove, 900);
      }, 450);   // a beat, so the fish is seen
    };
    if (document.readyState === 'complete') lift(); else window.addEventListener('load', lift);
    setTimeout(remove, 4500);   // never trap the page
  }
  // back/forward cache: a page restored from memory must not keep a curtain
  window.addEventListener('pageshow', function (e) { if (e.persisted) remove(); });
  document.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a || a.target || a.hasAttribute('download')) return;
    var u; try { u = new URL(a.href, location.href); } catch (x) { return; }
    if (u.origin !== location.origin || !/^https?:$/.test(u.protocol)) return;
    if (u.pathname === location.pathname && u.search === location.search) return;   // same page, in-page anchors
    e.preventDefault();
    art = (art + 1 + Math.floor(Math.random() * (SKETCHES.length - 1))) % SKETCHES.length;   // a different one each page change
    build(); void curtain.offsetWidth;
    root.classList.add('lg-leaving');
    setTimeout(function () {
      try { sessionStorage.setItem(KEY, '1'); sessionStorage.setItem(TKEY, String(t)); sessionStorage.setItem('lg-art', String(art)); } catch (x) {}
      location.href = u.href;
    }, 520);
  });
})();
