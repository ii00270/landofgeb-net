// econ.js: the start-up economics math (Readiness Decomposition, "Discovery" session). One copy, used by the client's page on
// landofgeb.net and by the OS operator screen, so both always show the same numbers. Pure functions: no screen, no network.
// Taxes are never calculated. This is planning and analysis, not legal, financial, tax or medical advice.
// Tests: node spec/econ_test.js

export const TAX_LINK = 'https://www.irs.gov/businesses/small-businesses-self-employed/state-links-1';
export const ROLES = { money: 'Money and pricing', ops: 'Operations and team', mkt: 'Markets and sales' };
const MAX_ROWS = 60;

export const num = v => { v = parseFloat(v); return isFinite(v) ? v : 0; };
export const money = n => (n < 0 ? '-' : '') + '$' + Math.abs(n).toLocaleString('en-US', { maximumFractionDigits: 2, minimumFractionDigits: Math.abs(n) % 1 ? 2 : 0 });
const m0 = n => money(Math.ceil(n));
const txt = (v, n) => String(v == null ? '' : v).slice(0, n);

export function blank() {
  return { dig: false, what: '', price: '', days: '', jobs: '', avail: '', rate: 15, over: '', tm: 30, mkt: '', newc: '', jpy: '', yrs: '', state: '',
    tasks: [['', '']], mats: [['', '', '', '', '']], digs: [['', '', '', '', '']] };
}

// Whatever came back from the network is untrusted: keep only the known fields, in the known shapes and sizes.
export function clean(d) {
  const b = blank(); d = d && typeof d === 'object' ? d : {};
  const out = { dig: !!d.dig };
  for (const k of ['what', 'state']) out[k] = txt(d[k], 160);
  for (const k of ['price', 'days', 'jobs', 'avail', 'rate', 'over', 'tm', 'mkt', 'newc', 'jpy', 'yrs']) out[k] = d[k] === '' || d[k] == null ? (k === 'rate' ? b.rate : k === 'tm' ? b.tm : '') : txt(d[k], 14);
  const rows = (a, w, numeric, fallback) => {
    const r = Array.isArray(a) ? a.slice(0, MAX_ROWS).map(x => Array.isArray(x) ? Array.from({ length: w }, (_, i) => (numeric.includes(i) ? txt(x[i], 14) : txt(x[i], 120))) : null).filter(Boolean) : [];
    return r.length ? r : fallback;
  };
  out.tasks = rows(d.tasks, 2, [1], b.tasks); out.mats = rows(d.mats, 5, [3, 4], b.mats); out.digs = rows(d.digs, 5, [3, 4], b.digs);
  return out;
}

export function calc(d) {
  d = clean(d);
  const rate = num(d.rate), H = d.tasks.reduce((a, r) => a + num(r[1]), 0), L = H * rate, A = d.dig ? d.digs : d.mats,
    Mt = A.reduce((a, r) => a + num(r[3]) * num(r[4]), 0), price = num(d.price), days = num(d.days), jobs = num(d.jobs), avail = num(d.avail), over = num(d.over),
    tm = Math.min(0.95, Math.max(0, num(d.tm) / 100)), cogs = L + Mt, gm = price - cogs, gmp = price ? gm / price : 0, profit = gm * jobs - over,
    be = gm > 0 ? over / gm : Infinity, hpd = days ? H / days : 0, mkt = num(d.mkt), newc = num(d.newc), cac = newc ? mkt / newc : 0,
    cltv = gm * num(d.jpy) * num(d.yrs), ratio = cac && cltv > 0 ? cltv / cac : 0, pay = gm > 0 && cac ? cac / gm : 0;
  return { dig: d.dig, A, tm, rate, H, L, Mt, price, days, jobs, avail, over, cogs, gm, gmp, profit, be, hpd, mkt, newc, cac, cltv, ratio, pay, what: d.what, state: d.state };
}

// [heading, line, role, ok]
export function flags(c) {
  const f = [];
  f.push(c.gm <= 0 ? ['Your price does not cover your costs', `Each job loses ${money(-c.gm)}. Raise the price or cut labor and materials before you take an order.`, ROLES.money, 0]
    : c.gmp < 0.3 ? ['Thin margin', `You keep ${(c.gmp * 100).toFixed(0)}% of each sale. Under 30% leaves little room for a bad month.`, ROLES.money, 0]
    : ['Margin is healthy', `You keep ${money(c.gm)} (${(c.gmp * 100).toFixed(0)}%) of each job.`, '', 1]);
  f.push(c.hpd > c.avail ? ['The date you promised is too tight', `This job needs ${c.hpd.toFixed(1)} hours a day for ${c.days} days. One person gives ${c.avail}. Add a person or add days.`, ROLES.ops, 0]
    : ['The date is realistic', `${c.hpd.toFixed(1)} hours a day against ${c.avail} available.`, '', 1]);
  if (c.jobs && isFinite(c.be)) f.push(c.profit < 0 ? ['Not enough jobs to cover monthly costs', `You need about ${Math.ceil(c.be)} jobs a month to break even. You expect ${c.jobs}.`, ROLES.mkt, 0]
    : ['Covers monthly costs', `Break-even is about ${Math.ceil(c.be)} jobs a month. You expect ${c.jobs}.`, '', 1]);
  else if (c.over > 0 && c.gm <= 0) f.push(['Monthly costs cannot be covered', 'With no margin per job, no number of jobs breaks even.', ROLES.money, 0]);
  if (c.cac) f.push(c.cltv <= 0 ? ['Each customer costs you money', 'You lose money on every job, so a customer is worth nothing yet. Fix the margin first.', ROLES.money, 0]
    : c.ratio < 3 ? ['Winning customers costs too much for what they are worth', `CLTV is ${c.ratio.toFixed(1)}x CAC. Aim for 3x or more: lower the cost to win a customer, or keep them longer.`, ROLES.mkt, 0]
    : ['Customers are worth the cost of winning them', `CLTV is ${c.ratio.toFixed(1)}x CAC.`, '', 1]);
  return f;
}

