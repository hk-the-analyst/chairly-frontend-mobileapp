// Chairly mobile · shared core: state, router, shell, sheets, toasts and gestures.
(function () {
  'use strict';
  const D = window.CHAIRLY_DATA;
  const KEY = 'chairly-mobile-v1';
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));

  // ---------- Icons (24px stroke) ----------
  const I = {
    cards: '<rect x="3" y="7" width="14" height="14" rx="2"/><path d="M7 3h12a2 2 0 0 1 2 2v12"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    chat: '<path d="M20.5 11.5a8.5 8.5 0 0 1-12.3 7.6L3.5 20.5l1.4-4.6A8.5 8.5 0 1 1 20.5 11.5z"/>',
    wallet: '<rect x="3" y="6" width="18" height="14" rx="2.5"/><path d="M3 10h18M16 15h2"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c1-3.5 3.5-5.5 6.5-5.5s5.5 2 6.5 5.5"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14.8c1.8.8 3 2.6 3.5 5.2"/>',
    home: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>',
    list: '<path d="M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    pin: '<path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    star: '<path d="m12 3.5 2.6 5.4 5.9.8-4.3 4.1 1 5.9-5.2-2.8-5.2 2.8 1-5.9-4.3-4.1 5.9-.8z"/>',
    heart: '<path d="M12 20.5s-7.5-4.6-9.3-9.2C1.4 8 3.6 4.5 7.2 4.5c2 0 3.5 1.1 4.8 2.8 1.3-1.7 2.8-2.8 4.8-2.8 3.6 0 5.8 3.5 4.5 6.8-1.8 4.6-9.3 9.2-9.3 9.2z"/>',
    send: '<path d="M21 3 10 14"/><path d="M21 3 14.5 21l-4-7-7-4z"/>',
    back: '<path d="M15 5l-7 7 7 7"/>',
    chevron: '<path d="M9 5l7 7-7 7"/>',
    sliders: '<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>',
    nav: '<path d="M3 11 21 3l-8 18-2-8z"/>',
    spark: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 15l.7 1.8 1.8.7-1.8.7L19 20l-.7-1.8-1.8-.7 1.8-.7z"/>',
    shield: '<path d="M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6z"/><path d="m8.5 12 2.5 2.5 4.5-5"/>',
    upload: '<path d="M12 16V4M7 9l5-5 5 5"/><path d="M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3"/>',
    logout: '<path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 17l-5-5 5-5M5 12h11"/>',
    swap: '<path d="M7 4 3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    bolt: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
    building: '<path d="M4 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16M16 9h3a1 1 0 0 1 1 1v11M2 21h20M8 7h4M8 11h4M10 21v-4"/>',
    map: '<path d="M9 4 3 6.5v13.5L9 17.5l6 2.5 6-2.5V4l-6 2.5z"/><path d="M9 4v13.5M15 6.5V20"/>',
    receipt: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/>',
    mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
    refresh: '<path d="M20 11a8 8 0 1 0-2.3 5.7M20 5v6h-6"/>',
    // Laptop layout (professional app)
    dhome: '<path d="M3 11l9-8 9 8v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/>',
    dcal: '<path d="M7 3v4M17 3v4M4 9h16M5 5h14a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z"/>',
    plane: '<path d="M21 3L3 10.5l7 3 3 7zM10 13.5L21 3"/>',
    coin: '<path d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM14.5 9.2c-.5-.8-1.4-1.2-2.5-1.2-1.4 0-2.5.7-2.5 1.8 0 2.6 5 1.2 5 3.8 0 1.1-1.1 1.9-2.6 1.9-1.1 0-2.1-.4-2.6-1.2M12 6.5V8M12 16v1.5"/>',
    dpin: '<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21zM12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z"/>',
    duser: '<path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5"/>',
    bookmark: '<path d="M6 3h12v18l-6-4.5L6 21z"/>'
  };
  const icon = (n, cls = '') => `<svg class="ic ${cls}" viewBox="0 0 24 24" aria-hidden="true">${I[n] || ''}</svg>`;
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const money = (n, cents) => '$' + Number(n).toLocaleString('en-US', cents ? { minimumFractionDigits: 2, maximumFractionDigits: 2 } : { maximumFractionDigits: 0 });

  // ---------- Dates and times (demo "today" is Wed 16 Dec 2026) ----------
  const DOW = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const parseISO = (iso) => { const [y, m, d] = iso.split('-').map(Number); return new Date(Date.UTC(y, m - 1, d)); };
  const toISO = (dt) => dt.toISOString().slice(0, 10);
  const addDays = (iso, n) => { const d = parseISO(iso); d.setUTCDate(d.getUTCDate() + n); return toISO(d); };
  const dateLabel = (iso) => { const d = parseISO(iso); return `${DOW[d.getUTCDay()]} ${d.getUTCDate()} ${MON[d.getUTCMonth()]}`; };
  const dowShort = (iso) => DOW[parseISO(iso).getUTCDay()].toUpperCase();
  const dayNum = (iso) => String(parseISO(iso).getUTCDate());
  const mins = (t) => { const [h, m] = t.split(':').map(Number); return h * 60 + (m || 0); };
  const clock = (t, withAmPm) => {
    let [h, m] = t.split(':').map(Number); const pm = h >= 12; h = h % 12 || 12;
    return `${h}:${String(m || 0).padStart(2, '0')}${withAmPm ? (pm ? ' pm' : ' am') : ''}`;
  };
  const paidHours = (start, end) => { const span = (mins(end) - mins(start)) / 60; return Math.max(0, span > 8 ? span - 1 : span); };

  // ---------- State ----------
  function seed() {
    const o = D.openShift;
    return {
      v: 1,
      session: null,
      pro: { liked: {}, passed: [], saved: [], counters: {}, radius: 10, days: ['Mon', 'Tue', 'Thu', 'Fri', 'Sat'], minRate: 52, alerts: true, chats: {}, unread: {}, newShifts: 0, verify: D.verify.map((v) => v.state), cashedOut: false, rated: [], lastLiked: null },
      biz: {
        shifts: [{ id: o.id, role: o.role, loc: o.loc, iso: o.iso, start: o.start, end: o.end, rate: o.rate, patients: o.patients, notes: o.notes, risk: o.risk, progress: o.progress.slice(), likes: o.likes.slice(), plan: [], createdAt: 0, booked: null, backup: null, fromGap: 'g1', proCard: 's1' }],
        gapPosted: { g1: 'g1' }, chats: {}, favs: Object.keys(D.talent).filter((k) => D.talent[k].fav), draft: null
      }
    };
  }
  function load() {
    try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.v === 1) return s; } catch (e) { /* ignore */ }
    return seed();
  }
  const S = load();
  try { S.session = JSON.parse(sessionStorage.getItem(KEY + '-session')) || S.session; } catch (e) { /* ignore */ }
  const save = () => {
    try { localStorage.setItem(KEY, JSON.stringify(S)); sessionStorage.setItem(KEY + '-session', JSON.stringify(S.session)); } catch (e) { /* storage may be unavailable */ }
  };
  // Update state in place so modules holding S.pro / S.biz keep working
  function hydrate(next) {
    Object.keys(next).forEach((k) => {
      if (k === 'session') return;
      const cur = S[k]; const nv = next[k];
      if (cur && nv && typeof cur === 'object' && typeof nv === 'object' && !Array.isArray(nv)) { Object.keys(cur).forEach((x) => delete cur[x]); Object.assign(cur, nv); }
      else S[k] = nv;
    });
  }
  const reset = () => { hydrate(seed()); save(); };

  // ---------- Router ----------
  const routes = {};
  const scrollMemo = {};
  let currentHash = null;
  let currentRoute = null;
  const parse = () => {
    const parts = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
    return { key: parts.slice(0, 2).join('/'), param: parts[2] ? decodeURIComponent(parts[2]) : null, mode: parts[0] };
  };
  const go = (hash, replace) => { if (replace) location.replace(hash); else location.hash = hash; };
  const home = () => (S.session && S.session.mode === 'practice' ? '#/biz/today' : '#/pro/discover');

  // Laptop screens get the web layout of the professional app. Phones and tablets keep the phone layout.
  const deskMQ = window.matchMedia('(min-width: 1024px)');
  const isDesk = () => !!(S.session && S.session.mode === 'pro' && deskMQ.matches);
  const setDesk = () => { const d = isDesk(); document.documentElement.classList.toggle('desk', d); return d; };
  const useDesk = (r) => isDesk() && !!r.deskRender;
  const paint = (r, param, main) => {
    const d = useDesk(r);
    main.classList.toggle('dk-main', d);
    main.innerHTML = d ? r.deskRender(param) : r.render(param);
    if (d && r.deskMount) r.deskMount(main, param);
    else if (!d && r.mount) r.mount(main, param);
    return d;
  };

  function route() {
    closeLayer(true);
    setDesk();
    const { key, param, mode } = parse();
    if (!S.session) { if (key !== 'login') return go('#/login', true); return renderLogin(); }
    if (key === 'login' || !routes[key]) return go(home(), true);
    const wantMode = mode === 'biz' ? 'practice' : 'pro';
    if (wantMode !== S.session.mode) return go(home(), true);
    if (currentHash) scrollMemo[currentHash] = window.scrollY;
    const r = routes[key];
    if (currentRoute && currentRoute.leave) currentRoute.leave();
    currentRoute = r;
    buildShell();
    const app = $('.app');
    app.classList.toggle('no-tabs', !!r.noTabs);
    document.body.classList.toggle('no-tabs', !!r.noTabs);
    app.classList.toggle('dk-narrow', useDesk(r) && !!r.deskNarrow);
    renderTop(r, param);
    const main = $('#main');
    paint(r, param, main);
    markNav(r.tab, r.deskTab);
    renderAside();
    updateBadges();
    document.title = (r.title ? (typeof r.title === 'function' ? r.title(param) : r.title) + ' · ' : '') + 'Chairly';
    const y = r.keepScroll === false ? 0 : (scrollMemo[location.hash] || 0);
    window.scrollTo(0, y);
    requestAnimationFrame(() => window.scrollTo(0, y));
    currentHash = location.hash;
    $('.topbar') && $('.topbar').classList.remove('hide');
  }
  const refresh = () => {
    if (!currentRoute) return;
    const { param } = parse(); const y = window.scrollY;
    const main = $('#main');
    const r = currentRoute; const d = useDesk(r);
    main.innerHTML = d ? r.deskRender(param) : r.render(param);
    $$('.page, .dk-anim', main).forEach((p) => { p.style.animation = 'none'; });
    if (d && r.deskMount) r.deskMount(main, param, true);
    else if (!d && r.mount) r.mount(main, param);
    renderTop(currentRoute, param); renderAside(); updateBadges(); window.scrollTo(0, y);
  };

  // ---------- Shell ----------
  let shellMode = null;
  const navs = {
    pro: [
      { tab: 'discover', href: '#/pro/discover', label: 'Discover', ic: 'cards' },
      { tab: 'shifts', href: '#/pro/shifts', label: 'My shifts', ic: 'calendar' },
      { tab: 'inbox', href: '#/pro/inbox', label: 'Messages', ic: 'chat' },
      { tab: 'pay', href: '#/pro/pay', label: 'Pay', ic: 'wallet' },
      { tab: 'profile', href: '#/pro/profile', label: 'Profile', ic: 'user' }
    ],
    practice: [
      { tab: 'today', href: '#/biz/today', label: 'Today', ic: 'home' },
      { tab: 'shifts', href: '#/biz/shifts', label: 'Shifts', ic: 'calendar' },
      { tab: 'post', href: '#/biz/post', label: 'Post', ic: 'plus', plus: true },
      { tab: 'talent', href: '#/biz/talent', label: 'Talent', ic: 'users' },
      { tab: 'profile', href: '#/biz/profile', label: 'Profile', ic: 'user' }
    ]
  };
  function buildShell() {
    const mode = S.session.mode;
    if (shellMode === mode && $('.app')) return;
    shellMode = mode;
    const items = navs[mode];
    $('#root').innerHTML = `
      <div class="app">
        <nav class="rail" aria-label="Main">
          <a class="brand" href="${home()}" aria-label="Chairly home"><span class="mark"><svg viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" rx="15" fill="#111111"/><path d="M18.5 16.5 L22 20.5" fill="none" stroke="#FFFFFF" stroke-width="5.5" stroke-linecap="round"/><path d="M23.5 26 L27.5 37 Q28.5 39.5 31.5 39.5 H43.5 L49.5 47" fill="none" stroke="#FFFFFF" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M35 39.5 V49.5 M28 49.5 H42" fill="none" stroke="#FFFFFF" stroke-width="4.5" stroke-linecap="round"/><circle cx="32" cy="26.5" r="4.6" fill="#7BD88F"/></svg></span><span class="word"><svg class="word-mark" viewBox="14 12 40 40" aria-hidden="true"><path d="M18.5 16.5 L22 20.5" fill="none" stroke="currentColor" stroke-width="5.5" stroke-linecap="round"/><path d="M23.5 26 L27.5 37 Q28.5 39.5 31.5 39.5 H43.5 L49.5 47" fill="none" stroke="currentColor" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M35 39.5 V49.5 M28 49.5 H42" fill="none" stroke="currentColor" stroke-width="4.5" stroke-linecap="round"/><circle cx="32" cy="26.5" r="4.6" fill="#3FA35B"/></svg>Chairly</span></a>
          ${items.map((n) => `<a class="rail-link" href="${n.href}" data-tab="${n.tab}">${icon(n.ic)}<span class="lbl">${n.plus ? 'Post a shift' : n.label}</span><span class="badge-n" data-badge="${n.tab}" hidden></span></a>`).join('')}
          <div class="grow"></div>
          <button class="rail-link" data-act="switch-mode" style="border:0;background:none;font:inherit;text-align:left">${icon('swap')}<span class="lbl">${mode === 'pro' ? 'Practice app' : 'Professional app'}</span></button>
        </nav>
        <div class="center">
          <header class="topbar" id="topbar"></header>
          <main id="main" class="main" tabindex="-1"></main>
        </div>
        <aside class="aside" id="aside" aria-label="Summary"></aside>
        <nav class="tabbar" aria-label="Main">
          ${items.map((n) => `<a class="tab" href="${n.href}" data-tab="${n.tab}" aria-label="${n.label}">${n.plus ? `<span class="plus">${icon('plus')}</span>` : icon(n.ic, 'lg')}<span class="lbl">${n.plus ? '' : n.label}</span><span class="badge-n" data-badge="${n.tab}" hidden></span></a>`).join('')}
        </nav>
        ${mode === 'pro' ? deskRail() : ''}
      </div>`;
  }
  // Left rail of the laptop layout (hidden below 1024px)
  const deskNav = [
    { tab: 'discover', href: '#/pro/discover', label: 'Discover', ic: 'dhome' },
    { tab: 'shifts', href: '#/pro/shifts', label: 'My shifts', ic: 'dcal' },
    { tab: 'inbox', href: '#/pro/inbox', label: 'Messages', ic: 'plane' },
    { tab: 'pay', href: '#/pro/pay', label: 'Pay', ic: 'coin' },
    { tab: 'radius', href: '#/pro/radius', label: 'Radius', ic: 'dpin' },
    { tab: 'profile', href: '#/pro/profile', label: 'Profile', ic: 'duser' }
  ];
  function deskRail() {
    return `<nav class="drail" aria-label="Main">
      <a class="dbrand" href="#/pro/discover" aria-label="Chairly home"><svg class="word-mark" viewBox="14 12 40 40" aria-hidden="true"><path d="M18.5 16.5 L22 20.5" fill="none" stroke="currentColor" stroke-width="5.5" stroke-linecap="round"/><path d="M23.5 26 L27.5 37 Q28.5 39.5 31.5 39.5 H43.5 L49.5 47" fill="none" stroke="currentColor" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M35 39.5 V49.5 M28 49.5 H42" fill="none" stroke="currentColor" stroke-width="4.5" stroke-linecap="round"/><circle cx="32" cy="26.5" r="4.6" fill="#3FA35B"/></svg><span class="lbl">Chairly</span></a>
      ${deskNav.map((n) => `<a class="dlink" href="${n.href}" data-dtab="${n.tab}" aria-label="${n.label}">${icon(n.ic, 'dk')}<span class="lbl">${n.label}</span><span class="badge-n" data-badge="${n.tab}" hidden></span></a>`).join('')}
      <div class="grow"></div>
      <button class="dlink" data-act="switch-mode" aria-label="Open the practice app">${icon('swap', 'dk')}<span class="lbl">Practice app</span></button>
      <p class="dlic lbl">Licence verified · RDH</p>
    </nav>`;
  }
  function renderTop(r, param) {
    const t = r.top ? r.top(param) : {};
    const el = $('#topbar'); if (!el) return;
    el.hidden = !!r.noTop || useDesk(r);
    const lead = t.back
      ? `<a class="icon-btn" href="${t.back}" data-back aria-label="Back">${icon('back')}</a>${t.title ? `<h1>${esc(t.title)}</h1>` : ''}`
      : `<a class="brand" href="${home()}"><svg class="word-mark" viewBox="14 12 40 40" aria-hidden="true"><path d="M18.5 16.5 L22 20.5" fill="none" stroke="currentColor" stroke-width="5.5" stroke-linecap="round"/><path d="M23.5 26 L27.5 37 Q28.5 39.5 31.5 39.5 H43.5 L49.5 47" fill="none" stroke="currentColor" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M35 39.5 V49.5 M28 49.5 H42" fill="none" stroke="currentColor" stroke-width="4.5" stroke-linecap="round"/><circle cx="32" cy="26.5" r="4.6" fill="#3FA35B"/></svg>Chairly</a>${t.title ? `<h1 class="desk-title">${esc(t.title)}</h1>` : ''}`;
    el.innerHTML = `<div class="lead">${t.leadHtml || lead}</div><div class="acts">${t.actions || ''}</div>`;
  }
  function markNav(tab, deskTab) {
    $$('[data-tab]').forEach((a) => { if (a.dataset.tab === tab) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    $$('[data-dtab]').forEach((a) => { if (a.dataset.dtab === (deskTab || tab)) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  }
  let asideFn = {};
  function renderAside() { const el = $('#aside'); if (el && asideFn[S.session.mode]) el.innerHTML = asideFn[S.session.mode](); }
  let badgeFn = {};
  function updateBadges() {
    if (!S.session || !badgeFn[S.session.mode]) return;
    const b = badgeFn[S.session.mode]();
    $$('[data-badge]').forEach((el) => { const n = b[el.dataset.badge] || 0; el.hidden = !n; el.textContent = n > 9 ? '9+' : n; });
  }

  // ---------- Login ----------
  let loginMode = 'pro';
  function renderLogin() {
    shellMode = null; currentRoute = null;
    document.title = 'Sign in · Chairly';
    const acct = D.accounts[loginMode];
    $('#root').innerHTML = `
      <main class="login">
        <form class="login-card" id="login-form" novalidate>
          <div class="logo"><svg class="logo-mark" viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" rx="15" fill="#111111"/><path d="M18.5 16.5 L22 20.5" fill="none" stroke="#FFFFFF" stroke-width="5.5" stroke-linecap="round"/><path d="M23.5 26 L27.5 37 Q28.5 39.5 31.5 39.5 H43.5 L49.5 47" fill="none" stroke="#FFFFFF" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M35 39.5 V49.5 M28 49.5 H42" fill="none" stroke="#FFFFFF" stroke-width="4.5" stroke-linecap="round"/><circle cx="32" cy="26.5" r="4.6" fill="#7BD88F"/></svg>Chairly</div>
          <p class="tagline">${loginMode === 'pro' ? 'Pick up dental shifts near you.' : 'Fill an empty chair from your phone.'}</p>
          <div class="seg" role="group" aria-label="Which app">
            <button type="button" data-act="login-mode" data-id="pro" aria-pressed="${loginMode === 'pro'}">Professional</button>
            <button type="button" data-act="login-mode" data-id="practice" aria-pressed="${loginMode === 'practice'}">Practice</button>
          </div>
          <label class="label">Email<input class="field" id="email" type="email" autocomplete="username" inputmode="email" placeholder="you@example.com"></label>
          <label class="label">Password<input class="field" id="pw" type="password" autocomplete="current-password" placeholder="Password"></label>
          <p class="err" id="login-err" role="alert"></p>
          <button class="btn primary lg block" type="submit">Log in</button>
          <div class="hint"><span>Demo: <b>${acct.email}</b> · <b>${acct.password}</b></span><button type="button" data-act="fill-demo">Fill in</button></div>
        </form>
      </main>`;
  }
  function submitLogin(e) {
    e.preventDefault();
    const email = $('#email').value.trim().toLowerCase(); const pw = $('#pw').value;
    const acct = D.accounts[loginMode];
    if (email !== acct.email || pw !== acct.password) { $('#login-err').textContent = 'That email and password don’t match the demo account. Tap “Fill in” to use it.'; return; }
    S.session = { mode: loginMode }; save(); go(home());
  }

  // ---------- Sheets (bottom sheet on phones, dialog on larger screens) ----------
  let layerOpen = false; let onLayerClose = null;
  function sheet(html, opts = {}) {
    const root = $('#layer');
    root.innerHTML = `<div class="sheet-wrap"><div class="scrim" data-act="close-layer"></div><div class="sheet" role="dialog" aria-modal="true" aria-label="${esc(opts.label || 'Details')}"><div class="grab"></div>${html}</div></div>`;
    const wrap = root.firstElementChild; const sh = $('.sheet', wrap);
    document.documentElement.classList.add('locked');
    requestAnimationFrame(() => requestAnimationFrame(() => wrap.classList.add('open')));
    layerOpen = true; onLayerClose = opts.onClose || null;
    history.pushState({ layer: 1 }, '');
    dragToClose(sh);
    setTimeout(() => { const f = $('[autofocus]', sh) || $('button, a, input', sh); if (f && window.matchMedia('(min-width: 700px)').matches) f.focus({ preventScroll: true }); }, 60);
    if (opts.mount) opts.mount(sh);
    return sh;
  }
  function closeLayer(fromRoute) {
    if (!layerOpen) return;
    layerOpen = false;
    const wrap = $('#layer .sheet-wrap');
    if (wrap) { wrap.classList.remove('open'); setTimeout(() => { if (!layerOpen) $('#layer').innerHTML = ''; }, 320); }
    document.documentElement.classList.remove('locked');
    if (onLayerClose) { const f = onLayerClose; onLayerClose = null; f(); }
    if (fromRoute !== true && history.state && history.state.layer) history.back();
  }
  window.addEventListener('popstate', () => { if (layerOpen) closeLayer(true); });
  function dragToClose(sh) {
    let y0 = null; let dy = 0; let t0 = 0; let active = false;
    sh.addEventListener('pointerdown', (e) => {
      if (window.matchMedia('(min-width: 700px)').matches || e.pointerType === 'mouse' && !e.target.closest('.grab')) return;
      if (sh.scrollTop > 0 || e.target.closest('input, textarea, select, .stepper')) return;
      y0 = e.clientY; dy = 0; t0 = performance.now(); active = false;
    });
    sh.addEventListener('pointermove', (e) => {
      if (y0 == null) return;
      dy = e.clientY - y0;
      if (!active && dy > 8) { active = true; sh.classList.add('dragging'); try { sh.setPointerCapture(e.pointerId); } catch (er) { /* ignore */ } }
      if (active) sh.style.transform = `translateY(${Math.max(0, dy)}px)`;
    });
    const end = () => {
      if (y0 == null) return;
      const v = dy / Math.max(1, performance.now() - t0);
      sh.classList.remove('dragging');
      if (active && (dy > 120 || v > 0.6)) { sh.style.transform = 'translateY(100%)'; closeLayer(); }
      else sh.style.transform = '';
      y0 = null; active = false;
    };
    sh.addEventListener('pointerup', end); sh.addEventListener('pointercancel', end);
  }

  // ---------- Toast ----------
  let toastTimer;
  function toast(msg, action) {
    const el = $('#toast');
    el.innerHTML = `<span>${msg}</span>${action ? `<button type="button" data-act="toast-action">${esc(action.label)}</button>` : ''}`;
    el._action = action || null;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), action ? 4200 : 2600);
  }
  const buzz = (ms) => { try { if (navigator.vibrate) navigator.vibrate(ms || 8); } catch (e) { /* ignore */ } };

  // ---------- Global events ----------
  const acts = {
    'login-mode': (el) => { loginMode = el.dataset.id; renderLogin(); },
    'fill-demo': () => { const a = D.accounts[loginMode]; $('#email').value = a.email; $('#pw').value = a.password; $('#login-err').textContent = ''; },
    'close-layer': () => closeLayer(),
    'toast-action': () => { const el = $('#toast'); el.classList.remove('show'); if (el._action) el._action.run(); },
    'switch-mode': () => { S.session.mode = S.session.mode === 'pro' ? 'practice' : 'pro'; save(); shellMode = null; go(home()); toast(S.session.mode === 'pro' ? 'Switched to the professional app (Priya)' : 'Switched to the practice app (Dana)'); },
    'sign-out': () => { S.session = null; save(); shellMode = null; go('#/login'); },
    'reset-demo': () => { reset(); shellMode = null; toast('Demo reset'); if (location.hash === home()) route(); else go(home()); }
  };
  document.addEventListener('click', (e) => {
    const a = e.target.closest('[data-act]');
    if (a && acts[a.dataset.act]) { e.preventDefault(); acts[a.dataset.act](a, e); return; }
    // Tapping the tab you're on scrolls to the top, like Instagram
    const tab = e.target.closest('a[data-tab]');
    if (tab && tab.getAttribute('href') === location.hash) { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
    // Back links go back in history when the previous page is ours
    const back = e.target.closest('a[data-back]');
    if (back && C._navCount > 0 && !layerOpen) { e.preventDefault(); history.back(); }
  });
  document.addEventListener('submit', (e) => {
    if (e.target.id === 'login-form') return submitLogin(e);
    const f = e.target.closest('[data-form]');
    if (f && acts[f.dataset.form]) { e.preventDefault(); acts[f.dataset.form](f, e); }
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && layerOpen) closeLayer(); });

  // Hide the top bar while scrolling down on phones; show it on the way back up.
  let lastY = 0; let ticking = false;
  window.addEventListener('scroll', () => {
    if (ticking) return; ticking = true;
    requestAnimationFrame(() => {
      const y = window.scrollY; const bar = $('#topbar');
      if (bar) {
        bar.classList.toggle('scrolled', y > 4);
        if (window.innerWidth < 700 && !(currentRoute && currentRoute.pinTop)) {
          if (y > lastY + 6 && y > 90) bar.classList.add('hide');
          else if (y < lastY - 6 || y < 90) bar.classList.remove('hide');
        }
      }
      lastY = y; ticking = false;
    });
  }, { passive: true });

  // Pull to refresh on pages that support it
  let ptrY = null; let ptrD = 0;
  window.addEventListener('touchstart', (e) => {
    if (!currentRoute || !currentRoute.pull || window.scrollY > 0 || layerOpen) return;
    if (e.target.closest('.swipe, .sheet')) return;
    ptrY = e.touches[0].clientY; ptrD = 0;
  }, { passive: true });
  window.addEventListener('touchmove', (e) => {
    if (ptrY == null) return;
    ptrD = e.touches[0].clientY - ptrY;
    const p = $('#ptr'); if (!p) return;
    if (ptrD > 0 && window.scrollY <= 0) { p.classList.add('pulling'); p.style.height = Math.min(72, ptrD * 0.45) + 'px'; $('.spinner', p).style.transform = `rotate(${ptrD * 2}deg)`; }
  }, { passive: true });
  window.addEventListener('touchend', () => {
    if (ptrY == null) return; ptrY = null;
    const p = $('#ptr'); if (!p) return;
    p.classList.remove('pulling');
    if (ptrD * 0.45 >= 56) {
      p.style.height = '56px'; p.classList.add('spin'); buzz(10);
      setTimeout(() => { p.style.height = '0px'; p.classList.remove('spin'); currentRoute.pull(); }, 750);
    } else p.style.height = '0px';
  });

  window.addEventListener('hashchange', () => { C._navCount = (C._navCount || 0) + 1; route(); });
  // Crossing the laptop breakpoint (resizing the window) re-renders in the other layout
  const onDeskChange = () => { if (S.session && currentRoute) route(); };
  if (deskMQ.addEventListener) deskMQ.addEventListener('change', onDeskChange); else if (deskMQ.addListener) deskMQ.addListener(onDeskChange);
  // Two tabs side by side (Dana and Priya) stay in sync
  window.addEventListener('storage', (e) => { if (e.key === KEY && e.newValue) { try { hydrate(JSON.parse(e.newValue)); if (!layerOpen && S.session) refresh(); } catch (er) { /* ignore */ } } });

  // ---------- Public ----------
  window.C = {
    D, S, I, $, $$, icon, esc, money, save, go, refresh,
    // Navigate from inside a sheet: replace the sheet's history entry so Back still works
    nav: (hash) => { if (layerOpen) { layerOpen = false; onLayerClose = null; document.documentElement.classList.remove('locked'); $('#layer').innerHTML = ''; go(hash, true); } else go(hash); }, route, routes, acts, sheet, closeLayer, toast, buzz,
    dateLabel, dowShort, dayNum, clock, mins, paidHours, addDays, parseISO, toISO, DOW, MON,
    setAside: (mode, fn) => { asideFn[mode] = fn; },
    setBadges: (mode, fn) => { badgeFn[mode] = fn; },
    updateBadges, renderAside, isDesk: () => document.documentElement.classList.contains('desk'),
    ptr: () => '<div class="ptr" id="ptr" aria-hidden="true"><span class="spinner"></span></div>',
    av: (initials, cls = '', style = '') => `<span class="av ${cls}" aria-hidden="true" style="${style}">${esc(initials)}</span>`,
    boot: () => { C._navCount = 0; route(); }
  };
})();
