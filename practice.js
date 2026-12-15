// Chairly mobile · practice app (the admin posting and filling shifts from a phone)
(function () {
  'use strict';
  const { D, S, $, $$, icon, esc, money, save, go, routes, acts, sheet, closeLayer, toast, buzz } = C;
  const B = S.biz;
  const PR = D.practice;
  const T = D.talent;
  const TODAY = D.today.iso;
  const shiftById = (id) => B.shifts.find((s) => s.id === id);
  const nowClock = () => { const d = new Date(); return `${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`; };
  const hours = (s) => C.paidHours(s.start, s.end);
  const pay = (s) => Math.round(s.rate * hours(s));
  const fee = (s) => Math.round(pay(s) * PR.fee);
  const when = (s) => `${C.dateLabel(s.iso)} · ${C.clock(s.start)}–${C.clock(s.end)}`;
  const firstName = (id) => (T[id] ? T[id].name : 'Someone');
  const FULL = { Mon: 'Monday', Tue: 'Tuesday', Wed: 'Wednesday', Thu: 'Thursday', Fri: 'Friday', Sat: 'Saturday', Sun: 'Sunday' };
  const weekday = (iso) => FULL[C.dateLabel(iso).split(' ')[0]];
  const ranked = (role) => Object.keys(T).filter((k) => !!T[k].assistant === (role === 'Dental assistant')).sort((a, b) => T[b].show - T[a].show || (T[b].fav ? 1 : 0) - (T[a].fav ? 1 : 0));

  // ---------- Plain-words parser: "Need an RDH this Friday, 8 to 5. Three perio patients." ----------
  const WORDS = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12 };
  const DAYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
  function parsePost(text) {
    const t = ' ' + text.toLowerCase() + ' ';
    const found = {};
    // Role
    let role = 'Hygienist';
    if (/\b(assistant|rda|da|cda|assisting)\b/.test(t)) { role = 'Dental assistant'; found.role = true; } else if (/\b(rdh|hygien\w*)\b/.test(t)) found.role = true;
    // Location
    let loc = 'Riverside';
    const l = PR.locations.find((x) => t.includes(x.name.toLowerCase()));
    if (l) { loc = l.name; found.loc = true; }
    // Date
    const todayDow = C.parseISO(TODAY).getUTCDay();
    let iso = C.addDays(TODAY, 1);
    const md = t.match(/\b(\d{1,2})\s*(?:st|nd|rd|th)?\s*(dec|jan)\w*/) || t.match(/\b(dec|jan)\w*\s*(\d{1,2})\b/);
    if (/\btoday\b/.test(t)) { iso = TODAY; found.date = true; }
    else if (/\btomorrow\b/.test(t)) { iso = C.addDays(TODAY, 1); found.date = true; }
    else if (md) {
      const day = Number(/\d/.test(md[1]) ? md[1] : md[2]); const mon = /\d/.test(md[1]) ? md[2] : md[1];
      iso = (mon === 'jan' ? '2027-01-' : '2026-12-') + String(day).padStart(2, '0'); found.date = true;
    } else {
      const m = t.match(/\b(next\s+)?(sun|mon|tue|wed|thu|fri|sat)[a-z]*\b/);
      if (m) {
        let diff = (DAYS.indexOf(m[2]) - todayDow + 7) % 7; if (diff === 0) diff = 7; if (m[1]) diff += 7;
        iso = C.addDays(TODAY, diff); found.date = true;
      }
    }
    // Hours
    let start = '08:00'; let end = '17:00';
    const tm = t.match(/(\d{1,2})(?::(\d{2}))?\s*(am|pm)?\s*(?:to|-|–|until|till|thru)\s*(\d{1,2})(?::(\d{2}))?\s*(am|pm)?/);
    const hm = (h, m, ap, isEnd, sh) => {
      h = Number(h); m = Number(m || 0);
      if (ap) { if (ap === 'pm' && h < 12) h += 12; if (ap === 'am' && h === 12) h = 0; }
      else if (!isEnd) { if (h < 6) h += 12; }
      else if (h <= sh && h < 12) h += 12;
      return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
    };
    if (tm) { start = hm(tm[1], tm[2], tm[3], false); end = hm(tm[4], tm[5], tm[6], true, Number(start.slice(0, 2))); found.hours = true; }
    else if (/half[\s-]?day|morning/.test(t)) { start = '08:00'; end = '12:30'; found.hours = true; }
    // Patients and notes
    const pm = t.match(/\b(\d{1,2}|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)\s+(?:perio\s+|kids?\s+|srp\s+|new\s+)?(?:patients?|pts)\b/);
    const n = pm ? (WORDS[pm[1]] || Number(pm[1])) : 0;
    const tags = [];
    if (/perio/.test(t)) tags.push('Perio');
    if (/\bsrp\b|root planing/.test(t)) tags.push('SRP');
    if (/kid|pediatric|paeds/.test(t)) tags.push('Pediatric');
    if (/nitrous/.test(t)) tags.push('Nitrous');
    const doc = text.match(/\bDr\.?\s+([A-Z][a-z]+)/);
    const patients = n ? `${n}${tags.includes('Perio') ? ' · perio' : ''}` : '';
    if (n) found.patients = true;
    const notes = [doc ? `Assisting Dr. ${doc[1]}` : '', n ? `${n} ${tags.includes('Perio') ? 'perio ' : ''}patient${n > 1 ? 's' : ''} booked` : (tags.includes('Perio') ? 'Perio patients' : '')].filter(Boolean).join(', ');
    const suggested = PR.localRate[role] + 2;
    return { role, loc, iso, start, end, patients, notes: notes ? notes.charAt(0).toUpperCase() + notes.slice(1) + '.' : '', tags, rate: suggested, suggested, found, text, favFirst: true, backup: true };
  }

  // ---------- Live likes (simulated network) ----------
  function tick() {
    let changed = [];
    B.shifts.forEach((s) => {
      if (!s.createdAt || s.booked || !s.plan) return;
      s.plan.forEach((p) => {
        if (!p.done && Date.now() - s.createdAt >= p.at) {
          p.done = true;
          if (!s.likes.includes(p.id)) { s.likes.push(p.id); s.progress.push({ t: nowClock(), text: `${firstName(p.id)} liked it in the app` }); changed.push([s, p.id]); }
        }
      });
    });
    if (!changed.length) return;
    save(); C.updateBadges();
    const [s, who] = changed[changed.length - 1];
    if (location.hash === '#/biz/shift/' + s.id) { C.refresh(); buzz(8); }
    else if (S.session && S.session.mode === 'practice') toast(`${esc(firstName(who))} liked your ${esc(weekday(s.iso))} shift`, { label: 'View', run: () => go('#/biz/shift/' + s.id) });
  }
  setInterval(tick, 1000);

  // Called by the professional app when Priya likes or counters a practice shift
  C.biz = {
    proLiked(bizId, instant, rate) {
      const s = shiftById(bizId); if (!s || s.booked) return;
      if (!s.likes.includes('m1')) s.likes.unshift('m1');
      s.progress.push({ t: nowClock(), text: rate ? `Priya S. countered at ${money(rate)}/hr` : instant ? 'Priya S. booked it instantly (favourite, worked here 12×)' : 'Priya S. liked it in the app' });
      if (instant) book(s, 'm1', true);
      save();
    }
  };
  function book(s, id, fromPro) {
    s.booked = id;
    const others = s.likes.filter((x) => x !== id);
    s.backup = others[0] || ranked(s.role).find((x) => x !== id);
    s.progress.push({ t: nowClock(), text: `Booked ${firstName(id)} · licence and CPR checked` });
    s.progress.push({ t: nowClock(), text: `Backup on standby: ${firstName(s.backup)}` });
    const cardId = s.proCard || s.id;
    if (!fromPro && C.pro) {
      if (id === 'm1') C.pro.confirmed(cardId);
      else if (S.pro.liked[cardId]) C.pro.filled(cardId);
    }
    save();
  }

  // ---------- Today ----------
  const gapStatus = (g) => {
    const sid = B.gapPosted[g.id]; const s = sid && shiftById(sid);
    if (s && s.booked) return `<span class="badge green">Covered · ${esc(firstName(s.booked))}</span>`;
    if (s) return `<span class="badge blue">${s.likes.length} like${s.likes.length === 1 ? '' : 's'}</span>`;
    return g.status === 'predicted' ? '<span class="badge amber">Predicted</span>' : '<span class="badge red">Not offered</span>';
  };
  routes['biz/today'] = {
    tab: 'today', title: 'Today', pull: () => { C.refresh(); toast('Schedule checked. No new gaps.'); },
    top: () => ({ title: 'Today', actions: `<a class="icon-btn" href="#/biz/shifts" aria-label="Shifts">${icon('calendar')}<span class="badge-n" data-badge="shifts" hidden></span></a>` }),
    render: () => {
      const posted = B.shifts.filter((s) => s.createdAt).sort((a, b) => b.createdAt - a.createdAt);
      return `${C.ptr()}<section class="page">
        <p class="small muted" style="margin-top:8px">${esc(D.today.label)} · ${esc(PR.org)}</p>
        <h1 class="page-title" style="margin-top:4px">Morning, ${esc(PR.first)}</h1>
        <div class="kpis"><div class="kpi"><b>${PR.stats.fillRate}%</b><span>fill rate, 30 days</span></div><div class="kpi"><b class="num">$13.6K</b><span>production kept</span></div><div class="kpi"><b>${PR.stats.medianFill}</b><span>median fill</span></div></div>
        <a class="btn primary lg block" href="#/biz/post" style="margin-top:16px">${icon('plus', 'sm')}Post a shift</a>
        <h2 class="section-title">Gaps we see coming</h2>
        <div class="list">${D.gaps.map((g) => {
          const sid = B.gapPosted[g.id];
          return `<article class="card gap-card">
            <div class="between"><h3>${esc(g.date)} · ${C.clock(g.start)}–${C.clock(g.end)}</h3>${gapStatus(g)}</div>
            <p class="small">${esc(g.loc)} · ${esc(g.role)}</p>
            <p class="small muted">${esc(g.why)}</p>
            <div class="between"><span><span class="risk num">${money(g.risk)}</span> <span class="xs muted">at risk</span></span>
              ${sid ? `<a class="btn sm" href="#/biz/shift/${sid}">Open</a>` : `<a class="btn sm primary" href="#/biz/post/${g.id}">${icon('spark', 'sm')}Fill it</a>`}</div>
          </article>`;
        }).join('')}</div>
        ${posted.length ? `<h2 class="section-title">Posted from your phone</h2><div class="list">${posted.map(shiftItem).join('')}</div>` : ''}
      </section>`;
    }
  };

  // ---------- Post a shift ----------
  const gapText = { g2: 'Assistant for Dr. Lee Mon 21 Dec 7:30 to 4', g3: 'Hygienist at Oak Park Tue 22 Dec 8 to 5, 9 patients' };
  let postGap = null;
  routes['biz/post'] = {
    tab: 'post', noTabs: true, title: 'Post a shift', keepScroll: false,
    top: () => ({ back: '#/biz/today', title: 'New shift' }),
    render: (gap) => {
      postGap = gap || null;
      const seedText = (gap && gapText[gap]) || (B.draft ? B.draft.text : '');
      return `<section class="page stack" style="gap:14px">
        <h1 class="serif" style="font-size:28px;margin-top:6px">What do you need?</h1>
        <p class="muted small" style="margin-top:-6px">Write it like a text. We’ll draft the shift and suggest a rate.</p>
        <div class="composer-box">
          <label class="sr" for="post-text">Describe the shift</label>
          <textarea id="post-text" class="field" placeholder="Need an RDH this Friday, 8 to 5. Three perio patients." enterkeyhint="done">${esc(seedText)}</textarea>
          <button class="icon-btn mic" data-act="biz-mic" aria-label="Dictate">${icon('mic')}</button>
        </div>
        <div class="chips">${D.postExamples.map((x) => `<button class="chip" data-act="biz-example" data-text="${esc(x)}">${esc(x)}</button>`).join('')}</div>
        <button class="btn primary lg block" data-act="biz-draft">${icon('spark', 'sm')}Draft it</button>
        <div id="draft-slot">${B.draft && !gap ? draftHtml(B.draft) : ''}</div>
      </section>`;
    },
    mount: (main, gap) => {
      if (gap && gapText[gap]) { B.draft = parsePost(gapText[gap]); B.draft.fromGap = gap; save(); $('#draft-slot').innerHTML = draftHtml(B.draft); bindDraft(); }
      else if (B.draft) bindDraft();
      const ta = $('#post-text');
      ta.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); acts['biz-draft'](); } });
      autoGrow(ta);
    }
  };
  const autoGrow = (ta) => { const f = () => { ta.style.height = 'auto'; ta.style.height = Math.max(140, ta.scrollHeight + 2) + 'px'; }; ta.addEventListener('input', f); f(); };
  acts['biz-example'] = (el) => { $('#post-text').value = el.dataset.text; acts['biz-draft'](); };
  acts['biz-draft'] = () => {
    const text = $('#post-text').value.trim();
    if (!text) { toast('Type what you need first, like “RDH Friday 8 to 5”'); $('#post-text').focus(); return; }
    B.draft = parsePost(text); if (postGap) B.draft.fromGap = postGap; save();
    $('#draft-slot').innerHTML = draftHtml(B.draft); bindDraft(); buzz(6);
    setTimeout(() => $('#draft-slot').scrollIntoView({ behavior: 'smooth', block: 'start' }), 60);
  };
  acts['biz-mic'] = () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { toast('Dictation isn’t available in this browser. Use your keyboard’s mic key.'); return; }
    const r = new SR(); r.lang = 'en-US'; r.interimResults = false;
    r.onresult = (e) => { $('#post-text').value = e.results[0][0].transcript; acts['biz-draft'](); };
    r.onerror = () => toast('Couldn’t hear that. Try again.');
    r.start(); toast('Listening…');
  };
  function dateOptions(sel) {
    let out = '';
    for (let i = 0; i < 21; i++) { const iso = C.addDays(TODAY, i); out += `<option value="${iso}" ${iso === sel ? 'selected' : ''}>${i === 0 ? 'Today, ' : i === 1 ? 'Tomorrow, ' : ''}${C.dateLabel(iso)}</option>`; }
    if (!out.includes(`value="${sel}"`)) out += `<option value="${sel}" selected>${C.dateLabel(sel)}</option>`;
    return out;
  }
  function draftHtml(d) {
    const understood = [d.role, C.dateLabel(d.iso), `${C.clock(d.start)}–${C.clock(d.end)}`, d.loc].concat(d.patients ? [d.patients.replace(' · ', ' patients · ')] : []);
    const top = ranked(d.role).slice(0, 5);
    return `<article class="card draft" id="draft">
      <div class="between"><span class="spark">${icon('spark', 'sm')}Drafted from your message</span><button class="btn ghost sm" data-act="biz-clear">Clear</button></div>
      <div class="chips wrap">${understood.map((u) => `<span class="badge">${esc(u)}</span>`).join('')}</div>
      ${!d.found.date || !d.found.hours ? `<p class="xs muted">We assumed ${[!d.found.date ? 'tomorrow' : '', !d.found.hours ? '8:00–5:00' : ''].filter(Boolean).join(' and ')}. Change it below.</p>` : ''}
      <div class="grid2">
        <label class="label">Role<select class="field" data-f="role">${['Hygienist', 'Dental assistant'].map((r) => `<option ${r === d.role ? 'selected' : ''}>${r}</option>`).join('')}</select></label>
        <label class="label">Location<select class="field" data-f="loc">${PR.locations.map((l) => `<option ${l.name === d.loc ? 'selected' : ''}>${l.name}</option>`).join('')}</select></label>
      </div>
      <label class="label">Date<select class="field" data-f="iso">${dateOptions(d.iso)}</select></label>
      <div class="grid2">
        <label class="label">Starts<input class="field" type="time" data-f="start" value="${d.start}"></label>
        <label class="label">Ends<input class="field" type="time" data-f="end" value="${d.end}"></label>
      </div>
      <label class="label">Patients<input class="field" data-f="patients" value="${esc(d.patients)}" placeholder="e.g. 8 · 2 perio"></label>
      <label class="label">Note for the professional<input class="field" data-f="notes" value="${esc(d.notes)}" placeholder="Parking, who to ask for…"></label>
      <div>
        <p class="label" style="margin-bottom:6px">Hourly rate</p>
        <div class="stepper"><button type="button" data-rate="-1" aria-label="Lower by $1">${icon('minus')}</button><b class="num" id="d-rate" aria-live="polite">${money(d.rate)}</b><button type="button" data-rate="1" aria-label="Raise by $1">${icon('plus')}</button></div>
        <p class="xs muted" style="margin-top:8px" id="d-why">${rateWhy(d)}</p>
      </div>
      <div class="sum" id="d-sum">${sumHtml(d)}</div>
      <label class="between" style="cursor:pointer"><span class="small">Offer to favourites first for 2 hours</span><span class="toggle"><input type="checkbox" data-f="favFirst" ${d.favFirst ? 'checked' : ''}><span></span></span></label>
      <label class="between" style="cursor:pointer"><span class="small">Hold a backup on standby</span><span class="toggle"><input type="checkbox" data-f="backup" ${d.backup ? 'checked' : ''}><span></span></span></label>
      <div class="row" style="gap:10px"><div class="row" style="gap:0">${top.map((k, i) => C.av(T[k].initials, 'sm', `margin-left:${i ? -8 : 0}px;border:2px solid #fff`)).join('')}</div><p class="xs muted">Goes to the 12 people most likely to come, ranked by show-up record, skills and distance.</p></div>
      <p class="guarantee">${icon('shield', 'sm')}<span>Licence and CPR checked for you. If anyone drops out the backup is sent. Can’t fill it? You pay nothing.</span></p>
      <div class="sticky-cta"><button class="btn primary lg" data-act="biz-publish">Publish shift</button></div>
    </article>`;
  }
  const rateWhy = (d) => {
    const local = PR.localRate[d.role]; const diff = d.rate - local;
    if (d.rate === d.suggested) return `Suggested: ${money(diff)} above the local rate (${money(local)}/hr) so it fills fast. They earn ${money(Math.round(d.rate * C.paidHours(d.start, d.end)))}.`;
    if (diff < 0) return `${money(-diff)} below the local rate. It may take longer to fill. <button class="btn ghost sm" data-act="biz-rate-reset" style="height:28px;padding:0 6px">Use ${money(d.suggested)}</button>`;
    return `${money(diff)} above the local rate (${money(local)}/hr). <button class="btn ghost sm" data-act="biz-rate-reset" style="height:28px;padding:0 6px">Use ${money(d.suggested)}</button>`;
  };
  const sumHtml = (d) => {
    const h = C.paidHours(d.start, d.end); const p = Math.round(d.rate * h); const f = Math.round(p * PR.fee);
    return `<div><span class="muted">Professional’s pay · ${h} hrs × ${money(d.rate)}</span><span class="num">${money(p)}</span></div>
      <div><span class="muted">Chairly fee · 15%</span><span class="num">${money(f)}</span></div>
      <div class="total"><span>You pay if filled</span><span class="num">${money(p + f)}</span></div>`;
  };
  function bindDraft() {
    const card = $('#draft'); if (!card) return;
    const d = B.draft;
    const repaint = () => { $('#d-rate').textContent = money(d.rate); $('#d-why').innerHTML = rateWhy(d); $('#d-sum').innerHTML = sumHtml(d); save(); };
    $$('[data-f]', card).forEach((el) => el.addEventListener(el.type === 'checkbox' ? 'change' : 'input', () => {
      const f = el.dataset.f; d[f] = el.type === 'checkbox' ? el.checked : el.value;
      if (f === 'role') { d.suggested = PR.localRate[d.role] + 2; d.rate = d.suggested; }
      repaint();
    }));
    $$('[data-rate]', card).forEach((b) => b.addEventListener('click', () => { d.rate = Math.max(15, Math.min(95, d.rate + Number(b.dataset.rate))); buzz(4); repaint(); }));
    acts['biz-rate-reset'] = () => { d.rate = d.suggested; repaint(); };
  }
  acts['biz-clear'] = () => { B.draft = null; save(); $('#draft-slot').innerHTML = ''; $('#post-text').value = ''; $('#post-text').focus(); };
  acts['biz-publish'] = () => {
    const d = B.draft; if (!d) return;
    if (C.mins(d.end) <= C.mins(d.start)) { toast('The end time has to be after the start time.'); return; }
    const id = 'p' + Date.now().toString(36);
    const plan = d.role === 'Hygienist'
      ? [{ id: 'm4', at: 3500 }, { id: 'm2', at: 8000 }, { id: 'm3', at: 14000 }]
      : [{ id: 'm7', at: 3500 }, { id: 'm8', at: 9000 }];
    const s = {
      id, role: d.role, loc: d.loc, iso: d.iso, start: d.start, end: d.end, rate: d.rate, patients: d.patients, notes: d.notes, tags: d.tags,
      risk: d.role === 'Hygienist' ? 1400 : 800, likes: [], plan, createdAt: Date.now(), booked: null, backup: null, seen: 0, fromGap: d.fromGap || null,
      progress: [{ t: nowClock(), text: `Posted from ${PR.first}’s phone` }, { t: nowClock(), text: d.favFirst ? 'Offered to favourites and past temps first' : 'Sent to the 12 people most likely to come' }, { t: nowClock(), text: `Shown in the Chairly app within 10 mi · ${money(d.rate)}/hr` }]
    };
    B.shifts.push(s); if (d.fromGap) B.gapPosted[d.fromGap] = id;
    B.draft = null; save(); buzz([8, 30, 8]);
    go('#/biz/shift/' + id, true);
    toast('Published. It’s live in the Chairly app.', { label: 'See it as Priya', run: () => acts['switch-mode']() });
  };

  // ---------- Shift detail ----------
  function personHtml(s, id, i) {
    const p = T[id]; const isBooked = s.booked === id; const isBackup = s.backup === id;
    return `<article class="card person">
      <div class="top">${C.av(p.initials)}<div class="grow"><div class="between"><h3>${esc(p.name)}</h3>${i === 0 && !s.booked ? '<span class="badge green">Best fit</span>' : isBooked ? '<span class="badge green">Booked</span>' : isBackup ? '<span class="badge blue">Backup</span>' : ''}</div><p class="small muted">${esc(p.role)} · ${esc(p.dist)} · shows up ${p.show}%</p></div></div>
      <p class="small">${esc(p.facts)}</p>
      <div class="between"><span class="small muted">${esc(p.rating)} · ${money(p.rate)}/hr asked</span>
        <span class="row" style="gap:8px"><a class="btn sm" href="#/biz/chat/${id}" aria-label="Message ${esc(p.name)}">${icon('chat', 'sm')}</a>${s.booked ? '' : `<button class="btn sm primary" data-act="biz-book" data-id="${s.id}" data-who="${id}">Book</button>`}</span></div>
    </article>`;
  }
  routes['biz/shift'] = {
    tab: 'shifts', title: 'Shift', keepScroll: false,
    top: () => ({ back: '#/biz/shifts', title: 'Shift' }),
    render: (id) => {
      const s = shiftById(id); if (!s) return '<section class="page"><p class="muted">This shift isn’t here any more.</p></section>';
      let likes = s.likes.slice().sort((a, b) => (a === s.booked ? -1 : b === s.booked ? 1 : T[b].show - T[a].show));
      if (s.booked) likes = [s.booked].concat(s.backup && s.backup !== s.booked ? [s.backup] : []).concat(likes.filter((x) => x !== s.booked && x !== s.backup));
      return `<section class="page stack" style="gap:16px">
        <div><p class="small muted">${esc(s.loc)} · ${esc(s.role)}</p><h1 class="serif" style="font-size:30px;margin-top:4px">${esc(when(s))}</h1>
          <p class="small muted" style="margin-top:6px">${money(s.rate)}/hr · ${esc(s.patients || 'Full schedule')} · protects ${money(s.risk)} of production</p></div>
        ${s.booked ? `<div class="covered"><p class="xs" style="font-weight:600;letter-spacing:.05em;text-transform:uppercase">Covered</p><h2>${esc(firstName(s.booked))} took ${esc(weekday(s.iso))}</h2>
            <p class="small">Licence checked · starts ${C.clock(s.start, true)}</p><p class="small">Backup on standby: <b>${esc(firstName(s.backup))}</b> We confirm the night before; the backup steps in if plans change.</p></div>`
        : `<div class="status blue row"><span class="pulse" style="background:var(--blue)"></span><span>${s.likes.length ? `${s.likes.length} interested. Book the one you want.` : 'Live now. Sent to the 12 people most likely to come.'}</span></div>`}
        <h2 class="section-title" style="margin:8px 0 0">${s.booked ? 'Booked and backup' : 'Interested'}</h2>
        <div class="list" id="likes">${likes.length ? likes.map((k, i) => personHtml(s, k, i)).join('') : '<div class="card pad"><p class="small muted">Likes appear here the moment someone taps the heart in the Chairly app.</p></div>'}</div>
        <h2 class="section-title" style="margin:8px 0 0">Progress</h2>
        <ol class="timeline">${s.progress.map((p, i) => `<li class="${i === s.progress.length - 1 ? 'new' : ''}"><span class="t">${esc(p.t)}</span><span class="d"></span><span>${esc(p.text)}</span></li>`).join('')}
          ${s.booked ? '' : `<li class="next"><span class="t">Next</span><span class="d"></span><span>Partner marketplace at 9:00 tomorrow, if unfilled</span></li>`}</ol>
        <div class="card pad sum">
          <div><span class="muted">Professional’s pay · ${hours(s)} hrs</span><span class="num">${money(pay(s))}</span></div>
          <div><span class="muted">Chairly fee · 15%</span><span class="num">${money(fee(s))}</span></div>
          <div class="total"><span>${s.booked ? 'Charged after the shift' : 'You pay if filled'}</span><span class="num">${money(pay(s) + fee(s))}</span></div>
        </div>
        ${s.booked ? '' : `<div class="sticky-cta"><button class="btn lg" data-act="biz-boost" data-id="${s.id}">Raise rate $2</button><button class="btn lg" data-act="biz-share" data-id="${s.id}">${icon('send', 'sm')}Share</button></div>`}
      </section>`;
    },
    mount: (main, id) => { const s = shiftById(id); if (s) { s.seen = s.likes.length; save(); C.updateBadges(); } },
  };
  acts['biz-book'] = (el) => {
    const s = shiftById(el.dataset.id); const who = el.dataset.who; const p = T[who];
    const backup = s.likes.find((x) => x !== who) || ranked(s.role).find((x) => x !== who);
    sheet(`<h2>Book ${esc(p.name)}?</h2><p class="small muted" style="margin-bottom:14px">${esc(when(s))} at ${esc(s.loc)}</p>
      <div class="lines" style="margin-bottom:14px">
        <div><span>Pay</span><b class="num">${money(s.rate)}/hr · ${money(pay(s))}</b></div>
        <div><span>Chairly fee</span><b class="num">${money(fee(s))}</b></div>
        <div><span>Backup on standby</span><b>${esc(T[backup].name)}</b></div>
      </div>
      <p class="xs muted" style="margin-bottom:16px">Charged after the shift. If ${esc(p.name.split(' ')[0])} drops out, ${esc(T[backup].name.split(' ')[0])} is sent and you’re not charged twice.</p>
      <button class="btn primary lg block" id="book-go">Book ${esc(p.name)}</button><button class="btn ghost block" data-act="close-layer" style="margin-top:6px">Not yet</button>`,
    { label: 'Book', mount: (sh) => $('#book-go', sh).addEventListener('click', () => {
      book(s, who); closeLayer(); buzz([10, 40, 10]); toast(`${esc(p.name)} is booked. ${esc(T[s.backup].name)} is on standby.`); setTimeout(C.refresh, 60);
    }) });
  };
  acts['biz-boost'] = (el) => { const s = shiftById(el.dataset.id); s.rate += 2; s.progress.push({ t: nowClock(), text: `Rate raised to ${money(s.rate)}/hr` }); save(); buzz(6); C.refresh(); toast(`Rate is now ${money(s.rate)}/hr`); };
  acts['biz-share'] = async (el) => {
    const s = shiftById(el.dataset.id);
    const text = `${s.role} needed at ${PR.org} (${s.loc}), ${when(s)}, ${money(s.rate)}/hr. Pick it up in the Chairly app.`;
    try { if (navigator.share) { await navigator.share({ title: 'Chairly shift', text }); return; } await navigator.clipboard.writeText(text); toast('Shift details copied'); }
    catch (e) { if (e && e.name !== 'AbortError') toast('Couldn’t share from this browser'); }
  };

  // ---------- Shifts list ----------
  function shiftItem(s) {
    const unseen = Math.max(0, s.likes.length - (s.seen || 0));
    const st = s.booked ? `<span class="badge green">Covered · ${esc(firstName(s.booked))}</span>` : s.likes.length ? `<span class="badge blue">${s.likes.length} interested</span>` : '<span class="badge amber">Live · waiting</span>';
    return `<a class="item" href="#/biz/shift/${s.id}">
      <div class="datebox"><p class="dow">${C.dowShort(s.iso)}</p><p class="d">${C.dayNum(s.iso)}</p></div>
      <div class="grow"><div class="between"><h3>${esc(s.role)} · ${esc(s.loc)}</h3>${unseen && !s.booked ? '<span class="dot" aria-label="new likes"></span>' : ''}</div>
        <p class="meta">${C.clock(s.start)}–${C.clock(s.end)} · ${money(s.rate)}/hr</p><div>${st}</div></div></a>`;
  }
  let shiftTab = 'open';
  routes['biz/shifts'] = {
    tab: 'shifts', title: 'Shifts', pull: () => { tick(); C.refresh(); },
    top: () => ({ title: 'Shifts', actions: `<a class="btn sm primary" href="#/biz/post">${icon('plus', 'sm')}Post</a>` }),
    render: () => {
      const list = B.shifts.filter((s) => (shiftTab === 'open' ? !s.booked : !!s.booked)).sort((a, b) => a.iso.localeCompare(b.iso));
      return `${C.ptr()}<section class="page"><h1 class="page-title">Shifts</h1>
        <div class="seg" role="group" aria-label="Show" style="margin-bottom:14px"><button data-act="biz-tab" data-id="open" aria-pressed="${shiftTab === 'open'}">Open</button><button data-act="biz-tab" data-id="covered" aria-pressed="${shiftTab === 'covered'}">Covered</button></div>
        <div class="list">${list.length ? list.map(shiftItem).join('') : `<div class="card pad" style="text-align:center"><p class="muted">${shiftTab === 'open' ? 'No open shifts.' : 'Nothing covered yet.'}</p></div>`}</div></section>`;
    }
  };
  acts['biz-tab'] = (el) => { shiftTab = el.dataset.id; C.refresh(); };

  // ---------- Talent ----------
  let talentF = 'all';
  routes['biz/talent'] = {
    tab: 'talent', title: 'Talent',
    top: () => ({ title: 'Talent' }),
    render: () => {
      const keys = Object.keys(T).filter((k) => talentF === 'all' || (talentF === 'fav' ? B.favs.includes(k) : talentF === 'hyg' ? !T[k].assistant : T[k].assistant));
      return `<section class="page"><h1 class="page-title">Talent</h1>
        <div class="chips filters">${[['all', 'All'], ['fav', 'Favourites'], ['hyg', 'Hygienists'], ['asst', 'Assistants']].map(([k, l]) => `<button class="chip" data-act="biz-talent-f" data-id="${k}" aria-pressed="${talentF === k}">${l}</button>`).join('')}</div>
        <div class="list">${keys.map((k) => { const p = T[k]; const fav = B.favs.includes(k); return `<article class="card person">
          <div class="top">${C.av(p.initials)}<div class="grow"><h3>${esc(p.name)}</h3><p class="small muted">${esc(p.role)} · ${esc(p.tier)}</p></div>
            <button class="icon-btn" data-act="biz-fav" data-id="${k}" aria-pressed="${fav}" aria-label="${fav ? 'Remove from' : 'Add to'} favourites">${icon('star')}</button></div>
          <div class="between"><span class="small muted">${esc(p.rating)} · shows up ${p.show}% · ${esc(p.dist)} · ${money(p.rate)}/hr</span><a class="btn sm" href="#/biz/chat/${k}">${icon('chat', 'sm')}Message</a></div>
        </article>`; }).join('')}</div></section>`;
    },
    mount: (main) => $$('[data-act="biz-fav"]', main).forEach((b) => { $('svg', b).style.fill = b.getAttribute('aria-pressed') === 'true' ? '#111111' : 'none'; })
  };
  acts['biz-talent-f'] = (el) => { talentF = el.dataset.id; C.refresh(); };
  acts['biz-fav'] = (el) => {
    const k = el.dataset.id; const on = !B.favs.includes(k);
    B.favs = on ? B.favs.concat(k) : B.favs.filter((x) => x !== k); save(); buzz(6);
    el.setAttribute('aria-pressed', on); $('svg', el).style.fill = on ? '#111111' : 'none';
    toast(on ? `${esc(T[k].name)} added to favourites` : `${esc(T[k].name)} removed from favourites`);
  };

  // ---------- Practice chat ----------
  routes['biz/chat'] = {
    tab: 'talent', noTabs: true, pinTop: true, keepScroll: false, title: 'Chat',
    top: (k) => ({ leadHtml: `<a class="icon-btn" href="#/biz/talent" data-back aria-label="Back">${icon('back')}</a>${C.av(T[k] ? T[k].initials : '?', 'sm')}<div style="margin-left:6px"><h1 style="font-size:16px">${esc(T[k] ? T[k].name : '')}</h1><p class="xs muted">${esc(T[k] ? T[k].role : '')}</p></div>` }),
    render: (k) => `<section class="chat"><div class="msgs" id="msgs">${bizMsgs(k)}</div>
      <div class="composer"><div class="chips">${['Can you do 7:30 instead?', 'Parking is behind the building', 'Thanks for covering!'].map((q) => `<button class="chip" data-act="biz-quick" data-id="${k}" data-text="${esc(q)}">${esc(q)}</button>`).join('')}</div>
      <form data-form="biz-send" data-id="${k}"><label class="sr" for="bmsg">Message</label><input id="bmsg" type="text" autocomplete="off" enterkeyhint="send" placeholder="Message ${esc(T[k] ? T[k].name : '')}"><button class="send" type="submit" aria-label="Send message">${icon('send', 'sm')}</button></form></div></section>`,
    mount: () => requestAnimationFrame(() => window.scrollTo(0, document.body.scrollHeight))
  };
  function bizMsgs(k) { const l = B.chats[k] || []; return l.length ? `<p class="day">Today</p>${l.map((m) => `<div class="bubble${m.from === 'me' ? ' me' : ''}">${esc(m.text)}</div>`).join('')}` : '<p class="day">Messages are only shared between you and this professional.</p>'; }
  function bizSend(k, text) {
    text = text.trim(); if (!text) return;
    B.chats[k] = B.chats[k] || []; B.chats[k].push({ from: 'me', text }); save();
    $('#msgs').innerHTML = bizMsgs(k); window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
    setTimeout(() => { const m = $('#msgs'); if (m) m.insertAdjacentHTML('beforeend', '<div class="bubble typing"><i></i><i></i><i></i></div>'); }, 500);
    setTimeout(() => { B.chats[k].push({ from: 'them', text: /7:30/.test(text) ? 'Yes, 7:30 works for me.' : /thanks/i.test(text) ? 'Happy to help, Dana!' : 'Got it, thank you!' }); save(); const m = $('#msgs'); if (m) { m.innerHTML = bizMsgs(k); window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' }); } buzz(6); }, 1800);
  }
  acts['biz-send'] = (f) => { const i = $('input', f); bizSend(f.dataset.id, i.value); i.value = ''; };
  acts['biz-quick'] = (el) => bizSend(el.dataset.id, el.dataset.text);

  // ---------- Profile and billing ----------
  routes['biz/profile'] = {
    tab: 'profile', title: 'Profile',
    top: () => ({ title: PR.org }),
    render: () => `<section class="page">
      <div class="profile-head">${C.av(PR.initials, 'lg ring')}<div class="stats"><div><b>${PR.locations.length}</b><span>locations</span></div><div><b>${PR.stats.fillRate}%</b><span>fill rate</span></div><div><b>${B.favs.length}</b><span>favourites</span></div></div></div>
      <h1 style="font-size:17px;font-weight:600">${esc(PR.user)}</h1><p class="small muted">${esc(PR.title)} · ${esc(PR.org)}</p>
      <h2 class="section-title">Billing</h2>
      <div class="card pad"><p class="serif" style="font-size:22px">15% of each filled shift</p><p class="small muted" style="margin-top:4px">No subscription. Nothing if we can’t fill it.</p></div>
      <div class="lines" style="margin-top:10px">${D.invoices.map((iv) => `<div><span>${esc(iv.desc)}<span class="sub">Issued ${esc(iv.issued)} · pay ${money(iv.pay)}</span></span><b class="num" style="font-weight:500">${money(iv.fee)}</b></div>`).join('')}</div>
      <h2 class="section-title">Locations</h2>
      <div class="chips wrap">${PR.locations.map((l) => `<span class="badge">${esc(l.name)}</span>`).join('')}</div>
      <h2 class="section-title">Demo</h2>
      <div class="lines">
        <button style="border:0;background:none;font:inherit;width:100%" data-act="switch-mode"><span class="row">${icon('swap')}<span style="text-align:left">Switch to the professional app<span class="sub">See your shift as Priya, then like it</span></span></span>${icon('chevron', 'sm')}</button>
        <button style="border:0;background:none;font:inherit;width:100%" data-act="reset-demo"><span class="row">${icon('refresh')}<span>Reset demo</span></span></button>
        <button style="border:0;background:none;font:inherit;width:100%;color:var(--red)" data-act="sign-out"><span class="row">${icon('logout')}<span>Sign out</span></span></button>
      </div>
    </section>`
  };

  // ---------- Desktop side panel and badges ----------
  C.setAside('practice', () => {
    const open = B.shifts.filter((s) => !s.booked);
    return `<div class="me">${C.av(PR.initials, 'ring')}<div><b>${esc(PR.user)}</b><p class="small muted">${esc(PR.org)}</p></div></div>
      <h3>Open shifts</h3>
      <div class="list">${open.length ? open.slice(0, 3).map(shiftItem).join('') : '<p class="small muted">Every shift is covered.</p>'}</div>
      <h3>Last 30 days</h3>
      <div class="kpis" style="grid-template-columns:1fr 1fr"><div class="kpi"><b>${PR.stats.fillRate}%</b><span>fill rate</span></div><div class="kpi"><b class="num">$13.6K</b><span>production kept</span></div></div>
      <h3>Demo</h3><button class="btn block" data-act="switch-mode">${icon('swap', 'sm')}Open the professional app</button>
      <p class="foot">Sample data. Nothing here is real.</p>`;
  });
  C.setBadges('practice', () => ({ shifts: B.shifts.reduce((a, s) => a + (s.booked ? 0 : Math.max(0, s.likes.length - (s.seen || 0))), 0) }));
})();