// What to adjust to get started: [{ w: what, n: the number, t: what to do, r: who to talk to }]
export function adjust(c) {
  const a = [], dig = c.dig, miss = [];
  if (!c.price) miss.push('a price per job'); if (!c.days) miss.push('the days you promised'); if (!c.jobs) miss.push('how many jobs you expect a month'); if (!c.H) miss.push('your tasks and hours');
  if (miss.length) a.push({ w: 'Fill in the basics', n: 'Missing', t: 'Enter ' + miss.join(', ') + '.', r: '' });
  if (c.price && c.H) {
    if (c.gmp < c.tm) { const np = c.cogs / (1 - c.tm), mx = c.price * (1 - c.tm);
      a.push({ w: 'Price or cost per job', n: c.gm <= 0 ? 'You lose ' + money(-c.gm) + ' a job' : 'You keep ' + (c.gmp * 100).toFixed(0) + '%', t: `To keep ${(c.tm * 100).toFixed(0)}%: raise the price from ${money(c.price)} to ${m0(np)}, or cut the cost of a job from ${money(c.cogs)} to ${money(mx)} or less.`, r: ROLES.money }); }
    if (c.days && c.avail && c.hpd > c.avail) { const p = Math.ceil(c.hpd / c.avail), dd = Math.ceil(c.H / c.avail);
      a.push({ w: 'Days promised', n: c.hpd.toFixed(1) + ' h a day needed, ' + c.avail + ' available', t: `Promise ${dd} ${dd > 1 ? 'days' : 'day'} instead of ${c.days}, or put ${p} ${p > 1 ? 'people' : 'person'} on the job.`, r: ROLES.ops }); }
    if (c.gm > 0 && c.jobs && c.jobs < c.be) a.push({ w: 'Jobs per month', n: c.jobs + ' expected, ' + Math.ceil(c.be) + ' needed', t: `You need at least ${Math.ceil(c.be)} jobs a month to cover ${money(c.over)} of monthly costs. Plan how you will find ${Math.ceil(c.be) - c.jobs} more, or cut those costs.`, r: ROLES.mkt });
    if (c.cac && c.cltv > 0 && c.ratio < 3) a.push({ w: 'Cost to win a customer', n: 'CLTV is ' + c.ratio.toFixed(1) + 'x CAC', t: `Bring CAC from ${money(c.cac)} down to ${money(Math.floor(c.cltv / 3))} or less, or raise what a customer is worth (more jobs a year, or more years).`, r: ROLES.mkt });
  }
  const nm = c.A.filter(r => String(r[0]).trim() && !String(r[1]).trim()).map(r => r[0]);
  if (nm.length) a.push({ w: dig ? 'Name your providers' : 'Name your sources', n: nm.length + ' without one', t: 'Where will you get: ' + nm.join(', ') + '? If you cannot name it, you are not ready to promise a date.', r: ROLES.ops });
  return a;
}

// One summary the operator screen can print or copy: the report.
export function report(d) {
  const c = calc(d), ad = adjust(c), L = [];
  L.push(`${c.what || 'Untitled'} · ${c.dig ? 'digital' : 'physical'}`);
  L.push(`Man-hours per job ${c.H} h at ${money(c.rate)}/h = ${money(c.L)} labor. ${c.dig ? 'Tools' : 'Materials'} ${money(c.Mt)}. COGS ${money(c.cogs)} against a price of ${money(c.price)}.`);
  L.push(`Margin ${money(c.gm)} (${(c.gmp * 100).toFixed(0)}%). Monthly profit ${money(c.profit)}. CAC ${money(c.cac)}, CLTV ${money(c.cltv)}${c.ratio ? ' (' + c.ratio.toFixed(1) + ' to 1)' : ''}.`);
  L.push(ad.length ? 'To adjust before starting:' : 'Ready to begin. Nothing to adjust.');
  ad.forEach((x, i) => L.push(`${i + 1}. ${x.w}: ${x.n}. ${x.t}${x.r ? ' Needs: ' + x.r + '.' : ''}`));
  L.push('Taxes are not calculated. State sites only: ' + TAX_LINK);
  return L.join('\n');
}
