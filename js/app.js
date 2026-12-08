/* =========================================================================
   ALUMNI — AFCSC Jaji · Department of Air Warfare.
   Home -> course book or global directory -> profile.
   Plain JS + bundled GSAP. CSS keyframes handle the looping ambience
   (Ken Burns, grain); GSAP drives the choreographed sequences.
   ========================================================================= */
(function () {
  'use strict';

  /* ------------------------------------------------------------- stage fit */
  var stage = document.getElementById('stage');
  var stageScale = 1;
  function fit() {
    stageScale = Math.min(window.innerWidth / 1920, window.innerHeight / 1080);
    stage.style.transform = 'translate(-50%, -50%) scale(' + stageScale + ')';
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
  var searchScreen = document.getElementById('search-screen');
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
  var pageCurtain = document.getElementById('page-curtain');
  var pagePrev = document.getElementById('page-prev');
  var pageNext = document.getElementById('page-next');
  var bookProgress = document.getElementById('book-progress');
  var rankNav = document.getElementById('rank-nav');
  var directorySearch = document.getElementById('directory-search');
  var searchResultCount = document.getElementById('search-result-count');
  var searchResultMeta = document.getElementById('search-result-meta');
  var searchResults = document.getElementById('search-results');
  var searchLoadMore = document.getElementById('search-load-more');
  var currentCourse = 'sc';
  var currentGroups = [];
  var pageGroups = [];
  var activePageIndex = 0;
  var activeSpreadIndex = 0;
  var activeNavId = '';
  var pageTurning = false;
  var pageTurnTimeline = null;
  var searchQuery = '';
  var CARDS_PER_LEAF = 8;

  function cardHTML(p) {
    return '<button class="name-card" data-person="' + p.id + '" data-name="' + p.name + '">' +
      '<span class="nc-img">' + (p.rankImg
        ? '<img src="' + p.rankImg + '" alt="' + p.rank + '">'
        : '<span class="mono">' + monoText(p.rank) + '</span>') + '</span>' +
      '<span class="nc-body"><span class="nc-name">' + p.name + '</span>' +
      '<span class="nc-sub">' + p.rank + (p.country !== 'Nigeria' ? ' · ' + p.country : '') + '</span></span>' +
      '</button>';
  }

  function groupId(cohort) { return 'cohort-' + cohort.replace(/[^a-z0-9]+/gi, '-').toLowerCase(); }

  function cohortSortNumber(cohort) {
    var match = /\bcourse\s+(\d+)\b/i.exec(cohort);
    return match ? parseInt(match[1], 10) : Number.MAX_SAFE_INTEGER;
  }

  function cohortNavLabel(cohort) {
    return cohort.replace(/^Command\s*&\s*Staff\s+Course/i, 'CSC')
      .replace(/^Senior\s+Course/i, 'SC');
  }

  function buildGroups(courseId) {
    var list = PEOPLE.filter(function (p) { return p.course === courseId; });
    var byCohort = {};
    list.forEach(function (p) {
      var cohort = (p.cohort || '').trim() || 'Unassigned cohort';
      (byCohort[cohort] = byCohort[cohort] || []).push(p);
    });
    var groups = Object.keys(byCohort).map(function (cohort) {
      var members = byCohort[cohort];
      members.sort(function (a, b) { return surnameKey(a.name).localeCompare(surnameKey(b.name)); });
      return { cohort: cohort, list: members };
    });
    groups.sort(function (a, b) {
      var numberDiff = cohortSortNumber(a.cohort) - cohortSortNumber(b.cohort);
      return numberDiff || a.cohort.localeCompare(b.cohort);
    });
    return { list: list, groups: groups };
  }

  function renderCourse(courseId) {
    cancelPageTurn();
    currentCourse = courseId;
    var data = buildGroups(courseId);
    currentGroups = data.groups;
    pageGroups = currentGroups.slice();
    activePageIndex = 0;
    activeSpreadIndex = 0;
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
      renderRankNav();
      updatePageControls();
      return;
    }

    course.classList.remove('course--empty');
    renderRankNav();
    renderCurrentPage();
  }

  function renderRankNav() {
    rankNav.style.display = currentGroups.length ? '' : 'none';
    rankNav.scrollLeft = 0;
    activeNavId = '';
    rankNav.innerHTML = currentGroups.map(function (g) {
      return '<button class="rank-nav-btn" data-target="' + groupId(g.cohort) + '">' +
        '<span class="rn-name">' + cohortNavLabel(g.cohort) + '</span>' +
        '<span class="rn-count"></span>' +
      '</button>';
    }).join('');
  }

  function renderCurrentPage() {
    var group = pageGroups[activePageIndex];
    if (!group) {
      courseWall.innerHTML = '<div class="book-empty"><span>NO MATCHING COHORTS</span><p>Try another name.</p></div>';
      bookProgress.textContent = 'NO PAGES';
      updateRankNav();
      updatePageControls();
      return;
    }

    var cohortIndex = currentGroups.findIndex(function (item) { return item.cohort === group.cohort; });
    var spreadCount = Math.max(1, Math.ceil(group.list.length / (CARDS_PER_LEAF * 2)));
    activeSpreadIndex = Math.min(activeSpreadIndex, spreadCount - 1);
    var spreadStart = activeSpreadIndex * CARDS_PER_LEAF * 2;
    var spread = group.list.slice(spreadStart, spreadStart + CARDS_PER_LEAF * 2);
    var leftPage = spread.slice(0, CARDS_PER_LEAF);
    var rightPage = spread.slice(CARDS_PER_LEAF);
    courseWall.innerHTML =
      '<section class="cohort-group" id="' + groupId(group.cohort) + '">' +
        '<header class="cohort-head">' +
          '<span class="cohort-index">COHORT ' + (cohortIndex + 1 < 10 ? '0' : '') + (cohortIndex + 1) + '</span>' +
          '<h2 class="cohort-title">' + group.cohort + '</h2>' +
          '<span class="rank-rule"></span>' +
          '<span class="rank-count">' + group.list.length + '</span>' +
        '</header>' +
        '<div class="cohort-pages">' +
          '<div class="cohort-leaf cohort-leaf--left"><div class="cohort-grid">' + leftPage.map(cardHTML).join('') + '</div></div>' +
          '<div class="cohort-leaf cohort-leaf--right"><div class="cohort-grid">' + rightPage.map(cardHTML).join('') + '</div></div>' +
        '</div>' +
      '</section>';
    bookProgress.textContent = 'COHORT ' + (cohortIndex + 1) + ' · PAGE ' +
      (activeSpreadIndex + 1) + ' / ' + spreadCount;
    updateRankNav();
    updatePageControls();
  }

  function updateRankNav() {
    var activeGroup = pageGroups[activePageIndex];
    var activeId = activeGroup ? groupId(activeGroup.cohort) : '';
    rankNav.querySelectorAll('.rank-nav-btn').forEach(function (button) {
      var cohort = currentGroups.find(function (group) {
        return groupId(group.cohort) === button.getAttribute('data-target');
      });
      var matches = cohort && pageGroups.find(function (group) { return group.cohort === cohort.cohort; });
      var count = matches ? matches.list.length : 0;
      button.disabled = count === 0;
      button.classList.toggle('is-on', button.getAttribute('data-target') === activeId);
      button.querySelector('.rn-count').textContent = count + (count === 1 ? ' name' : ' names');
    });
    if (activeId && activeId !== activeNavId) {
      var activeButton = rankNav.querySelector('[data-target="' + activeId + '"]');
      if (activeButton) {
        var navRect = rankNav.getBoundingClientRect();
        var buttonRect = activeButton.getBoundingClientRect();
        if (buttonRect.left < navRect.left || buttonRect.right > navRect.right) {
          rankNav.scrollTo({
            left: rankNav.scrollLeft + (buttonRect.left - navRect.left - 14) / stageScale,
            behavior: 'smooth'
          });
        }
      }
    }
    activeNavId = activeId;
  }

  function updatePageControls() {
    var group = pageGroups[activePageIndex];
    var spreadCount = group ? Math.ceil(group.list.length / (CARDS_PER_LEAF * 2)) : 0;
    pagePrev.disabled = !group || (activePageIndex === 0 && activeSpreadIndex === 0) || pageTurning;
    pageNext.disabled = !group ||
      (activePageIndex === pageGroups.length - 1 && activeSpreadIndex >= spreadCount - 1) || pageTurning;
  }

  function cancelPageTurn() {
    if (!pageTurning) return;
    if (pageTurnTimeline) pageTurnTimeline.kill();
    pageTurnTimeline = null;
    gsap.set(pageCurtain, { display: 'none', rotationY: 0, opacity: 1 });
    pageTurning = false;
    updatePageControls();
  }

  function turnToPage(index, spreadIndex) {
    var group = pageGroups[index];
    if (!group) return;
    spreadIndex = Math.max(0, Math.min(spreadIndex || 0,
      Math.ceil(group.list.length / (CARDS_PER_LEAF * 2)) - 1));
    if (pageTurning || (index === activePageIndex && spreadIndex === activeSpreadIndex)) return;
    var direction = index > activePageIndex ||
      (index === activePageIndex && spreadIndex > activeSpreadIndex) ? 1 : -1;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      activePageIndex = index;
      activeSpreadIndex = spreadIndex;
      renderCurrentPage();
      return;
    }
    pageTurning = true;
    updatePageControls();
    gsap.set(pageCurtain, {
      display: 'block',
      opacity: 1,
      rotationY: 0,
      transformOrigin: direction > 0 ? 'left center' : 'right center'
    });
    pageTurnTimeline = gsap.timeline({
      onComplete: function () {
        gsap.set(pageCurtain, { display: 'none', rotationY: 0 });
        pageTurning = false;
        pageTurnTimeline = null;
        updatePageControls();
      }
    }).to(pageCurtain, {
      rotationY: direction > 0 ? -180 : 180,
      duration: .78,
      ease: 'power2.inOut'
    }, 0).call(function () {
      activePageIndex = index;
      activeSpreadIndex = spreadIndex;
      renderCurrentPage();
    }, null, .38);
  }

  function turnToPreviousPage() {
    if (activeSpreadIndex > 0) {
      turnToPage(activePageIndex, activeSpreadIndex - 1);
    } else if (activePageIndex > 0) {
      var previousGroup = pageGroups[activePageIndex - 1];
      var lastSpread = Math.ceil(previousGroup.list.length / (CARDS_PER_LEAF * 2)) - 1;
      turnToPage(activePageIndex - 1, lastSpread);
    }
  }

  function turnToNextPage() {
    var group = pageGroups[activePageIndex];
    if (!group) return;
    var spreadCount = Math.ceil(group.list.length / (CARDS_PER_LEAF * 2));
    if (activeSpreadIndex < spreadCount - 1) {
      turnToPage(activePageIndex, activeSpreadIndex + 1);
    } else {
      turnToPage(activePageIndex + 1, 0);
    }
  }

  /* ------------------------------------------------------- book navigation */
  rankNav.addEventListener('click', function (e) {
    var b = e.target.closest('.rank-nav-btn');
    if (!b || b.disabled) return;
    var cohortId = b.getAttribute('data-target');
    var index = pageGroups.findIndex(function (group) { return groupId(group.cohort) === cohortId; });
    turnToPage(index, 0);
  });

  pagePrev.addEventListener('click', turnToPreviousPage);
  pageNext.addEventListener('click', turnToNextPage);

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
  var kbRows = document.getElementById('kb-rows');
  var kbQuery = '';
  var SEARCH_RESULT_LIMIT = 100;
  var searchDisplayLimit = SEARCH_RESULT_LIMIT;

  function renderSearchResults(query) {
    var normalized = (query || '').trim().toLowerCase();
    if (!normalized) {
      searchResultCount.textContent = 'All courses';
      searchResultMeta.textContent = 'Start typing to search all alumni.';
      searchLoadMore.classList.add('is-hidden');
      searchResults.innerHTML =
        '<div class="search-empty"><span class="search-empty-mark">AFCSC</span>' +
          '<b>Your search, across every course</b>' +
          '<p>Enter a name to see matching alumni, their course, and cohort.</p>' +
        '</div>';
      return;
    }

    var matches = PEOPLE.filter(function (person) {
      return person.name.toLowerCase().indexOf(normalized) !== -1;
    }).sort(function (a, b) {
      return a.name.localeCompare(b.name);
    });
    var shown = matches.slice(0, searchDisplayLimit);
    searchResultCount.textContent = matches.length + (matches.length === 1 ? ' match' : ' matches');
    searchResultMeta.textContent = matches.length > shown.length
      ? 'Showing ' + shown.length + ' of ' + matches.length + ' results. Continue down the list or narrow your search.'
      : (matches.length ? 'Select a name to view the full alumni profile.' : 'No matches found. Check the spelling or try another name.');
    searchLoadMore.classList.toggle('is-hidden', matches.length <= shown.length);
    searchLoadMore.innerHTML = 'Show more results <span>' +
      Math.min(matches.length - shown.length, SEARCH_RESULT_LIMIT) + ' more</span>';

    if (!matches.length) {
      searchResults.innerHTML =
        '<div class="search-empty search-empty--compact"><b>No alumni found</b>' +
          '<p>Try a different spelling or search for part of the name.</p></div>';
      return;
    }

    searchResults.innerHTML = shown.map(function (person) {
      var courseName = person.course === 'sc' ? 'Senior Course' : 'Junior Course';
      var cohortName = (person.cohort || '').trim() || 'Cohort not listed';
      return '<button class="search-result-card" data-person="' + person.id + '">' +
        '<span class="search-result-insignia">' + (person.rankImg
          ? '<img src="' + person.rankImg + '" alt="">'
          : '<span class="mono">' + monoText(person.rank) + '</span>') + '</span>' +
        '<span class="search-result-main"><strong>' + person.name + '</strong>' +
          '<small>' + person.rank + (person.country !== 'Nigeria' ? ' · ' + person.country : '') + '</small></span>' +
        '<span class="search-result-course"><b>' + courseName + '</b><span>' + cohortName + '</span></span>' +
        '<span class="search-result-arrow" aria-hidden="true">→</span>' +
      '</button>';
    }).join('');
  }

  function openSearch() {
    if (!searchScreen.classList.contains('is-hidden')) return;
    directorySearch.value = searchQuery;
    renderSearchResults(searchQuery);
    searchScreen.classList.remove('is-hidden');
    searchScreen.setAttribute('aria-hidden', 'false');
    gsap.fromTo(searchScreen, { opacity: 0 }, {
      opacity: 1, duration: .28, ease: 'power2.out',
      onComplete: function () { gsap.set(searchScreen, { clearProps: 'opacity' }); }
    });
  }

  function closeSearch() {
    if (searchScreen.classList.contains('is-hidden')) return;
    gsap.killTweensOf(searchScreen);
    gsap.to(searchScreen, { opacity: 0, duration: .22, ease: 'power2.in', onComplete: function () {
      searchScreen.classList.add('is-hidden');
      searchScreen.setAttribute('aria-hidden', 'true');
      gsap.set(searchScreen, { clearProps: 'opacity' });
    }});
  }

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
    if (searchQuery.toLowerCase() !== kbQuery.toLowerCase()) searchDisplayLimit = SEARCH_RESULT_LIMIT;
    searchQuery = kbQuery;
    directorySearch.value = kbQuery;
    renderSearchResults(kbQuery);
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
  document.getElementById('search-open').addEventListener('click', openSearch);
  document.getElementById('home-search-open').addEventListener('click', openSearch);
  document.getElementById('search-back').addEventListener('click', closeSearch);
  document.getElementById('directory-search-clear').addEventListener('click', function () {
    kbQuery = '';
    kbSync();
  });
  searchResults.addEventListener('click', function (e) {
    var result = e.target.closest('.search-result-card');
    if (result) openDetail(result.getAttribute('data-person'));
  });
  searchLoadMore.addEventListener('click', function () {
    searchDisplayLimit += SEARCH_RESULT_LIMIT;
    renderSearchResults(searchQuery);
  });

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
    cancelPageTurn();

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
      if (!detail.classList.contains('is-hidden')) closeDetail();
      else if (!searchScreen.classList.contains('is-hidden')) closeSearch();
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
    else if (v === 'search') { openSearch(); }
    else if (v === 'kb') { openSearch(); }
    return;
  }

  initHome();
})();
