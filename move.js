// ── "How a move gets done": the cycle dial (draft 5 Dec 2026) ─────────────────
// Land of Geb plans the move (the mind); Bixxville posts it, members claim it, it is
// awarded, checked and paid (the work); then the cycle comes round again.
// Turn it: drag round it (mouse), swipe across it (touch), scroll over it, use the
// arrow keys, or tap a stop. Buttons with data-mv-go="n" anywhere on the page turn it too.
// Facts follow the OS: 0019 work auction (members claim, one is awarded, rates are
// not bid on), 0020 (a step shows what it pays before anyone claims), escrow and the
// 28-day sealed cycle. The example is made up.
(() => {
  const host = document.querySelector('[data-mv]');
  if (!host) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const STOPS = [
    { name: 'Plan', who: 'Land of Geb', goal: 'Scalable', status: 'Planned',
      facts: [['Planned by', 'Land of Geb'], ['Size', '6 hours'], ['Window', '1 week']],
      body: '<b>The mind.</b> We read the business three ways: <b>psychology</b>, how its people decide and where they break under pressure; <b>data</b>, the tasks, hours and numbers; and <b>time</b>, the window you have. Then we plan the move and size it in hours. The same method works for a one-person shop or a large job.' },
    { name: 'Post', who: 'Bixxville', goal: 'Open to all', status: 'Open for claims · closes in 2 days',
      facts: [['Level', 'Wrangler'], ['Hours', '6'], ['Pay', 'Fixed, shown first']],
      body: '<b>The work.</b> The move goes on the Bixxville work auction as a step: what done means, the hours, the level it needs, and what it pays. The pay is fixed by the step’s level and shown before anyone claims. Nobody bids it down.',
      list: [['Done means', 'The steps are written, and a second person can take an order with them']] },
    { name: 'Claim', who: 'Members', goal: 'Accessible', status: '3 claims in',
      facts: [['Level', 'Wrangler'], ['Hours', '6'], ['Claims', '3']],
      body: 'Any member whose record reaches the step’s level can put in a claim: a short note and the day they can start. The match is on the record, not on who you know.',
      list: [['Member A · Wrangler', 'Can start Monday'], ['Member B · Architect', 'Can start Tuesday'], ['Member C · Wrangler', 'Can start Monday']] },
    { name: 'Award', who: 'Bixxville', goal: 'Fair', status: 'Awarded',
      facts: [['Level', 'Wrangler'], ['Hours', '6'], ['Awarded to', 'Member A']],
      body: 'The claims are compared side by side: level, record, and how much work each person already holds. One claim is awarded the step and the others are declined. Declining costs nobody anything.',
      list: [['Member A · Wrangler', 'Awarded', 'win'], ['Member B · Architect', 'Declined', 'out'], ['Member C · Wrangler', 'Declined', 'out']] },
    { name: 'Verify', who: 'Bixxville', goal: 'Verifiable', status: 'Checked: done',
      facts: [['Result', 'Done'], ['Checked by', 'Someone else'], ['Partial credit', 'None']],
      body: 'The work is checked against what “done” meant before it started, by someone other than the person who did it. Done or not done: no partial credit.',
      list: [['Order steps written', 'Done', 'win'], ['A second person took an order with them', 'Done', 'win'], ['Checked by someone else', 'Verified', 'win']] },
    { name: 'Pay', who: 'Bixxville', goal: 'Verifiable', status: 'Paid · signed',
      facts: [['Paid to', 'Member A'], ['When', 'On verification'], ['Record', 'Signed']],
      body: 'Once the step is verified, the money set aside for it before the work began is released, and the step is signed into the record. Each 28-day cycle is sealed at its end, so the record cannot be quietly edited. Then the next move.',
      list: [['Money set aside', 'Before work began'], ['Released', 'On verification'], ['Signed into the record', 'Same day'], ['Cycle sealed', 'Day 28']] },
  ];
  const N = STOPS.length, STEP = 360 / N, esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const TASK = 'Write the order steps down', SUB = 'A catering business · fix 1 from its report';

  host.innerHTML = `
    <div>
      <div class="mv-dial" tabindex="0" role="slider" aria-label="Turn through how a move gets done" aria-valuemin="1" aria-valuemax="${N}" aria-valuenow="1">
        <svg viewBox="0 0 400 400" aria-hidden="true">
          <defs><linearGradient id="mvNeon" gradientUnits="userSpaceOnUse" x1="40" y1="0" x2="360" y2="400"><stop offset="0" stop-color="#F3E516"/><stop offset=".5" stop-color="#E86553"/><stop offset="1" stop-color="#2A878F"/></linearGradient></defs>
          <circle class="mv-ring" cx="200" cy="200" r="184"/>
          <circle class="mv-ring2" cx="200" cy="200" r="160"/>
          <g class="mv-ticks"></g>
          <circle class="mv-arc" cx="200" cy="200" r="194" transform="rotate(-90 200 200)"/>
          <path class="mv-pointer" d="M200 30 l-7 -12 h14 z"/>
        </svg>
        <div class="mv-labs"></div>
        <div class="mv-mid"><b>01</b><strong></strong><em></em></div>
        <div class="mv-hint">Turn the dial</div>
      </div>
      <div class="mv-ctl">
        <button type="button" data-a="prev" aria-label="Back one stop">←</button>
        <span class="mv-count">1 of ${N}</span>
        <button type="button" data-a="next" aria-label="Forward one stop">→</button>
        <button type="button" data-a="play">Play</button>
      </div>
    </div>
    <div class="mv-card" aria-live="polite"></div>`;

  const dial = host.querySelector('.mv-dial'), ticksG = host.querySelector('.mv-ticks'), labs = host.querySelector('.mv-labs');
  const mid = host.querySelector('.mv-mid'), card = host.querySelector('.mv-card'), arc = host.querySelector('.mv-arc');
  const count = host.querySelector('.mv-count'), playBtn = host.querySelector('[data-a="play"]');
  const CIRC = 2 * Math.PI * 194;
  arc.style.strokeDasharray = CIRC;

  let t = '';
  for (let a = 0; a < 360; a += 6) {
    const big = a % STEP === 0, r1 = 160, r2 = big ? 184 : 172, rad = a * Math.PI / 180;
    t += `<line class="mv-tick${big ? ' big' : ''}" x1="${200 + r1 * Math.cos(rad)}" y1="${200 + r1 * Math.sin(rad)}" x2="${200 + r2 * Math.cos(rad)}" y2="${200 + r2 * Math.sin(rad)}"/>`;
  }
  ticksG.innerHTML = t;
  labs.innerHTML = STOPS.map((s, i) => `<button type="button" class="mv-lab" data-i="${i}"><i>0${i + 1}</i>${esc(s.name)}</button>`).join('');
  const labEls = [...labs.children];

  const mod = (n, m) => ((n % m) + m) % m;
  let pos = 0, target = 0, shown = -1, raf = 0;

  const place = () => {
    ticksG.setAttribute('transform', `rotate(${-pos * STEP + 90 - 90} 200 200)`);
    labEls.forEach((el, i) => {
      const a = (-90 + (i - pos) * STEP) * Math.PI / 180, r = 0.335;   // fraction of the dial's width
      el.style.left = `${50 + r * 100 * Math.cos(a)}%`;
      el.style.top = `${50 + r * 100 * Math.sin(a)}%`;
    });
    const i = mod(Math.round(pos), N);
    if (i !== shown) show(i);
  };

  const show = i => {
    shown = i;
    const s = STOPS[i];
    labEls.forEach((el, k) => el.classList.toggle('on', k === i));
    mid.innerHTML = `<b>0${i + 1}</b><strong>${esc(s.name)}</strong><em>${esc(s.who)}</em>`;
    count.textContent = `${i + 1} of ${N}`;
    dial.setAttribute('aria-valuenow', i + 1);
    dial.setAttribute('aria-valuetext', `${i + 1}, ${s.name}, ${s.who}`);
    arc.style.strokeDashoffset = CIRC * (1 - (i + 1) / N);
    card.style.setProperty('--mv-p', (i + 1) / N);
    card.innerHTML = `
      <div class="mv-top"><span>Step ${i + 1} · ${esc(s.name)} · ${esc(s.who)}</span><span class="mv-status">${esc(s.status)}</span></div>
      <h3 class="mv-task">${TASK}</h3>
      <div class="mv-sub">${SUB}</div>
      <div class="mv-facts">${s.facts.map(([k, v]) => `<div><small>${esc(k)}</small><b>${esc(v)}</b></div>`).join('')}</div>
      <p class="mv-body">${s.body}</p>
      ${s.list ? `<ul class="mv-list">${s.list.map(([a, b, c]) => `<li class="${c || ''}">${esc(a)}<span>${esc(b)}</span></li>`).join('')}</ul>` : ''}
      <p class="mv-made">A made-up example, to show the shape. Members see the real pay for a step in the OS before they claim it.</p>`;
    document.querySelectorAll('[data-mv-go]').forEach(b => b.classList.toggle('on', +b.dataset.mvGo === i));
  };

  const animate = () => {
    cancelAnimationFrame(raf);
    const stepF = () => {
      const d = target - pos;
      if (Math.abs(d) < 0.002 || reduce) { pos = target; place(); return; }
      pos += d * 0.16; place(); raf = requestAnimationFrame(stepF);
    };
    raf = requestAnimationFrame(stepF);
  };
  const goTo = i => {                       // the nearest way round
    let d = mod(i - Math.round(target), N); if (d > N / 2) d -= N;
    target = Math.round(target) + d; animate();
  };
  const nudge = d => { target = Math.round(target) + d; animate(); };

  // autoplay, stopped by any touch of the controls
  let timer = 0;
  const stop = () => { if (timer) { clearInterval(timer); timer = 0; playBtn.textContent = 'Play'; } };
  playBtn.addEventListener('click', () => {
    if (timer) return stop();
    playBtn.textContent = 'Pause'; nudge(1);
    timer = setInterval(() => nudge(1), 3400);
  });
  host.querySelector('[data-a="prev"]').addEventListener('click', () => { stop(); nudge(-1); });
  host.querySelector('[data-a="next"]').addEventListener('click', () => { stop(); nudge(1); });
  labEls.forEach(el => el.addEventListener('click', e => { if (moved) { e.preventDefault(); return; } stop(); goTo(+el.dataset.i); }));
  document.querySelectorAll('[data-mv-go]').forEach(b => b.addEventListener('click', () => { stop(); goTo(+b.dataset.mvGo);
    const r = host.getBoundingClientRect(); if (r.top < 0 || r.bottom > innerHeight) host.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' }); }));

  dial.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); stop(); nudge(1); }
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); stop(); nudge(-1); }
    else if (e.key === 'Home') { e.preventDefault(); stop(); goTo(0); }
    else if (e.key === 'End') { e.preventDefault(); stop(); goTo(N - 1); }
  });

  // drag: round the dial with a mouse, across it with a finger (so the page still scrolls up and down)
  let dragging = false, moved = false, lastA = 0, startX = 0, startY = 0, startPos = 0, touch = false;
  const angleAt = (x, y) => { const r = dial.getBoundingClientRect(); return Math.atan2(y - r.top - r.height / 2, x - r.left - r.width / 2) * 180 / Math.PI; };
  dial.addEventListener('pointerdown', e => {
    if (e.button && e.button !== 0) return;
    stop(); dragging = true; moved = false; touch = e.pointerType === 'touch';
    startX = e.clientX; startY = e.clientY; startPos = pos; lastA = angleAt(e.clientX, e.clientY);
    cancelAnimationFrame(raf);
  });
  addEventListener('pointermove', e => {
    if (!dragging) return;
    const dx = e.clientX - startX, dy = e.clientY - startY;
    if (!moved && Math.hypot(dx, dy) > 5) { moved = true; dial.classList.add('dragging'); try { dial.setPointerCapture(e.pointerId); } catch (_) {} }
    if (!moved) return;
    if (touch) { pos = startPos - dx / 70; }
    else { const a = angleAt(e.clientX, e.clientY); let d = a - lastA; if (d > 180) d -= 360; if (d < -180) d += 360; lastA = a; pos -= d / STEP; }
    target = pos; place();
  });
  const end = () => { if (!dragging) return; dragging = false; dial.classList.remove('dragging'); if (moved) { target = Math.round(pos); animate(); setTimeout(() => { moved = false; }, 0); } };
  addEventListener('pointerup', end); addEventListener('pointercancel', end);

  // scroll over it to turn it
  let acc = 0, wt = 0;
  dial.addEventListener('wheel', e => {
    e.preventDefault(); stop();
    acc += (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY);
    pos = target + acc / 260; place();
    clearTimeout(wt); wt = setTimeout(() => { target = Math.round(pos); acc = 0; animate(); }, 140);
  }, { passive: false });

  place();
})();
