/* Bende Continuity 2027: site behaviour (no dependencies) */
(function () {
  'use strict';

  /* ---------------- CONFIG: edit these values ---------------- */
  var CONFIG = {
    // INEC's revised timetable (Feb 2026) sets the National Assembly election for Saturday 16 January 2027.
    // Polls open 8:30 WAT. Change this one value if INEC moves the date.
    election: '2027-01-16T08:30:00+01:00',
    // YouTube ID of an official campaign video. Leave empty to hide the video block.
    youtubeId: '',
    // Full address of the official Instagram account, e.g. 'https://www.instagram.com/handle/'. Leave empty to hide the link.
    instagram: ''
  };

  /* ---------------- Instagram link (shown only once an address is set) ---------------- */
  if (CONFIG.instagram) {
    Array.prototype.forEach.call(document.querySelectorAll('[data-instagram]'), function (li) {
      li.querySelector('a').href = CONFIG.instagram;
      li.hidden = false;
    });
  }

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fmt = function (n) { return n.toLocaleString('en-NG'); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };

  /* ---------------- Election date ---------------- */
  var eDate = new Date(CONFIG.election);
  var dayLong = eDate.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Africa/Lagos' });
  var dayShort = eDate.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Africa/Lagos' });
  $$('[data-election-long]').forEach(function (el) { el.textContent = dayLong; });
  $$('[data-election-short]').forEach(function (el) { el.textContent = dayShort; });
  $$('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });

  function tick() {
    var ms = Math.max(0, eDate - new Date());
    var d = Math.floor(ms / 864e5), h = Math.floor(ms / 36e5) % 24, m = Math.floor(ms / 6e4) % 60;
    var c = $('[data-countdown]');
    if (c) {
      $('[data-d]', c).textContent = d;
      $('[data-h]', c).textContent = String(h).padStart(2, '0');
      $('[data-m]', c).textContent = String(m).padStart(2, '0');
    }
    $$('[data-days-left]').forEach(function (el) { el.textContent = d; });
  }
  tick(); setInterval(tick, 30000);

  /* ---------------- Nav ---------------- */
  var nav = $('#nav'), hero = $('.hero'), lastY = window.scrollY;
  var burger = $('#burger'), menu = $('#menu'), mbar = $('#mbar'), join = $('#join');
  function onScroll() {
    var y = window.scrollY, hh = hero ? hero.offsetHeight - 80 : 400;
    nav.classList.toggle('is-solid', y > hh);
    var goingDown = y > lastY + 4, goingUp = y < lastY - 4;
    if (!document.body.classList.contains('menu-open')) {
      if (goingDown && y > hh + 200) nav.classList.add('is-hidden');
      else if (goingUp) nav.classList.remove('is-hidden');
    }
    if (mbar) {
      var jr = join.getBoundingClientRect();
      mbar.classList.toggle('is-on', y > hh * 0.8 && jr.top > window.innerHeight * 0.6);
    }
    lastY = y;
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  function setMenu(open) {
    document.body.classList.toggle('menu-open', open);
    menu.classList.toggle('is-open', open);
    menu.setAttribute('aria-hidden', open ? 'false' : 'true');
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  burger.addEventListener('click', function () { setMenu(!menu.classList.contains('is-open')); });
  $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && menu.classList.contains('is-open')) setMenu(false); });

  /* ---------------- Hero entrance ---------------- */
  function heroIn() { hero && hero.classList.add('is-in'); }
  if (reduce) heroIn();
  else {
    var heroImg = $('.hero__figure img');
    var go = function () { requestAnimationFrame(function () { requestAnimationFrame(heroIn); }); };
    if (heroImg && !heroImg.complete) { heroImg.addEventListener('load', go, { once: true }); setTimeout(heroIn, 1200); }
    else go();
  }

  /* ---------------- Entrance animations + counters ---------------- */
  function stagger(g) {
    Array.prototype.forEach.call(g.children, function (c, i) { c.style.transitionDelay = (i * 80) + 'ms'; });
  }
  function countUp(el) {
    var to = +el.getAttribute('data-count'), suf = el.getAttribute('data-suffix') || '';
    if (reduce) { el.textContent = fmt(to) + suf; return; }
    var t0 = null, dur = 1400;
    function step(t) {
      if (!t0) t0 = t;
      var p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3);
      el.textContent = fmt(Math.round(to * e)) + suf;
      if (p < 1) requestAnimationFrame(step);
    }
    el.textContent = '0' + suf;
    requestAnimationFrame(step);
  }
  function enter(el) {
    if (el.hasAttribute('data-stagger')) stagger(el); // children may be rendered late (posters)
    el.classList.add('is-in');
    if (el.hasAttribute('data-count')) countUp(el);
    $$('[data-count]', el).forEach(countUp);
  }
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        enter(en.target);
        io.unobserve(en.target);
      });
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.15 });
    // a fully clipped box never "intersects", so mask and photo reveals are
    // checked against their own (unclipped) layout box on scroll instead
    var clipped = [];
    function checkClipped() {
      var line = innerHeight * 0.9;
      clipped = clipped.filter(function (el) {
        var r = el.getBoundingClientRect();
        if (r.top < line && r.bottom > 0) { enter(el); return false; }
        return true;
      });
      if (!clipped.length) { removeEventListener('scroll', onClipScroll); removeEventListener('resize', onClipScroll); }
    }
    var clipTick = false;
    function onClipScroll() { if (clipTick) return; clipTick = true; requestAnimationFrame(function () { clipTick = false; checkClipped(); }); }
    $$('[data-r],[data-stagger],[data-count]').forEach(function (el) {
      if (el.closest('[data-stagger]') && el.hasAttribute('data-count')) return; // counted by its group
      if (el.closest('[data-r="mask"]') && el.hasAttribute('data-count')) return; // counted with its heading
      if (/mask|photo/.test(el.getAttribute('data-r') || '')) { clipped.push(el); return; }
      io.observe(el);
    });
    if (clipped.length) { addEventListener('scroll', onClipScroll, { passive: true }); addEventListener('resize', onClipScroll); onClipScroll(); }
  } else {
    $$('[data-r],[data-stagger]').forEach(function (el) { el.classList.add('is-in'); });
  }

  /* ---------------- Scroll-linked: night lights, timeline line ---------------- */
  var lights = $('#lights'), media = lights && $('.lights__media', lights);
  var tl = $('#timeline'), tlWrap = tl && tl.parentElement, tlItems = tl ? $$('li', tl) : [];
  var ticking = false;
  function frame() {
    ticking = false;
    var vh = window.innerHeight;
    if (media && !reduce) {
      var r = lights.getBoundingClientRect();
      var p = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - vh) * 1.6));
      var e = 1 - Math.pow(1 - p, 2);
      media.style.setProperty('--ci', (14 * (1 - e)).toFixed(2) + '%');
      media.style.setProperty('--cx', (22 * (1 - e)).toFixed(2) + '%');
      media.style.setProperty('--cr', (24 * (1 - e)).toFixed(1) + 'px');
      media.style.setProperty('--cs', (1.15 - 0.15 * e).toFixed(3));
    }
    if (tl) {
      var tr = tl.getBoundingClientRect();
      var tp = reduce ? 1 : Math.min(1, Math.max(0, (vh * 0.85 - tr.top) / (vh * 0.6)));
      tlWrap.style.setProperty('--p', tp.toFixed(3));
      tlItems.forEach(function (li, i) { li.classList.toggle('is-on', tp >= (i + 0.5) / tlItems.length); });
    }
  }
  function req() { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }
  window.addEventListener('scroll', req, { passive: true });
  window.addEventListener('resize', req);
  frame();

  /* ---------------- Projects explorer ---------------- */
  var P = window.BK_PROJECTS || [], PH = window.BK_WARD_PHOTOS || {};
  var WARDS = ['Itumbauzo', 'Bende', 'Ozuitem', 'Uzuakoli', 'Umuimenyi', 'Umuhu/Ezechi', 'Igbere A', 'Igbere B', 'Ugwueke/Ezeukwu', 'Item A', 'Item B', 'Item C', 'Amankalu/Akoliufu'];
  var WIDE = ['Constituency-wide', 'Federal institutions'];
  var I = function (d) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>'; };
  var SECT = {
    education: { l: 'Education & ICT', i: I('<path d="M21.4 10.9a1 1 0 0 0 0-1.8L12.8 5.2a2 2 0 0 0-1.7 0L2.6 9.1a1 1 0 0 0 0 1.8l8.6 3.9a2 2 0 0 0 1.7 0z"/><path d="M22 10v6"/><path d="M6 12.5V16a6 3 0 0 0 12 0v-3.5"/>') },
    roads: { l: 'Roads & bridges', i: I('<circle cx="6" cy="19" r="3"/><path d="M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15"/><circle cx="18" cy="5" r="3"/>') },
    power: { l: 'Power & lighting', i: I('<path d="M4 14a1 1 0 0 1-.8-1.6l9.9-10.2a.5.5 0 0 1 .9.5l-1.9 6A1 1 0 0 0 13 10h7a1 1 0 0 1 .8 1.6l-9.9 10.2a.5.5 0 0 1-.9-.5l1.9-6A1 1 0 0 0 11 14z"/>') },
    agriculture: { l: 'Farming', i: I('<path d="M7 20h10"/><path d="M10 20c5.5-2.5.8-6.4 3-10"/><path d="M9.5 9.4c1.1.8 1.8 2.2 2.3 3.7-2 .4-3.5.4-4.8-.3-1.2-.6-2.3-1.9-3-4.2 2.8-.5 4.4 0 5.5.8z"/><path d="M14.1 6a7 7 0 0 0-1.1 4c1.9-.1 3.3-.6 4.3-1.4 1-1 1.6-2.3 1.7-4.6-2.7.1-4 1-4.9 2z"/>') },
    water: { l: 'Water', i: I('<path d="M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5C6 11.1 5 13 5 15a7 7 0 0 0 7 7z"/>') },
    health: { l: 'Health', i: I('<path d="M19 14c1.5-1.5 3-3.2 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.8 0-3 .5-4.5 2-1.5-1.5-2.7-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4 3 5.5l7 7z"/><path d="M3.2 12h6.3l.5-1 2 4.5 2-7 1.5 3.5h5.3"/>') },
    civic: { l: 'Civic & housing', i: I('<path d="M3 22h18"/><path d="M6 18v-7"/><path d="M10 18v-7"/><path d="M14 18v-7"/><path d="M18 18v-7"/><path d="M12 2l8 5H4z"/>') },
    empowerment: { l: 'Empowerment', i: I('<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.9"/><path d="M16 3.1a4 4 0 0 1 0 7.8"/>') },
    federal: { l: 'Federal institutions', i: I('<path d="m16 16 3-8 3 8c-.9.7-1.9 1-3 1s-2.1-.3-3-1z"/><path d="m2 16 3-8 3 8c-.9.7-1.9 1-3 1s-2.1-.3-3-1z"/><path d="M7 21h10"/><path d="M12 3v18"/><path d="M3 7h2c2 0 5-1 7-2 2 1 5 2 7 2h2"/>') }
  };
  var WIDE_PHOTOS = [{ k: 'umi46', alt: 'Food support distribution' }, { k: 'ben56', alt: 'Distribution of drugs to health centres in Bende' }, { k: 'ben62', alt: 'Solar streetlights at night' }, { k: 'ben69', alt: 'Solar mini-grid' }];
  var ALL_PHOTOS = [{ k: 'umi24', alt: 'Road and bridge in Nkpa' }, { k: 'itu13', alt: 'Pupils at a new classroom block' }, { k: 'ben69', alt: 'Solar mini-grid' }, { k: 'ben38', alt: 'Maternity centre at Okputong' }, { k: 'ozu3', alt: 'Commissioning a solar borehole in Ozuitem' }];

  var counts = {}; P.forEach(function (p) { counts[p.w] = (counts[p.w] || 0) + 1; });
  var nOngoing = P.filter(function (p) { return p.st === 'ongoing'; }).length;
  var nAwait = P.filter(function (p) { return p.st === 'awaiting'; }).length;
  $$('[data-stat="ongoing"]').forEach(function (el) { el.textContent = nOngoing; });
  $$('[data-stat="awaiting"]').forEach(function (el) { el.textContent = nAwait; });

  var state = { ward: 'Bende', sector: 'all', q: '' };
  var pick = $('#wardPick');
  var choices = WARDS.map(function (w) { return { key: w, label: w, n: counts[w] || 0 }; });
  choices.push({ key: 'wide', label: 'Across the constituency', n: WIDE.reduce(function (a, w) { return a + (counts[w] || 0); }, 0) });
  choices.push({ key: 'all', label: 'All of Bende', n: P.length });
  pick.innerHTML = choices.map(function (c) {
    return '<button type="button" class="chip" data-ward="' + esc(c.key) + '" aria-pressed="false">' + esc(c.label) + ' <small>' + c.n + '</small></button>';
  }).join('');
  pick.addEventListener('click', function (e) { var b = e.target.closest('[data-ward]'); if (b) selectWard(b.getAttribute('data-ward'), 'chip'); });

  // 2D fallback bars (shown when WebGL is unavailable)
  var fb = $('#stageFallback'), maxN = Math.max.apply(null, WARDS.map(function (w) { return counts[w] || 0; }));
  fb.innerHTML = WARDS.map(function (w) {
    return '<button type="button" class="bar" data-ward="' + esc(w) + '"><span>' + esc(w) + '</span><i style="width:' + Math.round((counts[w] / maxN) * 100) + '%"></i><b>' + counts[w] + '</b></button>';
  }).join('');
  fb.addEventListener('click', function (e) { var b = e.target.closest('[data-ward]'); if (b) selectWard(b.getAttribute('data-ward'), 'chip'); });

  function inScope(p) {
    if (state.ward === 'all') return true;
    if (state.ward === 'wide') return WIDE.indexOf(p.w) > -1;
    return p.w === state.ward;
  }
  function photosFor(w) { return w === 'all' ? ALL_PHOTOS : w === 'wide' ? WIDE_PHOTOS : (PH[w] || []); }

  var curPhotos = [];
  function renderPanel(animate) {
    var list = P.filter(inScope);
    var label = state.ward === 'all' ? 'All of Bende' : state.ward === 'wide' ? 'Across Bende' : state.ward;
    $('#pWard').textContent = label;
    $('#pCount').textContent = list.length;
    $('#pScope').textContent = state.ward === 'all' ? 'across the constituency' : state.ward === 'wide' ? 'serving every ward, plus federal institutions in Abia' : 'in ' + state.ward + ' ward';
    var on = list.filter(function (p) { return p.st === 'ongoing'; }).length, aw = list.filter(function (p) { return p.st === 'awaiting'; }).length;
    $('#pStatus').innerHTML = (on ? '<span class="st st--ongoing">' + on + ' under way</span>' : '') + (aw ? '<span class="st st--awaiting">' + aw + ' awaiting commissioning</span>' : '');

    // photos
    curPhotos = photosFor(state.ward).slice(0, 5);
    $('#pShots').innerHTML = curPhotos.map(function (ph, i) {
      return '<button type="button" class="shot" data-i="' + i + '" aria-label="Open photo: ' + esc(ph.alt) + '"><img src="assets/img/wards/' + ph.k + '-700.webp" alt="' + esc(ph.alt) + '" loading="lazy" width="700" height="467"></button>';
    }).join('');
    $('#pShots').style.display = curPhotos.length ? '' : 'none';

    // sector filters with counts in scope
    var sc = {}; list.forEach(function (p) { sc[p.s] = (sc[p.s] || 0) + 1; });
    if (state.sector !== 'all' && !sc[state.sector]) state.sector = 'all';
    var keys = Object.keys(SECT).filter(function (k) { return sc[k]; });
    $('#pFilters').innerHTML = '<button type="button" class="chip" data-sector="all" aria-pressed="' + (state.sector === 'all') + '">All <small>' + list.length + '</small></button>' +
      keys.map(function (k) { return '<button type="button" class="chip" data-sector="' + k + '" aria-pressed="' + (state.sector === k) + '">' + esc(SECT[k].l) + ' <small>' + sc[k] + '</small></button>'; }).join('');
    renderList(animate);
  }
  function renderList(animate) {
    var q = state.q.trim().toLowerCase();
    var list = P.filter(inScope).filter(function (p) {
      return (state.sector === 'all' || p.s === state.sector) && (!q || p.t.toLowerCase().indexOf(q) > -1 || p.w.toLowerCase().indexOf(q) > -1);
    });
    var showWard = state.ward === 'all' || state.ward === 'wide';
    var ul = $('#pList');
    ul.innerHTML = list.length ? list.map(function (p, i) {
      var st = p.st === 'ongoing' ? '<span class="st st--ongoing">Under way</span>' : p.st === 'awaiting' ? '<span class="st st--awaiting">Awaiting commissioning</span>' : '';
      var wt = showWard ? '<span class="wardtag">' + esc(p.w) + '</span>' : '';
      return '<li style="animation-delay:' + (animate ? Math.min(i, 12) * 25 : 0) + 'ms"><span class="ico" title="' + esc(SECT[p.s].l) + '">' + SECT[p.s].i + '</span><div>' + esc(p.t) + ((st || wt) ? '<div class="meta">' + st + wt + '</div>' : '') + '</div></li>';
    }).join('') : '<li class="empty">No projects match that search. Try another word.</li>';
    ul.scrollTop = 0;
  }
  $('#pFilters').addEventListener('click', function (e) {
    var b = e.target.closest('[data-sector]'); if (!b) return;
    state.sector = b.getAttribute('data-sector');
    $$('#pFilters .chip').forEach(function (c) { c.setAttribute('aria-pressed', c === b ? 'true' : 'false'); });
    renderList(true);
  });
  var st0;
  $('#pSearch').addEventListener('input', function (e) { clearTimeout(st0); var v = e.target.value; st0 = setTimeout(function () { state.q = v; renderList(false); }, 120); });

  function selectWard(w, src) {
    state.ward = w;
    $$('#wardPick .chip').forEach(function (c) { c.setAttribute('aria-pressed', c.getAttribute('data-ward') === w ? 'true' : 'false'); });
    $$('#stageFallback .bar').forEach(function (c) { c.classList.toggle('is-sel', c.getAttribute('data-ward') === w); });
    renderPanel(true);
    if (src !== '3d') document.dispatchEvent(new CustomEvent('bk:ward', { detail: w }));
  }
  window.BK = { selectWard: selectWard, wards: WARDS, counts: counts, reduce: reduce };
  selectWard('Bende', 'init');

  // bento tiles → explorer filtered by sector across Bende
  $$('.tile[data-sector]').forEach(function (t) {
    t.addEventListener('click', function () {
      state.sector = t.getAttribute('data-sector');
      selectWard('all', 'tile');
      $('#wards').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
    });
  });

  /* ---------------- Lightbox ---------------- */
  var lb = $('#lb'), lbImg = $('#lbImg'), lbI = 0;
  function showLb(i) {
    lbI = (i + curPhotos.length) % curPhotos.length;
    var ph = curPhotos[lbI];
    lbImg.src = 'assets/img/wards/' + ph.k + '-1400.webp'; lbImg.alt = ph.alt;
  }
  $('#pShots').addEventListener('click', function (e) {
    var b = e.target.closest('.shot'); if (!b || !lb.showModal) return;
    showLb(+b.getAttribute('data-i')); lb.showModal();
  });
  $('#lbClose').addEventListener('click', function () { lb.close(); });
  $('#lbPrev').addEventListener('click', function () { showLb(lbI - 1); });
  $('#lbNext').addEventListener('click', function () { showLb(lbI + 1); });
  lb.addEventListener('click', function (e) { if (e.target === lb) lb.close(); });
  lb.addEventListener('keydown', function (e) { if (e.key === 'ArrowLeft') showLb(lbI - 1); if (e.key === 'ArrowRight') showLb(lbI + 1); });

  /* ---------------- Share ---------------- */
  // Set SITE_URL once the site has its public address; until then the current page address is shared.
  var SITE_URL = 'https://www.votebenkalu.com/';
  var pageUrl = SITE_URL || location.href.split('#')[0];
  var shareText = 'Bende Continuity 2027: 214+ projects across all 13 wards. Re-elect Rt. Hon. Benjamin Kalu for House of Reps. Maka Odinma Bende.';
  var links = {
    wa: 'https://wa.me/?text=' + encodeURIComponent(shareText + ' ' + pageUrl),
    x: 'https://twitter.com/intent/tweet?text=' + encodeURIComponent(shareText) + '&url=' + encodeURIComponent(pageUrl),
    fb: 'https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(pageUrl),
    tg: 'https://t.me/share/url?url=' + encodeURIComponent(pageUrl) + '&text=' + encodeURIComponent(shareText)
  };
  $$('[data-share]').forEach(function (a) {
    var k = a.getAttribute('data-share');
    if (links[k]) a.href = links[k];
    if (k === 'copy') a.addEventListener('click', function () {
      var done = function () { a.textContent = 'Link copied'; setTimeout(function () { a.textContent = 'Copy link'; }, 2000); };
      if (navigator.clipboard) navigator.clipboard.writeText(pageUrl).then(done, done); else done();
    });
  });

  /* ---------------- Posters ---------------- */
  var POSTERS = [
    { alt: 'Bende Continuity 2027 poster, crimson, blue suit' },
    { alt: 'Continuity 2027 poster, blue, Maka Odinma Bende' },
    { alt: 'Bende Continuity 2027 poster, yellow, red cap' },
    { alt: 'Continuity 2027 poster, crimson' },
    { alt: 'Bende Continuity 2027 poster, white, Maka Odinma Bende' },
    { alt: 'Vote Tinubu for President, Kalu for House of Reps poster' }
  ];
  var dl = I('<path d="M12 4v12M6 11l6 6 6-6M5 20h14"/>'), sh = I('<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4"/>');
  $('#posterGrid').innerHTML = POSTERS.map(function (p, i) {
    var f = 'assets/posters/bende-continuity-2027-' + (i + 1);
    return '<div class="poster"><img src="' + f + '-thumb.webp" alt="' + esc(p.alt) + '" loading="lazy" width="560" height="792"><div class="poster__acts"><a href="' + f + '.jpg" download="bende-continuity-2027-' + (i + 1) + '.jpg">' + dl + 'Save</a><button type="button" data-poster="' + f + '.jpg">' + sh + 'Share</button></div></div>';
  }).join('');
  $('#posterGrid').addEventListener('click', function (e) {
    var b = e.target.closest('[data-poster]'); if (!b) return;
    var url = b.getAttribute('data-poster');
    var fallback = function () { window.open(links.wa, '_blank', 'noopener'); };
    if (!navigator.share) return fallback();
    fetch(url).then(function (r) { return r.blob(); }).then(function (blob) {
      var file = new File([blob], url.split('/').pop(), { type: 'image/jpeg' });
      var data = { files: [file], text: shareText + ' ' + pageUrl };
      if (navigator.canShare && navigator.canShare(data)) return navigator.share(data);
      return navigator.share({ text: shareText, url: pageUrl });
    }).catch(function (err) { if (!err || err.name !== 'AbortError') fallback(); });
  });

  /* ---------------- Video (optional) ---------------- */
  if (CONFIG.youtubeId) {
    var v = $('#video');
    v.hidden = false;
    v.innerHTML = '<iframe src="https://www.youtube-nocookie.com/embed/' + encodeURIComponent(CONFIG.youtubeId) + '" title="Benjamin Kalu campaign video" loading="lazy" allow="accelerometer; encrypted-media; picture-in-picture" allowfullscreen></iframe>';
  }

  /* ---------------- Join form ---------------- */
  var form = $('#joinForm'), sel = $('#f-ward');
  WARDS.concat(['I vote outside Bende']).forEach(function (w) { var o = document.createElement('option'); o.value = o.textContent = w; sel.appendChild(o); });
  var msg = $('#fMsg'), btn = $('#fBtn'), prog = $('#fProg'), bar = $('i', prog);
  function say(t, ok) { msg.textContent = t; msg.className = 'form__msg ' + (ok ? 'ok' : 'err'); }
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var bad = $$('[required]', form).filter(function (el) { return el.type === 'checkbox' ? !el.checked : !String(el.value).trim(); });
    var em = $('#f-email');
    if (em.value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em.value)) bad.push(em);
    $$('[aria-invalid]', form).forEach(function (el) { el.removeAttribute('aria-invalid'); });
    if (bad.length) { bad.forEach(function (el) { el.setAttribute('aria-invalid', 'true'); }); bad[0].focus(); say('Please fill in the fields marked with *.', false); return; }
    var pic = $('#f-pic').files[0];
    if (pic && pic.size > 20 * 1024 * 1024) { say('That photo is larger than 20 MB. Please choose a smaller one.', false); return; }
    if (location.protocol === 'file:') { say('The form sends when the site runs on a PHP server (feedbacks.php).', false); return; }
    var fd = new FormData(form), xhr = new XMLHttpRequest();
    btn.disabled = true; say('Sending…', true); prog.style.display = 'block'; bar.style.width = '0';
    xhr.upload.onprogress = function (ev) { if (ev.lengthComputable) bar.style.width = Math.round(ev.loaded / ev.total * 100) + '%'; };
    xhr.onload = function () {
      btn.disabled = false; prog.style.display = 'none';
      var res; try { res = JSON.parse(xhr.responseText); } catch (err) { res = null; }
      if (xhr.status === 200 && res && res.status === 'success') { form.classList.add('is-done'); $('#fThanks').focus(); }
      else say((res && res.message) || 'Something went wrong. Please try again.', false);
    };
    xhr.onerror = function () { btn.disabled = false; prog.style.display = 'none'; say('We could not reach the server. Check your connection and try again.', false); };
    xhr.open('POST', form.getAttribute('action')); xhr.send(fd);
  });
})();
