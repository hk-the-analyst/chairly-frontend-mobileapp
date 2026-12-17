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
    if (C.isDesk()) {
      if (location.hash !== '#/pro/discover') return;
      if (e.key === 'ArrowRight') acts['dk-like']();
      if (e.key === 'ArrowLeft') acts['dk-pass']();
      return;
    }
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
  acts['pro-restart'] = () => { P.passed = []; save(); if (C.isDesk()) dkPaint(); else renderDeck(); };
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
  const scrollEnd = () => {
    const pane = C.isDesk() && $('#dk-scroll');
    if (pane) pane.scrollTo({ top: pane.scrollHeight, behavior: 'smooth' });
    else window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
  };
  function msgsHtml(id) {
    const list = P.chats[id] || [];
    const lastMe = list.map((m) => m.from).lastIndexOf('me');
    return `<p class="day">Today</p>${list.map((m, i) => `<div class="bubble${m.from === 'me' ? ' me' : ''}">${esc(m.text)}</div>${i === lastMe && i < list.length - 1 ? '' : ''}`).join('')}${lastMe === list.length - 1 && lastMe >= 0 ? '<p class="read">Delivered</p>' : ''}`;
  }
  function renderMsgs(id, scroll) {
    const m = $('#msgs'); if (!m) return; m.innerHTML = msgsHtml(id); if (scroll) scrollEnd();
    // Laptop layout: keep the thread list's preview line in step with the conversation
    const pv = C.isDesk() && $(`.dk-thread[data-thread="${id}"] .pv`);
    const last = (P.chats[id] || []).slice(-1)[0];
    if (pv && last) pv.textContent = (last.from === 'me' ? 'You: ' : '') + last.text;
  }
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

  // =====================================================================
  // Laptop layout (1024px and wider), from the "Chairly hygienist web app" design.
  // core.js only calls deskRender / deskMount on laptop widths, so phones and
  // tablets keep rendering the screens above exactly as before.
  // =====================================================================
  const DK = D.desk;
  const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const fullDay = (iso) => { const d = C.parseISO(iso); return `${DAYS[d.getUTCDay()]} ${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}`; };
  const greet = () => { const h = new Date().getHours(); return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening'; };
  const dkAv = (initials, t, cls = '') => `<span class="dk-av ${cls}" style="background:${t.bg};color:${t.fg}" aria-hidden="true">${esc(initials)}</span>`;
  const dkHead = (eyebrow, title, right) => `<header class="dk-head"><div><p class="dk-eyebrow">${esc(eyebrow)}</p><h1 class="dk-h1">${title}</h1></div>${right || ''}</header>`;
  const dkArt = '<svg class="dk-art" viewBox="0 0 400 500" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g fill="none" stroke="currentColor"><circle cx="200" cy="200" r="56" stroke-opacity="0.35"/><circle cx="200" cy="200" r="108" stroke-opacity="0.25"/><circle cx="200" cy="200" r="160" stroke-opacity="0.18" stroke-dasharray="6 6"/><circle cx="200" cy="200" r="212" stroke-opacity="0.12"/></g><g fill="currentColor"><circle cx="200" cy="200" r="11"/><circle cx="130" cy="150" r="5" fill-opacity="0.5"/><circle cx="290" cy="160" r="5" fill-opacity="0.5"/><circle cx="262" cy="278" r="5" fill-opacity="0.5"/><circle cx="118" cy="262" r="5" fill-opacity="0.5"/></g></svg>';
  const shortName = (o) => o.replace(/^Riverside Dental · /, '').replace(/ (Family )?Dental( Care)?$| Pediatric$/, '');
  const askFor = (c) => String((c.facts && c.facts['Ask for']) || c.office).split(/ · |, /)[0];
  const initialsOf = (s) => s.replace(/^Dr\.\s*/, 'Dr ').split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase();
  const monOf = (c) => (c.date.split(' ')[2] || 'Dec').toUpperCase();
  const dkDate = (c) => { const t = theme(c.theme); return `<span class="dk-date" style="background:${t.bg};color:${t.fg}"><b>${esc(c.day)}</b>${monOf(c)}</span>`; };
  const earnedDec = () => D.payouts.paid.reduce((a, p) => a + p.amount, 0) + D.payouts.pending.amount;
  const shiftsDec = () => D.payouts.paid.length + 1;
  const booked = () => Object.entries(P.liked).filter(([, s]) => s === 'confirmed').map(([id]) => card(id)).filter(Boolean).sort((a, b) => sortKey(a) - sortKey(b));
  const geofence = (c) => `${c.dist} mi · ${c.dist <= P.radius ? 'inside' : 'just outside'} your geofence`;
  const dkFoot = '<p class="dk-foot">Pay rules · Licence · Help · Privacy<br>Sample data, nothing here is real · © 2026 Chairly</p>';
  let dkLiked = null; const dkNotify = {};
  const dkMe = () => `<div class="dk-me"><a href="#/pro/profile" aria-label="My profile">${dkAv(D.pro.initials, { bg: 'var(--soft)', fg: 'var(--ink)' }, 'lg line')}</a><div><b>${esc(DK.handle)}</b><span>${esc(D.pro.name)} · ${esc(D.pro.role)}</span></div></div>`;

  // ---------- Discover: one shift at a time, like a post in a feed ----------
  function dkStories() {
    const left = deckCards().map((c) => c.id);
    return `<section class="dk-stories" aria-label="Offices with shifts near you">${allCards().filter((c) => !filledByOther(c)).map((c) => {
      const t = theme(c.theme); const fresh = left.includes(c.id);
      return `<a class="dk-story" href="#/pro/shift/${c.id}"><span class="ring" style="border-color:${fresh ? t.fg : 'var(--line)'}"><span style="background:${t.bg};color:${t.fg}">${esc(c.initials)}</span></span><span class="nm">${esc(shortName(c.office))}</span></a>`;
    }).join('')}<a class="dk-story" href="#/pro/radius" aria-label="Widen my radius"><span class="ring add">${icon('plus')}</span><span class="nm">Widen radius</span></a></section>`;
  }
  function dkPost() {
    const left = deckCards();
    if (!left.length) {
      const n = Object.keys(P.liked).length;
      return `<div class="dk-post dk-empty dk-anim"><h2>You’re all caught up</h2><p class="muted">You said “I’m in” to ${n} shift${n === 1 ? '' : 's'}. We’ll tell you the moment an office says yes.</p>
        <div class="row" style="justify-content:center;margin-top:8px"><a class="btn" href="#/pro/radius">Widen my radius</a><button class="btn primary" data-act="pro-restart">Start over</button></div></div>`;
    }
    const c = left[0]; const t = theme(c.theme);
    const all = allCards().filter((x) => !filledByOther(x)); const pos = all.length - left.length + 1;
    const saved = P.saved.includes(c.id);
    return `<article class="dk-post dk-anim" data-card="${c.id}" aria-label="${esc(c.office)}, ${esc(c.date)}, ${money(c.rate)} an hour">
      <div class="dk-post-top">${dkAv(c.initials, t)}<div class="grow"><b>${esc(c.office)}</b><span>${geofence(c)}</span></div><span class="badge" style="background:${t.bg};color:${t.fg}">${esc(c.badge)}</span></div>
      <div class="dk-cover" style="background:${t.bg};color:${t.fg}" data-dbl title="Double-click to say I’m in">${dkArt}<div class="burst">${icon('heart')}</div>
        <span class="dk-count">${pos}/${all.length}</span>
        <div class="dk-cover-txt"><span class="dk-when">${esc(c.date)} · ${esc(c.start)} – ${esc(c.end)}</span><span class="dk-rate num">${money(c.rate)}/hr</span><span class="dk-tot">${money(total(c))} for the day · ${c.drive} min drive</span></div>
      </div>
      <div class="dk-acts">
        <button class="dk-ic" data-act="dk-pass" aria-label="Pass on this shift">${icon('x', 'dk')}</button>
        <button class="dk-ic${saved ? ' on' : ''}" data-act="dk-save" aria-pressed="${saved}" aria-label="Save for later">${icon('bookmark', 'dk')}</button>
        <a class="dk-ic" href="#/pro/chat/${c.id}" aria-label="Message the office">${icon('plane', 'dk')}</a>
        <div class="dk-dots" aria-hidden="true">${all.slice(0, 7).map((x, k) => `<span class="${k === pos - 1 ? 'on' : ''}"></span>`).join('')}</div>
        <button class="btn primary dk-in" data-act="dk-like">${icon(c.instant ? 'bolt' : 'check', 'sm')}${c.instant ? 'Book now' : 'I’m in'}</button>
      </div>
      <div class="dk-cap"><p><b>${esc(askFor(c))}</b> ${esc(c.note)}</p><div class="chips wrap">${c.tags.map((x) => `<span class="badge">${esc(x)}</span>`).join('')}</div><a href="#/pro/shift/${c.id}">View full shift${c.counter ? ' and counter offer' : ''}</a></div>
    </article>`;
  }
  const dkLikedBar = () => (dkLiked && deckCards().length ? `<a class="dk-bar" href="#/pro/shifts"><span>Sent to ${esc(dkLiked)}</span><b>See status ›</b></a>` : '');
  function dkAsideDiscover() {
    const next = booked()[0];
    return `<aside class="dk-right" aria-label="Summary">${dkMe()}
      <div class="dk-box"><p class="small muted">Earned in December</p><p class="dk-big num">${money(earnedDec())}</p><p class="small muted">${shiftsDec()} shifts · next payout ${esc(C.dateLabel(C.addDays(D.today.iso, 1)))}</p></div>
      <div class="dk-box"><p class="dk-box-t">Next up</p>${next ? `<a class="dk-next" href="#/pro/chat/${next.id}">${dkDate(next)}<div><b>${esc(next.office)}</b><span>${esc(next.start)} – ${esc(next.end)} · confirmed</span></div></a>` : '<p class="small muted">Nothing booked yet. Say “I’m in” to a shift you like.</p>'}</div>
      <div class="dk-sugg"><p class="dk-box-t muted">New offices near you</p>${DK.suggest.map((o, i) => `<div class="dk-sug">${dkAv(o.i, theme(o.theme), 'sm')}<div class="grow"><b>${esc(o.n)}</b><span>${esc(o.d)}</span></div><button class="btn sm" data-act="dk-notify" data-id="${i}" aria-pressed="${!!dkNotify[i]}">${dkNotify[i] ? 'Notifying' : 'Notify me'}</button></div>`).join('')}</div>
      ${dkFoot}</aside>`;
  }
  const dkDiscoverCol = () => `<div class="dk-col">${dkHead(fullDay(D.today.iso), `${greet()}, ${esc(D.pro.first)}`, `<div style="flex:none">${radiusBtn()}</div>`)}
    ${dkStories()}<div id="dk-deck">${dkPost()}</div>${dkLikedBar()}<a class="dk-all" href="#/pro/list">${icon('list', 'sm')}See every shift as a list</a></div>`;
  function bindDbl(main) {
    const cv = $('[data-dbl]', main); if (!cv) return;
    cv.addEventListener('dblclick', () => { const b = $('.burst', cv); b.classList.remove('go'); void b.offsetWidth; b.classList.add('go'); buzz(12); setTimeout(() => acts['dk-like'](), 420); });
  }
  const dkPaint = () => { const r = routes['pro/discover']; const main = $('#main'); main.innerHTML = r.deskRender(); r.deskMount(main); C.updateBadges(); };
  Object.assign(routes['pro/discover'], {
    deskRender: () => `<div class="dk-wrap">${dkDiscoverCol()}${dkAsideDiscover()}</div>`,
    deskMount: (main) => { bindDbl(main); window.addEventListener('keydown', keys); }
  });
  acts['dk-like'] = () => {
    const c = deckCards()[0]; if (!c) return;
    like(c);
    if (c.instant) { go('#/pro/match/' + c.id); return; }
    dkLiked = c.office; dkPaint();
  };
  acts['dk-pass'] = () => { const c = deckCards()[0]; if (!c) return; if (!P.passed.includes(c.id)) P.passed.push(c.id); dkLiked = null; save(); dkPaint(); };
  acts['dk-save'] = () => {
    const c = deckCards()[0]; if (!c) return;
    P.saved = P.saved.includes(c.id) ? P.saved.filter((x) => x !== c.id) : P.saved.concat(c.id); save(); C.refresh();
    toast(P.saved.includes(c.id) ? 'Saved. Find it under Profile › Saved.' : 'Removed from saved');
  };
  acts['dk-notify'] = (el) => { const i = el.dataset.id; dkNotify[i] = !dkNotify[i]; C.refresh(); if (dkNotify[i]) toast(`We’ll tell you when ${esc(DK.suggest[i].n)} posts a shift`); };

  // ---------- My shifts: tickets with a week strip ----------
  let dkTab = null;
  function dkShiftLists() {
    const all = allCards();
    const mine = Object.entries(P.liked).map(([id, st]) => ({ c: all.find((x) => x.id === id), st })).filter((x) => x.c).sort((a, b) => sortKey(a.c) - sortKey(b.c));
    const extra = D.payouts.paid.filter((p) => !D.done.some((d) => d.office === p.office && d.date === p.date)).map((d) => ({ d }));
    const past = D.done.map((d, i) => ({ d, i })).concat(extra).sort((a, b) => Number(b.d.date.split(' ')[1]) - Number(a.d.date.split(' ')[1]));
    return { up: mine.filter((x) => x.st === 'confirmed'), pend: mine.filter((x) => x.st === 'waiting' || x.st === 'countered'), past };
  }
  const ticket = (o) => `<article class="dk-ticket dk-anim">
      <div class="dk-t-top"><div class="dk-t-date" style="background:${o.bg};color:${o.fg}"><span>${o.mon}</span><b>${esc(o.day)}</b></div>
        <div class="grow"><b>${esc(o.name)}</b><span>${esc(o.when)}</span><span>${esc(o.note)}</span></div><span class="badge ${o.status[1]}">${o.status[0]}</span></div>
      <div class="dk-perf" aria-hidden="true"></div>
      <div class="dk-t-bot"><div class="grow"><span class="dk-t-total num">${o.total}</span><span class="xs muted">${esc(o.rate)}</span></div>${o.actions}</div>
    </article>`;
  function dkTicket({ c, st }) {
    const t = theme(c.theme); const ctr = st === 'countered'; const r = ctr ? P.counters[c.id] : c.rate;
    return ticket({
      bg: t.bg, fg: t.fg, mon: monOf(c), day: c.day, name: c.office, when: `${c.date} · ${c.start} – ${c.end}`,
      note: st === 'confirmed' ? 'Check-in opens when you’re within 200 m' : ctr ? `You countered at ${money(r)}/hr` : 'Request sent, the office is reviewing',
      total: money(Math.round(r * c.hours)), rate: `${money(r)}/hr · ${c.hours} hrs`,
      status: st === 'confirmed' ? ['Confirmed', 'green'] : ctr ? ['Counter sent', 'blue'] : ['Waiting', 'amber'],
      actions: `<a class="btn sm" href="#/pro/chat/${c.id}">Message</a>${st === 'confirmed' ? '<button class="btn primary sm" data-act="pro-directions">Directions</button>' : `<a class="btn primary sm" href="#/pro/shift/${c.id}">${ctr ? 'View offer' : 'View shift'}</a>`}`
    });
  }
  function dkPastTicket({ d, i }) {
    const paid = i === undefined || d.status === 'Paid';
    const cta = i !== undefined && d.rate
      ? (P.rated.includes(i) ? '<span class="badge green">Rated</span>' : `<button class="btn primary sm" data-act="pro-rate" data-id="${i}">Rate office</button>`)
      : `<button class="btn primary sm" data-act="dk-rebook" data-id="${esc(d.office)}">Rebook</button>`;
    return ticket({ bg: '#F1F0EC', fg: '#5F5E5B', mon: 'DEC', day: d.date.split(' ')[1], name: d.office, when: `${d.date} · 8 hrs`, note: paid ? 'Paid' : d.status, total: money(d.amount), rate: `${money(d.amount / 8)}/hr · 8 hrs`, status: paid ? ['Completed', ''] : ['Paying out', 'amber'], actions: cta });
  }
  function dkWeek(L) {
    const start = C.addDays(D.today.iso, -((C.parseISO(D.today.iso).getUTCDay() + 6) % 7));
    return `<section class="dk-week" aria-label="This week">${[0, 1, 2, 3, 4, 5, 6].map((k) => {
      const iso = C.addDays(start, k); const lbl = C.dateLabel(iso);
      const dot = L.up.some((x) => x.c.date === lbl) ? 'var(--green)' : L.pend.some((x) => x.c.date === lbl) ? 'var(--amber)' : L.past.some((x) => x.d.date === lbl) ? '#BDBCB8' : 'transparent';
      return `<div><span class="dow">${'MTWTFSS'[k]}</span><span class="n${iso === D.today.iso ? ' today' : iso < D.today.iso ? ' past' : ''}">${C.dayNum(iso)}</span><span class="wd" style="background:${dot}"></span></div>`;
    }).join('')}</section>`;
  }
  const weekTitle = () => { const s = C.addDays(D.today.iso, -((C.parseISO(D.today.iso).getUTCDay() + 6) % 7)); return `${C.dayNum(s)} – ${C.dayNum(C.addDays(s, 6))} ${MONTHS[C.parseISO(s).getUTCMonth()]}`; };
  function dkAsideShifts() {
    const weeks = [['W1', 0], ['W2', 0], ['W3', 0]];
    D.payouts.paid.concat([D.payouts.pending]).forEach((p) => { const d = Number(p.date.split(' ')[1]); weeks[d <= 6 ? 0 : d <= 13 ? 1 : 2][1] += p.amount; });
    const max = Math.max(...weeks.map((w) => w[1]), 1);
    const offices = new Set(D.payouts.paid.map((p) => p.office).concat(D.payouts.pending.office)).size;
    return `<aside class="dk-right" aria-label="Summary">
      <div class="dk-box"><p class="small muted">December so far</p><p class="dk-big num">${money(earnedDec())}</p><p class="small muted">${shiftsDec()} shifts · ${offices} offices</p>
        <div class="dk-bars" role="img" aria-label="Earnings by week">${weeks.map((w, k) => `<div><span class="bar" style="height:${Math.round((w[1] / max) * 80) + 8}px;background:${k === weeks.length - 1 ? 'var(--ink)' : '#D4D3CF'}" title="${w[0]}: ${money(w[1])}"></span><span class="xs muted">${w[0]}</span></div>`).join('')}</div></div>
      <div class="dk-box"><p class="dk-box-t">How check-in works</p><p class="small muted" style="line-height:1.55">Check-in opens when you’re within 200 m of the office. Pay lands the next morning, or cash out instantly from Pay.</p></div>
      ${dkFoot}</aside>`;
  }
  Object.assign(routes['pro/shifts'], {
    deskRender: () => {
      const L = dkShiftLists();
      if (!dkTab) dkTab = L.up.length ? 'up' : L.pend.length ? 'pend' : 'past';
      const tabs = [['up', 'Upcoming'], ['pend', 'Pending'], ['past', 'Past']];
      const items = L[dkTab];
      return `<div class="dk-wrap"><div class="dk-col">${dkHead(weekTitle(), 'My shifts')}${dkWeek(L)}
        <div class="dk-seg" role="group" aria-label="Filter shifts">${tabs.map(([k, l]) => `<button data-act="dk-tab" data-id="${k}" aria-pressed="${dkTab === k}">${l} <span>${L[k].length}</span></button>`).join('')}</div>
        ${items.length ? items.map((x) => (dkTab === 'past' ? dkPastTicket(x) : dkTicket(x))).join('') : `<div class="dk-box" style="text-align:center;align-items:center"><p class="muted">${dkTab === 'up' ? 'Nothing booked yet.' : 'Nothing waiting on an office.'}</p><a class="btn primary sm" href="#/pro/discover">Find shifts</a></div>`}
      </div>${dkAsideShifts()}</div>`;
    },
    deskMount: () => { P.newShifts = 0; save(); C.updateBadges(); },
    leave: () => { dkTab = null; }
  });
  acts['dk-tab'] = (el) => { dkTab = el.dataset.id; C.refresh(); };
  acts['dk-rebook'] = (el) => toast(`We’ll show you ${esc(el.dataset.id)}’s next opening first.`);

  // ---------- Shift detail and counter offer: a large dialog over Discover ----------
  const dkRate = {};
  let dkEsc = null;
  const dkClose = () => { if (C._navCount > 0) history.back(); else go('#/pro/discover'); };
  function dkShiftModal(id) {
    const c = card(id);
    if (!c) return '<div class="dk-modal-wrap"><div class="dk-modal dk-gone"><p class="muted">This shift is no longer listed.</p><a class="btn" href="#/pro/discover">Back to Discover</a></div></div>';
    const t = theme(c.theme); const st = P.liked[id]; const hrs = c.hours;
    const r = dkRate[id] || c.rate;
    const facts = [['Date', c.date], ['Hours', `${c.start} – ${c.end}`]].concat(Object.entries(c.facts).slice(0, 4));
    let rateBox;
    if (!st && c.counter) {
      const d = r - c.rate;
      const hint = d > 0 ? `+${money(d)}/hr above asking · +${money(Math.round(d * hrs))} for the day. Offices often accept up to ${money(c.counter[1])}.`
        : d < 0 ? `${money(-d)}/hr under asking. The office will likely say yes quickly.` : 'Matches the office’s asking rate. Step it up to send a counter offer.';
      rateBox = `<div class="dk-rate-box"><div class="between"><b>Your rate</b><span class="xs muted">Area range ${money(c.counter[0])} – ${money(c.counter[1])}/hr</span></div>
        <div class="dk-stepper"><button data-act="dk-step" data-id="${id}" data-n="-1" aria-label="Lower rate by $1"${r <= c.counter[0] ? ' disabled' : ''}>${icon('minus')}</button>
          <div><span class="v num" aria-live="polite">${money(r)}</span><span class="u">/hr</span><span class="t">${money(Math.round(r * hrs))} for ${hrs} hrs</span></div>
          <button data-act="dk-step" data-id="${id}" data-n="1" aria-label="Raise rate by $1"${r >= c.counter[1] ? ' disabled' : ''}>${icon('plus')}</button></div>
        <p class="small muted" style="text-align:center">${hint}</p></div>`;
    } else {
      const shown = st === 'countered' ? P.counters[id] : c.rate;
      rateBox = `<div class="dk-rate-box between"><span class="small muted">${st === 'countered' ? 'You asked' : 'Offered rate'} · ${money(Math.round(shown * hrs))} for the day</span><b class="dk-rate-b num">${money(shown)}/hr</b></div>`;
    }
    const status = {
      confirmed: '<div class="status green"><b>You’re booked.</b> It’s in your calendar.</div>',
      waiting: `<div class="status amber">Request sent. ${esc(c.office)} usually replies within 20 minutes.</div>`,
      countered: `<div class="status blue">Counter sent at ${money(P.counters[id])}/hr. ${esc(c.office)} usually replies within 20 minutes.</div>`,
      filled: '<div class="status" style="background:var(--soft)">The office filled this shift with someone else.</div>'
    }[st] || '';
    const btns = st === 'confirmed' ? `<a class="btn lg" href="#/pro/shifts">See in My shifts</a><a class="btn primary lg" href="#/pro/chat/${id}">${icon('chat', 'sm')}Message office</a>`
      : st ? `<a class="btn lg" href="#/pro/chat/${id}">Message office</a><a class="btn primary lg" href="#/pro/shifts">See in My shifts</a>`
      : `${c.counter ? `<button class="btn lg dk-outline" data-act="dk-counter" data-id="${id}"${r === c.rate ? ' disabled' : ''}>Send counter offer</button>` : ''}<button class="btn primary lg" data-act="dk-accept" data-id="${id}">${c.instant ? icon('bolt', 'sm') + 'Book now' : 'Accept'} at ${money(c.rate)}/hr</button>`;
    return `<div class="dk-modal-wrap" role="dialog" aria-modal="true" aria-label="${esc(c.office)}, ${esc(c.date)}">
      <a class="dk-close" href="#/pro/discover" data-back aria-label="Close">${icon('x', 'dk')}</a>
      <div class="dk-modal dk-anim">
        <div class="dk-mcover" style="background:${t.bg};color:${t.fg}">${dkArt}<span class="badge dk-mbadge" style="color:${t.fg}">${esc(c.badge)}</span>
          <div class="dk-cover-txt"><span class="dk-when">${esc(c.date)} · ${esc(c.start)} – ${esc(c.end)}</span><span class="dk-rate xl num">${money(c.rate)}/hr</span><span class="dk-tot">${money(total(c))} for the day · ${c.drive} min drive</span></div></div>
        <div class="dk-mside">
          <div class="dk-mhead">${dkAv(c.initials, t)}<div class="grow"><b>${esc(c.office)}</b><span>${geofence(c)} · ${esc(c.rating)}</span></div><a class="dk-link" href="#/pro/chat/${id}">Message</a></div>
          <div class="dk-mbody">
            <div class="dk-note">${dkAv(initialsOf(askFor(c)), { bg: 'var(--soft)', fg: 'var(--ink)' }, 'sm line')}<p><b>${esc(askFor(c))}</b> ${esc(c.quote || c.note)}</p></div>
            <div class="dk-facts">${facts.map(([k, v]) => `<div><span>${esc(k)}</span><b>${esc(v)}</b></div>`).join('')}</div>
            ${rateBox}
          </div>
          <div class="dk-mfoot">${status}<div class="dk-mbtns">${btns}</div></div>
        </div>
      </div></div>`;
  }
  Object.assign(routes['pro/shift'], {
    deskRender: (id) => `<div class="dk-wrap dk-behind" aria-hidden="true" inert>${dkDiscoverCol()}${dkAsideDiscover()}</div>${dkShiftModal(id)}`,
    deskMount: (main) => {
      document.documentElement.classList.add('dk-lock');
      const w = $('.dk-modal-wrap', main); if (w) w.addEventListener('click', (e) => { if (e.target === w) dkClose(); });
      if (!dkEsc) { dkEsc = (e) => { if (e.key === 'Escape' && !$('#layer').children.length) dkClose(); }; window.addEventListener('keydown', dkEsc); }
    },
    leave: () => { document.documentElement.classList.remove('dk-lock'); if (dkEsc) { window.removeEventListener('keydown', dkEsc); dkEsc = null; } }
  });
  acts['dk-step'] = (el) => { const c = card(el.dataset.id); dkRate[c.id] = Math.max(c.counter[0], Math.min(c.counter[1], (dkRate[c.id] || c.rate) + Number(el.dataset.n))); buzz(4); C.refresh(); };
  acts['dk-counter'] = (el) => { const c = card(el.dataset.id); const r = dkRate[c.id] || c.rate; like(c, r); toast(`Counter sent at ${money(r)}/hr`); C.refresh(); };
  acts['dk-accept'] = (el) => {
    const c = card(el.dataset.id); like(c);
    if (c.instant) go('#/pro/match/' + c.id); else { toast(`Request sent to ${esc(c.office)}`); C.refresh(); }
  };

  // ---------- Messages: threads on the left, conversation on the right ----------
  const dkThreadIds = (sel) => { const ids = Object.keys(P.chats).filter((id) => P.chats[id].length); if (sel && !ids.includes(sel)) ids.unshift(sel); return ids; };
  function dkMessages(selArg) {
    const ids = dkThreadIds(selArg); const sel = selArg || ids[0];
    if (sel) P.unread[sel] = 0;
    const list = ids.map((id) => {
      const { c } = chatMeta(id); const t = theme(c ? c.theme : 'stone'); const log = P.chats[id] || []; const last = log[log.length - 1];
      return `<a class="dk-thread${id === sel ? ' on' : ''}" data-thread="${id}" href="#/pro/chat/${id}"${id === sel ? ' aria-current="true"' : ''}>${dkAv(c ? c.initials : '?', t, 'xl')}<span class="grow"><b${P.unread[id] ? ' class="unread"' : ''}>${esc(c ? c.office : 'Office')}</b><span class="pv">${last ? (last.from === 'me' ? 'You: ' : '') + esc(last.text) : 'No messages yet'}</span></span>${P.unread[id] ? '<span class="udot" aria-label="unread"></span>' : ''}</a>`;
    }).join('');
    let conv;
    if (!sel) conv = '<section class="dk-conv dk-conv-empty"><p class="muted">When an office confirms you, you can message them here.</p><a class="btn primary sm" href="#/pro/discover">Find shifts</a></section>';
    else {
      const { c, who } = chatMeta(sel); const t = theme(c ? c.theme : 'stone'); const st = P.liked[sel];
      conv = `<section class="dk-conv" aria-label="Conversation">
        <div class="dk-conv-head">${dkAv(c ? c.initials : '?', t)}<div class="grow"><b>${esc(c ? c.office : 'Office')}</b><span>${esc(who)}${st === 'confirmed' ? ' · you’re booked' : ''}</span></div>${c ? `<a class="dk-link" href="#/pro/shift/${sel}">Shift details</a>` : ''}</div>
        <div class="dk-conv-body" id="dk-scroll">
          ${c ? `<div class="dk-pin">${dkDate(c)}<div class="grow"><b>${esc(c.role || 'Hygiene')} · ${esc(c.date)}</b><span>${esc(c.start)} – ${esc(c.end)} · ${money(total(c))}</span></div><span class="dk-pin-rate num">${money(c.rate)}/hr</span></div>` : ''}
          <div class="msgs" id="msgs">${msgsHtml(sel)}</div>
        </div>
        <div class="dk-quick">${D.quickReplies.map((q) => `<button class="chip" data-act="pro-quick" data-id="${sel}" data-text="${esc(q)}">${esc(q)}</button>`).join('')}</div>
        <form class="dk-compose" data-form="pro-send" data-id="${sel}"><label class="sr" for="msg-in">Message</label><input id="msg-in" type="text" autocomplete="off" enterkeyhint="send" placeholder="Message ${esc(c ? c.office : 'the office')}…"><button class="send" type="submit" aria-label="Send message">${icon('plane', 'sm')}</button></form>
      </section>`;
    }
    return `<div class="dk-wrap dk-msgs"><div class="dk-threads"><h1 class="dk-h1">Messages</h1><div class="dk-tlist">${list || '<p class="small muted" style="padding:12px">No conversations yet.</p>'}</div></div>${conv}</div>`;
  }
  const dkMsgMount = (main, id, refreshed) => {
    save(); C.updateBadges();
    const s = $('#dk-scroll', main); if (s) s.scrollTop = s.scrollHeight;
    const inp = $('#msg-in', main); if (inp && !refreshed) inp.focus({ preventScroll: true });
  };
  Object.assign(routes['pro/inbox'], { deskNarrow: true, deskRender: () => dkMessages(null), deskMount: (m, p, r) => dkMsgMount(m, null, r) });
  Object.assign(routes['pro/chat'], { deskNarrow: true, deskRender: (id) => dkMessages(id), deskMount: dkMsgMount });

  // ---------- Profile: a feed-style profile page ----------
  let dkPTab = 'worked';
  Object.assign(routes['pro/profile'], {
    deskRender: () => {
      const doneN = P.verify.filter((s) => s === 'done').length;
      const saved = P.saved.map(card).filter(Boolean);
      const byOffice = (name) => allCards().find((x) => x.office === name);
      const tiles = dkPTab === 'saved'
        ? saved.map((c) => ({ name: c.office, sub: `${money(c.rate)}/hr · ${c.dist} mi`, meta: c.date, theme: c.theme, href: '#/pro/shift/' + c.id }))
        : DK.workedAt.map((o) => { const c = byOffice(o.name); return { ...o, href: c ? '#/pro/shift/' + c.id : '#/pro/list' }; });
      const tabs = [['worked', 'Worked at'], ['saved', 'Saved'], ['reviews', 'Reviews']];
      return `<div class="dk-wrap"><div class="dk-col dk-wide">
        <header class="dk-phead">
          <span class="dk-pav"><span>${esc(D.pro.initials)}</span></span>
          <div class="dk-pinfo">
            <div class="dk-prow"><h1>${esc(DK.handle)}</h1>${P.verify[0] === 'done' ? '<span class="badge green">Licence verified</span>' : ''}<a class="btn sm" href="#/pro/verify">Edit profile</a><button class="btn sm" data-act="dk-share">Share</button></div>
            <div class="dk-pstats"><span><b>${D.pro.shifts}</b> shifts</span><span><b>${D.pro.offices}</b> offices</span><span><b>${D.pro.rating}</b> rating</span><span><b>${esc(DK.onTime)}</b> showed up on time</span></div>
            <p class="dk-pbio"><b>${esc(D.pro.name)}, RDH</b><br>Hygienist · ${DK.years} years · ${D.pro.skills.slice(0, 3).map(esc).join(', ').toLowerCase()}<br><span class="muted">Within ${P.radius} mi of ${esc(D.pro.home)} · from ${money(P.minRate)}/hr · ${doneN} of ${P.verify.length} checks done</span></p>
          </div>
        </header>
        <section class="dk-hl" aria-label="Highlights">${DK.highlights.map((h) => { const t = theme(h.theme); const inner = `<span class="c" style="background:${t.bg};color:${t.fg}">${esc(h.i)}</span><span class="nm">${esc(h.n)}</span>`; return h.href ? `<a class="dk-hl-i" href="${h.href}">${inner}</a>` : `<div class="dk-hl-i">${inner}</div>`; }).join('')}</section>
        <div class="dk-ptabs" role="group" aria-label="Profile sections">${tabs.map(([k, l]) => `<button data-act="dk-ptab" data-id="${k}" aria-pressed="${dkPTab === k}">${l}</button>`).join('')}</div>
        ${dkPTab === 'reviews'
          ? `<div class="dk-reviews">${DK.reviews.map((r) => `<div class="dk-box"><p class="dk-q">${esc(r.q)}</p><p class="small muted">${esc(r.by)} · ${esc(r.when)}</p></div>`).join('')}</div>`
          : tiles.length ? `<div class="dk-grid">${tiles.map((o) => { const t = theme(o.theme); return `<a class="dk-tile dk-anim" href="${o.href}" style="background:${t.bg};color:${t.fg}"><span class="m">${esc(o.meta)}</span><span><span class="n">${esc(o.name)}</span><span class="s">${esc(o.sub)}</span></span></a>`; }).join('')}</div>`
          : '<div class="dk-box" style="text-align:center;align-items:center"><p class="muted">No saved shifts yet. Tap the bookmark on a shift in Discover.</p><a class="btn primary sm" href="#/pro/discover">Go to Discover</a></div>'}
        <div class="dk-acct"><a href="#/pro/verify">${icon('shield', 'sm')}Verification</a><a href="#/pro/pay">${icon('wallet', 'sm')}Pay and payouts</a><button data-act="switch-mode">${icon('swap', 'sm')}Practice app</button><button data-act="reset-demo">${icon('refresh', 'sm')}Reset demo</button><button data-act="sign-out" class="out">${icon('logout', 'sm')}Sign out</button></div>
      </div></div>`;
    }
  });
  acts['dk-ptab'] = (el) => { dkPTab = el.dataset.id; C.refresh(); };
  acts['dk-share'] = () => { try { navigator.clipboard.writeText(location.origin + location.pathname); } catch (e) { /* ignore */ } toast('Profile link copied'); };

  // Rail highlight for screens that sit under a different phone tab
  routes['pro/radius'].deskTab = 'radius';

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
