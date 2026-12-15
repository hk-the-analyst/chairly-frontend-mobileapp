// Chairly mobile · professional app (hygienists and assistants)
(function () {
  'use strict';
  const { D, S, $, $$, icon, esc, money, save, go, routes, acts, sheet, closeLayer, toast, buzz } = C;
  const P = S.pro;
  const LINK = { s1: 'g1' }; // Riverside's Thursday gap is the same shift as the practice's open shift g1
  const theme = (t) => D.themes[t] || D.themes.stone;

  // ---------- Cards ----------
  function fromBiz(b) {
    const loc = D.practice.locations.find((l) => l.name === b.loc) || D.practice.locations[0];
    const hours = C.paidHours(b.start, b.end);
    const nPatients = b.patients ? parseInt(b.patients, 10) : 0;
    return {
      id: b.id, bizId: b.id, posted: true, office: b.loc === 'Riverside' ? 'Riverside Dental' : `Riverside Dental · ${b.loc}`, initials: 'RD', theme: 'green',
      dist: loc.dist, drive: Math.round(loc.dist * 3), dow: C.dowShort(b.iso), day: C.dayNum(b.iso), date: C.dateLabel(b.iso),
      start: C.clock(b.start, true), end: C.clock(b.end, true), short: `${C.clock(b.start)}–${C.clock(b.end)}`,
      hours, rate: b.rate, badge: 'Just posted', listTag: 'Just posted',
      tags: ['Hygiene', nPatients ? `${nPatients} patients` : 'Full day', 'CareStack office', 'Free parking'].concat(b.tags || []).slice(0, 5),
      note: b.notes || 'Posted from the practice’s phone a moment ago.',
      facts: { Patients: b.patients || 'Full schedule', Location: `${b.loc} · ${loc.dist} mi`, 'Ask for': 'Dana, practice manager', Software: 'CareStack · Dexis', Lunch: hours >= 8 ? '1 hr' : '30 min', Parking: 'Staff lot' },
      rating: '4.8 from 52 temps'
    };
  }
  function allCards() {
    const posted = S.biz.shifts.filter((b) => b.createdAt && b.role === 'Hygienist').sort((a, b) => b.createdAt - a.createdAt).map(fromBiz);
    return posted.concat(D.shifts);
  }
  const card = (id) => allCards().find((c) => c.id === id);
  function filledByOther(c) {
    const bizId = c.bizId || LINK[c.id]; if (!bizId) return false;
    const b = S.biz.shifts.find((x) => x.id === bizId);
    return !!(b && b.booked && b.booked !== 'm1');
  }
  const deckCards = () => allCards().filter((c) => !P.liked[c.id] && !P.passed.includes(c.id) && !filledByOther(c));
  const total = (c) => Math.round(c.rate * c.hours);

  // ---------- Actions that cross into the practice app ----------
  function like(c, rate) {
    P.liked[c.id] = c.instant ? 'confirmed' : (rate ? 'countered' : 'waiting');
    if (rate) P.counters[c.id] = rate;
    P.lastLiked = c.id;
    const bizId = c.bizId || LINK[c.id];
    if (bizId && C.biz) C.biz.proLiked(bizId, c.instant, rate);
    if (c.instant) confirmed(c.id, true);
    save(); buzz(10);
  }
  function confirmed(id, quiet) {
    P.liked[id] = 'confirmed'; P.newShifts = (P.newShifts || 0) + 1;
    const c = card(id); if (!c) return;
    const w = D.officeWelcome[id] || D.officeWelcome.posted;
    P.chats[id] = P.chats[id] || [];
    w.lines.forEach((text, i) => setTimeout(() => {
      P.chats[id].push({ from: 'them', text, at: Date.now() }); P.unread[id] = (P.unread[id] || 0) + 1; save(); C.updateBadges();
      if (location.hash === '#/pro/chat/' + id) C.refresh();
    }, 1800 + i * 1600));
    save(); C.updateBadges();
    if (!quiet && S.session && S.session.mode === 'pro') toast(`${esc(c.office)} booked you for ${esc(c.date)}`, { label: 'View', run: () => go('#/pro/match/' + id) });
  }
  C.pro = { confirmed, card, allCards, fromBiz, filled: (id) => { P.liked[id] = 'filled'; save(); } };

  // ---------- Shared bits ----------
  const radiusBtn = () => `<a class="btn sm" href="#/pro/radius">${icon('pin', 'sm')}Within ${P.radius} mi</a>`;
  const statusBadge = (st) => ({ confirmed: '<span class="badge green">Confirmed</span>', waiting: '<span class="badge amber">Waiting</span>', countered: '<span class="badge blue">Countered</span>', filled: '<span class="badge">Filled</span>' }[st] || '');

  // ---------- Discover (swipe) ----------
  function cardHtml(c, under) {
    const t = theme(c.theme);
    return `<article class="swipe${under ? ' under' : ''}" data-card="${c.id}" aria-label="${esc(c.office)}, ${esc(c.date)}, ${money(c.rate)} an hour">
      <div class="stamp like">LIKE</div><div class="stamp nope">PASS</div>
      <div class="burst">${icon('heart')}</div>
      <div class="hero" style="background:${t.bg};color:${t.fg}">
        <div class="mark">${icon('building')}</div>
        <span class="badge" style="color:${t.fg}">${esc(c.badge)}</span>
      </div>
      <div class="body">
        <div class="between" style="align-items:flex-start">
          <div><h2>${esc(c.office)}</h2><p class="small muted" style="margin-top:4px">${c.dist} mi · ${c.drive} min drive · ${c.dist <= P.radius ? 'inside your geofence' : 'just outside your geofence'}</p></div>
          <div style="flex:none"><p class="rate">${money(c.rate)}/hr</p><p class="xs muted" style="text-align:right">${money(total(c))} for the day</p></div>
        </div>
        <p class="when">${esc(c.date)} · ${esc(c.start)} – ${esc(c.end)}</p>
        <div class="chips wrap">${c.tags.map((x) => `<span class="badge">${esc(x)}</span>`).join('')}</div>
        <p class="note">${esc(c.note)}</p>
        <button class="more" data-act="pro-open" data-id="${c.id}">See details${c.counter ? ' or counter the rate' : ''}</button>
      </div>
    </article>`;
  }
  function deckHtml() {
    const cards = deckCards();
    if (!cards.length) {
      const n = Object.keys(P.liked).length;
      return `<div class="card empty"><h2>You’re all caught up</h2><p class="muted">You liked ${n} shift${n === 1 ? '' : 's'}. We’ll tell you the moment an office says yes.</p>
        <a class="btn primary" href="#/pro/radius">Widen my radius</a><button class="btn ghost" data-act="pro-restart">Start over</button></div>`;
    }
    return cards.slice(0, 2).reverse().map((c, i, arr) => cardHtml(c, arr.length === 2 && i === 0)).join('');
  }
  function renderDeck() {
    const deck = $('#deck'); if (!deck) return;
    deck.innerHTML = deckHtml();
    $('#deck-count').textContent = deckCards().length;
    const acts = $('#deck-actions'); if (acts) acts.style.visibility = deckCards().length ? 'visible' : 'hidden';
    bindTop();
  }
  function bindTop() {
    const el = $('#deck .swipe:not(.under)'); if (!el) return;
    const under = $('#deck .swipe.under');
    const likeS = $('.stamp.like', el); const nopeS = $('.stamp.nope', el);
    let x0 = 0; let y0 = 0; let dx = 0; let dy = 0; let t0 = 0; let dragging = false; let down = false; let lastTap = 0;
    el.addEventListener('pointerdown', (e) => {
      if (e.target.closest('button, a')) return;
      down = true; dragging = false; x0 = e.clientX; y0 = e.clientY; dx = dy = 0; t0 = performance.now();
    });
    el.addEventListener('pointermove', (e) => {
      if (!down) return;
      dx = e.clientX - x0; dy = e.clientY - y0;
      if (!dragging) {
        if (Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy)) { dragging = true; el.classList.add('dragging'); try { el.setPointerCapture(e.pointerId); } catch (er) { /* ignore */ } }
        else if (Math.abs(dy) > 10) { down = false; return; }
        else return;
      }
      el.style.transform = `translate(${dx}px, ${dy * 0.25}px) rotate(${dx / 16}deg)`;
      likeS.style.opacity = Math.max(0, Math.min(1, dx / 90));
      nopeS.style.opacity = Math.max(0, Math.min(1, -dx / 90));
      if (under) { const k = Math.min(1, Math.abs(dx) / 140); under.style.transform = `scale(${0.955 + 0.045 * k}) translateY(${10 - 10 * k}px)`; }
    });
    const up = () => {
      if (!down) return; down = false;
      const dt = performance.now() - t0; const v = dx / Math.max(1, dt);
      el.classList.remove('dragging');
      if (dragging) {
        if (dx > 110 || v > 0.55) return fling(el, 1);
        if (dx < -110 || v < -0.55) return fling(el, -1);
        el.classList.add('settle'); el.style.transform = ''; likeS.style.opacity = 0; nopeS.style.opacity = 0;
        if (under) under.style.transform = '';
        setTimeout(() => el.classList.remove('settle'), 360);
        return;
      }
      // Double-tap to like, like a photo on Instagram
      const now = performance.now();
      if (now - lastTap < 320 && Math.abs(dx) < 10) { lastTap = 0; heartBurst(el); setTimeout(() => fling(el, 1), 380); }
      else lastTap = now;
    };
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
  }
  function heartBurst(el) { const b = $('.burst', el); b.classList.remove('go'); void b.offsetWidth; b.classList.add('go'); buzz(12); }
  function fling(el, dir) {
    if (!el || el.classList.contains('fly')) return;
    const id = el.dataset.card;
    const s = $(dir > 0 ? '.stamp.like' : '.stamp.nope', el); if (s) s.style.opacity = 1;
    el.classList.add('fly');
    el.style.transform = `translate(${dir * (window.innerWidth + 200)}px, 40px) rotate(${dir * 28}deg)`;
    const under = $('#deck .swipe.under'); if (under) { under.style.transform = 'none'; under.style.opacity = 1; }
    setTimeout(() => commit(id, dir), 260);
  }
  function commit(id, dir) {
    const c = card(id); if (!c) return renderDeck();
    if (dir > 0) {
      like(c);
      if (c.instant) { go('#/pro/match/' + id); return; }
      renderDeck(); showLiked(c);
    } else { if (!P.passed.includes(id)) P.passed.push(id); save(); renderDeck(); }
  }
  function showLiked(c) {
    const slot = $('#liked-slot'); if (!slot) return;
    slot.innerHTML = `<a class="match-toast" href="#/pro/shifts"><span>Liked ${esc(c.office)}</span><b>See status ›</b></a>`;
  }
  routes['pro/discover'] = {
    tab: 'discover', title: 'Discover', keepScroll: false, pinTop: true,
    top: () => ({ title: 'Discover', actions: `${radiusBtn()}<a class="icon-btn" href="#/pro/list" aria-label="List view">${icon('list')}</a>` }),
    render: () => `<section class="page flush"><div class="discover">
      <p class="sub"><span id="deck-count">${deckCards().length}</span> shifts near you this week · swipe right or double-tap to like</p>
      <div class="deck" id="deck">${deckHtml()}</div>
      <div id="liked-slot"></div>
      <div class="deck-actions" id="deck-actions" style="visibility:${deckCards().length ? 'visible' : 'hidden'}">
        <button class="round" data-act="pro-pass" aria-label="Pass on this shift">${icon('x')}</button>
        <button class="round small" data-act="pro-save" aria-label="Save for later">${icon('star')}</button>
        <button class="round primary" data-act="pro-like" aria-label="Like this shift">${icon('check')}</button>
      </div>
    </div></section>`,
    mount: () => { bindTop(); window.addEventListener('keydown', keys); },
    leave: () => window.removeEventListener('keydown', keys)
  };
  function keys(e) {
    if (e.target.closest('input, textarea, select') || $('#layer').children.length) return;
    if (e.key === 'ArrowRight') fling($('#deck .swipe:not(.under)'), 1);
    if (e.key === 'ArrowLeft') fling($('#deck .swipe:not(.under)'), -1);
  }
  acts['pro-like'] = () => { const el = $('#deck .swipe:not(.under)'); if (el) { heartBurst(el); setTimeout(() => fling(el, 1), 220); } };
  acts['pro-pass'] = () => fling($('#deck .swipe:not(.under)'), -1);
  acts['pro-save'] = () => {
    const el = $('#deck .swipe:not(.under)'); if (!el) return;
    const id = el.dataset.card; if (!P.saved.includes(id)) P.saved.push(id);
    toast('Saved for later. It’s starred in the list view.'); fling(el, -1);
  };
  acts['pro-restart'] = () => { P.passed = []; save(); renderDeck(); };
  acts['pro-open'] = (el) => go('#/pro/shift/' + el.dataset.id);

  // ---------- List ----------
  let listFilters = { hyg: true, week: false, rate: false, saved: false };
  function listRows() {
    return allCards().filter((c) => {
      if (filledByOther(c)) return false;
      if (listFilters.week && !(c.date.includes('Dec') && Number(c.day) <= 22)) return false;
      if (listFilters.rate && c.rate < 55) return false;
      if (listFilters.saved && !P.saved.includes(c.id)) return false;
      return true;
    }).sort((a, b) => sortKey(a) - sortKey(b));
  }
  const sortKey = (c) => (c.date.includes('Jan') ? 100 : 0) + Number(c.day);
  routes['pro/list'] = {
    tab: 'discover', title: 'Shifts near you', pull: () => { C.refresh(); toast('Up to date'); },
    top: () => ({ back: '#/pro/discover', title: 'Shifts near you', actions: radiusBtn() }),
    render: () => {
      const rows = listRows(); const n = Object.values(listFilters).filter(Boolean).length;
      return `${C.ptr()}<section class="page">
        <div class="seg three view-toggle" role="group" aria-label="View">
          <button onclick="location.hash='#/pro/discover'" aria-pressed="false">Cards</button><button aria-pressed="true">List</button><button onclick="location.hash='#/pro/radius'" aria-pressed="false">Map</button>
        </div>
        <div class="chips filters">
          <span class="chip" aria-hidden="true">${icon('sliders', 'sm')}Filters · ${n}</span>
          <button class="chip" data-act="pro-filter" data-id="hyg" aria-pressed="${listFilters.hyg}">Hygiene</button>
          <button class="chip" data-act="pro-filter" data-id="week" aria-pressed="${listFilters.week}">This week</button>
          <button class="chip" data-act="pro-filter" data-id="rate" aria-pressed="${listFilters.rate}">$55+/hr</button>
          <button class="chip" data-act="pro-filter" data-id="saved" aria-pressed="${listFilters.saved}">${icon('star', 'sm')}Saved</button>
        </div>
        <div class="list">${rows.length ? rows.map((c) => {
          const t = theme(c.theme); const st = P.liked[c.id];
          return `<a class="item" href="#/pro/shift/${c.id}">
            <div class="datebox"><p class="dow">${c.dow}</p><p class="d">${c.day}</p></div>
            <div class="grow">
              <div class="between"><h3>${esc(c.office)}${P.saved.includes(c.id) ? ' <span aria-label="saved">★</span>' : ''}</h3><b class="num">${money(c.rate)}/hr</b></div>
              <p class="meta">${esc(c.short)} · ${c.dist} mi${c.id === 's1' ? ' · worked here 12×' : ''}</p>
              <div class="row" style="gap:6px">${st ? statusBadge(st) : `<span class="badge" style="background:${t.bg};color:${t.fg}">${esc(c.listTag)}</span>`}</div>
            </div></a>`;
        }).join('') : '<p class="muted" style="text-align:center;padding:32px 0">No shifts match those filters.</p>'}</div>
      </section>`;
    }
  };
  acts['pro-filter'] = (el) => { listFilters[el.dataset.id] = !listFilters[el.dataset.id]; C.refresh(); };

  // ---------- Shift detail and counter offer ----------
  routes['pro/shift'] = {
    tab: 'discover', title: (id) => (card(id) || {}).office || 'Shift', keepScroll: false,
    top: () => ({ back: '#/pro/list', title: '' }),
    render: (id) => {
      const c = card(id); if (!c) return '<section class="page"><p class="muted">This shift is no longer listed.</p></section>';
      const t = theme(c.theme); const st = P.liked[id]; const rate = P.counters[id];
      const cta = st === 'confirmed'
        ? `<a class="btn primary lg" href="#/pro/chat/${id}">${icon('chat', 'sm')}Message office</a>`
        : st ? `<a class="btn lg" href="#/pro/shifts">See in My shifts</a>`
        : `${c.counter ? '<button class="btn lg" data-act="pro-counter" data-id="' + id + '">Counter rate</button>' : ''}<button class="btn primary lg" data-act="pro-request" data-id="${id}">${c.instant ? icon('bolt', 'sm') + 'Book now' : 'Request'} at ${money(c.rate)}</button>`;
      return `<section class="page stack" style="gap:16px">
        <div class="row"><span class="av lg" style="background:${t.bg};color:${t.fg};width:64px;height:64px;font-size:20px">${esc(c.initials)}</span>
          <div><h1 class="serif" style="font-size:28px">${esc(c.office)}</h1><p class="small muted" style="margin-top:4px">${c.dist} mi · ${c.drive} min · ${esc(c.rating)}</p></div></div>
        ${st === 'confirmed' ? '<p class="status green" role="status"><b>You’re booked.</b> It’s in your calendar.</p>' : ''}
        ${st === 'waiting' ? '<p class="status amber" role="status">Request sent. We’ll tell you when the office replies.</p>' : ''}
        ${st === 'countered' ? `<p class="status blue" role="status">Counter sent at ${money(rate)}/hr. We’ll tell you when the office replies.</p>` : ''}
        ${st === 'filled' ? '<p class="status" style="background:var(--soft)">The office filled this shift with someone else.</p>' : ''}
        <div class="facts">
          <div><p>Date</p><p>${esc(c.date)}</p></div><div><p>Hours</p><p>${esc(c.short)}</p></div>
          ${Object.entries(c.facts).slice(0, 4).map(([k, v]) => `<div><p>${esc(k)}</p><p>${esc(v)}</p></div>`).join('')}
        </div>
        <p class="quote">${esc(c.quote || c.note)}</p>
        <div class="offer"><span class="small muted">Offered rate${c.counter ? ` · area range ${money(c.counter[0])}–${money(c.counter[1])}` : ` · ${money(total(c))} for the day`}</span><b class="num">${money(c.rate)}/hr</b></div>
        <div class="sticky-cta">${cta}</div>
      </section>`;
    }
  };
  acts['pro-request'] = (el) => {
    const c = card(el.dataset.id); like(c);
    if (c.instant) go('#/pro/match/' + c.id); else { toast(`Request sent to ${esc(c.office)}`); C.refresh(); }
  };
  acts['pro-counter'] = (el) => {
    const c = card(el.dataset.id); let r = c.rate + 5;
    const paint = (sh) => { $('#ctr-rate', sh).textContent = money(r); $('#ctr-total', sh).textContent = money(Math.round(r * c.hours)); };
    sheet(`<h2>Ask for a different rate</h2><p class="small muted" style="margin-bottom:16px">Area range for this shift is ${money(c.counter[0])}–${money(c.counter[1])}/hr.</p>
      <div class="stepper"><button type="button" data-step="-1" aria-label="Lower by $1">${icon('minus')}</button><b id="ctr-rate" class="num" aria-live="polite">${money(r)}</b><button type="button" data-step="1" aria-label="Raise by $1">${icon('plus')}</button></div>
      <p class="small muted" style="margin:12px 0 18px">That’s <b id="ctr-total">${money(Math.round(r * c.hours))}</b> for the day. The office can accept, decline or meet you halfway.</p>
      <button class="btn primary lg block" id="ctr-send">Send counter</button><button class="btn ghost block" data-act="close-layer" style="margin-top:6px">Cancel</button>`,
    { label: 'Counter the rate', mount: (sh) => {
      $$('[data-step]', sh).forEach((b) => b.addEventListener('click', () => { r = Math.max(45, Math.min(80, r + Number(b.dataset.step))); buzz(4); paint(sh); }));
      $('#ctr-send', sh).addEventListener('click', () => { like(c, r); closeLayer(); toast(`Counter sent at ${money(r)}/hr`); setTimeout(C.refresh, 50); });
    } });
  };

  // ---------- Match ----------
  routes['pro/match'] = {
    tab: 'discover', noTabs: true, noTop: true, title: 'It’s a match', keepScroll: false,
    render: (id) => {
      const c = card(id) || D.shifts[0]; const t = theme(c.theme);
      const dayWord = c.date.split(' ')[0];
      const full = { Mon: 'Monday', Tue: 'Tuesday', Wed: 'Wednesday', Thu: 'Thursday', Fri: 'Friday', Sat: 'Saturday', Sun: 'Sunday' }[dayWord] || c.date;
      return `<section class="match">
        <div class="pair" aria-hidden="true"><span class="av">PS</span><span class="av" style="background:${t.bg};color:${t.fg}">${icon('check', 'lg')}</span></div>
        <h1>It’s a match!</h1>
        <p class="lead">${esc(c.office)} confirmed you for ${full}. The shift is in your calendar.</p>
        <div class="kv">
          <div><span>When</span><b>${esc(c.date)} · ${esc(c.short)}</b></div>
          <div><span>Where</span><b>${esc(c.office)} · ${c.dist} mi</b></div>
          <div><span>Pay</span><b>${money(c.rate)}/hr · ${money(total(c))}, paid next day</b></div>
          <div><span>Ask for</span><b>${esc(c.facts['Ask for'] || 'Front desk')}</b></div>
        </div>
        <p class="small muted" style="text-align:center">Your patient list arrives at 7:00 am. Check-in opens when you’re within 200 m of the office.</p>
        <div style="flex:1"></div>
        <a class="btn primary lg block" href="#/pro/shifts">View my shifts</a>
        <div class="grid2"><a class="btn" href="#/pro/chat/${c.id}">${icon('chat', 'sm')}Message office</a><button class="btn" data-act="pro-directions">${icon('nav', 'sm')}Directions</button></div>
        <a class="btn ghost block" href="#/pro/discover">Keep swiping</a>
      </section>`;
    },
    mount: () => buzz([10, 40, 10])
  };
  acts['pro-directions'] = () => toast('In the installed app this opens your maps app.');

  // ---------- My shifts ----------
  routes['pro/shifts'] = {
    tab: 'shifts', title: 'My shifts', pull: () => { C.refresh(); toast('Up to date'); },
    top: () => ({ title: 'My shifts' }),
    render: () => {
      const all = allCards();
      const mine = Object.entries(P.liked).map(([id, st]) => ({ c: all.find((x) => x.id === id), st })).filter((x) => x.c);
      const conf = mine.filter((x) => x.st === 'confirmed');
      const pend = mine.filter((x) => x.st === 'waiting' || x.st === 'countered');
      const earned = D.payouts.paid.reduce((a, p) => a + p.amount, 0) + D.payouts.pending.amount;
      return `${C.ptr()}<section class="page">
        <h1 class="page-title">My shifts</h1>
        <div class="hero-card"><div class="between" style="align-items:flex-end"><div><p class="small muted">Earned in December</p><p class="money num">${money(earned)}</p></div><p class="small muted" style="text-align:right">5 shifts<br>${D.pro.rating} rating</p></div></div>
        <h2 class="section-title">Coming up</h2>
        <div class="list">
          ${conf.map(({ c }) => `<article class="card pad stack" style="gap:8px">
            <div class="between"><h3 style="font-size:16px">${esc(c.office)}</h3>${statusBadge('confirmed')}</div>
            <p class="small muted">${esc(c.date)} · ${esc(c.short)} · ${money(total(c))}</p>
            <div class="grid2"><button class="btn sm" data-act="pro-checkin">Check in</button><a class="btn sm" href="#/pro/chat/${c.id}">${icon('chat', 'sm')}Message</a></div>
          </article>`).join('')}
          ${pend.map(({ c, st }) => `<a class="item" href="#/pro/shift/${c.id}"><div class="grow">
            <div class="between"><h3>${esc(c.office)}</h3>${statusBadge(st)}</div>
            <p class="meta">${esc(c.date)} · ${esc(c.short)} · ${money(st === 'countered' ? Math.round(P.counters[c.id] * c.hours) : total(c))} · ${st === 'countered' ? `you asked ${money(P.counters[c.id])}/hr` : 'you liked it'}</p></div></a>`).join('')}
          ${!conf.length && !pend.length ? '<div class="card pad" style="text-align:center"><p class="muted">Nothing booked yet.</p><a class="btn primary sm" href="#/pro/discover" style="margin-top:12px">Find shifts</a></div>' : ''}
        </div>
        <h2 class="section-title">Done</h2>
        <div class="list">${D.done.map((d, i) => `<article class="card pad between">
          <div><h3 style="font-size:16px">${esc(d.office)}</h3><p class="small muted">${esc(d.date)} · ${d.status === 'Paid' ? 'paid ' + money(d.amount) : money(d.amount) + ' · ' + d.status.toLowerCase()}</p></div>
          ${d.rate ? (P.rated.includes(i) ? '<span class="badge green">Rated</span>' : `<button class="btn sm" data-act="pro-rate" data-id="${i}">Rate office</button>`) : ''}
        </article>`).join('')}</div>
      </section>`;
    },
    mount: () => { P.newShifts = 0; save(); C.updateBadges(); }
  };
  acts['pro-checkin'] = () => toast('Check-in opens when you’re within 200 m of the office.');
  acts['pro-rate'] = (el) => {
    const i = Number(el.dataset.id); const d = D.done[i]; let stars = 0;
    sheet(`<h2>How was ${esc(d.office)}?</h2><p class="small muted" style="margin-bottom:16px">Offices never see who left a low rating.</p>
      <div class="row" style="justify-content:center;gap:6px;margin-bottom:18px" role="group" aria-label="Stars">${[1, 2, 3, 4, 5].map((n) => `<button class="icon-btn" data-star="${n}" aria-label="${n} star${n > 1 ? 's' : ''}">${icon('star', 'lg')}</button>`).join('')}</div>
      <button class="btn primary lg block" id="rate-send" disabled>Send rating</button>`,
    { label: 'Rate office', mount: (sh) => {
      $$('[data-star]', sh).forEach((b) => b.addEventListener('click', () => {
        stars = Number(b.dataset.star); buzz(4);
        $$('[data-star]', sh).forEach((x) => { const on = Number(x.dataset.star) <= stars; $('svg', x).style.fill = on ? '#111111' : 'none'; });
        $('#rate-send', sh).disabled = false;
      }));
      $('#rate-send', sh).addEventListener('click', () => { P.rated.push(i); save(); closeLayer(); toast('Thanks, rating sent'); setTimeout(C.refresh, 50); });
    } });
  };

  // ---------- Messages ----------
  const chatMeta = (id) => { const c = card(id); const w = D.officeWelcome[id] || D.officeWelcome.posted; return { c, who: w.who }; };
  routes['pro/inbox'] = {
    tab: 'inbox', title: 'Messages',
    top: () => ({ title: 'Messages' }),
    render: () => {
      const ids = Object.keys(P.chats).filter((id) => P.chats[id].length);
      return `<section class="page"><h1 class="page-title">Messages</h1>
        ${ids.length ? `<div class="lines">${ids.map((id) => {
          const { c } = chatMeta(id); const last = P.chats[id][P.chats[id].length - 1]; const t = theme(c ? c.theme : 'stone');
          return `<a href="#/pro/chat/${id}"><span class="row" style="min-width:0">${C.av(c ? c.initials : '?', '', `background:${t.bg};color:${t.fg}`)}<span style="min-width:0"><b style="display:block">${esc(c ? c.office : 'Office')}</b><span class="sub" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:62vw;display:block">${last.from === 'me' ? 'You: ' : ''}${esc(last.text)}</span></span></span>${P.unread[id] ? '<span class="dot" aria-label="unread"></span>' : ''}</a>`;
        }).join('')}</div>` : '<div class="card pad" style="text-align:center"><p class="muted">When an office confirms you, you can message them here.</p></div>'}
      </section>`;
    }
  };
  const reply = (text) => /late/i.test(text) ? 'No problem, thanks for the heads-up! We’ll let your first patient know.'
    : /arriv/i.test(text) ? 'Great! Come to the front desk and Gina will get you set up in op 2.'
    : /dress|scrub|wear/i.test(text) ? 'Any solid-colour scrubs and closed-toe shoes. We have lab coats here.'
    : 'Got it, thanks Priya!';
  function sendChat(id, text) {
    text = text.trim(); if (!text) return;
    P.chats[id] = P.chats[id] || []; P.chats[id].push({ from: 'me', text, at: Date.now() }); save();
    renderMsgs(id, true);
    setTimeout(() => { const m = $('#msgs'); if (m) { m.insertAdjacentHTML('beforeend', '<div class="bubble typing" id="typing" aria-label="Typing"><i></i><i></i><i></i></div>'); scrollEnd(); } }, 500);
    setTimeout(() => { P.chats[id].push({ from: 'them', text: reply(text), at: Date.now() }); save(); renderMsgs(id, true); buzz(6); }, 1900);
  }
  const scrollEnd = () => window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
  function msgsHtml(id) {
    const list = P.chats[id] || [];
    const lastMe = list.map((m) => m.from).lastIndexOf('me');
    return `<p class="day">Today</p>${list.map((m, i) => `<div class="bubble${m.from === 'me' ? ' me' : ''}">${esc(m.text)}</div>${i === lastMe && i < list.length - 1 ? '' : ''}`).join('')}${lastMe === list.length - 1 && lastMe >= 0 ? '<p class="read">Delivered</p>' : ''}`;
  }
  function renderMsgs(id, scroll) { const m = $('#msgs'); if (!m) return; m.innerHTML = msgsHtml(id); if (scroll) scrollEnd(); }
  routes['pro/chat'] = {
    tab: 'inbox', noTabs: true, pinTop: true, keepScroll: false, title: 'Chat',
    top: (id) => {
      const { c, who } = chatMeta(id); const t = theme(c ? c.theme : 'stone');
      return { leadHtml: `<a class="icon-btn" href="#/pro/inbox" data-back aria-label="Back">${icon('back')}</a>${C.av(c ? c.initials : '?', 'sm', `background:${t.bg};color:${t.fg}`)}<div style="min-width:0;margin-left:6px"><h1 style="font-size:16px">${esc(c ? c.office : 'Office')}</h1><p class="xs muted">${esc(who)} · ${esc(c ? c.date : '')} shift</p></div>` };
    },
    render: (id) => {
      const c = card(id); const st = P.liked[id];
      return `<section class="chat">
        ${c && st === 'confirmed' ? `<div class="pin"><span><b>Confirmed</b> · ${esc(c.short)} · ${money(c.rate)}/hr</span><a href="#/pro/match/${id}" style="color:inherit;font-weight:600">Details</a></div>` : ''}
        <div class="msgs" id="msgs">${msgsHtml(id)}</div>
        <div class="composer">
          <div class="chips">${D.quickReplies.map((q) => `<button class="chip" data-act="pro-quick" data-id="${id}" data-text="${esc(q)}">${esc(q)}</button>`).join('')}</div>
          <form data-form="pro-send" data-id="${id}"><label class="sr" for="msg-in">Message</label><input id="msg-in" type="text" autocomplete="off" enterkeyhint="send" placeholder="Message ${esc(c ? c.office : 'the office')}"><button class="send" type="submit" aria-label="Send message">${icon('send', 'sm')}</button></form>
        </div>
      </section>`;
    },
    mount: (main, id) => { P.unread[id] = 0; save(); C.updateBadges(); requestAnimationFrame(() => window.scrollTo(0, document.body.scrollHeight)); }
  };
  acts['pro-send'] = (f) => { const inp = $('input', f); sendChat(f.dataset.id, inp.value); inp.value = ''; };
  acts['pro-quick'] = (el) => sendChat(el.dataset.id, el.dataset.text);

  // ---------- Pay ----------
  routes['pro/pay'] = {
    tab: 'pay', title: 'Pay',
    top: () => ({ title: 'Pay' }),
    render: () => {
      const p = D.payouts.pending;
      return `<section class="page"><h1 class="page-title">Pay</h1>
        <div class="hero-card">
          <div><p class="small muted">${P.cashedOut ? 'On its way' : 'Ready to pay out'}</p><p class="money num">${money(p.amount, true)}</p><p class="small muted">${esc(p.office)} · ${esc(p.date)} · ${p.hours} hrs</p></div>
          ${P.cashedOut ? '<p class="small">Cashed out. It lands on your debit card in minutes.</p>' : `<button class="btn block" data-act="pro-cashout">Cash out now</button><p class="small muted">Or do nothing: free deposit lands tomorrow morning.</p>`}
        </div>
        <div class="lines" style="margin-top:16px">
          <div><span class="muted small">How you’re paid</span><b style="text-align:right;font-weight:500">W-2 via employer partner<span class="sub">taxes withheld</span></b></div>
          <div><span class="muted small">Pays out to</span><b style="font-weight:500">Debit card · [BANK]</b></div>
          <button style="border:0;background:none;font:inherit;width:100%;font-weight:600" data-act="pro-payout-method">Change payout method ${icon('chevron', 'sm')}</button>
        </div>
        <h2 class="section-title">December</h2>
        <div class="lines">${D.payouts.paid.map((x) => `<div><span>${esc(x.office)}<span class="sub">${esc(x.date)} · paid</span></span><b class="num" style="font-weight:500">${money(x.amount, true)}</b></div>`).join('')}</div>
        <button class="btn ghost block" style="margin-top:12px" data-act="pro-tax">Download tax documents</button>
      </section>`;
    }
  };
  acts['pro-cashout'] = () => {
    const p = D.payouts.pending;
    sheet(`<h2>Cash out ${money(p.amount, true)} now?</h2><p class="small muted" style="margin-bottom:14px">Instant cash-out sends it to your debit card in minutes.</p>
      <div class="lines" style="margin-bottom:16px"><div><span>Instant fee</span><b>[FEE]</b></div><div><span>Free deposit instead</span><b>Tomorrow morning</b></div></div>
      <button class="btn primary lg block" id="co-go">Cash out now</button><button class="btn ghost block" data-act="close-layer" style="margin-top:6px">Wait for the free deposit</button>`,
    { label: 'Cash out', mount: (sh) => $('#co-go', sh).addEventListener('click', () => { P.cashedOut = true; save(); closeLayer(); buzz(10); toast('Cashed out. It lands in minutes.'); setTimeout(C.refresh, 50); }) });
  };
  acts['pro-payout-method'] = () => toast('Payout methods are managed by the employer partner in the installed app.');
  acts['pro-tax'] = () => toast('Your W-2 comes from the employer partner in January.');

  // ---------- Radius ----------
  const dots = [[22, 30], [70, 24], [40, 62], [80, 70], [14, 78], [58, 42], [30, 18], [88, 44], [50, 86], [8, 50], [66, 58], [36, 40], [76, 12], [20, 60], [94, 84], [46, 8]];
  routes['pro/radius'] = {
    tab: 'discover', noTabs: true, title: 'Where you’ll work',
    top: () => ({ back: '#/pro/discover', title: 'Where you’ll work' }),
    render: () => {
      const r = D.radius[P.radius];
      return `<section class="page stack" style="gap:16px">
        <div class="map" id="map" role="img" aria-label="Map with a ${P.radius} mile ring around your home">
          <div class="ring" id="ring" style="width:${r.ring * 2}px;height:${r.ring * 2}px"></div>
          ${dots.map(([x, y], i) => `<span class="office" data-dot style="left:${x}%;top:${y}%"></span>`).join('')}
          <span class="home"></span>
        </div>
        <p><b id="r-count">${r.offices} offices</b> inside <span id="r-mi">${P.radius}</span> miles are posting shifts this month. Amber dots are offices.</p>
        <fieldset style="border:0;padding:0;margin:0"><legend class="label" style="margin-bottom:8px">Radius from home</legend>
          <div class="seg" style="grid-template-columns:repeat(4,1fr)" role="group">${[5, 10, 15, 25].map((m) => `<button data-act="pro-radius" data-id="${m}" aria-pressed="${m === P.radius}">${m} mi</button>`).join('')}</div>
        </fieldset>
        <div class="lines">
          <div><span>Lowest pay I’ll see</span><span class="row" style="gap:4px"><button class="icon-btn" data-act="pro-minrate" data-id="-1" aria-label="Lower">${icon('minus', 'sm')}</button><b class="num" id="minrate">${money(P.minRate)}/hr</b><button class="icon-btn" data-act="pro-minrate" data-id="1" aria-label="Raise">${icon('plus', 'sm')}</button></span></div>
          <label style="cursor:pointer"><span>Max drive time</span><select class="field" style="width:auto;height:40px"><option>25 min</option><option>40 min</option><option>60 min</option></select></label>
          <label style="cursor:pointer"><span>Alert me when a shift opens inside</span><span class="toggle"><input type="checkbox" data-act-change="pro-alerts" ${P.alerts ? 'checked' : ''} aria-label="Shift alerts"><span></span></span></label>
        </div>
        <div><p class="label" style="margin-bottom:8px">Days I’m open</p><div class="chips wrap">${['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => `<button class="chip" data-act="pro-day" data-id="${d}" aria-pressed="${P.days.includes(d)}">${d}</button>`).join('')}</div></div>
        <div class="sticky-cta"><a class="btn primary lg" href="#/pro/discover" id="r-cta">Show ${r.offices} offices</a></div>
      </section>`;
    },
    mount: () => paintDots()
  };
  function paintDots() {
    const map = $('#map'); if (!map) return;
    const r = D.radius[P.radius]; const w = map.clientWidth; const h = map.clientHeight;
    $$('[data-dot]', map).forEach((d, i) => {
      const x = parseFloat(d.style.left) / 100 * w - w / 2; const y = parseFloat(d.style.top) / 100 * h - h / 2;
      d.style.opacity = Math.hypot(x, y) <= r.ring ? 1 : 0.18;
    });
  }
  acts['pro-radius'] = (el) => {
    P.radius = Number(el.dataset.id); save(); buzz(4);
    const r = D.radius[P.radius];
    $$('[data-act="pro-radius"]').forEach((b) => b.setAttribute('aria-pressed', b === el));
    $('#ring').style.width = $('#ring').style.height = r.ring * 2 + 'px';
    $('#r-count').textContent = r.offices + ' offices'; $('#r-mi').textContent = P.radius; $('#r-cta').textContent = `Show ${r.offices} offices`;
    paintDots();
  };
  acts['pro-minrate'] = (el) => { P.minRate = Math.max(40, Math.min(80, P.minRate + Number(el.dataset.id))); save(); $('#minrate').textContent = money(P.minRate) + '/hr'; };
  acts['pro-day'] = (el) => { const d = el.dataset.id; P.days = P.days.includes(d) ? P.days.filter((x) => x !== d) : P.days.concat(d); save(); el.setAttribute('aria-pressed', P.days.includes(d)); };
  document.addEventListener('change', (e) => { if (e.target.dataset.actChange === 'pro-alerts') { P.alerts = e.target.checked; save(); toast(P.alerts ? 'Shift alerts on' : 'Shift alerts off'); } });

  // ---------- Profile and verification ----------
  routes['pro/profile'] = {
    tab: 'profile', title: 'Profile',
    top: () => ({ title: D.pro.name }),
    render: () => {
      const doneN = P.verify.filter((s) => s === 'done').length;
      return `<section class="page">
        <div class="profile-head">${C.av(D.pro.initials, 'lg ring')}<div class="stats"><div><b>${D.pro.shifts}</b><span>shifts</span></div><div><b>${D.pro.rating}</b><span>rating</span></div><div><b>${D.pro.offices}</b><span>offices</span></div></div></div>
        <h1 style="font-size:17px;font-weight:600">${esc(D.pro.name)}</h1>
        <p class="muted small">${esc(D.pro.role)} · lives near ${esc(D.pro.home)}</p>
        <div class="chips wrap" style="margin:14px 0 18px">${D.pro.skills.map((s) => `<span class="badge">${esc(s)}</span>`).join('')}</div>
        <div class="lines">
          <a href="#/pro/verify"><span class="row">${icon('shield')}<span>Verification<span class="sub">${doneN} of ${P.verify.length} checks done</span></span></span>${icon('chevron', 'sm')}</a>
          <a href="#/pro/radius"><span class="row">${icon('pin')}<span>Where you’ll work<span class="sub">Within ${P.radius} mi · from ${money(P.minRate)}/hr</span></span></span>${icon('chevron', 'sm')}</a>
          <a href="#/pro/pay"><span class="row">${icon('wallet')}<span>Pay and payouts<span class="sub">W-2 via employer partner</span></span></span>${icon('chevron', 'sm')}</a>
          <a href="#/pro/list"><span class="row">${icon('star')}<span>Saved shifts<span class="sub">${P.saved.length} saved</span></span></span>${icon('chevron', 'sm')}</a>
        </div>
        <h2 class="section-title">Demo</h2>
        <div class="lines">
          <button style="border:0;background:none;font:inherit;width:100%" data-act="switch-mode"><span class="row">${icon('swap')}<span style="text-align:left">Switch to the practice app<span class="sub">Post a shift as Dana, then see it here</span></span></span>${icon('chevron', 'sm')}</button>
          <button style="border:0;background:none;font:inherit;width:100%" data-act="reset-demo"><span class="row">${icon('refresh')}<span>Reset demo</span></span></button>
          <button style="border:0;background:none;font:inherit;width:100%;color:var(--red)" data-act="sign-out"><span class="row">${icon('logout')}<span>Sign out</span></span></button>
        </div>
      </section>`;
    }
  };
  routes['pro/verify'] = {
    tab: 'profile', noTabs: true, title: 'Get verified',
    top: () => ({ back: '#/pro/profile', title: '' }),
    render: () => {
      const doneN = P.verify.filter((s) => s === 'done').length; const step = Math.min(4, doneN + 1);
      return `<section class="page stack" style="gap:14px">
        <p class="small muted">Step ${Math.min(step, 4)} of 4</p>
        <div class="steps" aria-hidden="true">${[1, 2, 3, 4].map((n) => `<span class="${n <= step ? 'on' : ''}"></span>`).join('')}</div>
        <h1 class="serif" style="font-size:32px">Get verified to start picking shifts</h1>
        <p class="muted">Offices only see verified professionals. Most checks finish within a business day.</p>
        <ol class="checks">${D.verify.map((v, i) => {
          const st = P.verify[i];
          return `<li class="${st === 'done' ? 'done' : ''}"><span class="tick">${st === 'done' ? icon('check', 'sm') : ''}</span><span class="grow">${esc(v.label)}</span>${st === 'done' ? '<span class="badge green">Done</span>' : st === 'upload' ? `<label class="btn sm" style="cursor:pointer">${icon('upload', 'sm')}Upload<input type="file" accept="image/*" capture="environment" class="sr" data-upload="${i}"></label>` : st === 'checking' ? '<span class="badge blue">Checking</span>' : '<span class="badge">Next</span>'}</li>`;
        }).join('')}</ol>
        <div class="status blue"><b>Worked at a CareStack office before?</b> We’ll invite those offices to add you to their favourites once you’re verified.</div>
        <div class="sticky-cta"><a class="btn primary lg" href="#/pro/radius">Continue: set where you’ll work</a></div>
      </section>`;
    },
    mount: (main) => {
      $$('[data-upload]', main).forEach((inp) => inp.addEventListener('change', () => {
        if (!inp.files.length) return;
        const i = Number(inp.dataset.upload); P.verify[i] = 'checking'; save(); C.refresh(); toast('CPR card uploaded. Checking it now.');
        setTimeout(() => { P.verify[i] = 'done'; if (P.verify[i + 1] === 'next') P.verify[i + 1] = 'upload'; save(); if (location.hash === '#/pro/verify') C.refresh(); toast('CPR / BLS card verified'); }, 2200);
      }));
    }
  };

  // ---------- Desktop side panel and badges ----------
  C.setAside('pro', () => {
    const conf = Object.entries(P.liked).filter(([, s]) => s === 'confirmed').map(([id]) => card(id)).filter(Boolean);
    const next = conf[0];
    return `<div class="me">${C.av(D.pro.initials, 'ring')}<div><b>${esc(D.pro.name)}</b><p class="small muted">${esc(D.pro.role)}</p></div></div>
      <h3>Next shift</h3>
      ${next ? `<a class="item" href="#/pro/chat/${next.id}"><div class="datebox"><p class="dow">${next.dow}</p><p class="d">${next.day}</p></div><div class="grow"><h3>${esc(next.office)}</h3><p class="meta">${esc(next.short)} · ${money(total(next))}</p></div></a>` : '<p class="small muted">Nothing booked yet. Swipe right on a shift you like.</p>'}
      <h3>This month</h3>
      <div class="kpis" style="grid-template-columns:1fr 1fr"><div class="kpi"><b class="num">$2,320</b><span>earned</span></div><div class="kpi"><b>${D.pro.rating}</b><span>rating</span></div></div>
      <h3>Demo</h3><button class="btn block" data-act="switch-mode">${icon('swap', 'sm')}Open the practice app</button>
      <p class="foot">Sample data. Nothing here is real.</p>`;
  });
  C.setBadges('pro', () => ({ inbox: Object.values(P.unread).reduce((a, b) => a + (b || 0), 0), shifts: P.newShifts || 0 }));
})();
