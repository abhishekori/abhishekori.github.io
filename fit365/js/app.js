/* Fit365 app: routing, views, logging, rest timer, progress, backup. All data stays in localStorage. */
(function () {
  const EX = window.EXERCISES, P = window.PROGRAM, MN = window.MUSCLE_NAMES;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const view = $('#view');
  const LIB = { q: '', m: null, eq: 'All', view: null };
  const KEY = 'fit365_v1';

  // ---------- installed app ----------
  const isIOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const standalone = () => navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
  const HIDE_INSTALL = 'fit365_hide_install';
  let installEvt = null; // Android only; iPhone has no install prompt
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); installEvt = e; if (!$('.install')) route(); });
  function installCard() {
    if (standalone() || !(isIOS || installEvt)) return '';
    try { if (localStorage.getItem(HIDE_INSTALL)) return ''; } catch (e) { /* ignore */ }
    const how = installEvt ? '<button class="btn pri" data-install style="margin-top:10px">Install</button>'
      : `<div class="sm mu">Tap <b>Share</b>${/CriOS/.test(navigator.userAgent) ? ' in the address bar' : ''}, then <b>Add to Home Screen</b>. It opens full screen and works offline.${S.start ? ' The installed app starts empty, so export a backup in <a href="#/settings">Settings</a> first.' : ''}</div>`;
    return `<div class="card install"><div class="grow"><h3>Install Fit365</h3>${how}</div><button class="iconbtn" data-hide-install aria-label="Dismiss">✕</button></div>`;
  }
  view.addEventListener('click', (e) => {
    if (e.target.closest('[data-hide-install]')) { try { localStorage.setItem(HIDE_INSTALL, '1'); } catch (x) { /* ignore */ } e.target.closest('.install').remove(); }
    else if (e.target.closest('[data-install]') && installEvt) { installEvt.prompt(); installEvt = null; e.target.closest('.install').remove(); }
  });
  // Ask the browser not to clear the logs when storage runs low.
  const keepStorage = () => { if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); };

  // ---------- dates ----------
  const pad = (n) => String(n).padStart(2, '0');
  const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const parseISO = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
  const diffDays = (a, b) => Math.round((parseISO(iso(b)) - parseISO(iso(a))) / 86400000);
  const fmtDate = (d, o = { weekday: 'short', month: 'short', day: 'numeric' }) => d.toLocaleDateString(undefined, o);

  // ---------- state ----------
  function load() {
    try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.logs) return s; } catch (e) { /* ignore */ }
    return { v: 1, start: null, units: 'lb', logs: {}, bw: [] };
  }
  let S = load();
  let saveT = null;
  const save = (now) => {
    clearTimeout(saveT); saveT = null;
    const w = () => { saveT = null; try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { toast('Could not save. Is storage full?'); } };
    now ? w() : (saveT = setTimeout(w, 250));
  };
  // Flush only a pending (debounced) save; never overwrite storage with an unchanged copy.
  window.addEventListener('pagehide', () => { if (saveT) save(true); });

  const dateOf = (n) => addDays(parseISO(S.start), n - 1);
  const rawDayNum = () => diffDays(parseISO(S.start), new Date()) + 1;
  const todayN = () => Math.max(1, Math.min(365, rawDayNum()));
  const isTraining = (d) => !!d.session;
  const unit = () => S.units; // bodyweight only

  // ---------- log helpers ----------
  function ensureLog(n) {
    if (!S.logs[n]) S.logs[n] = { ex: {}, note: '', done: false };
    return S.logs[n];
  }
  function setsFor(n, item) {
    const lg = S.logs[n];
    if (lg && lg.ex && lg.ex[item.id]) return lg.ex[item.id];
    return Array.from({ length: item.sets }, () => ({ r: '', ok: false }));
  }
  function ensureSets(n, item) {
    const lg = ensureLog(n);
    if (!lg.ex[item.id]) lg.ex[item.id] = setsFor(n, item);
    return lg.ex[item.id];
  }
  const num = (v) => { const x = parseFloat(String(v).replace(',', '.')); return isFinite(x) ? x : 0; };
  const fmtW = (w) => (Math.round(w * 10) / 10).toString();
  // Exercises held for time. Everything else counts reps.
  const TIMED = new Set(Object.keys(EX).filter((id) => EX[id].timed));
  for (const p of P.PHASES) for (const k in p.sessions || {}) for (const x of p.sessions[k]) if (/\ds$/.test(x.reps)) TIMED.add(x.id);

  function lastPerf(id, beforeN) {
    const ns = Object.keys(S.logs).map(Number).filter((k) => k < beforeN).sort((a, b) => b - a);
    for (const k of ns) {
      const sets = S.logs[k].ex && S.logs[k].ex[id];
      if (sets && sets.some((s) => num(s.r))) return { n: k, sets };
    }
    return null;
  }
  const setStr = (id, sets) => `${sets.map((s) => num(s.r)).filter(Boolean).join(', ')} ${TIMED.has(id) ? 'sec' : 'reps'}`;
  function history(id) {
    const out = [];
    for (const k of Object.keys(S.logs).map(Number).sort((a, b) => a - b)) {
      const done = ((S.logs[k].ex && S.logs[k].ex[id]) || []).filter((s) => num(s.r));
      if (done.length) out.push({ n: k, sets: done, total: done.reduce((t, s) => t + num(s.r), 0) });
    }
    return out;
  }
  const repTarget = (reps) => { const m = String(reps).match(/\d+/); return m ? m[0] : ''; };

  // ---------- toast ----------
  let toastT;
  function toast(msg) {
    let t = $('.toast');
    if (!t) { t = document.createElement('div'); t.className = 'toast'; document.body.appendChild(t); }
    t.textContent = msg; t.classList.remove('hidden');
    clearTimeout(toastT); toastT = setTimeout(() => t.classList.add('hidden'), 2200);
  }

  // ---------- rest timer ----------
  const T = { end: 0, total: 0, iv: null, ctx: null, lock: null };
  const timerEl = $('#timer');
  function beep() {
    try {
      T.ctx = T.ctx || new (window.AudioContext || window.webkitAudioContext)();
      const o = T.ctx.createOscillator(), g = T.ctx.createGain();
      o.frequency.value = 880; o.connect(g); g.connect(T.ctx.destination);
      g.gain.setValueAtTime(0.0001, T.ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.3, T.ctx.currentTime + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, T.ctx.currentTime + 0.5);
      o.start(); o.stop(T.ctx.currentTime + 0.55);
    } catch (e) { /* no audio */ }
  }
  function startTimer(sec, label) {
    T.total = sec; T.end = Date.now() + sec * 1000;
    $('#timerL').textContent = label || 'Rest';
    timerEl.classList.remove('hidden', 'done');
    // iOS only allows sound that was unlocked by a tap, and suspends it when the app is in the background.
    try { T.ctx = T.ctx || new (window.AudioContext || window.webkitAudioContext)(); if (T.ctx.state !== 'running') T.ctx.resume().catch(() => {}); } catch (e) { /* */ }
    if ('wakeLock' in navigator && !T.lock) navigator.wakeLock.request('screen').then((l) => { T.lock = l; l.addEventListener('release', () => (T.lock = null)); }).catch(() => {});
    clearInterval(T.iv); T.iv = setInterval(tickTimer, 250); tickTimer();
  }
  function tickTimer() {
    const left = Math.max(0, Math.ceil((T.end - Date.now()) / 1000));
    $('#timerT').textContent = `${Math.floor(left / 60)}:${pad(left % 60)}`;
    $('#timerBar').style.width = `${T.total ? (left / T.total) * 100 : 0}%`;
    if (left <= 0) {
      clearInterval(T.iv); T.iv = null;
      timerEl.classList.add('done'); $('#timerL').textContent = 'Go! Next set';
      beep(); if (navigator.vibrate) navigator.vibrate([200, 100, 200]);
      setTimeout(() => { if (!T.iv) timerEl.classList.add('hidden'); }, 6000);
    }
  }
  timerEl.addEventListener('click', (e) => {
    const b = e.target.closest('[data-timer]'); if (!b) return;
    if (b.dataset.timer === 'add') {
      if (!T.iv) startTimer(15, 'Rest'); else { T.end += 15000; T.total += 15; tickTimer(); }
    } else { clearInterval(T.iv); T.iv = null; timerEl.classList.add('hidden'); }
  });

  // ---------- figures ----------
  function mountFigs(root = view) {
    for (const el of $$('[data-fig]', root)) {
      const ex = EX[el.dataset.fig];
      if (ex) el.__ctl = FIG.mount(el, ex, { thumb: el.hasAttribute('data-thumb') });
    }
  }

  // ---------- icons ----------
  const I = {
    left: '<svg viewBox="0 0 24 24"><path d="M15 18l-6-6 6-6"/></svg>',
    right: '<svg viewBox="0 0 24 24"><path d="M9 18l6-6-6-6"/></svg>',
    check: '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    info: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/></svg>',
    play: '<svg viewBox="0 0 24 24"><path d="M7 5l12 7-12 7z"/></svg>',
    pause: '<svg viewBox="0 0 24 24"><path d="M8 5v14M16 5v14"/></svg>',
    back: '<svg viewBox="0 0 24 24"><path d="M15 18l-6-6 6-6"/></svg>',
  };

  // ---------- how-to: shared by the workout page (inline) and the exercise page ----------
  const stageHtml = () => `<div class="stage">
        <div class="views chips">${FIG.VIEWS.map(([n, y]) => `<button class="chip" data-y="${y}">${n}</button>`).join('')}<button class="chip" data-orbit>360° ⟳</button></div>
        <div class="bigfig"></div>
        <div class="ctr"><button class="iconbtn" data-play aria-label="Pause">${I.pause}</button>
          <div class="seg spd"><button data-s="0.5">0.5×</button><button data-s="1" class="on">1×</button><button data-s="1.5">1.5×</button></div>
          <span class="xs mu grow" style="text-align:right">Drag to rotate</span></div></div>
      <div class="mleg"><span><i style="background:var(--mus1)"></i>Primary</span><span><i style="background:var(--mus2)"></i>Secondary</span></div>`;
  const stepsHtml = (x) => `<div class="card"><h3>How to do it</h3><ol class="clean sm">${x.steps.map((s) => `<li>${esc(s)}</li>`).join('')}</ol>
        ${x.safety ? `<div class="safety">⚠️ ${esc(x.safety)}</div>` : ''}</div>
      <div class="card"><h3>Key cues</h3><ul class="clean sm">${x.cues.map((s) => `<li>${esc(s)}</li>`).join('')}</ul>
        <h3 style="margin-top:12px">Common mistakes</h3><ul class="clean sm">${x.mistakes.map((s) => `<li>${esc(s)}</li>`).join('')}</ul></div>`;
  const musclesHtml = (x) => `<div class="card"><h3>Muscles worked</h3>
        <div class="maps" style="margin-top:8px"><div>${BODYMAP.svg('front', x, null)}</div><div>${BODYMAP.svg('back', x, null)}</div></div>
        <div class="mtags">${x.primary.map((m) => `<span class="mtag p">${esc(MN[m])}</span>`).join('')}${x.secondary.map((m) => `<span class="mtag s">${esc(MN[m])}</span>`).join('')}</div></div>`;
  const howtoHtml = (id, label) => `<details class="howto" data-howto="${id}"><summary>${esc(label || 'How to')}</summary><div class="howto-in"></div></details>`;

  function bindStage(root, x) {
    const stage = $('.stage', root), chips = $$('.views .chip', stage);
    const ctl = FIG.mount($('.bigfig', stage), x, { interactive: true, yaw: LIB.view != null ? LIB.view : undefined });
    const mark = (y) => chips.forEach((b) => b.classList.toggle('on', y === 'orbit' ? b.hasAttribute('data-orbit') : b.dataset.y != null && +b.dataset.y === y));
    mark(FIG.VIEWS.some(([, y]) => y === ctl.yaw) ? ctl.yaw : null);
    ctl.onview = () => mark(null);
    $('.views', stage).onclick = (e) => {
      const b = e.target.closest('.chip'); if (!b) return;
      if (b.hasAttribute('data-orbit')) { const on = !ctl.orbit; ctl.setOrbit(on); mark(on ? 'orbit' : null); return; }
      const y = +b.dataset.y; LIB.view = y; ctl.setView(y); mark(y);
    };
    $('[data-play]', stage).onclick = (e) => { const on = ctl.toggle(), b = e.currentTarget; b.innerHTML = on ? I.pause : I.play; b.setAttribute('aria-label', on ? 'Pause' : 'Play'); };
    $('.spd', stage).onclick = (e) => { const b = e.target.closest('button'); if (!b) return; ctl.setSpeed(+b.dataset.s); $$('.spd button', stage).forEach((q) => q.classList.toggle('on', q === b)); };
    return ctl;
  }
  // Built when opened and torn down when closed, so only the visible animation runs.
  function syncHowto(el) {
    const box = $('.howto-in', el), x = EX[el.dataset.howto];
    if (el.open && !box.firstChild) {
      const nested = el.parentElement.closest('.howto');
      box.innerHTML = stageHtml() + stepsHtml(x) + musclesHtml(x)
        + (!nested && x.alt && x.alt.length ? `<div class="card"><h3>Swap options</h3><p class="xs mu" style="margin:4px 0 8px">Use these if the equipment is taken or the movement does not suit you.</p>${x.alt.map((a) => howtoHtml(a, EX[a].name)).join('')}</div>` : '');
      bindStage(box, x);
    } else if (!el.open && box.firstChild) {
      $$('.bigfig', box).forEach((f) => f.__fig && f.__fig.destroy());
      box.innerHTML = '';
    }
  }
  view.addEventListener('toggle', (e) => { if (e.target.matches && e.target.matches('.howto')) syncHowto(e.target); }, true);

  // =====================================================================
  // VIEWS
  // =====================================================================
  function viewWelcome() {
    const t = new Date();
    const nextMon = addDays(t, (8 - t.getDay()) % 7);
    view.innerHTML = `
      <div class="card welcome">
        <div class="figwrap" data-fig="goblet_squat"></div>
        <h1>Your full-body year starts here</h1>
        <p class="mu">365 days, 3 full-body sessions a week, about 60 minutes each. Built for a beginner chasing muscle and strength, with recovery and cardio days in between.</p>
        <div class="field"><label for="wStart">Program start date (Day 1 = Session A)</label>
          <input type="date" id="wStart" value="${iso(nextMon)}">
          <div class="xs mu" style="margin-top:6px">Tip: start on a Monday for a Mon / Wed / Fri lifting rhythm. You can change this later.</div></div>
        <button class="btn pri block" style="margin-top:18px" id="wGo">Start my program</button>
        <button class="btn ghost block" style="margin-top:8px" id="wToday">Start today instead</button>
        <label class="btn ghost block" style="margin-top:8px">Restore a backup<input type="file" accept="application/json,.json" class="hidden" data-import></label>
      </div>
      ${installCard()}
      <div class="card sm mu">Check with a doctor before starting a new training program, especially if you have injuries or health conditions. Stop any exercise that causes sharp pain.</div>`;
    const go = (d) => { S.start = d; save(true); keepStorage(); location.hash = '#/today'; route(); };
    $('#wGo').onclick = () => go($('#wStart').value || iso(new Date()));
    $('#wToday').onclick = () => go(iso(new Date()));
    mountFigs();
  }

  // ---------------- DAY ----------------
  function viewDay(n) {
    const d = P.getDay(n);
    const lg = S.logs[n] || {};
    const date = dateOf(n);
    const tn = rawDayNum();
    const rel = n === tn ? 'Today' : n === tn - 1 ? 'Yesterday' : n === tn + 1 ? 'Tomorrow' : fmtDate(date, { weekday: 'long' });
    let h = `
      <div class="dayhead">
        <a class="iconbtn" href="#/day/${Math.max(1, n - 1)}" aria-label="Previous day">${I.left}</a>
        <div class="t"><div class="big">Day ${n}<span class="mu" style="font-weight:600"> / 365</span></div>
          <div class="sm mu">${esc(rel)} · ${fmtDate(date)} · Week ${d.week}</div></div>
        <a class="iconbtn" href="#/day/${Math.min(365, n + 1)}" aria-label="Next day">${I.right}</a>
      </div>`;
    if (n !== tn && tn >= 1 && tn <= 365) h += `<a class="btn ghost block" style="margin:-4px 0 12px" href="#/today">Jump to today (Day ${tn})</a>`;
    if (tn < 1 && n === 1) h += `<div class="note">Your program starts ${fmtDate(parseISO(S.start), { weekday: 'long', month: 'long', day: 'numeric' })}. Preview Day 1 below.</div>`;

    if (n === tn) h += installCard();
    h += `<div class="card hero" style="--phase:${d.color}">
      <div class="row wrap" style="gap:6px"><span class="pill"><span class="dot" style="background:${d.color}"></span>${esc(d.phaseName)}</span>
      ${isTraining(d) ? `<span class="pill">Target RPE ${esc(d.rpe)}</span><span class="pill">~${d.minutes} min</span>` : ''}</div>
      <h1>${esc(d.title)}</h1>
      <div class="sm mu">${esc(d.goal)}</div>
      ${isTraining(d) ? `<details style="margin-top:10px"><summary class="sm">How to progress this block</summary><p class="sm" style="margin:8px 0 0">${esc(d.progression)}</p>
        <p class="xs mu" style="margin:8px 0 0">RPE = how hard a set felt on a 1–10 scale. RPE 7 means about 3 reps left in the tank, RPE 8 means 2, RPE 9 means 1.</p></details>` : ''}
    </div>`;

    if (lg.done) h += `<div class="done-banner">${I.check.replace('<svg', '<svg width="20" height="20" style="stroke:currentColor;fill:none;stroke-width:2.6"')} Completed${lg.doneAt ? ' · ' + fmtDate(new Date(lg.doneAt), { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }) : ''}</div>`;

    if (isTraining(d)) {
      h += `<details class="card"><summary>Warm-up · 8–10 min</summary><ul class="clean sm">${P.WARMUP.map((w) => `<li>${esc(w)}</li>`).join('')}</ul></details>`;
      h += `<div class="sect-title">Workout · ${d.items.length} exercises</div>`;
      d.items.forEach((it, i) => { h += exCard(n, it, i); });
      h += `<div class="card"><label class="sm" style="font-weight:650;display:block;margin-bottom:6px">Session notes</label>
        <textarea id="dayNote" rows="2" placeholder="How did it feel? Sleep, energy, pain…">${esc(lg.note || '')}</textarea></div>`;
      h += `<button class="btn ${lg.done ? '' : 'pri'} block finish" data-act="finish">${lg.done ? 'Mark as not completed' : 'Finish workout ✓'}</button>`;
    } else if (d.type === 'recovery') {
      h += `<div class="card"><h3>Easy movement · 20–30 min</h3><p class="sm mu" style="margin:6px 0 0">Walk briskly for 20–30 minutes (aim for 8,000+ steps today), then do this mobility circuit once or twice. It boosts blood flow and recovery without adding fatigue.</p>
        <ul class="mob">${P.MOBILITY.map((m) => `<li><span>${esc(m.name)}</span><span class="mu sm">${esc(m.dose)}</span></li>`).join('')}</ul></div>`;
      h += recoveryLog(n, lg);
    } else if (d.type === 'cardio') {
      h += `<div class="card"><h3>Zone 2 · 25–35 min</h3><p class="sm mu" style="margin:6px 0 0">Bike, rower, elliptical or incline walk at a conversational pace. You should be able to speak in full sentences (roughly 60–70% of max heart rate). This builds your aerobic base, which speeds recovery between sets and sessions.</p>
        <p class="sm" style="margin:10px 0 0">Optional: finish with 2 rounds of Dead Bug ×10/side and Plank 30–45 s.</p>
        ${howtoHtml('dead_bug', 'How to: Dead Bug')}${howtoHtml('plank', 'How to: Plank')}</div>`;
      h += recoveryLog(n, lg);
    } else if (d.type === 'rest') {
      h += `<div class="card"><h3>Full rest</h3><p class="sm mu" style="margin:6px 0 0">Muscle is built while you recover. Today: sleep 7–9 hours, eat about 0.7–1 g of protein per lb of bodyweight (1.6–2.2 g/kg), drink water, and take a relaxed walk if you like.</p></div>`;
    } else if (d.type === 'review') {
      h += `<div class="card"><h3>🎉 You made it, one full year</h3><ul class="clean sm">
        <li>Look back at your sets and reps on the <a href="#/progress">Progress</a> tab.</li>
        <li>Retake progress photos and measurements, and log your bodyweight.</li>
        <li>Export a backup in <a href="#/settings">Settings</a>.</li>
        <li>Year two: restart at the Hypertrophy block with your new weights, or move to a 4-day upper/lower split.</li></ul></div>`;
      h += recoveryLog(n, lg);
    }
    view.innerHTML = h;
    mountFigs();
  }

  function recoveryLog(n, lg) {
    return `<div class="card"><label class="sm" style="font-weight:650;display:block;margin-bottom:6px">Notes</label>
      <textarea id="dayNote" rows="2" placeholder="What did you do?">${esc(lg.note || '')}</textarea></div>
      <button class="btn ${lg.done ? '' : 'pri'} block finish" data-act="finish">${lg.done ? 'Mark as not done' : 'Mark as done ✓'}</button>`;
  }

  function exCard(n, it, i) {
    const ex = EX[it.id];
    const sets = setsFor(n, it);
    const okN = sets.filter((s) => s.ok).length;
    const last = lastPerf(it.id, n);
    const timed = TIMED.has(it.id);
    const tgt = repTarget(it.reps);
    const open = okN < sets.length && sets.some((s) => s.r || s.ok);
    let rows = `<div class="h">Set</div><div class="h">${timed ? 'Seconds' : 'Reps'}</div><div class="h">Done</div>`;
    sets.forEach((s, j) => {
      rows += `<div class="no">${j + 1}</div>
        <input type="text" inputmode="numeric" enterkeyhint="done" data-k="r" data-ex="${it.id}" data-i="${j}" value="${esc(s.r)}" placeholder="${esc(tgt || '–')}" autocomplete="off" aria-label="Set ${j + 1} ${timed ? 'seconds' : 'reps'}">
        <button class="chk ${s.ok ? 'on' : ''}" data-act="set" data-ex="${it.id}" data-i="${j}" aria-label="Mark set ${j + 1} done" aria-pressed="${!!s.ok}">${I.check}</button>`;
    });
    return `<div class="exc ${okN === sets.length ? 'complete' : ''} ${open ? 'open' : ''}" data-card="${it.id}">
      <div class="exc-head" data-act="toggle" role="button" tabindex="0" aria-expanded="${open}">
        <div class="thumb" data-fig="${it.id}" data-thumb></div>
        <div class="grow"><div class="nm">${i + 1}. ${esc(ex.name)}${ex.main ? ' <span style="color:var(--ac)">★</span>' : ''}</div>
          <div class="rx">${it.sets} × ${esc(it.reps)} · rest ${fmtRest(it.rest)}</div>
          ${last ? `<div class="last">Last: ${esc(setStr(it.id, last.sets))}</div>` : ''}</div>
        <span class="badge ${okN === sets.length ? 'full' : ''}" data-badge>${okN}/${sets.length}</span>
      </div>
      <div class="exc-body">
        ${it.note ? `<div class="note">${esc(it.note)}</div>` : ''}
        <div class="sets">${rows}</div>
        <div class="exc-actions">
          <button class="btn" data-act="addset" data-ex="${it.id}">+ Set</button>
          <button class="btn" data-act="delset" data-ex="${it.id}">− Set</button>
        </div>
        ${howtoHtml(it.id)}
      </div></div>`;
  }
  const fmtRest = (s) => (s >= 60 ? `${Math.floor(s / 60)}:${pad(s % 60)}` : `${s}s`);

  function refreshCardState(n, id) {
    const card = $(`[data-card="${id}"]`); if (!card) return;
    const sets = S.logs[n].ex[id];
    const okN = sets.filter((s) => s.ok).length;
    const b = $('[data-badge]', card);
    b.textContent = `${okN}/${sets.length}`;
    b.classList.toggle('full', okN === sets.length);
    card.classList.toggle('complete', okN === sets.length);
  }

  function setOpen(card, on) {
    card.classList.toggle('open', on);
    $('.exc-head', card).setAttribute('aria-expanded', on);
    if (!on) $$('.howto[open]', card).forEach((d) => { d.open = false; });
  }

  function dayActions(n) {
    view.onkeydown = (e) => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('.exc-head')) { e.preventDefault(); e.target.click(); } else if (e.key === 'Enter' && e.target.dataset.k) e.target.blur(); };
    view.onclick = (e) => {
      const a = e.target.closest('[data-act]'); if (!a) return;
      const d = P.getDay(n);
      const act = a.dataset.act;
      if (act === 'toggle') { setOpen(a.closest('.exc'), !a.closest('.exc').classList.contains('open')); return; }
      const it = d.items.find((x) => x.id === a.dataset.ex);
      if (act === 'set') {
        const sets = ensureSets(n, it), j = +a.dataset.i, s = sets[j];
        s.ok = !s.ok;
        if (s.ok) {
          const card = a.closest('.exc');
          const rIn = $(`input[data-i="${j}"]`, card);
          if (!s.r && rIn.placeholder !== '–') { s.r = rIn.placeholder; rIn.value = s.r; }
          const isLast = sets.every((x) => x.ok);
          const idx = d.items.indexOf(it);
          if (!isLast) startTimer(it.rest, `Rest · ${EX[it.id].name}`);
          else if (idx < d.items.length - 1) startTimer(Math.min(it.rest, 120), `Next: ${EX[d.items[idx + 1].id].name}`);
        }
        a.classList.toggle('on', s.ok); a.setAttribute('aria-pressed', s.ok);
        save(); refreshCardState(n, it.id);
        return;
      }
      if (act === 'addset') {
        const sets = ensureSets(n, it);
        sets.push({ r: '', ok: false });
        save(); rerenderKeepScroll(n, it.id); return;
      }
      if (act === 'delset') {
        const sets = ensureSets(n, it);
        if (sets.length > 1) sets.pop();
        save(); rerenderKeepScroll(n, it.id); return;
      }
      if (act === 'finish') {
        const lg = ensureLog(n);
        lg.done = !lg.done; lg.doneAt = lg.done ? Date.now() : null;
        save(true);
        if (lg.done) { toast(isTraining(d) ? 'Workout logged 💪' : 'Nice work!'); clearInterval(T.iv); T.iv = null; timerEl.classList.add('hidden'); }
        rerenderKeepScroll(n);
        if (lg.done) window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    };
    view.oninput = (e) => {
      const t = e.target;
      if (t.id === 'dayNote') { ensureLog(n).note = t.value; save(); return; }
      if (!t.dataset.k) return;
      const d = P.getDay(n);
      const it = d.items.find((x) => x.id === t.dataset.ex);
      const sets = ensureSets(n, it);
      sets[+t.dataset.i][t.dataset.k] = t.value.trim();
      save();
    };
  }

  function rerenderKeepScroll(n, openId) {
    const y = window.scrollY;
    const openIds = $$('.exc.open').map((x) => x.dataset.card);
    const howtos = $$('.exc > .exc-body > .howto[open]').map((x) => x.dataset.howto);
    if (openId && !openIds.includes(openId)) openIds.push(openId);
    FIG.cleanup();
    viewDay(n);
    for (const id of openIds) { const c = $(`[data-card="${id}"]`); if (c) setOpen(c, true); }
    for (const id of howtos) { const d = $(`[data-card="${id}"] .howto`); if (d) { d.open = true; syncHowto(d); } }
    window.scrollTo(0, y);
  }

  // ---------------- PLAN ----------------
  function viewPlan() {
    const tn = rawDayNum();
    const phases = P.PHASES;
    let h = `<div class="card"><h1>Your 365-day plan</h1>
      <p class="sm mu" style="margin:4px 0 0">Beginner · Muscle + Strength · 3 full-body sessions a week, about 60 min each. Started ${fmtDate(parseISO(S.start), { month: 'short', day: 'numeric', year: 'numeric' })}.</p>
      <div class="timeline">${phases.map((p) => `<i title="${esc(p.name)}" style="flex:${p.weeks[1] - p.weeks[0] + 1};background:${p.color}"></i>`).join('')}</div>
      <div class="legend">${phases.filter((p) => !p.deloadOf).map((p) => `<span><i class="sw" style="background:${p.color}"></i>${esc(p.name.split(' (')[0])}</span>`).join('')}<span><i class="sw" style="background:#8e8e93"></i>Deload</span></div>
    </div>`;

    h += `<div class="sect-title">Blocks</div>`;
    for (const p of phases) {
      if (p.deloadOf) continue;
      h += `<details class="card"><summary><span class="dot" style="width:10px;height:10px;border-radius:50%;background:${p.color};display:inline-block"></span>${esc(p.name)} <span class="mu sm" style="font-weight:500">· Wk ${p.weeks[0]}${Math.min(p.weeks[1], 52) > p.weeks[0] ? '–' + Math.min(p.weeks[1], 52) : ''}</span></summary>
        <p class="sm" style="margin:10px 0 6px">${esc(p.goal)}</p><p class="sm mu" style="margin:0 0 6px">${esc(p.progression)}</p>
        ${['A', 'B', 'C'].map((k) => `<h3 style="margin-top:12px">${p.key === 'test' ? ['Test 1', 'Test 2', 'Celebration'][['A', 'B', 'C'].indexOf(k)] : 'Session ' + k}</h3>
          <ul class="sess-list">${p.sessions[k].map((x) => `<li><a href="#/ex/${x.id}">${esc(EX[x.id].name)}</a><span class="mu">${x.sets} × ${esc(x.reps)}</span></li>`).join('')}</ul>`).join('')}
      </details>`;
    }
    h += `<div class="card sm"><b>Weekly rhythm</b><div class="legend" style="margin-top:8px">
      <span><i class="sw" style="background:var(--s3)"></i>A / B / C lifting</span><span><i class="sw" style="background:#4a8cff"></i>Active recovery</span>
      <span><i class="sw" style="background:#ff9f0a"></i>Zone-2 cardio</span><span><i class="sw" style="background:#3a4252"></i>Rest</span><span><i class="sw" style="background:var(--ac)"></i>Completed</span></div></div>`;

    h += `<div class="sect-title">Day by day · tap any day</div><div id="weeks">`;
    let lastPh = null;
    for (let w = 1; w <= 53; w++) {
      const first = (w - 1) * 7 + 1;
      if (first > 365) break;
      const d0 = P.getDay(first);
      if (d0.phaseName !== lastPh) { h += `<div class="phase-sep"><span class="dot" style="background:${d0.color}"></span>${esc(d0.phaseName)}</div>`; lastPh = d0.phaseName; }
      h += `<div class="wk" ${tn >= first && tn < first + 7 ? 'id="curwk"' : ''}><div class="lbl"><b>W${w}</b>${fmtDate(dateOf(first), { month: 'short', day: 'numeric' })}</div>`;
      for (let k = 0; k < 7; k++) {
        const n = first + k;
        if (n > 365) { h += '<div></div>'; continue; }
        const d = P.getDay(n);
        const lg = S.logs[n];
        const cls = ['dc', d.session ? 'tr' : d.type, lg && lg.done ? 'done' : '', n === tn ? 'today' : '', d.isDeload ? 'deload' : ''].join(' ');
        const label = d.type === 'review' ? '★' : d.session || '';
        h += `<a class="${cls}" href="#/day/${n}" aria-label="Day ${n}: ${esc(d.title)}">${label}</a>`;
      }
      h += `</div>`;
    }
    h += `</div>`;
    view.innerHTML = h;
    const cw = $('#curwk');
    if (cw) setTimeout(() => cw.scrollIntoView({ block: 'center' }), 50);
  }

  // ---------------- LIBRARY ----------------
  function viewLibrary() {
    const eqs = ['All', 'Barbell', 'Dumbbell', 'Machine', 'Cable', 'Bodyweight'];
    view.innerHTML = `
      <input type="search" id="libQ" placeholder="Search ${Object.keys(EX).length} exercises…" value="${esc(LIB.q)}" style="margin-bottom:10px">
      <div class="maps pick" id="libMaps"></div>
      <div class="row" style="margin:10px 0" id="libSel"></div>
      <div class="chips" id="libEq">${eqs.map((e) => `<button class="chip ${LIB.eq === e ? 'on' : ''}" data-eq="${e}">${e}</button>`).join('')}</div>
      <div class="sect-title" id="libCount"></div>
      <div class="exgrid" id="exgrid"></div>`;
    renderLibMaps(); renderLibGrid();
    $('#libQ').oninput = (e) => { LIB.q = e.target.value; renderLibGrid(); };
    $('#libEq').onclick = (e) => { const b = e.target.closest('[data-eq]'); if (!b) return; LIB.eq = b.dataset.eq; $$('#libEq .chip').forEach((c) => c.classList.toggle('on', c === b)); renderLibGrid(); };
    $('#libMaps').onclick = (e) => { const m = e.target.closest('[data-m]'); if (!m) return; LIB.m = LIB.m === m.dataset.m ? null : m.dataset.m; renderLibMaps(); renderLibGrid(); };
    $('#libSel').onclick = (e) => { if (e.target.closest('[data-clear]')) { LIB.m = null; renderLibMaps(); renderLibGrid(); } };
  }
  function renderLibMaps() {
    $('#libMaps').innerHTML = `<div class="mapbox"><span class="xs mu">FRONT</span>${BODYMAP.svg('front', null, LIB.m)}</div><div class="mapbox"><span class="xs mu">BACK</span>${BODYMAP.svg('back', null, LIB.m)}</div>`;
    $('#libSel').innerHTML = LIB.m
      ? `<span class="pill ac">${esc(MN[LIB.m])}</span><button class="btn ghost" style="padding:4px 12px" data-clear>Clear ✕</button>`
      : `<span class="sm mu">Tap a muscle to filter exercises</span>`;
  }
  function renderLibGrid() {
    FIG.cleanup();
    const q = LIB.q.trim().toLowerCase();
    const list = Object.values(EX).filter((x) =>
      (!q || x.name.toLowerCase().includes(q) || x.primary.concat(x.secondary).some((m) => MN[m].toLowerCase().includes(q))) &&
      (LIB.eq === 'All' || x.eq === LIB.eq) &&
      (!LIB.m || x.primary.includes(LIB.m) || x.secondary.includes(LIB.m)))
      .sort((a, b) => (LIB.m ? (b.primary.includes(LIB.m) - a.primary.includes(LIB.m)) : 0) || a.name.localeCompare(b.name));
    $('#libCount').textContent = `${list.length} exercise${list.length === 1 ? '' : 's'}`;
    $('#exgrid').innerHTML = list.length ? list.map((x) => `
      <a class="excard" href="#/ex/${x.id}"><div class="thumb" data-fig="${x.id}" data-thumb></div>
      <div class="in"><div class="nm">${esc(x.name)}</div><div class="tg">${esc(x.eq)} · ${x.primary.map((m) => MN[m]).join(', ')}</div></div></a>`).join('')
      : `<div class="empty" style="grid-column:1/-1">No exercises match. Try clearing a filter.</div>`;
    mountFigs($('#exgrid'));
  }

  // ---------------- EXERCISE DETAIL ----------------
  function viewExercise(id, from) {
    const x = EX[id];
    if (!x) { view.innerHTML = `<div class="empty">Exercise not found.</div>`; return; }
    const hist = history(id);
    const backHref = from ? `#/day/${from}` : '#/ex';
    let h = `<div class="row" style="margin-bottom:12px"><a class="iconbtn" href="${backHref}" aria-label="Back">${I.back}</a>
      <div class="grow"><h1 style="font-size:20px">${esc(x.name)}</h1><div class="sm mu">${esc(x.cat)} · ${esc(x.eq)} · ${esc(x.level)}</div></div></div>
      ${stageHtml()}
      <div style="height:12px"></div>${musclesHtml(x)}${stepsHtml(x)}`;
    if (x.alt && x.alt.length) h += `<div class="card"><h3>Swap options</h3><p class="xs mu" style="margin:4px 0 8px">Use these if the equipment is taken or the movement does not suit you.</p><div class="chips wrap" style="flex-wrap:wrap">${x.alt.map((a) => `<a class="chip" href="#/ex/${a}">${esc(EX[a].name)}</a>`).join('')}</div></div>`;
    h += `<div class="card"><h3>Your history</h3>`;
    if (!hist.length) h += `<div class="empty">No sets logged yet. They will show up here after your first session.</div>`;
    else {
      const what = TIMED.has(id) ? 'seconds' : 'reps';
      if (hist.length >= 2) h += `<div class="xs mu" style="margin:6px 0 2px">Total ${what} per session</div>${lineChart(hist.map((r) => ({ x: r.n, y: r.total })))}`;
      h += `<table class="hist"><tr><th>Day</th><th>Sets</th><th>Total ${what}</th></tr>${hist.slice(-10).reverse().map((r) => `<tr><td><a href="#/day/${r.n}">D${r.n}</a><div class="xs mu">${fmtDate(dateOf(r.n), { month: 'short', day: 'numeric' })}</div></td>
        <td class="sm">${r.sets.map((s) => num(s.r)).join(', ')}</td><td class="sm">${r.total}</td></tr>`).join('')}</table>`;
    }
    h += `</div>`;
    view.innerHTML = h;
    bindStage(view, x);
  }

  // ---------------- PROGRESS ----------------
  function viewProgress() {
    const tn = todayN();
    let trainingDone = 0, scheduled = 0, reps = 0, setCount = 0;
    for (let n = 1; n <= Math.min(365, rawDayNum()); n++) { const d = P.getDay(n); if (d.session) scheduled++; }
    for (const k in S.logs) {
      const lg = S.logs[k], d = P.getDay(+k);
      if (lg.done && d.session) trainingDone++;
      for (const id in lg.ex || {}) for (const s of lg.ex[id]) { if (num(s.r) || s.ok) setCount++; if (!TIMED.has(id)) reps += num(s.r); }
    }
    const curWeek = Math.ceil(tn / 7);
    const weekDone = (w) => { let c = 0; for (let n = (w - 1) * 7 + 1; n <= Math.min(365, w * 7); n++) { const lg = S.logs[n]; if (lg && lg.done && P.getDay(n).session) c++; } return c; };
    let streak = 0;
    for (let w = curWeek; w >= 1; w--) { const c = weekDone(w); if (c >= 3) streak++; else if (w !== curWeek) break; }
    const adh = scheduled ? Math.round((trainingDone / scheduled) * 100) : 0;

    let h = `<h1 style="margin:2px 4px 12px">Progress</h1>
      <div class="tiles">
        <div class="tile"><div class="v">${trainingDone}</div><div class="k">Workouts completed</div></div>
        <div class="tile"><div class="v">${adh}%</div><div class="k">Adherence (${trainingDone}/${scheduled} so far)</div></div>
        <div class="tile"><div class="v">${weekDone(curWeek)}/3</div><div class="k">Sessions this week</div></div>
        <div class="tile"><div class="v">${streak}</div><div class="k">Week streak (3/3)</div></div>
        <div class="tile"><div class="v">${setCount.toLocaleString()}</div><div class="k">Sets logged</div></div>
        <div class="tile"><div class="v">${reps.toLocaleString()}</div><div class="k">Reps logged</div></div>
        <div class="tile" style="grid-column:1/-1"><div class="v">${Math.round((tn / 365) * 100)}%</div><div class="k">of the year</div></div>
      </div>`;

    const weeks = [];
    for (let w = Math.max(1, curWeek - 11); w <= curWeek; w++) weeks.push({ w, c: weekDone(w) });
    h += `<div class="card"><h3>Workouts per week</h3>${barChart(weeks, curWeek)}</div>`;

    const withData = Object.values(EX).filter((x) => history(x.id).length);
    const sel = withData.find((x) => x.id === S.progLift) ? S.progLift : (withData[0] && withData[0].id);
    h += `<div class="card"><h3>Reps trend</h3>`;
    if (!withData.length) h += `<div class="empty">Log reps on any exercise to see your trend.</div>`;
    else {
      h += `<select id="liftSel" aria-label="Exercise" style="margin:8px 0">${withData.map((x) => `<option value="${x.id}" ${x.id === sel ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select>`;
      const hs = history(sel), diff = hs[hs.length - 1].total - hs[0].total;
      h += `<div class="row sm" style="margin-bottom:4px"><span class="mu grow">Total ${TIMED.has(sel) ? 'seconds' : 'reps'} per session</span><b>${hs[0].total} → ${hs[hs.length - 1].total}</b>
        <span class="pill ${diff >= 0 ? 'ac' : ''}">${diff >= 0 ? '+' : ''}${diff}</span></div>`;
      h += hs.length >= 2 ? lineChart(hs.map((r) => ({ x: r.n, y: r.total }))) : `<div class="empty">One more session to draw a trend.</div>`;
    }
    h += `</div>`;

    const bw = (S.bw || []).slice().sort((a, b) => a.d.localeCompare(b.d));
    h += `<div class="card"><h3>Bodyweight</h3>
      <div class="row" style="margin:8px 0"><input type="number" inputmode="decimal" id="bwIn" placeholder="Bodyweight (${unit()})" aria-label="Bodyweight" step="0.1"><button class="btn pri" id="bwAdd">Add</button></div>
      ${bw.length >= 2 ? lineChart(bw.map((b) => ({ x: diffDays(parseISO(S.start), parseISO(b.d)) + 1, y: b.v }))) : ''}
      ${bw.length ? `<table class="hist">${bw.slice(-5).reverse().map((b) => `<tr><td>${fmtDate(parseISO(b.d), { month: 'short', day: 'numeric', year: 'numeric' })}</td><td>${fmtW(b.v)} ${unit()}</td><td style="text-align:right"><button class="btn ghost" style="padding:2px 14px" data-bwdel="${b.d}">✕</button></td></tr>`).join('')}</table>` : `<div class="empty">Weigh in once a week, same time of day.</div>`}
    </div>`;
    view.innerHTML = h;
    const ls = $('#liftSel'); if (ls) ls.onchange = (e) => { S.progLift = e.target.value; save(); viewProgress(); };
    $('#bwAdd').onclick = () => {
      const v = num($('#bwIn').value); if (!v) return;
      S.bw = (S.bw || []).filter((b) => b.d !== iso(new Date())); S.bw.push({ d: iso(new Date()), v }); save(true); viewProgress();
    };
    view.onclick = (e) => { const b = e.target.closest('[data-bwdel]'); if (b) { S.bw = S.bw.filter((x) => x.d !== b.dataset.bwdel); save(true); viewProgress(); } };
  }

  function lineChart(pts) {
    const W = 340, H = 150, L = 36, R = 10, Tp = 10, B = 22;
    const xs = pts.map((p) => p.x), ys = pts.map((p) => p.y);
    let x0 = Math.min(...xs), x1 = Math.max(...xs); if (x0 === x1) { x0 -= 1; x1 += 1; }
    let y0 = Math.min(...ys), y1 = Math.max(...ys); const pd = (y1 - y0) * 0.15 || 5; y0 = Math.max(0, y0 - pd); y1 += pd;
    const X = (v) => L + ((v - x0) / (x1 - x0)) * (W - L - R), Y = (v) => Tp + (1 - (v - y0) / (y1 - y0)) * (H - Tp - B);
    const path = pts.map((p, i) => `${i ? 'L' : 'M'}${X(p.x).toFixed(1)},${Y(p.y).toFixed(1)}`).join('');
    const area = `${path}L${X(pts[pts.length - 1].x).toFixed(1)},${H - B}L${X(pts[0].x).toFixed(1)},${H - B}Z`;
    let g = '';
    for (let i = 0; i <= 3; i++) { const v = y0 + ((y1 - y0) * i) / 3; g += `<line class="gl" x1="${L}" x2="${W - R}" y1="${Y(v)}" y2="${Y(v)}"/><text x="${L - 6}" y="${Y(v) + 3}" text-anchor="end">${y1 - y0 < 12 && !(y1 - y0 >= 4 && ys.every(Number.isInteger)) ? v.toFixed(1) : Math.round(v)}</text>`; }
    g += `<text x="${L}" y="${H - 6}">Day ${pts[0].x}</text><text x="${W - R}" y="${H - 6}" text-anchor="end">Day ${pts[pts.length - 1].x}</text>`;
    return `<svg class="chart" viewBox="0 0 ${W} ${H}">${g}<path class="ar" d="${area}"/><path class="ln" d="${path}"/>${pts.map((p) => `<circle class="pt" cx="${X(p.x)}" cy="${Y(p.y)}" r="3"/>`).join('')}</svg>`;
  }
  function barChart(weeks, cur) {
    const W = 340, H = 130, B = 20, Tp = 8, n = weeks.length, gap = 6;
    const bw = (W - gap * (n - 1)) / n;
    let s = '';
    [1, 2, 3].forEach((v) => { const y = Tp + (1 - v / 3) * (H - Tp - B); s += `<line class="gl" x1="0" x2="${W}" y1="${y}" y2="${y}"/>`; });
    weeks.forEach((w, i) => {
      const hgt = (Math.min(w.c, 3) / 3) * (H - Tp - B), x = i * (bw + gap);
      s += `<rect class="br ${w.w === cur ? 'cur' : ''} ${w.c ? '' : 'zero'}" x="${x}" y="${H - B - Math.max(hgt, 3)}" width="${bw}" height="${Math.max(hgt, 3)}" rx="4"/>`;
      s += `<text x="${x + bw / 2}" y="${H - 5}" text-anchor="middle">W${w.w}</text>`;
    });
    return `<svg class="chart" viewBox="0 0 ${W} ${H}" style="margin-top:8px">${s}</svg>`;
  }

  // ---------------- BACKUP ----------------
  function exportBackup() {
    const name = `fit365-backup-${iso(new Date())}.json`;
    const blob = new Blob([JSON.stringify(S, null, 1)], { type: 'application/json' });
    const download = () => {
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name;
      document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
    };
    // Home-screen apps on iPhone can't download files, so use the share sheet (Save to Files) there.
    let file = null;
    try { file = new File([blob], name, { type: 'application/json' }); } catch (e) { /* old browser */ }
    if (isIOS && file && navigator.canShare && navigator.canShare({ files: [file] })) {
      navigator.share({ files: [file] }).catch((e) => { if (e.name !== 'AbortError') download(); });
    } else download();
  }
  function importBackup(f) {
    const rd = new FileReader();
    rd.onload = () => {
      let d;
      try {
        d = JSON.parse(rd.result);
        if (!d || !d.logs || typeof d.logs !== 'object' || !/^\d{4}-\d{2}-\d{2}$/.test(d.start)) throw new Error('bad');
      } catch (err) { toast('That file is not a Fit365 backup'); return; }
      if (S.start && !confirm('Replace all current data with this backup?')) return;
      d.units = d.units === 'kg' ? 'kg' : 'lb';
      d.bw = (Array.isArray(d.bw) ? d.bw : []).filter((b) => b && /^\d{4}-\d{2}-\d{2}$/.test(b.d) && isFinite(b.v));
      S = { v: 1, ...d }; save(true); keepStorage(); toast('Backup restored'); route();
    };
    rd.readAsText(f);
  }
  view.addEventListener('change', (e) => {
    if (!e.target.matches('[data-import]')) return;
    const f = e.target.files[0]; e.target.value = ''; if (f) importBackup(f);
  });

  // ---------------- SETTINGS ----------------
  function viewSettings() {
    view.innerHTML = `<h1 style="margin:2px 4px 12px">Settings</h1>
      <div class="card"><div class="field" style="margin:0"><label for="sStart">Program start date</label>
        <input type="date" id="sStart" value="${S.start}">
        <div class="xs mu" style="margin-top:6px">Logs are tied to program days (Day 1–365), so changing this shifts the calendar without losing anything.</div></div>
        <div class="field"><label>Bodyweight units</label><div class="seg" id="sUnits"><button data-u="lb" class="${S.units === 'lb' ? 'on' : ''}">lb</button><button data-u="kg" class="${S.units === 'kg' ? 'on' : ''}">kg</button></div>
        <div class="xs mu" style="margin-top:6px">Switching converts your bodyweight entries.</div></div></div>
      <div class="card"><h3>Backup</h3><p class="sm mu" style="margin:6px 0 10px">Your logs live only in this browser on this device. Export a backup regularly, and before you clear browser data or switch phones.</p>
        <div class="row"><button class="btn grow" id="sExport">Export backup</button><label class="btn grow" style="margin:0">Import backup<input type="file" accept="application/json,.json" class="hidden" data-import></label></div></div>
      <div class="card"><h3>Install on your phone</h3>${standalone() ? '<p class="sm mu" style="margin:6px 0 0">Installed. It works without a connection.</p>' : `<ul class="clean sm">
        <li><b>iPhone, Chrome:</b> tap Share in the address bar → <i>Add to Home Screen</i>.</li>
        <li><b>iPhone, Safari:</b> tap Share → <i>Add to Home Screen</i>.</li>
        <li><b>Android, Chrome:</b> ⋮ menu → <i>Add to Home screen</i>.</li></ul>
        <p class="sm mu" style="margin:10px 0 0">On iPhone the installed app keeps its own data. If you already have logs here, export a backup first, then choose <b>Restore a backup</b> the first time you open the app.</p>`}</div>
      <div class="card"><h3>Training essentials</h3><ul class="clean sm">
        <li><b>Protein:</b> 0.7–1 g per lb of bodyweight daily (1.6–2.2 g/kg).</li>
        <li><b>Calories:</b> a small surplus (+200–300 kcal) for muscle gain, or maintenance if you also want to lose fat.</li>
        <li><b>Sleep:</b> 7–9 hours. It is the best recovery tool there is.</li>
        <li><b>Missed a session?</b> Just do the next one. Never try to double up.</li>
        <li><b>Pain vs effort:</b> muscle burn is fine. Sharp or joint pain means stop, swap the exercise and get it checked.</li></ul></div>
      <div class="card"><button class="btn danger block" id="sReset">Reset all data</button></div>
      <p class="xs mu" style="text-align:center">Fit365 · everything is stored on your device · v2.0</p>`;
    $('#sStart').onchange = (e) => { if (e.target.value) { S.start = e.target.value; save(true); toast('Start date updated'); updatePill(); } };
    $('#sUnits').onclick = (e) => {
      const b = e.target.closest('button'); if (!b || b.dataset.u === S.units) return;
      const f = b.dataset.u === 'kg' ? 0.45359237 : 1 / 0.45359237;
      const r = (v) => { const x = num(v); return x ? String(Math.round(x * f * 2) / 2) : v; };
      // Weights logged in older versions are hidden but stay in the data, so keep them in the same unit.
      for (const k in S.logs) for (const id in S.logs[k].ex || {}) S.logs[k].ex[id].forEach((s) => { if (s.w) s.w = r(s.w); });
      (S.bw || []).forEach((x) => (x.v = Math.round(x.v * f * 10) / 10));
      S.units = b.dataset.u; save(true); viewSettings(); toast(`Switched to ${S.units}`);
    };
    $('#sExport').onclick = exportBackup;
    $('#sReset').onclick = () => {
      if (!confirm('Delete ALL logs and settings on this device? Export a backup first if you want to keep them.')) return;
      if (!confirm('Are you absolutely sure? This cannot be undone.')) return;
      localStorage.removeItem(KEY); S = load(); location.hash = '#/today'; route();
    };
  }

  // =====================================================================
  // ROUTER
  // =====================================================================
  function updatePill() {
    const p = $('#dayPill');
    if (!S.start) { p.textContent = 'Setup'; return; }
    const r = rawDayNum();
    p.textContent = r < 1 ? `Starts in ${1 - r}d` : r > 365 ? 'Year complete' : `Day ${r} · Wk ${Math.ceil(r / 7)}`;
  }
  let shownDate = '';
  function route() {
    FIG.cleanup();
    view.onclick = null; view.oninput = null; view.onkeydown = null;
    shownDate = iso(new Date());
    updatePill();
    if (!S.start) { setNav(''); viewWelcome(); return; }
    const raw = location.hash.replace(/^#\/?/, '') || 'today';
    const [path, qs] = raw.split('?');
    const [r, arg] = path.split('/');
    const params = new URLSearchParams(qs || '');
    const navKey = r === 'day' ? 'today' : r;
    setNav(navKey);
    if (r === 'today' || r === 'day') {
      const n = r === 'day' ? Math.max(1, Math.min(365, parseInt(arg, 10) || 1)) : todayN();
      viewDay(n); dayActions(n);
    } else if (r === 'plan') viewPlan();
    else if (r === 'ex' && arg) viewExercise(arg, params.get('from'));
    else if (r === 'ex') viewLibrary();
    else if (r === 'progress') viewProgress();
    else if (r === 'settings') viewSettings();
    else { location.hash = '#/today'; return; }
    if (!(r === 'plan')) window.scrollTo(0, 0);
  }
  function setNav(k) { $$('#nav a').forEach((a) => a.classList.toggle('on', a.dataset.r === k)); }
  window.addEventListener('hashchange', route);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { if (saveT) save(true); return; }
    // An installed app can stay open for days. Move to the new day when it comes back.
    if (shownDate !== iso(new Date()) && /^(#\/?(today)?)?$/.test(location.hash)) route(); else updatePill();
    checkUpdate();
  });

  // ---------- offline support and updates ----------
  let checkUpdate = () => {};
  route();
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
    const hadVersion = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (!hadVersion || $('.update')) return;
      const b = document.createElement('div'); b.className = 'update'; b.setAttribute('role', 'status');
      b.innerHTML = '<span class="grow">A new version is ready.</span><button class="btn pri">Update</button>';
      b.lastChild.onclick = () => { if (saveT) save(true); location.reload(); };
      document.body.appendChild(b);
    });
    navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then((reg) => {
      if (!reg) return;
      let last = Date.now();
      checkUpdate = () => { if (Date.now() - last > 3600e3) { last = Date.now(); reg.update().catch(() => {}); } };
    }).catch(() => {});
  }
})();
