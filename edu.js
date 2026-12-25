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
    { h: 'Do it yourself', adds: 'Nothing more. The blueprint is the base every way starts from.', lead: 'You get the blueprint and work from it alone. It is written so you can read it once and start.',
      you: 'Read the blueprint, do each step, and check your own work against its checklist.', we: 'We wrote it, and we give you one focused one-on-one to get you ready to launch.',
      get: 'The blueprint for one step: an AI prompt, code, a PDF breakdown in pictures, and a one-on-one consultation with us.', good: 'People who learn by doing and want to move at their own speed.' },
    { h: 'Learn with us', adds: 'One thing: our help, sized to how much you need.', lead: 'The blueprint, plus someone who has done the work beside you. The extra is worked out from how much help you need.',
      you: 'Do the work, and ask for help where you need it.', we: 'We teach it, answer questions and look over what you did.',
      get: 'The blueprint, and our help on the parts you choose. How much help you take sets the extra, and we put it in writing first.', good: 'Teams that want to run it on their own afterward.' },
    { h: 'Do it for you', adds: 'One thing: we carry out every step. Always premium.', lead: 'We do all of it. This is always premium work: trusted members of our network do each step, and each step is checked before anyone is paid.',
      you: 'Approve each step as it is checked.', we: 'We plan it, our members carry it out, someone else checks it, and every move goes in the work log.',
      get: 'The finished steps, with a record of who did what and what was checked.', good: 'People who want it done, and done properly.' }
  ];
  const ways = $('#ways-tabs');
  if (ways) tabs(ways, i => {
    const w = WAYS[i], p = $('#ways-panel');
    p.setAttribute('aria-labelledby', 'way-t' + i);
    p.innerHTML = `<h3>${w.h}</h3><p class="lead">${w.lead}</p><p class="edu-note" style="margin:0 0 12px"><b>Adds to the blueprint:</b> ${w.adds}</p>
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
})();
