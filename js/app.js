/* =========================================================================
   ALUMNI — AFCSC Jaji · Department of Air Warfare.
   Home (two course options) -> warp transition -> course wall -> detail.
   Plain JS + bundled GSAP. CSS keyframes handle the looping ambience
   (Ken Burns, grain); GSAP drives the choreographed sequences.
   ========================================================================= */
(function () {
  'use strict';

  /* ------------------------------------------------------------- stage fit */
  var stage = document.getElementById('stage');
  function fit() {
    var s = Math.min(window.innerWidth / 1920, window.innerHeight / 1080);
    stage.style.transform = 'translate(-50%, -50%) scale(' + s + ')';
  }
  window.addEventListener('resize', fit); fit();

  var PEOPLE = ALUMNI.people || [];
  var byId = {};
  PEOPLE.forEach(function (p) { byId[p.id] = p; });

  var SNAP = /[?&]snap=/.test(location.search);

  /* ------------------------------------------------------------ rank meta */
  var RANK_LABEL = {
    'Gp Capt': 'Group Captain',
    'Wg Cdr': 'Wing Commander',
    'Lt Col': 'Lieutenant Colonel',
    'Sqn Ldr': 'Squadron Leader',
    'Maj': 'Major',
    'Lt Cdr': 'Lieutenant Commander',
    'Capt': 'Captain',
    'Mr': 'Mr',
    'Mrs': 'Mrs',
    'Civilian': 'Civilian'
  };
  var MONO = {
    'Maj': 'MAJOR', 'Lt Col': 'LT COL', 'Mr': 'MR', 'Mrs': 'MRS', 'Civilian': 'CIV'
  };
  // short initials used on the rank sub-navigation
  var RANK_ABBR = {
    'Gp Capt': 'GP CAPT', 'Wg Cdr': 'WG CDR', 'Lt Col': 'LT COL',
    'Sqn Ldr': 'SQN LDR', 'Maj': 'MAJ', 'Lt Cdr': 'LT CDR', 'Capt': 'CAPT',
    'Mr': 'MR', 'Mrs': 'MRS', 'Civilian': 'CIV'
  };
  var RANK_ORDER = {
    sc: ['Gp Capt', 'Wg Cdr', 'Lt Col', 'Sqn Ldr', 'Maj', 'Lt Cdr', 'Capt', 'Mr', 'Mrs', 'Civilian'],
    jc: ['Sqn Ldr', 'Maj', 'Lt Cdr', 'Capt', 'Mr', 'Mrs', 'Civilian']
  };
  var AFS_LABEL = {
    'NAF': 'Nigerian Air Force', 'NN': 'Nigerian Navy', 'GAF': 'Ghana Armed Forces',
    'TAF': 'Tanzania', 'UAF': 'Uganda', 'ZAF': 'Zimbabwe', 'ZM': 'Zambia', 'TANZAIAN': 'Tanzania',
    'SUP': 'Supply', 'SUPPLY': 'Supply',
    'ENGR': 'Engineering', 'ENGINEERING': 'Engineering', 'C-ENGR': 'Engineering', 'AC ENGR': 'Engineering', 'ACE': 'Aircraft Engineering',
    'ADMIN': 'Administration', 'ADMIN/PERS': 'Administration', 'ADM': 'Administration',
    'MED': 'Medical', 'MED LAB': 'Medical Laboratory', 'DENTAL': 'Dental', 'DENTAL TECH': 'Dental Technology',
    'NURSING': 'Nursing', 'NURS': 'Nursing', 'PHYSIO': 'Physiotherapy', 'PHARM': 'Pharmacy',
    'OPTOMET': 'Optometry', 'LAB': 'Laboratory', 'PSYCH': 'Psychology',
    'PILOT': 'Pilot', 'PLT': 'Pilot',
    'FIN': 'Finance', 'PAY': 'Finance',
    'INT': 'Intelligence', 'NIA': 'National Intelligence Agency', 'DIA': 'Defence Intelligence Agency',
    'REGT': 'Regiment', 'REGT/SOF': 'Regiment', 'REG/SOF': 'Regiment',
    'OPS': 'Operations', 'GD': 'General Duties',
    'EE': 'Electrical Engineering', 'E-E': 'Electrical & Electronics Engineering',
    'EDN': 'Education', 'EDUCATION': 'Education',
    'ATC': 'Air Traffic Control', 'ATCA': 'Air Traffic Control', 'ATCO': 'Air Traffic Control',
    'WKS': 'Works', 'WORKS': 'Works',
    'INFO': 'Information',
    'ARMT': 'Armament',
    'AIR PROVOST': 'Air Provost', 'AIR POLICE': 'Air Police', 'AP': 'Air Provost',
    'AMT': 'Aircraft Maintenance Technology',
    'ICT': 'Information & Communications Technology', 'IT': 'Information Technology',
    'LEGAL': 'Legal', 'LAW': 'Legal',
    'CHAPLAIN': 'Chaplaincy', 'IMAM': 'Chaplaincy',
    'PE/SPORT': 'Physical Education', 'RADAR': 'Radar',
    'UAV OPTR': 'UAV Operator', 'MET': 'Meteorology',
    'C-E': 'Communications & Electronics', 'COMMS': 'Communications',
    'CIS': 'Communications & Information Systems',
    'CATERING': 'Catering', 'CAT': 'Catering', 'MUSIC': 'Music', 'STAT': 'Statistics',
    'Q/SURVEY': 'Quantity Surveying', 'QS': 'Quantity Surveying',
    'FIRE/SAFETY': 'Fire & Safety', 'INFANTRY': 'Infantry', 'AIR DEF': 'Air Defence',
    'NPS': 'Nigeria Police Service', 'BLD TECH': 'Building Technology',
    'BUILD TECH': 'Building Technology', 'BUILD/SOF': 'Building Technology',
    'LIBRARIAN': 'Librarian', 'INST': 'Instruction', 'MOD': 'Ministry of Defence',
    'MOD/CIV': 'Ministry of Defence', 'ENFORCE': 'Enforcement', 'DSS/OPS': 'DSS Operations',
    'NAV': 'Navigation'
  };

  function monoText(rank) { return MONO[rank] || rank.toUpperCase(); }
  function titleCaseWord(w) {
    var l = w.toLowerCase();
    return l.charAt(0).toUpperCase() + l.slice(1);
  }
  function afsLabel(afs) {
    if (!afs) return '—';
    var raw = afs.trim();
    var u = raw.toUpperCase();
    if (u === 'N/A' || u === 'NIL' || u === '-') return '—';
    if (AFS_LABEL[u]) return AFS_LABEL[u];
    return raw.split(' ').map(function (tok) {
      if (tok === tok.toUpperCase() && tok.length <= 3) return tok;
      return titleCaseWord(tok);
    }).join(' ');
  }
  function surnameKey(name) {
    var t = name.split(' '); return t[t.length - 1].toLowerCase() + '|' + name.toLowerCase();
  }
  function rankPlate(rank, img, cls) {
    if (img) return '<div class="' + (cls || '') + '"><img src="' + img + '" alt="' + rank + '"></div>';
    return '<div class="' + (cls || '') + '"><span class="mono">' + monoText(rank) + '</span></div>';
  }

  /* ------------------------------------------------------------ home init */
  var home = document.getElementById('home');
  var course = document.getElementById('course');
  var detail = document.getElementById('detail');
  var warp = document.getElementById('warp');

  function initHome() {
    var sc = PEOPLE.filter(function (p) { return p.course === 'sc'; });
    var jc = PEOPLE.filter(function (p) { return p.course === 'jc'; });
    document.querySelector('[data-count="sc"]').textContent = sc.length + ' on the wall';
    document.querySelector('[data-count="jc"]').textContent = jc.length
      ? (jc.length + ' on the wall')
      : 'Roll coming soon';
    renderBadges('sc', sc);
    renderBadges('jc', jc);
  }
  function renderBadges(courseId, list) {
    var el = document.querySelector('[data-badges="' + courseId + '"]');
    var order = RANK_ORDER[courseId] || [];
    var present = {};
    list.forEach(function (p) { present[p.rank] = true; });
    var ranks = order.filter(function (r) { return present[r]; });
    if (!ranks.length) {
      el.innerHTML = '<span class="cc-soon">Being compiled</span>';
      return;
    }
    el.innerHTML = ranks.slice(0, 6).map(function (r) {
      var p = list.filter(function (x) { return x.rank === r; })[0];
      return rankPlate(r, p.rankImg, '');
    }).join('');
  }

  /* ------------------------------------------------------------ background */
  var BG = ['parade', 'hall', 'flight', 'cockpit', 'tarmac', 'salute', 'podium', 'line', 'handshake'];
  var bgStack = document.getElementById('bg-stack');
  bgStack.innerHTML = BG.map(function (b, i) {
    return '<div class="bg-layer' + (i === 0 ? ' is-on' : '') + '" style="background-image:url(assets/img/bg/' + b + '.jpg)"></div>';
  }).join('');
  var bgLayers = Array.prototype.slice.call(bgStack.querySelectorAll('.bg-layer'));
  var bgIndex = 0;
  setInterval(function () {
    bgIndex = (bgIndex + 1) % bgLayers.length;
    bgLayers.forEach(function (l, k) { l.classList.toggle('is-on', k === bgIndex); });
  }, 9000);

  /* ----------------------------------------------------------- course wall */
  var courseWall = document.getElementById('course-wall');
  var courseTitle = document.getElementById('course-title');
  var courseCount = document.getElementById('course-count');
  var courseBgImg = document.getElementById('course-bg-img');
  var courseScroll = document.getElementById('course-scroll');
  var searchInput = document.getElementById('search');
  var rankNav = document.getElementById('rank-nav');
  var currentCourse = 'sc';
  var currentGroups = [];

  function buildGroups(courseId) {
    var list = PEOPLE.filter(function (p) { return p.course === courseId; });
    var order = RANK_ORDER[courseId] || [];
    var byRank = {}, groups = [], seen = {};
    list.forEach(function (p) { (byRank[p.rank] = byRank[p.rank] || []).push(p); });
    order.forEach(function (r) {
      if (byRank[r]) { groups.push({ rank: r, list: byRank[r] }); seen[r] = true; }
    });
    Object.keys(byRank).forEach(function (r) { if (!seen[r]) groups.push({ rank: r, list: byRank[r] }); });
    groups.forEach(function (g) { g.list.sort(function (a, b) { return surnameKey(a.name).localeCompare(surnameKey(b.name)); }); });
    return { list: list, groups: groups };
  }

  function cardHTML(p) {
    return '<button class="name-card" data-person="' + p.id + '" data-name="' + p.name + '">' +
      '<span class="nc-img">' + (p.rankImg
        ? '<img src="' + p.rankImg + '" alt="' + p.rank + '">'
        : '<span class="mono">' + monoText(p.rank) + '</span>') + '</span>' +
      '<span class="nc-body"><span class="nc-name">' + p.name + '</span>' +
      '<span class="nc-sub">' + p.rank + (p.country !== 'Nigeria' ? ' · ' + p.country : '') + '</span></span>' +
      '</button>';
  }

  function groupId(rank) { return 'rank-' + rank.replace(/[^a-z0-9]+/gi, '-').toLowerCase(); }

  function renderCourse(courseId) {
    currentCourse = courseId;
    var data = buildGroups(courseId);
    currentGroups = data.groups;
    var title = courseId === 'sc' ? 'Senior Course' : 'Junior Course';
    courseTitle.textContent = title;
    courseCount.textContent = data.list.length ? (data.list.length + ' names') : '';
    courseBgImg.style.backgroundImage = 'url(assets/img/bg/' + (courseId === 'sc' ? 'podium' : 'line') + '.jpg)';

    if (!data.groups.length) {
      course.classList.add('course--empty');
      courseWall.innerHTML =
        '<div class="course-empty">' +
          '<div class="ce-mark">' +
            '<img src="assets/img/logos/afcsc.jpg" alt="">' +
          '</div>' +
          '<h2 class="ce-title">The Junior Course roll is on its way</h2>' +
          '<p class="ce-text">Names for the Junior Course are still being compiled by the ' +
            'Department of Air Warfare. Please check back soon — the Senior Course roll is ' +
            'available to explore now.</p>' +
          '<button class="ce-back" id="ce-back">Back to courses</button>' +
        '</div>';
      var cb = document.getElementById('ce-back');
      if (cb) cb.onclick = goHome;
      renderRankNav([]);
      searchInput.value = '';
      courseScroll.scrollTop = 0;
      return;
    }

    course.classList.remove('course--empty');
    courseWall.innerHTML = data.groups.map(function (g, gi) {
      return '<section class="rank-group" id="' + groupId(g.rank) + '" style="animation-delay:' + (gi * 0.06) + 's">' +
        '<header class="rank-head">' +
          '<span class="rank-badge">' + (g.list[0].rankImg
            ? '<img src="' + g.list[0].rankImg + '" alt="">'
            : '<span class="mono">' + monoText(g.rank) + '</span>') + '</span>' +
          '<h2 class="rank-title">' + (RANK_LABEL[g.rank] || g.rank) + '</h2>' +
          '<span class="rank-rule"></span>' +
          '<span class="rank-count">' + g.list.length + '</span>' +
        '</header>' +
        '<div class="rank-grid">' + g.list.map(cardHTML).join('') + '</div>' +
      '</section>';
    }).join('');

    renderRankNav(data.groups);
    searchInput.value = '';
    courseScroll.scrollTop = 0;
    applyFilter('');
  }

  function renderRankNav(groups) {
    rankNav.style.display = groups.length ? '' : 'none';
    rankNav.innerHTML = groups.map(function (g) {
      return '<button class="rank-nav-btn" data-target="' + groupId(g.rank) + '">' +
        (g.list[0].rankImg
          ? '<img src="' + g.list[0].rankImg + '" alt="">'
          : '<span class="mono">' + monoText(g.rank) + '</span>') +
        '<span class="rn-label"><span class="rn-name">' + (RANK_ABBR[g.rank] || g.rank.toUpperCase()) + '</span>' +
        '<span class="rn-count">' + g.list.length + ' names</span></span>' +
      '</button>';
    }).join('');
  }

  function applyFilter(q) {
    q = (q || '').trim().toLowerCase();
    var groups = courseWall.querySelectorAll('.rank-group');
    var total = 0;
    groups.forEach(function (g) {
      var shown = 0;
      g.querySelectorAll('.name-card').forEach(function (c) {
        var name = (c.getAttribute('data-name') || '').toLowerCase();
        var ok = !q || name.indexOf(q) !== -1;
        c.style.display = ok ? '' : 'none';
        if (ok) shown++;
      });
      g.style.display = shown ? '' : 'none';
      total += shown;
    });
    var all = PEOPLE.filter(function (p) { return p.course === currentCourse; }).length;
    courseCount.textContent = q ? (total + ' of ' + all + ' match') : (total + ' names');
  }

  /* --------------------------------------------------- rank nav navigation */
  rankNav.addEventListener('click', function (e) {
    var b = e.target.closest('.rank-nav-btn');
    if (!b) return;
    var target = document.getElementById(b.getAttribute('data-target'));
    if (target) {
      var top = target.offsetTop - courseScroll.offsetTop - 8;
      courseScroll.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
    }
  });

  // highlight the rank currently in view
  function updateNavSpy() {
    if (course.classList.contains('is-hidden')) return;
    var pos = courseScroll.scrollTop + 60;
    var activeId = '';
    currentGroups.forEach(function (g) {
      var el = document.getElementById(groupId(g.rank));
      if (el && (el.offsetTop - courseScroll.offsetTop) <= pos) activeId = groupId(g.rank);
    });
    rankNav.querySelectorAll('.rank-nav-btn').forEach(function (b) {
      b.classList.toggle('is-on', b.getAttribute('data-target') === activeId);
    });
  }
  courseScroll.addEventListener('scroll', updateNavSpy, { passive: true });

  /* ------------------------------------------------------------- detail */
  var detailCard = document.getElementById('detail-card');
  var detailScrim = document.getElementById('detail-scrim');

  function openDetail(id) {
    var p = byId[id]; if (!p) return;
    detailCard.innerHTML =
      '<button class="detail-close" id="detail-close" aria-label="Close"><svg viewBox="0 0 24 24"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg></button>' +
      '<div class="detail-left">' +
        '<div class="detail-plate">' + (p.rankImg
          ? '<img src="' + p.rankImg + '" alt="">'
          : '<span class="mono">' + monoText(p.rank) + '</span>') + '</div>' +
        '<div class="detail-rank-type">' + p.rank + ' — rank insignia</div>' +
      '</div>' +
      '<div class="detail-right">' +
        '<div class="detail-kicker">' + (p.course === 'sc' ? 'Senior Course' : 'Junior Course') + '</div>' +
        '<h2 class="detail-name">' + p.name + '</h2>' +
        '<div class="detail-meta">' +
          '<span><b>' + p.rank + '</b></span>' +
          '<span>' + p.service + '</span>' +
          '<span>' + p.country + '</span>' +
        '</div>' +
        '<div class="detail-rule"></div>' +
        '<div class="detail-facts">' +
          '<div class="detail-fact"><b>Cohort</b><span>' + (p.cohort || '—') + '</span></div>' +
          '<div class="detail-fact"><b>Branch / trade</b><span>' + afsLabel(p.afs) + '</span></div>' +
          '<div class="detail-fact"><b>Service number</b><span>' + (p.svc || '—') + '</span></div>' +
          '<div class="detail-fact"><b>Service</b><span>' + p.service + '</span></div>' +
        '</div>' +
      '</div>';

    detail.classList.remove('is-hidden');
    gsap.fromTo(detailScrim, { opacity: 0 }, { opacity: 1, duration: .35, ease: 'power2.out' });
    gsap.fromTo(detailCard, { opacity: 0, scale: .84, y: 46, rotate: -1.4 },
      { opacity: 1, scale: 1, y: 0, rotate: 0, duration: .55, ease: 'back.out(1.25)' });
    gsap.fromTo('.detail-left', { opacity: 0, x: -34 }, { opacity: 1, x: 0, duration: .5, ease: 'power3.out', delay: .08 });
    gsap.fromTo('.detail-right > *', { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: .55, stagger: .07, ease: 'power2.out', delay: .12 });

    document.getElementById('detail-close').onclick = closeDetail;
  }

  function closeDetail() {
    gsap.to(detailCard, { opacity: 0, scale: .92, y: 20, duration: .3, ease: 'power2.in' });
    gsap.to(detailScrim, { opacity: 0, duration: .3, ease: 'power2.in', onComplete: function () {
      detail.classList.add('is-hidden');
    }});
  }

  detailScrim.addEventListener('click', closeDetail);

  /* ------------------------------------------------- on-screen keyboard */
  var keyboard = document.getElementById('keyboard');
  var kbRows = document.getElementById('kb-rows');
  var kbValue = document.getElementById('kb-value');
  var kbField = keyboard.querySelector('.kb-field');
  var kbDone = document.getElementById('kb-done');
  var kbQuery = '';

  var KB_LAYOUT = [
    ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
    ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
    ['Z', 'X', 'C', 'V', 'B', 'N', 'M']
  ];
  function buildKeyboard() {
    var html = KB_LAYOUT.map(function (row) {
      return '<div class="kb-row">' + row.map(function (k) {
        return '<button class="kb-key" data-key="' + k + '">' + k + '</button>';
      }).join('') + '</div>';
    }).join('');
    html += '<div class="kb-row">' +
      '<button class="kb-key kb-key--wide" data-key="__clear">Clear</button>' +
      '<button class="kb-key kb-key--space" data-key=" ">Space</button>' +
      '<button class="kb-key kb-key--wide kb-key--icon" data-key="__back" aria-label="Backspace">' +
        '<svg viewBox="0 0 24 24"><path d="M9 5h10a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9l-6-7 6-7z"/><path d="m12 9 6 6M18 9l-6 6"/></svg>' +
      '</button>' +
    '</div>';
    kbRows.innerHTML = html;
  }
  buildKeyboard();

  function kbSync() {
    kbValue.textContent = kbQuery;
    kbField.classList.toggle('is-empty', kbQuery.length === 0);
    searchInput.value = kbQuery;
    applyFilter(kbQuery);
  }
  function openKeyboard() {
    keyboard.classList.remove('is-hidden');
    keyboard.setAttribute('aria-hidden', 'false');
    kbQuery = searchInput.value || '';
    kbSync();
    gsap.fromTo('.kb-panel', { y: 60, opacity: 0 }, { y: 0, opacity: 1, duration: .35, ease: 'power3.out' });
  }
  function closeKeyboard() {
    if (keyboard.classList.contains('is-hidden')) return;
    gsap.to('.kb-panel', { y: 40, opacity: 0, duration: .25, ease: 'power2.in', onComplete: function () {
      keyboard.classList.add('is-hidden');
      keyboard.setAttribute('aria-hidden', 'true');
    }});
  }
  kbRows.addEventListener('click', function (e) {
    var k = e.target.closest('.kb-key');
    if (!k) return;
    var key = k.getAttribute('data-key');
    if (key === '__clear') { kbQuery = ''; }
    else if (key === '__back') { kbQuery = kbQuery.slice(0, -1); }
    else if (kbQuery.length < 40) { kbQuery += key; }
    kbSync();
  });
  kbDone.addEventListener('click', closeKeyboard);
  document.getElementById('search-open').addEventListener('click', openKeyboard);
  document.querySelector('.search').addEventListener('click', openKeyboard);

  /* ------------------------------------------- warp "suck-in" transition */
  var warpLines = document.querySelector('#warp .warp-lines');
  var warpRings = document.querySelector('#warp .warp-rings');
  var warpFlash = document.getElementById('warp-flash');
  var transitioning = false;

  function flashImpact() {
    gsap.fromTo(warpFlash, { opacity: 1 }, { opacity: 0, duration: .3, ease: 'power1.out' });
  }
  /* clear every property GSAP may have touched so the home screen is
     fully visible again on the way back */
  function resetScreens() {
    gsap.set('#home .course-card', { clearProps: 'all' });
    gsap.set('#home .bar, #home .home-body, #home .home-foot', { clearProps: 'all' });
    gsap.set(home, { clearProps: 'opacity,scale' });
    gsap.set(course, { clearProps: 'opacity,scale,rotation' });
  }

  function beginWarp() {
    warp.classList.remove('is-hidden');
    gsap.set(warp, { opacity: 0 });
    gsap.set(warpLines, { scale: .25, opacity: 0, rotation: 0 });
    gsap.set(warpRings, { scale: .2, opacity: 0 });
    gsap.set(warpFlash, { opacity: 0 });
  }

  function goToCourse(courseId, cardEl) {
    if (transitioning) return;
    transitioning = true;
    renderCourse(courseId);

    gsap.set(course, { scale: 1.12, opacity: 0 });
    course.classList.remove('is-hidden');
    beginWarp();

    var tl = gsap.timeline({ onComplete: function () { transitioning = false; resetScreens(); } });
    if (cardEl) tl.to(cardEl, { scale: 1.35, opacity: 0, duration: .45, ease: 'power2.in' }, 0);
    tl.to('#home .home-body, #home .home-foot', { opacity: 0, scale: .96, duration: .4, ease: 'power2.in' }, 0)
      .to('#home .bar', { opacity: 0, y: -22, duration: .35, ease: 'power2.in' }, 0)
      .to(warp, { opacity: 1, duration: .2 }, .24)
      .to(warpLines, { scale: 2.2, opacity: 1, rotation: 130, duration: .55, ease: 'power2.in' }, .24)
      .to(warpRings, { scale: 1.9, opacity: 1, duration: .5, ease: 'power2.in' }, .28)
      .call(flashImpact, null, .6)
      .add(function () { home.classList.add('is-hidden'); }, .62)
      .to(warp, { opacity: 0, duration: .2 }, .64)
      .add(function () { warp.classList.add('is-hidden'); }, .86)
      .to(course, { scale: 1, opacity: 1, duration: .55, ease: 'power3.out' }, .66);
  }

  function goHome() {
    if (transitioning) return;
    transitioning = true;
    closeKeyboard();

    // home is display:none while on the course screen - clear GSAP props,
    // prime it invisible, then reveal it before animating back in
    resetScreens();
    gsap.set(home, { opacity: 0 });
    home.classList.remove('is-hidden');
    beginWarp();

    var tl = gsap.timeline({ onComplete: function () {
      transitioning = false;
      resetScreens();
    }});
    tl.to(course, { scale: 1.1, opacity: 0, duration: .4, ease: 'power2.in' }, 0)
      .to(warp, { opacity: 1, duration: .2 }, .28)
      .to(warpLines, { scale: 2.2, opacity: 1, rotation: 0, duration: .5, ease: 'power2.in' }, .28)
      .to(warpRings, { scale: 1.9, opacity: 1, duration: .45, ease: 'power2.in' }, .32)
      .call(flashImpact, null, .56)
      .add(function () { course.classList.add('is-hidden'); }, .58)
      .to(warp, { opacity: 0, duration: .2 }, .62)
      .add(function () { warp.classList.add('is-hidden'); }, .84)
      .to(home, { opacity: 1, duration: .5, ease: 'power3.out' }, .64);
  }

  /* ------------------------------------------------------------ events */
  document.getElementById('course-options').addEventListener('click', function (e) {
    var card = e.target.closest('.course-card');
    if (!card) return;
    goToCourse(card.getAttribute('data-course'), card);
  });

  document.getElementById('course-back').addEventListener('click', goHome);

  courseWall.addEventListener('click', function (e) {
    var c = e.target.closest('.name-card');
    if (!c) return;
    openDetail(c.getAttribute('data-person'));
  });

  /* --------------------------------------------------------- kiosk exit */
  function closeKiosk() {
    var panel = document.getElementById('exit-panel');
    if (panel) panel.classList.add('is-on');
    document.title = 'KIOSK_EXIT';
    try { window.open('', '_self'); window.close(); } catch (err) { /* ignored */ }
    setTimeout(function () {
      if (window.closed === true) return;
      var hint = document.getElementById('kiosk-hint');
      if (hint) {
        gsap.fromTo(hint, { opacity: 0, y: -6 }, { opacity: 1, y: 0, duration: .3 });
        gsap.to(hint, { opacity: 0, duration: .4, delay: 7 });
      }
    }, 900);
  }
  function cancelExit() {
    var panel = document.getElementById('exit-panel');
    if (panel) panel.classList.remove('is-on');
    document.title = 'Alumni — AFCSC Jaji';
  }
  document.getElementById('close-app').addEventListener('click', function (e) { e.stopPropagation(); closeKiosk(); });
  document.getElementById('exit-back').addEventListener('click', cancelExit);

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      if (!keyboard.classList.contains('is-hidden')) closeKeyboard();
      else if (!detail.classList.contains('is-hidden')) closeDetail();
      else if (!course.classList.contains('is-hidden')) goHome();
      else cancelExit();
    }
  });

  /* ----------------------------------------------------------- snap flags */
  if (SNAP) {
    var m = /[?&]snap=([a-z0-9]+)/.exec(location.search);
    var v = m ? m[1] : '';
    var st = document.createElement('style');
    st.textContent = '*{transition:none !important;animation:none !important}';
    document.head.appendChild(st);
    if (v === 'sc') { renderCourse('sc'); course.classList.remove('is-hidden'); home.classList.add('is-hidden'); }
    else if (v === 'jc') { renderCourse('jc'); course.classList.remove('is-hidden'); home.classList.add('is-hidden'); }
    else if (v === 'detail') { renderCourse('sc'); course.classList.remove('is-hidden'); home.classList.add('is-hidden'); openDetail(PEOPLE[0].id); }
    else if (v === 'kb') { renderCourse('sc'); course.classList.remove('is-hidden'); home.classList.add('is-hidden'); openKeyboard(); }
    return;
  }

  initHome();
})();
