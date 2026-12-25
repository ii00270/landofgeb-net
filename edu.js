// Land of Geb — education home: the three ways, the process, the peek, the lesson, the regions.
// Plain JavaScript, no libraries. Everything here works without a network.
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ── tabs: arrows move, Enter/Space and click select ──
  function tabs(list, onPick) {
    const items = $$('[role="tab"]', list);
    const pick = (i, focus) => {
      items.forEach((t, k) => { t.setAttribute('aria-selected', k === i ? 'true' : 'false'); t.tabIndex = k === i ? 0 : -1; });
      if (focus) items[i].focus();
      onPick(i);
    };
    items.forEach((t, i) => {
      t.addEventListener('click', () => pick(i, false));
      t.addEventListener('keydown', e => {
        const k = e.key; let n = i;
        if (k === 'ArrowRight' || k === 'ArrowDown') n = (i + 1) % items.length;
        else if (k === 'ArrowLeft' || k === 'ArrowUp') n = (i - 1 + items.length) % items.length;
        else if (k === 'Home') n = 0; else if (k === 'End') n = items.length - 1; else return;
        e.preventDefault(); pick(n, true);
      });
    });
    pick(0, false);
  }

  // ── 1 · three ways ──
  const WAYS = [
    { h: 'Do it yourself', lead: 'Take the blueprint and work from it alone. It is written so you can read it once and start.',
      you: 'Read the blueprint, do each step, and check your own work against its checklist.', we: 'We wrote it. We are not part of the work.',
      get: 'The blueprint for one step: steps, roles, checklists, time and cost ranges, where it usually fails, what to do first.', good: 'People who learn by doing and want to move at their own speed.' },
    { h: 'Learn with us', lead: 'The blueprint, plus someone who has done the work to teach it to you and your team.',
      you: 'Do the work, with lessons on your own numbers and your own jobs.', we: 'We teach it, answer questions and look over what you did.',
      get: 'The blueprint, lessons, worked examples on your numbers and exercises. Or a coaching plan while your team does the real work.', good: 'Teams that want to run it on their own afterward.' },
    { h: 'Do it with us', lead: 'We carry it out with you. Trusted members of our network do each step, and each step is checked before anyone is paid.',
      you: 'Approve each step and pay for each step as it is checked.', we: 'We plan it, our members carry it out, and someone else checks it.',
      get: 'The finished steps, with a record of who did what and what was checked.', good: 'People who want it done, and want to see it done properly.' }
  ];
  const ways = $('#ways-tabs');
  if (ways) tabs(ways, i => {
    const w = WAYS[i], p = $('#ways-panel');
    p.setAttribute('aria-labelledby', 'way-t' + i);
    p.innerHTML = `<h3>${w.h}</h3><p class="lead">${w.lead}</p>
      <div class="edu-grid">
        <div><small>You</small><p>${w.you}</p></div><div><small>We</small><p>${w.we}</p></div>
        <div><small>What you get</small><p>${w.get}</p></div><div><small>Good for</small><p>${w.good}</p></div>
      </div>
      <p class="edu-note">You see the price and what “done” means before anything starts. Nothing is automatic. Today, Step 01 is available as the $100 Readiness Decomposition. The other steps are scoped in writing when you ask.</p>`;
  });

  // ── 2 · the seven-step process ──
  const STEPS = [
    ['Readiness Decomposition', 'Where will we break first?', 'How to list the tasks, who does them and what each one waits on, then spot the single points of failure.', 'A written report: weak points ranked, and the order to fix them.'],
    ['Market and Supply Readiness', 'What do we need on hand, and when do we reorder?', 'How to find the outside things you depend on, and set a trigger point for each.', 'A supply and market brief, with a trigger point for each outside input.'],
    ['Project Mapping', 'What happens in what order, and what can slip?', 'How to put the steps in order and find the ones that cannot slip.', 'A dependency map with dates and the critical path, plus action cards.'],
    ['Continuity and Communications Plans', 'Who do we call, how, when, and what if they don’t answer?', 'How to write a call order, with a backup for every person on it.', 'A plan and a one-page field card you can print.'],
    ['Talent Management', 'Who is qualified, available and covered?', 'How to match each role to a qualified person, and a backup for that person.', 'A staffing plan and a roster system, with backups and cross-training.'],
    ['Brand and Voice', 'Can people understand us in one read?', 'How to write a notice that someone in a hurry understands in one read.', 'A brand sheet, and your templates rebuilt from it.'],
    ['Teaching and Training', 'Can my team read this on its own?', 'How to hand the method over, so the work stays fixed after we leave.', 'A course or a coaching plan: lessons, worked examples on your numbers, exercises.']
  ];
  const proc = $('#proc-tabs');
  if (proc) tabs(proc, i => {
    const s = STEPS[i], p = $('#proc-panel');
    p.setAttribute('aria-labelledby', 'proc-t' + i);
    p.innerHTML = `<h3>${s[0]}</h3><p class="proc-q">${s[1]}</p>
      <div class="edu-grid">
        <div><small>Module ${String(i + 1).padStart(2, '0')} · you learn</small><p>${s[2]}</p></div>
        <div><small>You get</small><p>${s[3]}</p></div>
      </div>
      <p class="edu-note">The method behind each step is in the blueprint. <a href="capabilities.html#find">Not sure where to start? Answer three questions.</a></p>`;
  });

  // ── 3 · the peek inside a blueprint (made-up example) ──
  const ROWS = [
    ['The steps', 'Write the order on the order sheet. Hand it to a second person to confirm.', 'then the next four steps, in order, with who does each one'],
    ['Who does what', 'A taker, a checker and a backup for each.', 'and what each person must be able to do before taking the role'],
    ['The checklist', 'Name, date, count, pickup time.', 'plus the checks that catch the common mistakes'],
    ['Time and cost', 'Ranges, not promises.', 'with how to work out your own'],
    ['Where it fails', 'The one person who knows the order is away.', 'and the four other places it usually breaks'],
    ['Do this first', 'Write down how an order is taken today.', 'then the first change to make, and how to know it worked']
  ];
  const peek = $('#peek-rows');
  if (peek) {
    const opened = new Set();
    const meter = $('#peek-meter'), count = $('#peek-count');
    meter.innerHTML = ROWS.map(() => '<i></i>').join('');
    ROWS.forEach((r, i) => {
      const row = document.createElement('div');
      row.className = 'edu-row';
      row.innerHTML = `<button class="edu-row-btn" type="button" aria-expanded="false" aria-controls="pk${i}"><span class="n">${i + 1}</span><b>${r[0]}</b><span class="st">Open</span></button>
        <div class="edu-body" id="pk${i}" role="region" aria-label="${r[0]}"><p>${r[1]}</p><span class="locked" aria-hidden="true">${r[2]}</span><span class="locked-tag">The rest is in the full blueprint</span></div>`;
      const btn = $('button', row);
      btn.addEventListener('click', () => {
        const open = row.classList.toggle('open');
        btn.setAttribute('aria-expanded', open ? 'true' : 'false');
        $('.st', btn).textContent = open ? 'Close' : 'Open';
        if (open) opened.add(i);
        $$('i', meter).forEach((m, k) => m.classList.toggle('on', opened.has(k)));
        count.textContent = `${opened.size} of ${ROWS.length} opened`;
      });
      peek.appendChild(row);
    });
  }

  // ── 4 · regions ──
  const REG = [
    { n: 'St. Croix', t: 'Where we operate from. The kind of key we mean:', k: ['Island supply: what to hold when almost everything arrives by boat.', 'Storm season: who calls whom when the phones stop working.', 'Small-team operations: how to cover a role when there is nobody to spare.'] },
    { n: 'Your region', t: 'Every place has its own way of doing things, and some of it is worth teaching.', k: ['What does your place know that others would pay to learn?', 'Tell us. If it holds up, it can become a module with your name on it.'] }
  ];
  const regs = $('#reg-tabs');
  if (regs) tabs(regs, i => {
    const r = REG[i], p = $('#reg-panel');
    p.setAttribute('aria-labelledby', 'reg-t' + i);
    p.innerHTML = `<h3>${r.n}</h3><p class="lead">${r.t}</p><ul class="price-list">${r.k.map(x => `<li><span>${x}</span></li>`).join('')}</ul>
      <p class="edu-note">${i ? '<a href="request.html?service=network&src=home-regions">Tell us what your place knows →</a>' : 'Examples of the kind of key, not a finished list.'}</p>`;
  });

  // ── 5 · the lesson player: 6 scenes, about 48 seconds ──
  const lp = $('#lp');
  if (!lp) return;
  const SC = [
    ['Where you are', 'You are on one shore. The result you want is on the other. Between them: a gap.', 8],
    ['Without a bridge', 'Without a bridge you guess, and you pay for each wrong guess.', 8],
    ['The blueprint', 'A blueprint lays the planks. Steps, roles and checks, written down in order.', 9],
    ['Someone who has crossed', 'Someone who has done it shows you how to cross, and where it usually gives way.', 9],
    ['You cross', 'You cross it yourself, or with us beside you. Then you can do it again.', 8],
    ['Your move', 'Today, write one sentence: the outcome you want. Then write the first step toward it.', 8]
  ];
  const stage = $('#lp-art'), cap = $('#lp-cap'), bar = $('#lp-bar'), tm = $('#lp-time');
  const playBtn = $('#lp-play');
  const total = SC.reduce((a, s) => a + s[2], 0);
  bar.innerHTML = SC.map((s, i) => `<button type="button" aria-label="Go to scene ${i + 1}: ${s[0]}"><i></i></button>`).join('');
  const planks = $$('.plank', stage), walker = $('#walker', stage);
  let cur = 0, playing = false, timer = null, elapsed = 0, tickT = null;
  const sceneStart = i => SC.slice(0, i).reduce((a, s) => a + s[2], 0);

  function show(i) {
    cur = Math.max(0, Math.min(SC.length - 1, i));
    cap.innerHTML = `<small>Scene ${cur + 1} of ${SC.length} · ${SC[cur][0]}</small>${SC[cur][1]}`;
    $$('button', bar).forEach((b, k) => b.classList.toggle('done', k < cur));
    $$('.sc', stage).forEach(g => g.classList.toggle('show', g.dataset.s.split(',').includes(String(cur))));
    // planks: none on scenes 0-1, four on scene 2, the full bridge from scene 3
    const n = cur < 2 ? 0 : cur === 2 ? 4 : planks.length;
    planks.forEach((p, k) => p.classList.toggle('show', k < n));
    // the walker stands on the left bank until scene 3, crosses in scene 4
    const x = cur < 4 ? 0 : 1;
    walker.style.transform = `translateX(${x * 440}px)`;
    if (!playing) elapsed = sceneStart(cur);
    tm.textContent = `${Math.round(sceneStart(cur))}s / ${total}s`;
  }
  function stop() { playing = false; clearTimeout(timer); playBtn.textContent = 'Play'; playBtn.setAttribute('aria-label', 'Play the lesson'); }
  function next() {
    if (!playing) return;
    if (cur >= SC.length - 1) { stop(); playBtn.textContent = 'Replay'; return; }
    show(cur + 1); timer = setTimeout(next, SC[cur][2] * 1000);
  }
  function play() {
    if (cur >= SC.length - 1 && !playing) show(0);
    playing = true; playBtn.textContent = 'Pause'; playBtn.setAttribute('aria-label', 'Pause the lesson');
    clearTimeout(timer); timer = setTimeout(next, SC[cur][2] * 1000);
  }
  playBtn.addEventListener('click', () => playing ? stop() : play());
  $('#lp-back').addEventListener('click', () => { const was = playing; stop(); show(cur - 1); if (was) play(); });
  $('#lp-next').addEventListener('click', () => { const was = playing; stop(); show(cur + 1); if (was) play(); });
  $$('button', bar).forEach((b, i) => b.addEventListener('click', () => { const was = playing; stop(); show(i); if (was) play(); }));
  lp.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') { e.preventDefault(); $('#lp-back').click(); }
    if (e.key === 'ArrowRight') { e.preventDefault(); $('#lp-next').click(); }
  });
  show(0);
})();
