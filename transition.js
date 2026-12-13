/* Page transitions. Loaded in <head> so the curtain is up before the first paint of the next page.
   The curtain shows the home rendering: a constellation drawing itself over the star-atlas engraving.
   Six faces (a different constellation, part of the atlas and accent each time). The drawing carries on
   across the page change, so it finishes on the new page. */
(function () {
  var root = document.documentElement, KEY = 'lg-tr', TKEY = 'lg-ren-t', AKEY = 'lg-ren-face';
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var go = false, t = 0, face = 0;
  try { go = sessionStorage.getItem(KEY) === '1'; sessionStorage.removeItem(KEY); t = parseFloat(sessionStorage.getItem(TKEY)) || 0; face = parseInt(sessionStorage.getItem(AKEY), 10) || 0; } catch (e) {}

  var CORAL = '#E86553', GOLD = '#F3E516', TEAL = '#2A878F';
  // Each face: a constellation (stars: x, y, size; edges), where on the atlas it sits (y %), and its accent star.
  var FACES = [
    { n: 'URSA MAJOR',  y: '0%',   c: GOLD,  s: [[-.95,-.1,1.2],[-.65,-.02,1.3],[-.4,.02,1.3],[-.15,.08,1.1],[-.12,.4,1.2],[.3,.42,1.3],[.38,.1,1.5]], e: [[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,3]] },
    { n: 'ORION',       y: '38%',  c: CORAL, s: [[.02,-.72,.8],[-.3,-.55,1.8],[.35,-.5,1.3],[-.1,.02,1.2],[.05,0,1.3],[.2,-.02,1.2],[-.3,.62,1.2],[.4,.55,1.8]], e: [[0,1],[0,2],[1,3],[2,5],[3,4],[4,5],[3,6],[5,7]] },
    { n: 'CASSIOPEIA',  y: '78%',  c: TEAL,  s: [[-.9,.1,1.3],[-.45,-.25,1.4],[-.05,.1,1.6],[.4,-.3,1.3],[.9,0,1.2]], e: [[0,1],[1,2],[2,3],[3,4]] },
    { n: 'CRUX',        y: '100%', c: GOLD,  s: [[0,-.55,1.5],[0,.55,1.9],[-.42,.06,1.4],[.38,-.08,1.2],[.2,.25,.7]], e: [[0,1],[2,3]] },
    { n: 'SCORPIUS',    y: '60%',  c: CORAL, s: [[.55,-.62,1.2],[.42,-.45,1.3],[.52,-.26,1.2],[.18,-.05,1.9],[.0,.12,1.2],[-.2,.35,1.3],[-.25,.58,1.2],[-.42,.72,1.3],[-.72,.62,1.5],[-.78,.42,1.1]], e: [[0,1],[1,2],[1,3],[3,4],[4,5],[5,6],[6,7],[7,8],[8,9]] },
    { n: 'CYGNUS',      y: '20%',  c: TEAL,  s: [[0,-.8,1.7],[0,-.05,1.5],[0,.75,1.3],[-.6,-.05,1.2],[.6,-.12,1.2]], e: [[0,1],[1,2],[3,1],[1,4]] }
  ];
  var FIELD = [];
  for (var q = 0; q < 150; q++) FIELD.push({ a: Math.random() * 6.2832, r: Math.sqrt(Math.random()), z: .25 + Math.random() * .75, ph: Math.random() * 6.2832 });

  var curtain = null, ctx = null, raf = 0, W = 0, H = 0, last = 0, dark = true;
  function isDark() {
    var a = root.getAttribute('data-theme'), s = null;
    try { s = localStorage.getItem('bx-theme'); } catch (e) {}
    return (a || s || 'dark') !== 'light';
  }
  function build() {
    if (curtain) return;
    dark = isDark();
    curtain = document.createElement('div'); curtain.id = 'lg-curtain'; curtain.setAttribute('aria-hidden', 'true');
    if (!dark) curtain.className = 'lt';
    var at = document.createElement('div'); at.className = 'atlas'; at.style.setProperty('--y', FACES[face].y);
    var vg = document.createElement('div'); vg.className = 'vig';
    var cv = document.createElement('canvas'), dpr = Math.min(2, window.devicePixelRatio || 1);
    W = innerWidth; H = innerHeight; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    ctx = cv.getContext('2d'); ctx.scale(dpr, dpr);
    curtain.appendChild(at); curtain.appendChild(vg); curtain.appendChild(cv);
    root.appendChild(curtain);
    last = 0; loop(performance.now());
  }
  function star(x, y, r) {
    ctx.beginPath();
    for (var k = 0; k < 10; k++) { var rr = k % 2 ? r * .42 : r, a = -Math.PI / 2 + k * Math.PI / 5; ctx[k ? 'lineTo' : 'moveTo'](x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
    ctx.closePath();
  }
  var E = function (a) { return a * a * (3 - 2 * a); };
  function frame(now) {
    if (last) t += Math.min(.05, (now - last) / 1000); last = now;
    var F = FACES[face], INK = dark ? '#EEF1EC' : '#0b1a20', PAPER = dark ? '#0b1a20' : '#ffffff', LNK = dark ? '168,210,203' : '11,26,32';
    ctx.clearRect(0, 0, W, H);
    var cx = W / 2, cy = H / 2, R = Math.hypot(W, H) / 2, dir = face % 2 ? -1 : 1, rot = dir * t * .05;
    // the turning sky
    for (var n = 0; n < FIELD.length; n++) {
      var p = FIELD[n], ang = p.a + rot * (.4 + p.z), x = cx + Math.cos(ang) * p.r * R, y = cy + Math.sin(ang) * p.r * R;
      var tw = .5 + .5 * (.5 + .5 * Math.sin(t * (1.4 + p.z) + p.ph));
      ctx.globalAlpha = tw * (.3 + .6 * p.z); ctx.fillStyle = INK; ctx.strokeStyle = INK; ctx.lineWidth = .7;
      if (p.z > .8) { star(x, y, 1.6 + p.z * 1.8); ctx.stroke(); } else { ctx.beginPath(); ctx.arc(x, y, .5 + p.z * .9, 0, 6.2832); ctx.fill(); }
    }
    // the constellation draws itself (first ~1.1 s), then holds
    var reveal = Math.min(1, t / 1.1), S = Math.min(W, H) * (W > H ? .3 : .34), a2 = face * 1.7 + t * .06, ca = Math.cos(a2), sa = Math.sin(a2);
    var P = F.s.map(function (s) { return [cx + (s[0] * ca - s[1] * sa) * S, cy + (s[0] * sa + s[1] * ca) * S]; });
    ctx.lineWidth = 1; ctx.strokeStyle = 'rgb(' + LNK + ')';
    F.e.forEach(function (ed, i) {
      var u = Math.max(0, Math.min(1, reveal * F.e.length - i)); if (u <= 0) return;
      ctx.globalAlpha = .75; ctx.beginPath(); ctx.moveTo(P[ed[0]][0], P[ed[0]][1]);
      ctx.lineTo(P[ed[0]][0] + (P[ed[1]][0] - P[ed[0]][0]) * E(u), P[ed[0]][1] + (P[ed[1]][1] - P[ed[0]][1]) * E(u)); ctx.stroke();
    });
    F.s.forEach(function (s, i) {
      var born = Math.min(1, Math.max(0, reveal * (F.s.length + 1) - i * .8)); if (born <= 0) return;
      ctx.globalAlpha = born; star(P[i][0], P[i][1], (3.4 + s[2] * 2.6) * (.92 + .08 * Math.sin(t * 3 + i)));
      ctx.fillStyle = PAPER; ctx.fill(); ctx.strokeStyle = i === 0 ? F.c : INK; ctx.lineWidth = 1.1; ctx.stroke();
      ctx.fillStyle = i === 0 ? F.c : INK; ctx.beginPath(); ctx.arc(P[i][0], P[i][1], 1.1, 0, 6.2832); ctx.fill();
    });
    // its name, and the render counter
    var FONT = '"Hanken Grotesk",system-ui,sans-serif', ymax = Math.max.apply(null, P.map(function (p) { return p[1]; }));
    ctx.fillStyle = INK; ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'center'; ctx.font = '500 11px ' + FONT;
    if ('letterSpacing' in ctx) ctx.letterSpacing = '3px';
    ctx.globalAlpha = Math.min(1, reveal * 1.4) * .85; ctx.fillText(F.n, cx, Math.min(H - 20, ymax + 30));
    ctx.textAlign = 'left'; ctx.globalAlpha = .8; ctx.fillText('> RENDERING ' + Math.min(100, Math.floor(reveal * 100)) + '%', 24, 36);
    ctx.textAlign = 'right'; ctx.fillText('//' + F.n, W - 24, 36);
    if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
    ctx.globalAlpha = 1;
  }
  function loop(now) { frame(now); raf = requestAnimationFrame(loop); }
  function remove() { cancelAnimationFrame(raf); if (curtain && curtain.parentNode) curtain.parentNode.removeChild(curtain); curtain = null; root.classList.remove('lg-leaving', 'lg-cover', 'lg-arrive'); }

  if (go) {
    root.classList.add('lg-cover');
    build();
    var lift = function () {
      setTimeout(function () {
        root.classList.add('lg-arrive');
        setTimeout(remove, 900);
      }, 450);   // a beat, so the drawing is seen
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
    face = (face + 1 + Math.floor(Math.random() * (FACES.length - 1))) % FACES.length;   // a different face each page change
    t = 0;
    build(); void curtain.offsetWidth;
    root.classList.add('lg-leaving');
    setTimeout(function () {
      try { sessionStorage.setItem(KEY, '1'); sessionStorage.setItem(TKEY, String(t)); sessionStorage.setItem(AKEY, String(face)); } catch (x) {}
      location.href = u.href;
    }, 520);
  });
})();
