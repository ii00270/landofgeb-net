// Land of Geb — the lesson player (home page, section 06).
// One detailed drawing, nine scenes, a camera that moves between them. Original art, drawn here in code.
(() => {
  const lp = document.getElementById('lp');
  if (!lp) return;
  const $ = (s, r = lp) => r.querySelector(s), $$ = (s, r = lp) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const f1 = n => Math.round(n * 10) / 10;
  let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  const FULL = [0, 0, 1000, 700];
  const SC = [
    { t: 'Where you are', big: '2 shores', sub: 'and a gap between them', d: 6, cam: FULL, f: 32,
      cap: 'You are on one shore. The result you want is on the other. Between them is a gap.' },
    { t: 'Guessing', big: '1 leap', sub: 'is what guessing asks of you', d: 6, cam: FULL, f: 32,
      cap: 'Most people try to cross the whole gap in one jump. That is guessing, and every wrong guess costs something.' },
    { t: 'Seven piers', big: '7 steps', sub: 'our process, one pier for each', d: 7, cam: FULL, f: 32,
      cap: 'A bridge needs something solid to rest on. Ours has seven piers, one for each step of the process. Tap a number to see which step it is.' },
    { t: 'In order', big: 'In order', sub: 'each plank rests on the one before', d: 6, cam: FULL, f: 32,
      cap: 'The deck goes across the piers, in order. Each step holds up the next one, so none of them can be skipped.' },
    { t: 'Check it', big: 'Test it', sub: 'before anyone puts weight on it', d: 8, cam: [330, 360, 340, 238], f: 10.5,
      cap: 'Before anyone steps on it, we test it. Try taking one pier away and watch the gauge.' },
    { t: 'A guide', big: '1 guide', sub: 'who knows where it gives way', d: 6, cam: [130, 300, 420, 294], f: 12,
      cap: 'Someone who has crossed walks ahead of you, and points out the plank that usually gives way.' },
    { t: 'You cross', big: 'You', sub: 'cross it yourself, or with us beside you', d: 6, cam: FULL, f: 32,
      cap: 'Then you cross, on your own or with us beside you. It is the same bridge either way.' },
    { t: 'The blueprint', big: '1 plan', sub: 'that you keep and can use again', d: 7, cam: [260, 10, 480, 336], f: 13.5,
      cap: 'What you keep is the plan: the steps, who does what, and how to check each one. You can use it again.' },
    { t: 'Your move', big: '2 sentences', sub: 'to write today', d: 6, cam: [540, 190, 460, 322], f: 12.5,
      cap: 'Today, write two sentences: the outcome you want, and the first step toward it. That is a real start.' }
  ];
  const STEPS = ['Readiness Decomposition', 'Market and Supply Readiness', 'Project Mapping', 'Continuity and Communications Plans', 'Talent Management', 'Brand and Voice', 'Teaching and Training'];
  const total = SC.reduce((a, s) => a + s.d, 0);
  const sceneStart = i => SC.slice(0, i).reduce((a, s) => a + s.d, 0);

  // callouts: [scene, number, target x, y, label x, y, text, side]  side: s = text starts at the circle, e = text ends at the circle
  const CO = [
    [1, 1, 150, 392, 100, 300, 'You are here', 's'], [1, 2, 938, 330, 960, 190, 'The outcome', 'e'], [1, 3, 500, 640, 500, 330, 'The gap', 's'],
    [2, 1, 292, 373, 400, 250, 'The leap', 's'], [2, 2, 452, 596, 560, 640, 'Where it ends', 's'],
    [3, 1, 312, 398, 250, 300, 'Step 1', 's'], [3, 2, 688, 398, 760, 300, 'Step 7', 's'], [3, 3, 500, 398, 430, 230, 'One pier per step', 's'],
    [4, 1, 400, 474, 350, 330, 'The deck', 's'], [4, 2, 437, 560, 330, 640, 'A pier', 's'], [4, 3, 600, 449, 640, 330, 'The rail', 's'],
    [5, 1, 500, 445, 420, 392, 'Test weight', 's'], [5, 2, 580, 392, 612, 372, 'Gauge', 's'],
    [6, 1, 225, 400, 225, 330, 'Guide', 's'], [6, 2, 150, 400, 150, 330, 'You', 's'], [6, 3, 322, 468, 330, 345, 'Where it usually gives way', 's'],
    [7, 1, 500, 442, 500, 330, 'The same bridge', 's'], [7, 2, 938, 330, 960, 190, 'The outcome', 'e'],
    [8, 1, 380, 268, 380, 305, 'Steps', 's'], [8, 2, 510, 268, 510, 305, 'Roles', 's'], [8, 3, 630, 268, 630, 305, 'Checks', 's'],
    [9, 1, 584, 303, 600, 225, 'The outcome I want', 's'], [9, 2, 740, 345, 790, 225, 'The first step', 's']
  ];

  // ───────── the drawing ─────────
  const X = i => 250 + 62.5 * i;
  let s = '';
  s += `<defs>
    <radialGradient id="lpGlow"><stop offset="0" stop-color="var(--lp-yellow)" stop-opacity=".6"/><stop offset="1" stop-color="var(--lp-yellow)" stop-opacity="0"/></radialGradient>
    <linearGradient id="lpBeam" x1="1" x2="0"><stop offset="0" stop-color="var(--lp-yellow)" stop-opacity=".32"/><stop offset="1" stop-color="var(--lp-yellow)" stop-opacity="0"/></linearGradient>
    <linearGradient id="lpWater" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="var(--lp-w0)"/><stop offset="1" stop-color="var(--lp-w1)"/></linearGradient>
    <clipPath id="lpRiver"><rect x="240" y="585" width="520" height="115"/></clipPath>
    <clipPath id="lpCL"><polygon points="0,470 246,470 250,498 240,534 254,572 242,610 256,650 246,700 0,700"/></clipPath>
    <clipPath id="lpCR"><polygon points="754,470 1000,470 1000,700 754,700 744,650 758,610 746,572 760,534 750,498"/></clipPath>
    <g id="ppl" fill="var(--lp-f1)" stroke-linecap="round" stroke-linejoin="round">
      <rect x="-19" y="-86" width="11" height="30" rx="4"/>
      <path d="M-9 -90 Q-13 -75 -10 -52 L10 -52 Q13 -75 9 -90 Z"/>
      <path d="M-10 -54 H10" fill="none"/>
      <path d="M-9 -52 V-5 H-1 V-52 Z"/><path d="M1 -52 V-5 H9 V-52 Z"/>
      <path d="M-11 -5 V0 H0 V-5 M0 -5 V0 H11 V-5" fill="none"/>
      <path d="M-9 -88 L-15 -62 L-13 -55 M9 -88 L15 -64 L18 -57" fill="none"/>
      <circle cx="-13" cy="-53" r="2.6"/><circle cx="18" cy="-55" r="2.6"/>
      <circle cx="1" cy="-101" r="9"/>
      <path d="M-8 -103 Q-6 -113 3 -111 Q11 -109 10 -101" fill="none"/>
      <path d="M-3 -92 V-90 M5 -92 V-90" fill="none"/>
    </g>
  </defs>`;

  // sky: stars, moon
  let st = '';
  for (let i = 0; i < 70; i++) st += `<circle cx="${f1(rnd() * 1000)}" cy="${f1(rnd() * 330)}" r="${rnd() < .15 ? 1.7 : .9}" opacity="${f1(.3 + rnd() * .6)}"/>`;
  for (let i = 0; i < 9; i++) { const x = f1(rnd() * 1000), y = f1(rnd() * 250); st += `<path d="M${x - 4} ${y}H${x + 4}M${x} ${y - 4}V${y + 4}" stroke-width="1" opacity=".6"/>`; }
  s += `<g fill="var(--lp-ink)" stroke="var(--lp-ink)">${st}</g>`;
  s += `<g fill="none" stroke="var(--lp-ink2)"><circle cx="880" cy="95" r="34"/><path d="M880 61A34 34 0 1 0 880 129A27 34 0 1 1 880 61Z" fill="var(--lp-ink)" fill-opacity=".1" stroke="none"/><circle cx="868" cy="88" r="5"/><circle cx="890" cy="108" r="3.5"/><circle cx="872" cy="116" r="2.5"/></g>`;

  // mountains: two ranges, hatched on the shadow side
  function range(pts, base, stroke, fill, hatch) {
    let d = 'M' + pts.map(p => p.join(' ')).join(' L'), h = '';
    for (let i = 0; i < pts.length - 1; i++) {
      const [px, py] = pts[i], [vx, vy] = pts[i + 1];
      if (vy > py) for (let t = .12; t < .9; t += .13) { const sx = px + (vx - px) * t, sy = py + (vy - py) * t; h += `M${f1(sx)} ${f1(sy)}l${-8} ${20}`; }
    }
    return `<path d="${d} V${base} H0Z" fill="${fill}" stroke="${stroke}"/><path d="${h}" stroke="${stroke}" opacity=".55" fill="none"/>`;
  }
  s += range([[0, 380], [70, 320], [130, 352], [210, 268], [290, 342], [370, 300], [450, 362], [540, 290], [620, 352], [700, 300], [780, 352], [860, 280], [940, 342], [1000, 310]], 700, 'var(--lp-g1)', 'var(--lp-bg)');
  s += range([[0, 430], [60, 392], [140, 420], [230, 380], [330, 424], [410, 396], [500, 430], [590, 392], [680, 426], [770, 394], [850, 428], [930, 396], [1000, 420]], 700, 'var(--lp-g2)', 'var(--lp-bg)');

  // river
  s += `<rect x="238" y="585" width="526" height="115" fill="url(#lpWater)"/>`;
  s += `<g fill="none" stroke="var(--lp-tsoft)" opacity=".25"><path d="M250 548 q30 -8 60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t50 0"/><path d="M262 566 q30 -8 60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0"/></g>`;

  // piers (behind the water lines)
  function pier(i) {
    const x = X(i); let b = '';
    for (let y = 494, r = 0; y < 640; y += 12, r++) {
      const k = (y - 482) / 168, xl = x - 12 - 5 * k, xr = x + 12 + 5 * k, off = r % 2 ? 6 : 0;
      b += `M${f1(xl)} ${y}H${f1(xr)}`;
      for (let jx = xl + off + 8; jx < xr - 3; jx += 12) b += `M${f1(jx)} ${y}V${y + 12}`;
    }
    return `<g class="pier" id="pr${i}" data-i="${i}" data-s="3-9" style="--d:${f1((i - 1) * .14)}s">
      <path d="M${x - 12} 482L${x - 17} 650H${x + 17}L${x + 12} 482Z" fill="var(--lp-f1)" stroke="var(--lp-ink2)"/>
      <path d="${b}" fill="none" stroke="var(--lp-g2)" opacity=".7"/>
      <rect x="${x - 16}" y="478" width="32" height="7" fill="var(--lp-f2)" stroke="var(--lp-ink2)"/>
    </g>`;
  }
  for (let i = 1; i <= 7; i++) s += pier(i);

  // water lines in front of the piers
  let w = '';
  for (let r = 0; r < 8; r++) { const y = 598 + r * 12; w += `<path d="M${200 - (r % 2) * 20} ${y}` + ' q20 -6 40 0 t40 0'.repeat(1) + ' t40 0'.repeat(15) + `" opacity="${f1(.75 - r * .07)}"/>`; }
  s += `<g clip-path="url(#lpRiver)"><g class="flow" fill="none" stroke="var(--lp-teal)" stroke-width="1.3">${w}</g></g>`;
  s += `<g fill="none" stroke="var(--lp-tsoft)" opacity=".35"><path d="M300 640h18M520 668h26M650 622h20M410 690h16"/></g>`;

  // cliffs
  function cliff(poly, clip, side) {
    let str = '', hat = '';
    for (let y = 500; y < 700; y += 26) str += `<path d="M${side ? 740 : 0} ${y} Q${side ? 800 : 60} ${y - 6} ${side ? 870 : 130} ${y + 2} T${side ? 1000 : 260} ${y}" fill="none" stroke="var(--lp-g1)" opacity=".6"/>`;
    for (let i = 0; i < 24; i++) { const y = 480 + i * 9, x = side ? 756 + rnd() * 30 : 214 + rnd() * 30; hat += `M${f1(x)} ${y}l12 8`; }
    let g = '';
    const lo = side ? 758 : 0, hi = side ? 1000 : 246;
    for (let x = lo; x < hi; x += 9) g += `M${x} 470l-2 -7M${x + 3} 470l1 -9M${x + 6} 470l2 -6`;
    return `<polygon points="${poly}" fill="var(--lp-f1)" stroke="var(--lp-ink2)"/><g clip-path="url(#${clip})">${str}</g><path d="${hat}" stroke="var(--lp-g2)" fill="none"/><path d="${g}" stroke="var(--lp-g3)" fill="none"/>`;
  }
  s += cliff('0,470 246,470 250,498 240,534 254,572 242,610 256,650 246,700 0,700', 'lpCL', 0);
  s += cliff('754,470 1000,470 1000,700 754,700 744,650 758,610 746,572 760,534 750,498', 'lpCR', 1);
  s += `<g fill="none" stroke="var(--lp-g2)"><ellipse cx="236" cy="694" rx="22" ry="8"/><ellipse cx="770" cy="696" rx="26" ry="9"/><ellipse cx="755" cy="684" rx="12" ry="5"/></g>`;

  // left shore: a hut, smoke, two pines
  function pine(x, h) { let t = `<path d="M${x} 470V${470 - h}" stroke="var(--lp-g3)"/>`; for (let k = 0; k < 3; k++) { const y = 470 - h * .18 - k * h * .24, wd = 20 - k * 4; t += `<path d="M${x - wd} ${f1(y)}L${x} ${f1(y - h * .34)}L${x + wd} ${f1(y)}Z" fill="var(--lp-bg)"/>`; } return t; }
  s += `<g fill="none" stroke="var(--lp-ink2)">
    <path d="M18 424H98V470H18Z" fill="var(--lp-f1)"/><path d="M10 424L58 386L106 424Z" fill="var(--lp-f1)"/>
    <path d="M84 396V380H94V402" fill="var(--lp-f1)"/>
    <rect x="30" y="436" width="18" height="16" fill="var(--lp-yellow)" fill-opacity=".85" stroke="var(--lp-ink2)"/><path d="M39 436V452M30 444H48"/>
    <rect x="66" y="444" width="16" height="26" fill="var(--lp-f1)"/><circle cx="79" cy="458" r="1.2" fill="var(--lp-ink2)"/>
    <path d="M18 440H98M18 456H98" opacity=".25"/>
  </g>
  <g class="smoke" fill="none" stroke="var(--lp-g3)"><path d="M89 372q-8 -12 2 -24t-2 -24" opacity=".7"/><path d="M95 366q8 -12 -2 -24t6 -22" opacity=".45"/></g>
  <g fill="none" stroke="var(--lp-g3)">${pine(118, 64)}${pine(134, 48)}</g>
  <path d="M184 470V438M176 446H206L212 452L206 458H176Z" fill="var(--lp-f1)" stroke="var(--lp-g3)"/>`;

  // right shore: a house, the lighthouse, its beam
  s += `<polygon class="beam" points="938,292 560,232 560,352" fill="url(#lpBeam)"/>
  <g fill="none" stroke="var(--lp-ink2)">
    <path d="M842 436H898V470H842Z" fill="var(--lp-f1)"/><path d="M836 436L870 408L904 436Z" fill="var(--lp-f1)"/>
    <rect x="852" y="446" width="14" height="12" fill="var(--lp-yellow)" fill-opacity=".85"/><rect x="878" y="450" width="12" height="20" fill="var(--lp-f1)"/>
    <path d="M918 470L928 304H948L958 470Z" fill="var(--lp-f1)"/>
    <path d="M921 430H955M923 390H953M925 350H951M927 318H949" opacity=".7"/>
    <rect x="930" y="372" width="10" height="14" fill="var(--lp-yellow)" fill-opacity=".7"/>
    <path d="M922 304H954V296H922Z" fill="var(--lp-f1)"/>
    <rect x="928" y="276" width="20" height="20" fill="var(--lp-yellow)" fill-opacity=".9"/><path d="M924 276L938 262L952 276Z" fill="var(--lp-f1)"/><path d="M938 262V250"/>
  </g>
  <circle class="lamp" cx="938" cy="286" r="46" fill="url(#lpGlow)"/>`;
  s += `<g fill="none" stroke="var(--lp-g3)">${pine(976, 70)}${pine(990, 52)}</g>`;

  // the deck: eight spans, arches under each, rails on top
  function span(k) {
    const x0 = 250 + 62.5 * k, x1 = x0 + 62.5, m = (x0 + x1) / 2;
    let p = '';
    for (let j = 0; j <= 4; j++) p += `M${f1(x0 + j * 15.625)} 470V442`;
    if (k === 7) p += `M${x1} 470V442`;
    let jn = ''; for (let j = 1; j < 6; j++) jn += `M${f1(x0 + j * 10.4)} 470V480`;
    return `<g class="span" id="sp${k}" data-s="4-9" style="--d:${f1(k * .16)}s">
      <path d="M${x0} 480Q${m} 524 ${x1} 480" fill="none" stroke="var(--lp-g3)"/>
      <path d="M${x0} 470H${x1}V480H${x0}Z" fill="var(--lp-f2)" stroke="var(--lp-ink2)"/>
      <path d="${jn}" stroke="var(--lp-g1)" fill="none"/>
      <path d="${p}M${x0} 442H${x1}M${x0} 456H${x1}" fill="none" stroke="var(--lp-ink2)"/>
      ${k % 2 === 0 ? `<circle cx="${x0}" cy="438" r="2.6" fill="var(--lp-yellow)" stroke="none"/>` : ''}
    </g>`;
  }
  for (let k = 0; k < 8; k++) s += span(k);

  // numbers over the piers (scenes 3 and 4)
  let nm = '';
  for (let i = 1; i <= 7; i++) { const x = X(i); nm += `<g class="num" data-i="${i}"><path d="M${x} 431V477" stroke="var(--lp-g2)" stroke-dasharray="2 4" fill="none"/><circle cx="${x}" cy="418" r="13" fill="var(--lp-bg)" stroke="var(--lp-ink)"/><text x="${x}" y="424" text-anchor="middle" font-size="16" font-weight="700" fill="var(--lp-ink)" stroke="none">${i}</text></g>`; }
  s += `<g data-s="3-4" style="--d:.6s">${nm}</g>`;

  // scene 1: question marks over the gap
  s += `<g data-s="1-1" font-size="46" font-weight="700" fill="var(--lp-yt)" stroke="none" text-anchor="middle"><text class="qm" x="400" y="420">?</text><text class="qm" x="520" y="380" style="animation-delay:-1.2s">?</text><text class="qm" x="610" y="440" style="animation-delay:-2.1s">?</text><text class="qm" x="470" y="500" style="animation-delay:-3s">?</text></g>`;

  // scene 2: the leap, drawn as three ghosts, and the splash
  s += `<g data-s="2-2">
    <path d="M170 440Q330 250 452 590" fill="none" stroke="var(--lp-teal)" stroke-dasharray="6 7" stroke-width="2"/>
    <path d="M440 572L452 592L462 570" fill="none" stroke="var(--lp-teal)" stroke-width="2"/>
    <g class="ghost" stroke="var(--lp-teal)"><use href="#ppl" transform="translate(206 470) scale(.8)"/><use href="#ppl" transform="translate(318 392) rotate(38) scale(.8)"/><use href="#ppl" transform="translate(446 520) rotate(118) scale(.8)"/></g>
    <g fill="none" stroke="var(--lp-tsoft)"><ellipse cx="456" cy="598" rx="14" ry="4"/><ellipse cx="456" cy="598" rx="30" ry="9" opacity=".7"/><ellipse cx="456" cy="598" rx="50" ry="14" opacity=".4"/><path d="M440 588l-6 -16M456 584v-20M470 588l6 -14M448 586l-9 -9M464 586l8 -9"/></g>
  </g>`;

  // scene 5: the test: a cart with weights, a gauge on a post
  s += `<g data-s="5-5"><g id="cart" fill="var(--lp-f1)" stroke="var(--lp-ink2)">
      <rect x="484" y="448" width="32" height="14" rx="2"/><circle cx="491" cy="466" r="4"/><circle cx="509" cy="466" r="4"/>
      <rect x="490" y="438" width="20" height="10"/><rect x="494" y="430" width="12" height="8"/><path d="M500 430V424M496 424H504" fill="none"/>
      <path d="M516 452H530" fill="none"/>
    </g>
    <g fill="var(--lp-f1)" stroke="var(--lp-ink2)"><path d="M580 470V420" fill="none"/><path d="M572 470H588" fill="none"/><circle cx="580" cy="396" r="24"/><circle cx="580" cy="396" r="19" fill="none" opacity=".5"/>
      <path d="M562 408A22 22 0 0 1 598 408" fill="none" stroke="var(--lp-teal)" stroke-width="3" opacity=".9"/>
      <path id="redarc" d="M586 417A22 22 0 0 0 598 408" fill="none" stroke="var(--lp-coral)" stroke-width="4" opacity="0" style="transition:opacity .6s"/>
      <path d="M580 378V382M564 386L566 389M596 386L594 389M559 396H563M597 396H601" fill="none"/>
      <g id="needle" style="transform-origin:580px 396px"><path d="M580 396L580 380" stroke="var(--lp-yt)" stroke-width="2" fill="none"/><circle cx="580" cy="396" r="2.5" fill="var(--lp-yt)" stroke="none"/></g>
    </g>
    <g id="crack" opacity="0" fill="none" stroke="var(--lp-coral)" stroke-width="2"><path d="M494 470l4 6l-5 5l5 6M506 470l-4 7l5 5"/><path d="M486 456l28 28M514 456l-28 28" opacity=".0"/></g>
  </g>`;

  // scene 6: the weak plank
  s += `<g data-s="6-6" fill="none"><circle cx="322" cy="470" r="17" stroke="var(--lp-coral)" stroke-dasharray="4 4" stroke-width="2"/><path d="M312 462l20 16M332 462l-20 16" stroke="var(--lp-coral)" stroke-width="2"/><path d="M316 470l4 -4l3 6l4 -6l3 4" stroke="var(--lp-ink2)" opacity=".0"/></g>`;

  // scene 8: the blueprint sheet
  let grid = '';
  for (let x = 320; x <= 680; x += 20) grid += `M${x} 30V280`;
  for (let y = 30; y <= 280; y += 20) grid += `M310 ${y}H690`;
  let bp = '';
  for (let i = 1; i <= 7; i++) { const x = 330 + 340 * i / 8; bp += `<path d="M${x} 160V190"/><circle cx="${x}" cy="203" r="0" /><text x="${x}" y="150" text-anchor="middle" font-size="10" fill="var(--lp-tsoft)" stroke="none">${i}</text>`; }
  let arcs = ''; for (let i = 0; i < 8; i++) { const a = 330 + 340 * i / 8, b = 330 + 340 * (i + 1) / 8; arcs += `M${a} 160Q${(a + b) / 2} 178 ${b} 160`; }
  s += `<g data-s="8-8"><rect x="300" y="20" width="400" height="270" fill="var(--lp-card)" stroke="var(--lp-teal)"/>
    <path d="${grid}" stroke="var(--lp-teal)" opacity=".14" fill="none"/>
    <rect x="310" y="30" width="380" height="250" fill="none" stroke="var(--lp-teal)" opacity=".5"/>
    <text x="324" y="56" font-size="13" letter-spacing="2" fill="var(--lp-tsoft)" stroke="none">PLAN · THE CROSSING</text>
    <path d="M330 90H670M330 160H670" stroke="var(--lp-tsoft)" fill="none" opacity=".35" stroke-dasharray="3 3"/>
    <g fill="none" stroke="var(--lp-ink2)">${bp}<path d="${arcs}"/></g>
    <path d="M330 78V90M670 78V90M330 84H670" stroke="var(--lp-tsoft)" fill="none"/><text x="500" y="76" text-anchor="middle" font-size="11" fill="var(--lp-tsoft)" stroke="none">STEPS 1 TO 7</text>
    <g fill="none" stroke="var(--lp-teal)">
      <rect x="320" y="212" width="120" height="58"/><rect x="450" y="212" width="120" height="58"/><rect x="580" y="212" width="100" height="58"/>
    </g>
    <g font-size="11" fill="var(--lp-tsoft)" stroke="none" letter-spacing="1.5"><text x="328" y="228">STEPS</text><text x="458" y="228">ROLES</text><text x="588" y="228">CHECKS</text></g>
    <g stroke="var(--lp-ink2)" fill="none" opacity=".8"><path d="M328 240H420M328 250H410M328 260H416"/><path d="M466 240H500M466 250H494M466 260H504"/><circle cx="530" cy="240" r="4"/><circle cx="548" cy="240" r="4"/><circle cx="530" cy="256" r="4"/><circle cx="548" cy="256" r="4"/>
      <rect x="588" y="236" width="8" height="8"/><rect x="588" y="248" width="8" height="8"/><rect x="588" y="260" width="8" height="8"/><path d="M590 240l2 3l4 -6M590 252l2 3l4 -6" stroke="var(--lp-teal)"/><path d="M604 240H664M604 252H656M604 264H660"/></g>
  </g>`;

  // scene 9: the notebook with two lines
  s += `<g data-s="9-9"><rect x="560" y="270" width="320" height="140" rx="6" fill="var(--lp-f2)" stroke="var(--lp-ink2)"/>
    <path d="M580 300H870M580 342H870M580 384H870" stroke="var(--lp-teal)" opacity=".28" fill="none"/>
    <g fill="var(--lp-bg)" stroke="var(--lp-ink2)">${[284, 308, 332, 356, 380, 396].map(y => `<circle cx="570" cy="${y}" r="3"/>`).join('')}</g>
    <g font-size="19" fill="var(--lp-ink)" stroke="none" font-weight="600"><text x="588" y="335">1. The outcome I want.</text><text x="588" y="377">2. The first step.</text></g>
    <rect class="caret" x="728" y="362" width="2" height="18" fill="var(--lp-teal)" stroke="none"/>
    <path d="M846 396L872 340L878 343L852 399Z" fill="var(--lp-f1)" stroke="var(--lp-teal)"/>
  </g>`;

  // people: you (teal), the guide (white) with a lantern
  s += `<g id="you" class="fig"><g class="bob"><g stroke="var(--lp-teal)" stroke-width="1.6"><use href="#ppl" transform="scale(.8)"/></g></g></g>`;
  s += `<g id="guide" class="fig"><g class="bob"><g stroke="var(--lp-ink)" stroke-width="1.6"><use href="#ppl" transform="scale(.8)"/></g>
      <circle class="lamp" cx="26" cy="-44" r="62" fill="url(#lpGlow)"/>
      <g fill="var(--lp-yellow)" stroke="var(--lp-ink)"><rect x="21" y="-52" width="10" height="14" rx="2"/></g><path d="M23 -52Q26 -58 29 -52" fill="none" stroke="var(--lp-ink)"/></g></g>`;

  // callouts
  const byScene = {};
  CO.forEach(c => (byScene[c[0]] = byScene[c[0]] || []).push(c));
  Object.keys(byScene).forEach(n => {
    const f = SC[n - 1].f, r = f1(f * .62);
    let g = `<g class="lpco" data-s="${n}-${n}" style="--d:.5s" font-size="${f}" font-weight="600">`;
    byScene[n].forEach(c => {
      const [, num, tx, ty, lx, ly, text, side] = c, first = num === 1;
      const tx0 = side === 'e' ? lx + r : lx - r;
      g += `<g><path d="M${tx} ${ty}L${lx} ${ly}" stroke="var(--lp-ink)" stroke-width="1" fill="none" opacity=".8"/><circle cx="${tx}" cy="${ty}" r="${f1(f * .1)}" fill="var(--lp-ink)" stroke="none"/>
        <circle cx="${lx}" cy="${ly}" r="${r}" fill="${first ? 'var(--lp-teal)' : 'var(--lp-bg)'}" stroke="${first ? 'var(--lp-teal)' : 'var(--lp-ink)'}"/>
        <text x="${lx}" y="${f1(ly + f * .3)}" text-anchor="middle" fill="${first ? 'var(--lp-on)' : 'var(--lp-ink)'}" stroke="none" font-size="${f1(f * .8)}" font-weight="700">${num}</text>
        <text x="${f1(tx0)}" y="${f1(ly + r + f * 1.05)}" text-anchor="${side === 'e' ? 'end' : 'start'}" fill="var(--lp-ink)" stroke="none">${text}</text></g>`;
    });
    s += g + '</g>';
  });

  const svg = $('#lp-svg');
  svg.innerHTML = s;
  const you = $('#you', svg), guide = $('#guide', svg), needle = $('#needle', svg), cart = $('#cart', svg), crack = $('#crack', svg);

  // ───────── the player ─────────
  const cap = $('#lp-cap'), bar = $('#lp-bar'), tm = $('#lp-time'), playBtn = $('#lp-play');
  const big = $('#lp-big'), sub = $('#lp-sub'), title = $('#lp-title'), pick = $('#lp-pick'), brk = $('#lp-break'), act = $('#lp-act');
  bar.innerHTML = SC.map((x, i) => `<button type="button" aria-label="Go to scene ${i + 1}: ${x.t}"><i></i></button>`).join('');
  pick.innerHTML = '<span>Tap a pier</span>' + STEPS.map((n, i) => `<button type="button" class="lp-btn" data-p="${i + 1}" aria-label="Step ${i + 1}: ${n}" aria-pressed="false">${i + 1}</button>`).join('');
  let cur = 0, playing = false, timer = null, vb = FULL.slice(), raf = 0, sel = 0, broke = false;

  function place(el, x, y, sc) { el.style.transform = `translate(${x}px,${y}px)`; }
  function people(n) {
    // you: on the left shore until the crossing, then across to the right shore
    place(you, n >= 7 ? 800 : 150, 470);
    you.classList.toggle('walk', n === 7);
    you.style.transitionDuration = n === 7 ? '5s' : '1.2s';
    // the guide: appears in scene 6, walks ahead in 7, waits on the far shore
    guide.style.opacity = n >= 6 ? 1 : 0;
    place(guide, n >= 7 ? 745 : 225, 470);
    guide.classList.toggle('walk', n === 7);
    guide.style.transitionDuration = n === 7 ? '3.6s' : '.01s';
  }
  function camTo(to) {
    cancelAnimationFrame(raf);
    const set = v => svg.setAttribute('viewBox', v.map(f1).join(' '));
    if (reduce) { vb = to.slice(); set(vb); return; }
    const from = vb.slice(), t0 = performance.now(), D = 1100;
    const step = now => {
      let k = Math.min(1, (now - t0) / D); k = k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
      vb = from.map((v, j) => v + (to[j] - v) * k); set(vb);
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    setTimeout(() => { vb = to.slice(); set(vb); }, D + 80);
  }
  function setSel(n) {
    sel = n;
    $$('.pier', svg).forEach(p => p.classList.toggle('sel', +p.dataset.i === n));
    $$('.num', svg).forEach(p => p.classList.toggle('sel', +p.dataset.i === n));
    $$('button', pick).filter(b => b.dataset.p).forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.p === n)));
  }
  function setBroke(v) {
    broke = v; svg.classList.toggle('broke', v);
    needle.style.transform = `rotate(${v ? 62 : -48}deg)`;
    crack.setAttribute('opacity', v ? 1 : 0); $('#redarc', svg).setAttribute('opacity', v ? 1 : 0);
    cart.style.transform = v ? 'translateY(7px)' : '';
    brk.textContent = v ? 'Rebuild it' : 'Break it: remove step 4';
    brk.setAttribute('aria-pressed', String(v));
    if (cur === 4) cap.innerHTML = `<small>Scene 5 of ${SC.length} · ${SC[4].t}</small>` + (v ? 'Take out one pier and the whole span sags, and the gauge goes red. That is why the steps go in order, and why we check each one.' : SC[4].cap);
  }
  function show(i) {
    cur = Math.max(0, Math.min(SC.length - 1, i));
    const n = cur + 1, sc = SC[cur];
    if (!(n === 3 || n === 4)) setSel(0);
    if (n !== 5 && broke) setBroke(false);
    cap.innerHTML = `<small>Scene ${n} of ${SC.length} · ${sc.t}</small>${sc.cap}`;
    title.textContent = sc.t; big.textContent = sc.big; sub.textContent = sc.sub;
    $('.lp-head', lp).classList.remove('swap'); void $('.lp-head', lp).offsetWidth; $('.lp-head', lp).classList.add('swap');
    svg.setAttribute('aria-label', 'Drawing for this scene: ' + sc.cap);
    $$('[data-s]', svg).forEach(el => { const [a, b] = el.dataset.s.split('-').map(Number); el.classList.toggle('on', n >= a && n <= b); });
    pick.hidden = !(n === 3 || n === 4); brk.hidden = n !== 5; act.hidden = pick.hidden && brk.hidden;
    $$('button', bar).forEach((b, k) => { b.classList.toggle('done', k < cur); b.classList.toggle('cur', k === cur); const bi = $('i', b); bi.style.transition = 'none'; bi.style.width = k < cur ? '100%' : '0'; });
    if (playing) { const bi = $('i', $$('button', bar)[cur]); void bi.offsetWidth; bi.style.transition = `width ${sc.d}s linear`; bi.style.width = '100%'; }
    else $('i', $$('button', bar)[cur]).style.width = '38%';
    people(n); camTo(sc.cam);
    tm.textContent = `${Math.round(sceneStart(cur))}s / ${total}s`;
  }
  function stop() { playing = false; clearTimeout(timer); playBtn.textContent = 'Play'; playBtn.setAttribute('aria-label', 'Play the lesson'); const bi = $('i', $$('button', bar)[cur]); bi.style.transition = 'none'; bi.style.width = '38%'; }
  function next() {
    if (!playing) return;
    if (cur >= SC.length - 1) { stop(); playBtn.textContent = 'Replay'; $('i', $$('button', bar)[cur]).style.width = '100%'; return; }
    show(cur + 1); timer = setTimeout(next, SC[cur].d * 1000);
  }
  function play() {
    if (cur >= SC.length - 1 && !playing) show(0);
    playing = true; playBtn.textContent = 'Pause'; playBtn.setAttribute('aria-label', 'Pause the lesson');
    const bi = $('i', $$('button', bar)[cur]); bi.style.transition = 'none'; bi.style.width = '0'; void bi.offsetWidth; bi.style.transition = `width ${SC[cur].d}s linear`; bi.style.width = '100%';
    clearTimeout(timer); timer = setTimeout(next, SC[cur].d * 1000);
  }
  playBtn.addEventListener('click', () => playing ? stop() : play());
  $('#lp-back').addEventListener('click', () => { const was = playing; stop(); show(cur - 1); if (was) play(); });
  $('#lp-next').addEventListener('click', () => { const was = playing; stop(); show(cur + 1); if (was) play(); });
  $$('button', bar).forEach((b, i) => b.addEventListener('click', () => { const was = playing; stop(); show(i); if (was) play(); }));
  pick.addEventListener('click', e => {
    const b = e.target.closest('[data-p]'); if (!b) return;
    stop(); const n = +b.dataset.p; setSel(n === sel ? 0 : n);
    sub.textContent = sel ? `Step ${sel} · ${STEPS[sel - 1]}` : SC[cur].sub;
  });
  brk.addEventListener('click', () => { stop(); setBroke(!broke); });
  lp.addEventListener('keydown', e => {
    if (e.target.closest('input,select,textarea')) return;
    if (e.key === 'ArrowLeft') { e.preventDefault(); $('#lp-back').click(); }
    if (e.key === 'ArrowRight') { e.preventDefault(); $('#lp-next').click(); }
  });
  setBroke(false); show(0);
})();
