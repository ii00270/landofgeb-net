// Booking REQUEST. No payment is taken. A visitor picks a task, a day and a time; the request goes to the same
// public database function as the written request form (submit_prospect) and lands in the OS Prospects tab.
// I confirm the time by email, and the $50 that starts a task is paid after that.
// Nothing here can read anything back, and it does not hold a time: two people can ask for the same slot, and I answer each.
(() => {
  const $ = id => document.getElementById(id);
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pad = n => String(n).padStart(2, '0');
  const SB_URL = 'https://deotcopartijomfveakr.supabase.co';
  const SB_KEY = 'sb_publishable_yi4AJEt5MLMafDBgTgXnBg_1gvB4gtz';   // the public key; the database does the guarding
  const t0 = Date.now(), HOUR = 36e5, AST = 4 * HOUR;                  // St. Croix is UTC-4 all year
  const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const HORIZON_DAYS = 60;
  // WHEN REQUESTS ARE OPEN. Edit here to change the calendar: days 0=Sun..6=Sat, from/to in St. Croix hours, slot in minutes,
  // notice in hours (nothing sooner than this), off = whole dates that are closed ('2026-12-25').
  const HOURS = { days: [0, 1, 2, 3, 4, 5, 6], from: 7, to: 19, slot: 30, notice: 24, off: ['2026-12-24', '2026-12-25', '2026-12-31', '2027-01-01'] };

  const TASKS = [
    { id: 'rd-stock', group: 'start', title: 'Stock trading', full: 'Readiness Decomposition: Stock trading', interest: 'readiness-decomposition', note: 'Education only. No trade picks, and I never handle your money.' },
    { id: 'rd-brand', group: 'start', title: 'Brand strategy and psychology', full: 'Readiness Decomposition: Brand strategy and psychology', interest: 'readiness-decomposition' },
    { id: 'rd-sales', group: 'start', title: 'Marketing and sales team training', full: 'Readiness Decomposition: Marketing and sales team training', interest: 'readiness-decomposition' },
    { id: 'op-logistics', group: 'work', title: 'Logistics', full: 'Logistics', interest: 'op-logistics' },
    { id: 'op-budget', group: 'work', title: 'Budget planning', full: 'Budget planning', interest: 'op-budget' },
    { id: 'op-data', group: 'work', title: 'Data segmentation', full: 'Data segmentation', interest: 'op-data' },
    { id: 'op-study', group: 'work', title: 'Study skills tutoring', full: 'Study skills tutoring', interest: 'op-study', note: 'If the student is under 18, a parent or guardian makes the request and joins the session.' },
    { id: 'op-web', group: 'work', title: 'Web development', full: 'Web development', interest: 'op-web' },
    { id: 'op-roadmap', group: 'work', title: 'Roadmaps', full: 'Roadmaps', interest: 'op-roadmap' },
  ];
  const GROUPS = { start: ['Start here · Readiness Decomposition', '#F3E516'], work: ['Work with me · $50 to start each task', '#2DD4BF'] };
  const taskOf = id => TASKS.find(t => t.id === id);
  // WHO CAN BE ASKED FOR. Names are the ones already on the Team page. `on: false` hides a person until they have agreed to take requests.
  // `pending` people get a plain note: Land of Geb confirms the time and who takes the work. 'any' sends the request to whoever fits best.
  const PEOPLE = [
    { id: 'any', name: 'Whoever fits best', first: 'Land of Geb', on: true },
    // Rueben James is the Operator on Call (Amendment XII, draft): the front door, not someone to choose.
    { id: 'rueben', name: 'Rueben James', first: 'Rueben', on: false },
    { id: 'owen', name: 'Owen Mutiganda', first: 'Owen', on: true, pending: true },
    { id: 'gideon', name: 'Gideon Hurtault', first: 'Gideon', on: true, pending: true },
    { id: 'michael', name: 'Michael Flemming', first: 'Michael', on: true, pending: true },
    { id: 'george', name: 'George Armstrong Jr', first: 'George', on: true, pending: true },
    { id: 'dennis', name: 'Dennis Riosa', first: 'Dennis', on: true, pending: true },
  ].filter(p => p.on);
  const personOf = id => PEOPLE.find(p => p.id === id) || PEOPLE[0];

  const wall = t => new Date(t - AST);                                       // read with getUTC*: the St. Croix clock
  const inst = (y, m, d, min) => Date.UTC(y, m, d, 0, min) + AST;            // a St. Croix wall time as a real moment
  const key = (y, m, d) => `${y}-${pad(m + 1)}-${pad(d)}`;
  const fmtT = t => { const w = wall(t), h = w.getUTCHours(); return `${h % 12 || 12}:${pad(w.getUTCMinutes())} ${h < 12 ? 'AM' : 'PM'}`; };
  const fmtD = (y, m, d) => `${DAYS[new Date(Date.UTC(y, m, d)).getUTCDay()].slice(0, 3)}, ${MONTHS[m].slice(0, 3)} ${d}, ${y}`;

  function slotsFor(y, m, d) {
    const dow = new Date(Date.UTC(y, m, d)).getUTCDay(), out = [];
    if (!HOURS.days.includes(dow) || HOURS.off.includes(key(y, m, d))) return out;
    const now = Date.now();
    for (let mn = HOURS.from * 60; mn + HOURS.slot <= HOURS.to * 60; mn += HOURS.slot) {
      const t = inst(y, m, d, mn);
      if (t >= now + HOURS.notice * HOUR && t <= now + HORIZON_DAYS * 864e5) out.push(t);
    }
    return out;
  }

  const a0 = wall(Date.now());
  const today = { y: a0.getUTCFullYear(), m: a0.getUTCMonth(), d: a0.getUTCDate() };
  const lastD = wall(Date.now() + HORIZON_DAYS * 864e5);
  const S = { y: today.y, m: today.m, day: null, slot: null, task: '', who: PEOPLE[0].id };
  const q = new URLSearchParams(location.search);
  if (taskOf(q.get('task'))) S.task = q.get('task');
  { const w = (q.get('with') || '').toLowerCase(); if (PEOPLE.some(p => p.id === w)) S.who = w; }
  const PATHS = { education: 'Education', operation: 'Operation', collaborate: 'Collaborate' };
  const from = (q.get('from') || '').toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 40);

  const sameDay = (a, b) => a && b && a.y === b.y && a.m === b.m && a.d === b.d;
  const monthIdx = (y, m) => y * 12 + m;
  const minM = monthIdx(today.y, today.m), maxM = monthIdx(lastD.getUTCFullYear(), lastD.getUTCMonth());

  // ── calendar ──
  function fillSelects() {
    $('bkMonth').innerHTML = MONTHS.map((n, i) => `<option value="${i}">${n}</option>`).join('');
    const years = []; for (let y = today.y; y <= lastD.getUTCFullYear(); y++) years.push(y);
    $('bkYear').innerHTML = years.map(y => `<option value="${y}">${y}</option>`).join('');
  }
  function drawCal() {
    $('bkMonth').value = S.m; $('bkYear').value = S.y;
    $('bkPrev').disabled = monthIdx(S.y, S.m) <= minM;
    $('bkNext').disabled = monthIdx(S.y, S.m) >= maxM;
    const lead = new Date(Date.UTC(S.y, S.m, 1)).getUTCDay();
    let html = '';
    for (let i = 0; i < 42; i++) {
      const dt = new Date(Date.UTC(S.y, S.m, 1 - lead + i)), y = dt.getUTCFullYear(), m = dt.getUTCMonth(), d = dt.getUTCDate();
      const here = m === S.m, n = here ? slotsFor(y, m, d).length : 0, cur = { y, m, d };
      const cls = ['bk-d', !here && 'out', here && !n && 'closed', sameDay(cur, today) && 'today', sameDay(cur, S.day) && 'sel'].filter(Boolean).join(' ');
      html += `<button type="button" class="${cls}" data-y="${y}" data-m="${m}" data-d="${d}"${n ? '' : ' disabled'} aria-label="${esc(fmtD(y, m, d))}${n ? ', ' + n + ' times you can ask for' : ', closed'}"${sameDay(cur, S.day) ? ' aria-pressed="true"' : ''}>${d}${n ? `<span class="o">${n}<span class="w"> open</span></span>` : ''}</button>`;
    }
    $('bkGrid').innerHTML = html;
  }

  // ── the request card ──
  function drawWho() {
    $('bkWith').innerHTML = PEOPLE.map(p => `<option value="${p.id}">${esc(p.name)}</option>`).join('');
    $('bkWith').value = S.who;
    const p = personOf(S.who);
    $('bkTitle').textContent = 'Request a time with ' + p.first;
    $('bkWithDot').style.background = p.id === 'any' ? '#F3E516' : '#2DD4BF';
    const n = $('bkWNote');
    n.textContent = p.pending ? p.first + ' is a pending operator. Land of Geb confirms the time, and who takes the work.' : p.id === 'any' ? 'Land of Geb picks the person who fits what you need, and says who in the reply.' : '';
    n.hidden = !n.textContent;
  }
  function drawTask() {
    let html = '<option value="">Choose what you need</option>';
    for (const g of Object.keys(GROUPS)) html += `<optgroup label="${esc(GROUPS[g][0])}">${TASKS.filter(t => t.group === g).map(t => `<option value="${t.id}">${esc(t.title)}</option>`).join('')}</optgroup>`;
    $('bkTask').innerHTML = html; $('bkTask').value = S.task;
    syncTask();
  }
  function syncTask() {
    const t = taskOf(S.task);
    $('bkDot').style.background = t ? GROUPS[t.group][1] : '';
    $('bkTNote').textContent = t && t.note ? t.note : '';
    $('bkTNote').hidden = !(t && t.note);
    const due = $('bkDue');
    if (!t || t.group === 'work') due.innerHTML = '<div class="row"><span>Charged now</span><b>$0</b></div><small>$50 up front starts each task, whatever its size. You pay it after the time is confirmed, and we agree the rest on the call.</small>';
    else due.innerHTML = '<div class="row"><span>Charged now</span><b>$0</b></div><small>Readiness Decomposition is $100: $50 to start, once the time is confirmed, and $50 on delivery. Starting here locks in your rate for the work after.</small>';
  }
  function drawTimes() {
    const box = $('bkTimes'), dayEl = $('bkDate');
    if (!S.day) { dayEl.textContent = 'Pick a day on the calendar'; dayEl.className = 'bk-val dim'; box.innerHTML = ''; stepper(); return; }
    dayEl.textContent = fmtD(S.day.y, S.day.m, S.day.d); dayEl.className = 'bk-val';
    const sl = slotsFor(S.day.y, S.day.m, S.day.d);
    if (S.slot && !sl.includes(S.slot)) S.slot = null;
    box.innerHTML = sl.map(t => `<button type="button" class="bk-t${t === S.slot ? ' on' : ''}" data-t="${t}" aria-pressed="${t === S.slot}">${fmtT(t)}</button>`).join('');
    stepper();
  }
  function stepper() {
    const sl = S.day ? slotsFor(S.day.y, S.day.m, S.day.d) : [], i = sl.indexOf(S.slot);
    $('bkPrevT').disabled = !sl.length || i === 0;
    $('bkNextT').disabled = !sl.length || (i >= 0 && i === sl.length - 1);
    $('bkFrom').textContent = S.slot ? fmtT(S.slot) : '--:--';
    $('bkTo').textContent = S.slot ? fmtT(S.slot + HOURS.slot * 60000) : '--:--';
    const off = new Date().getTimezoneOffset() !== 240;
    $('bkLocalT').textContent = S.slot && off ? 'In your time: ' + new Date(S.slot).toLocaleString([], { weekday: 'short', hour: 'numeric', minute: '2-digit', timeZoneName: 'short' }) : '';
    $('bkLocalT').hidden = !$('bkLocalT').textContent;
  }
  function problem() {
    const em = $('bkEmail').value.trim();
    if (!PATHS[$('bkPath').value]) return 'Choose education, operation or collaborate.';
    if (!S.task) return 'Choose what you need.';
    if (!S.day) return 'Pick a day on the calendar.';
    if (!S.slot) return 'Pick a time.';
    if (!$('bkName').value.trim()) return 'Add your name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) return 'Add an email that works.';
    if (!$('bkAgree').checked) return 'Tick the box so I know it is fine to reply to you.';
    return '';
  }
  function sync() {
    const p = problem(), hint = $('bkHint');
    $('bkGo').disabled = !!p;
    if (!hint.classList.contains('err')) hint.textContent = p;
  }
  function chooseDay(y, m, d) { S.day = { y, m, d }; S.slot = null; S.y = y; S.m = m; drawCal(); drawTimes(); sync(); }
  function firstOpen() {
    for (let i = 0; i <= HORIZON_DAYS; i++) {
      const dt = new Date(Date.UTC(today.y, today.m, today.d + i));
      if (slotsFor(dt.getUTCFullYear(), dt.getUTCMonth(), dt.getUTCDate()).length) return { y: dt.getUTCFullYear(), m: dt.getUTCMonth(), d: dt.getUTCDate() };
    }
    return null;
  }

  // ── send the request ──
  const show = which => ['bkForm', 'bkWait', 'bkDone'].forEach(id => { $(id).hidden = id !== which; });
  const fail = (msg) => { const h = $('bkHint'); h.className = 'bk-hint err'; h.textContent = msg; show('bkForm'); $('bkGo').disabled = false; };
  async function send() {
    const p = problem(); if (p) { $('bkHint').textContent = p; return; }
    if (!slotsFor(S.day.y, S.day.m, S.day.d).includes(S.slot)) { fail('That time has passed. Please pick another.'); S.slot = null; drawCal(); drawTimes(); sync(); return; }
    const t = taskOf(S.task), start = S.slot, w = wall(start), who = personOf(S.who);
    const when = `${fmtD(w.getUTCFullYear(), w.getUTCMonth(), w.getUTCDate())}, ${fmtT(start)} to ${fmtT(start + HOURS.slot * 60000)} AST (UTC-04:00)`;
    const note = $('bkNote').value.trim();
    const message = ['Path: ' + PATHS[$('bkPath').value], 'BOOKING REQUEST (no payment taken)', 'For: ' + t.full, 'With: ' + who.name + (S.who === 'any' ? '' : ' (chosen by the visitor)'), 'Asked for: ' + when, 'Starts at: ' + new Date(start).toISOString(), note ? 'Note: ' + note : ''].filter(Boolean).join('\n');
    $('bkGo').disabled = true; show('bkWait');
    try {
      const res = await fetch(SB_URL + '/rest/v1/rpc/submit_prospect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', apikey: SB_KEY, Authorization: 'Bearer ' + SB_KEY },
        body: JSON.stringify({
          p_name: $('bkName').value.trim(), p_email: $('bkEmail').value.trim(), p_phone: null, p_organization: null,
          p_interest: t.interest, p_message: message.slice(0, 1990), p_source: 'book' + (from ? '-' + from : ''),
          p_consent: $('bkAgree').checked, p_consent_text: $('bkAgreeT').textContent.trim(),
          p_website: $('bkWeb').value.trim() || null, p_elapsed_ms: Date.now() - t0,
        }),
      });
      if (!res.ok) {
        let body = null; try { body = await res.json(); } catch (x) { /* not JSON */ }
        // The database's own messages (code P0001) are written for visitors; anything else gets the plain fallback.
        fail(body && body.code === 'P0001' && body.message ? body.message : 'Something went wrong on our side. Please email bixxville@proton.me instead.');
        return;
      }
      done(t, start, w, who);
    } catch (x) {
      fail('We could not reach the server. Check your connection, or email bixxville@proton.me instead.');
    }
  }
  function done(t, start, w, who) {
    const off = new Date().getTimezoneOffset() !== 240;
    $('bkSum').innerHTML = [
      ['With', esc(who.name)],
      ['What', esc(t.full)],
      ['Asked for', `${esc(fmtD(w.getUTCFullYear(), w.getUTCMonth(), w.getUTCDate()))}<br>${fmtT(start)} to ${fmtT(start + HOURS.slot * 60000)} AST`],
      off ? ['Your time', esc(new Date(start).toLocaleString([], { weekday: 'short', hour: 'numeric', minute: '2-digit', timeZoneName: 'short' }))] : null,
      ['Charged', '$0. Nothing has been taken.'],
    ].filter(Boolean).map(([k, v]) => `<div><span>${k}</span><b>${v}</b></div>`).join('');
    $('bkSteps').innerHTML = ['This is a request, not a booking yet. The time is not held.', 'We write to you at ' + esc($('bkEmail').value.trim()) + ' to confirm it, or to suggest another time if it is taken.', 'After you agree to the time, the $50 that starts the task is paid, and we meet.']
      .map(x => `<li>${x}</li>`).join('');
    S.slot = null; drawCal(); drawTimes();
    show('bkDone'); $('bkCard').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }
  function again() {
    S.slot = null; S.task = ''; $('bkNote').value = ''; $('bkAgree').checked = false;
    $('bkHint').className = 'bk-hint'; drawTask(); drawCal(); drawTimes(); sync(); show('bkForm');
  }

  // ── wiring ──
  fillSelects(); drawWho(); drawTask();
  function clamp() { const i = Math.min(maxM, Math.max(minM, monthIdx(S.y, S.m))); S.y = Math.floor(i / 12); S.m = i % 12; drawCal(); }
  $('bkMonth').onchange = e => { S.m = +e.target.value; clamp(); };
  $('bkYear').onchange = e => { S.y = +e.target.value; clamp(); };
  $('bkPrev').onclick = () => { const i = monthIdx(S.y, S.m) - 1; S.y = Math.floor(i / 12); S.m = i % 12; drawCal(); };
  $('bkNext').onclick = () => { const i = monthIdx(S.y, S.m) + 1; S.y = Math.floor(i / 12); S.m = i % 12; drawCal(); };
  $('bkGrid').addEventListener('click', e => { const b = e.target.closest('.bk-d'); if (b && !b.disabled) chooseDay(+b.dataset.y, +b.dataset.m, +b.dataset.d); });
  $('bkTimes').addEventListener('click', e => { const b = e.target.closest('.bk-t'); if (b) { S.slot = +b.dataset.t; drawTimes(); sync(); } });
  const step = dir => {
    if (!S.day) return; const sl = slotsFor(S.day.y, S.day.m, S.day.d); if (!sl.length) return;
    const i = sl.indexOf(S.slot); S.slot = sl[i < 0 ? (dir > 0 ? 0 : sl.length - 1) : Math.min(sl.length - 1, Math.max(0, i + dir))]; drawTimes(); sync();
  };
  $('bkPrevT').onclick = () => step(-1); $('bkNextT').onclick = () => step(1);
  { const pp = (q.get('path') || '').toLowerCase(); if (PATHS[pp]) $('bkPath').value = pp; }
  $('bkPath').onchange = sync;
  $('bkWith').onchange = e => { S.who = e.target.value; drawWho(); sync(); };
  $('bkTask').onchange = e => { S.task = e.target.value; syncTask(); sync(); };
  ['bkName', 'bkEmail', 'bkNote'].forEach(id => $(id).addEventListener('input', () => { $('bkHint').className = 'bk-hint'; sync(); }));
  $('bkAgree').onchange = sync;
  $('bkGo').onclick = send;
  $('bkAgain').onclick = again;

  const f = firstOpen();
  if (f) { S.y = f.y; S.m = f.m; S.day = f; }
  drawCal(); drawTimes(); sync();
})();
