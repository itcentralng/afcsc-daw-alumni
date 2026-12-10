/* =========================================================================
   SK Aneke Hall of Fame · Department of Air Warfare.
   Home -> course book or global directory -> profile.
   Plain JS + bundled GSAP. Background photos are loaded on demand and
   screen transitions avoid expensive full-screen effects.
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
  var SEARCH_INDEX = PEOPLE.map(function (person) {
    return { person: person, name: person.name.toLowerCase() };
  }).sort(function (a, b) { return a.person.name.localeCompare(b.person.name); });

  var SNAP = /[?&]snap=/.test(location.search);
  function prefersReducedMotion() {
    return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  /* ------------------------------------------------------------ rank meta */
  var RANK_LABEL = {
    'Gp Capt': 'Group Captain',
    'Wg Cdr': 'Wing Commander',
    'Lt Col': 'Lieutenant Colonel',
    'Sqn Ldr': 'Squadron Leader',
    'Flt Lt': 'Flight Lieutenant',
    'Maj': 'Major',
    'Lt Cdr': 'Lieutenant Commander',
    'Capt': 'Captain',
    'Mr': 'Mr',
    'Mrs': 'Mrs',
    'Civilian': 'Civilian'
  };
  var MONO = {
    'Maj': 'MAJOR', 'Lt Col': 'LT COL', 'Flt Lt': 'FLT LT', 'Mr': 'MR', 'Mrs': 'MRS', 'Civilian': 'CIV'
  };
  var UPDATED_RANK_IMAGES = {
    'Gp Capt': 'assets/img/ranks/gp-capt.webp',
    'Wg Cdr': 'assets/img/ranks/wg-cdr.webp',
    'Sqn Ldr': 'assets/img/ranks/sqn-ldr.webp',
    'Flt Lt': 'assets/img/ranks/flt-lt.webp'
  };
  // short initials used on the rank sub-navigation
  var RANK_ABBR = {
    'Gp Capt': 'GP CAPT', 'Wg Cdr': 'WG CDR', 'Lt Col': 'LT COL',
    'Sqn Ldr': 'SQN LDR', 'Maj': 'MAJ', 'Lt Cdr': 'LT CDR', 'Capt': 'CAPT', 'Flt Lt': 'FLT LT',
    'Mr': 'MR', 'Mrs': 'MRS', 'Civilian': 'CIV'
  };
  var RANK_ORDER = {
    sc: ['Gp Capt', 'Wg Cdr', 'Lt Col', 'Sqn Ldr', 'Maj', 'Lt Cdr', 'Capt', 'Civilian'],
    jc: ['Sqn Ldr', 'Maj', 'Lt Cdr', 'Capt', 'Flt Lt', 'Civilian']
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
  function rankImage(rank, img) {
    return UPDATED_RANK_IMAGES[rank] || img || '';
  }
  function rankPlate(rank, img, cls) {
    img = rankImage(rank, img);
    if (img) return '<div class="' + (cls || '') + '"><img src="' + img + '" alt="' + rank + '"></div>';
    return '<div class="' + (cls || '') + '"><span class="mono">' + monoText(rank) + '</span></div>';
  }

  /* ------------------------------------------------------------ home init */
  var home = document.getElementById('home');
  var course = document.getElementById('course');
  var searchScreen = document.getElementById('search-screen');
  var detail = document.getElementById('detail');

  function initHome() {
    var sc = PEOPLE.filter(function (p) { return p.course === 'sc'; });
    var jc = PEOPLE.filter(function (p) { return p.course === 'jc'; });
    document.querySelector('[data-count="sc"]').textContent = sc.length + ' on the wall';
    document.querySelector('[data-count="jc"]').textContent = jc.length
      ? (jc.length + ' on the wall')
      : 'Roll coming soon';
    // Keep rank badges available, but show the Nigerian Air Force crest on the course cards for now.
    // renderBadges('sc', sc);
    // renderBadges('jc', jc);
    renderCourseLogo('sc');
    renderCourseLogo('jc');
  }
  function renderCourseLogo(courseId) {
    var el = document.querySelector('[data-badges="' + courseId + '"]');
    el.innerHTML = '<img class="course-service-logo" src="assets/img/logos/naf.png" alt="Nigerian Air Force logo">';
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
    return '<div class="bg-layer" data-background="' + b + '"></div>';
  }).join('');
  var bgLayers = Array.prototype.slice.call(bgStack.querySelectorAll('.bg-layer'));
  var bgIndex = 0;
  var bgLoading = false;
  function showBackground(index) {
    if (bgLoading || !bgLayers[index]) return;
    var layer = bgLayers[index];
    if (layer.getAttribute('data-loaded') === 'true') {
      var previousIndex = bgIndex;
      bgLayers.forEach(function (item, i) { item.classList.toggle('is-on', i === index); });
      bgIndex = index;
      if (previousIndex !== index) {
        window.setTimeout(function () {
          if (bgIndex !== previousIndex) {
            bgLayers[previousIndex].style.backgroundImage = 'none';
            bgLayers[previousIndex].removeAttribute('data-loaded');
          }
        }, 850);
      }
      return;
    }
    bgLoading = true;
    var image = new Image();
    image.decoding = 'async';
    image.onload = function () {
      layer.style.backgroundImage = 'url(assets/img/bg/' + layer.getAttribute('data-background') + '.jpg)';
      layer.setAttribute('data-loaded', 'true');
      bgLoading = false;
      showBackground(index);
    };
    image.onerror = function () { bgLoading = false; };
    image.src = 'assets/img/bg/' + layer.getAttribute('data-background') + '.jpg';
  }
  showBackground(0);
  setInterval(function () {
    if (home.classList.contains('is-hidden') || transitioning || bgLoading) return;
    showBackground((bgIndex + 1) % bgLayers.length);
  }, 9000);

  /* ----------------------------------------------------------- course wall */
  var courseWall = document.getElementById('course-wall');
  var courseTitle = document.getElementById('course-title');
  var courseCount = document.getElementById('course-count');
  var courseBgImg = document.getElementById('course-bg-img');
  var pagePrev = document.getElementById('page-prev');
  var pageNext = document.getElementById('page-next');
  var bookProgress = document.getElementById('book-progress');
  var rankNav = document.getElementById('rank-nav');
  var transitionCurtain = document.getElementById('transition-curtain');
  var transitionTitle = document.getElementById('transition-title');
  var transitionMonogram = document.getElementById('transition-monogram');
  var directorySearch = document.getElementById('directory-search');
  var searchResultCount = document.getElementById('search-result-count');
  var searchResultMeta = document.getElementById('search-result-meta');
  var searchResults = document.getElementById('search-results');
  var searchLoadMore = document.getElementById('search-load-more');
  var currentCourse = 'sc';
  var currentGroups = [];
  var pageGroups = [];
  var courseDataCache = {};
  var activePageIndex = 0;
  var activeNavId = '';
  var pageTurning = false;
  var pageTurnTimeline = null;
  var searchQuery = '';
  var cohortSearchQuery = '';

  function photoFor(id) {
    return (typeof STUDENT_PHOTOS !== 'undefined' && STUDENT_PHOTOS[id]) || '';
  }

  function cardHTML(p) {
    var img = rankImage(p.rank, p.rankImg);
    var photo = photoFor(p.id);
    var bestClass = p.bestPosition ? ' name-card--best' : '';
    var bestLabel = p.bestPosition ? '<span class="nc-best">BEST ' + p.bestPosition + '</span>' : '';
    return '<button class="name-card' + bestClass + '" data-person="' + p.id + '" data-name="' + p.name + '">' +
      (photo
        ? '<span class="nc-img nc-img--photo"><img src="' + photo + '" alt="Portrait of ' + p.name + '" loading="lazy" decoding="async"></span>'
        : '<span class="nc-img">' + (img
          ? '<img src="' + img + '" alt="' + p.rank + '">'
          : '<span class="mono">' + monoText(p.rank) + '</span>') + '</span>') +
      '<span class="nc-body">' + bestLabel + '<span class="nc-name">' + p.name + '</span>' +
      '<span class="nc-sub">' + p.rank + (p.country !== 'Nigeria' ? ' · ' + p.country : '') + '</span></span>' +
      '</button>';
  }

  function bestStudentHTML(person, position) {
    if (person.isBestPlaceholder) {
      return '<div class="podium-card podium-card--placeholder podium-card--place-' + position + '">' +
        '<span class="podium-number">0' + person.bestPosition + '</span>' +
        '<span class="podium-placeholder">Awaiting official results</span>' +
        '<span class="podium-name">Best student pending</span>' +
        '<span class="podium-rank">Position ' + person.bestPosition + ' reserved</span>' +
      '</div>';
    }
    var img = rankImage(person.rank, person.rankImg);
    var portrait = photoFor(person.id);
    var insignia = '<span class="podium-insignia">' + (img
      ? '<img src="' + img + '" alt="' + person.rank + '">'
      : '<span class="mono">' + monoText(person.rank) + '</span>') + '</span>';
    var studentVisual = portrait
      ? '<span class="podium-person-media">' +
          '<span class="podium-portrait"><img src="' + portrait + '" alt="Portrait of ' + person.name + '" loading="lazy" decoding="async"></span>' +
          insignia +
        '</span>'
      : insignia;
    return '<button class="podium-card podium-card--place-' + position + '" data-person="' + person.id + '">' +
      '<span class="podium-number">0' + person.bestPosition + '</span>' +
      studentVisual +
      '<span class="podium-name">' + person.name + '</span>' +
      '<span class="podium-rank">' + person.rank + '</span>' +
    '</button>';
  }

  function groupId(cohort) { return 'cohort-' + cohort.replace(/[^a-z0-9]+/gi, '-').toLowerCase(); }

  // Cohorts are tagged by era: Senior SOSC 1-11, CSC 12-25, SC 26+; Junior
  // JCSC 1/79-1/85 and AFJSC 1/86-2/86 (numbered intake/year), then JD 23-51, JC 52+.
  // Intake/year tags come first, in date order; numbered tags follow by number.
  function cohortSortNumber(cohort) {
    var term = /(\d+)\s*\/\s*(\d+)\s*$/.exec(cohort);
    if (term) return -100000 + parseInt(term[2], 10) * 10 + parseInt(term[1], 10);
    var match = /(\d+)\s*$/.exec(cohort);
    return match ? parseInt(match[1], 10) : Number.MAX_SAFE_INTEGER;
  }

  function cohortNavLabel(cohort) {
    return cohort;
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
      var topIds = BEST_STUDENTS[cohort] || [];
      // Tied places (e.g. joint 1st) are listed per cohort; otherwise 1st, 2nd, 3rd.
      var places = (typeof BEST_STUDENT_PLACES !== 'undefined' && BEST_STUDENT_PLACES[cohort]) || [1, 2, 3];
      var bestThree = [0, 1, 2].map(function (index) {
        var person = members.find(function (member) { return member.id === topIds[index]; });
        return person
          ? Object.assign({}, person, { bestPosition: places[index] })
          : { isBestPlaceholder: true, bestPosition: places[index] };
      });
      bestThree.forEach(function (person) {
        if (!person.isBestPlaceholder) {
          var member = members.find(function (candidate) { return candidate.id === person.id; });
          if (member) member.bestPosition = person.bestPosition;
        }
      });
      return { cohort: cohort, list: members, bestThree: bestThree };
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
    var data = courseDataCache[courseId];
    if (!data) {
      data = buildGroups(courseId);
      courseDataCache[courseId] = data;
    }
    currentGroups = data.groups;
    pageGroups = currentGroups.slice();
    activePageIndex = 0;
    cohortSearchQuery = '';
    var title = courseId === 'sc' ? 'Senior Course' : 'Junior Course';
    courseTitle.textContent = title;
    courseCount.textContent = data.list.length ? (data.list.length + ' names') : '';
    courseBgImg.style.backgroundImage = 'url(assets/img/bg/' + (courseId === 'sc' ? 'podium' : 'line') + '.jpg)';

    if (!data.groups.length) {
      course.classList.add('course--empty');
      courseWall.innerHTML =
        '<div class="course-empty">' +
          '<div class="ce-mark">' +
            '<div class="ce-logos">' +
              '<img src="assets/img/logos/afcsc.png" alt="AFCSC logo">' +
              '<img src="assets/img/logos/naf.png" alt="Nigerian Air Force logo">' +
            '</div>' +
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
    courseWall.innerHTML =
      '<section class="cohort-group" id="' + groupId(group.cohort) + '">' +
        '<header class="cohort-head">' +
          '<span class="cohort-index">COHORT ' + (cohortIndex + 1 < 10 ? '0' : '') + (cohortIndex + 1) + '</span>' +
          '<h2 class="cohort-title">' + group.cohort + '</h2>' +
          '<span class="rank-rule"></span>' +
          '<span class="rank-count">' + group.list.length + '</span>' +
        '</header>' +
        '<div class="cohort-pages">' +
          '<section class="cohort-leaf cohort-leaf--left featured-panel" aria-label="Top three students">' +
            '<div class="featured-heading"><span>COHORT HONOURS</span><b>Top three students</b></div>' +
            '<div class="podium-grid">' +
              '<div class="podium-place podium-place--first">' + bestStudentHTML(group.bestThree[0], 1) + '</div>' +
              '<div class="podium-runners">' +
                '<div class="podium-place">' + bestStudentHTML(group.bestThree[1], 2) + '</div>' +
                '<div class="podium-place">' + bestStudentHTML(group.bestThree[2], 3) + '</div>' +
              '</div>' +
            '</div>' +
          '</section>' +
          '<section class="cohort-leaf cohort-leaf--right cohort-directory" aria-label="Complete cohort roll">' +
            '<div class="cohort-directory-head">' +
              '<div class="cohort-directory-title"><span>COMPLETE COHORT ROLL</span><b id="cohort-result-count"></b></div>' +
              '<div class="cohort-search-field">' +
                '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m16.5 16.5 4 4"/></svg>' +
                '<input id="cohort-search" type="text" placeholder="Search this cohort…" autocomplete="off" spellcheck="false" readonly aria-label="Search this cohort">' +
                '<button type="button" data-cohort-key="__clear">Clear</button>' +
              '</div>' +
              '<div class="keyboard cohort-keyboard"><div class="kb-rows cohort-kb-rows">' + keyboardMarkup('cohort-kb-key') + '</div></div>' +
            '</div>' +
            '<div class="cohort-roster" id="cohort-roster" aria-live="polite"></div>' +
          '</section>' +
        '</div>' +
      '</section>';
    var cohortSearchInput = document.getElementById('cohort-search');
    var cohortDirectory = courseWall.querySelector('.cohort-directory');
    cohortSearchInput.addEventListener('focus', function () { cohortDirectory.classList.add('is-search-focused'); });
    cohortSearchInput.addEventListener('blur', function () { cohortDirectory.classList.remove('is-search-focused'); });
    bookProgress.textContent = 'COHORT ' + (cohortIndex + 1) + ' / ' + currentGroups.length;
    renderCohortRoster(group);
    updateRankNav();
    updatePageControls();
  }

  function renderCohortRoster(group) {
    var query = cohortSearchQuery.trim().toLowerCase();
    var matches = group.list.filter(function (person) {
      return person.name.toLowerCase().indexOf(query) !== -1;
    });
    var input = document.getElementById('cohort-search');
    var count = document.getElementById('cohort-result-count');
    var roster = document.getElementById('cohort-roster');
    input.value = cohortSearchQuery;
    count.textContent = query
      ? matches.length + (matches.length === 1 ? ' MATCH' : ' MATCHES')
      : group.list.length + (group.list.length === 1 ? ' NAME' : ' NAMES');
    roster.innerHTML = matches.length
      ? matches.map(cardHTML).join('')
      : '<div class="cohort-roster-empty">No names match. Try another spelling.</div>';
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
    pagePrev.disabled = !group || activePageIndex === 0 || pageTurning;
    pageNext.disabled = !group || activePageIndex === pageGroups.length - 1 || pageTurning;
  }

  function cancelPageTurn() {
    if (!pageTurning) return;
    if (pageTurnTimeline) pageTurnTimeline.kill();
    pageTurnTimeline = null;
    transitionCurtain.classList.add('is-hidden');
    transitionCurtain.classList.remove('transition-curtain--course');
    transitionCurtain.classList.remove('transition-curtain--ltr');
    gsap.set(transitionCurtain, { xPercent: 100 });
    pageTurning = false;
    updatePageControls();
  }

  function turnToPage(index) {
    var group = pageGroups[index];
    if (!group) return;
    if (pageTurning || index === activePageIndex) return;
    if (prefersReducedMotion()) {
      activePageIndex = index;
      cohortSearchQuery = '';
      renderCurrentPage();
      return;
    }
    var curtainStart = index < activePageIndex ? -100 : 100;
    pageTurning = true;
    updatePageControls();
    transitionCurtain.classList.remove('transition-curtain--course');
    transitionCurtain.classList.toggle('transition-curtain--ltr', curtainStart < 0);
    transitionCurtain.classList.remove('is-hidden');
    gsap.set(transitionCurtain, { xPercent: curtainStart });
    pageTurnTimeline = gsap.timeline({
      onComplete: function () {
        transitionCurtain.classList.add('is-hidden');
        transitionCurtain.classList.remove('transition-curtain--course');
        transitionCurtain.classList.remove('transition-curtain--ltr');
        gsap.set(transitionCurtain, { xPercent: 100 });
        pageTurning = false;
        pageTurnTimeline = null;
        updatePageControls();
      }
    }).to(transitionCurtain, { xPercent: 0, duration: .24, ease: 'power2.in' }, 0)
      .call(function () {
        activePageIndex = index;
        cohortSearchQuery = '';
        renderCurrentPage();
      }, null, .24)
      .to(transitionCurtain, { xPercent: -curtainStart, duration: .3, ease: 'power2.out' }, .24);
  }

  function turnToPreviousPage() {
    if (activePageIndex > 0) turnToPage(activePageIndex - 1);
  }

  function turnToNextPage() {
    if (activePageIndex < pageGroups.length - 1) turnToPage(activePageIndex + 1);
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
    var img = rankImage(p.rank, p.rankImg);
    var photo = photoFor(p.id);
    var insigniaPlate = img
      ? '<img src="' + img + '" alt="">'
      : '<span class="mono">' + monoText(p.rank) + '</span>';
    detailCard.innerHTML =
      '<button class="detail-close" id="detail-close" aria-label="Close"><svg viewBox="0 0 24 24"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg></button>' +
      '<div class="detail-left">' +
        (photo
          ? '<div class="detail-portrait"><img src="' + photo + '" alt="Portrait of ' + p.name + '"></div>' +
            '<div class="detail-portrait-rank">' + (img ? '<img src="' + img + '" alt="">' : '') +
              '<span>' + p.rank + '</span></div>'
          : '<div class="detail-plate">' + insigniaPlate + '</div>' +
            '<div class="detail-rank-type">' + p.rank + ' — rank insignia</div>') +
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
    gsap.fromTo(detailScrim, { opacity: 0 }, { opacity: 1, duration: .45, ease: 'power1.out' });
    gsap.fromTo(detailCard, { opacity: 0 }, { opacity: 1, duration: .55, ease: 'power1.out' });

    document.getElementById('detail-close').onclick = closeDetail;
  }

  function closeDetail() {
    gsap.to(detailCard, { opacity: 0, duration: .4, ease: 'power1.in' });
    gsap.to(detailScrim, { opacity: 0, duration: .4, ease: 'power1.in', onComplete: function () {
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

    var matches = SEARCH_INDEX.filter(function (entry) {
      return entry.name.indexOf(normalized) !== -1;
    }).map(function (entry) { return entry.person; });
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
      var img = rankImage(person.rank, person.rankImg);
      var photo = photoFor(person.id);
      return '<button class="search-result-card" data-person="' + person.id + '">' +
        (photo
          ? '<span class="search-result-insignia search-result-insignia--photo"><img src="' + photo + '" alt="" loading="lazy" decoding="async"></span>'
          : '<span class="search-result-insignia">' + (img
            ? '<img src="' + img + '" alt="">'
            : '<span class="mono">' + monoText(person.rank) + '</span>') + '</span>') +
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
  function keyboardMarkup(extraClass) {
    var html = KB_LAYOUT.map(function (row) {
      return '<div class="kb-row">' + row.map(function (k) {
        return '<button class="kb-key ' + (extraClass || '') + '" data-key="' + k + '">' + k + '</button>';
      }).join('') + '</div>';
    }).join('');
    html += '<div class="kb-row">' +
      '<button class="kb-key kb-key--wide ' + (extraClass || '') + '" data-key="__clear">Clear</button>' +
      '<button class="kb-key kb-key--space ' + (extraClass || '') + '" data-key=" ">Space</button>' +
      '<button class="kb-key kb-key--wide kb-key--icon ' + (extraClass || '') + '" data-key="__back" aria-label="Backspace">' +
        '<svg viewBox="0 0 24 24"><path d="M9 5h10a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9l-6-7 6-7z"/><path d="m12 9 6 6M18 9l-6 6"/></svg>' +
      '</button>' +
    '</div>';
    return html;
  }
  function buildKeyboard() { kbRows.innerHTML = keyboardMarkup(); }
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

  /* ------------------------------------------ screen transitions */
  var transitioning = false;

  function resetScreens() {
    gsap.set(home, { clearProps: 'opacity' });
    gsap.set(course, { clearProps: 'opacity' });
    gsap.set(transitionCurtain, { xPercent: 100 });
  }

  function goToCourse(courseId) {
    if (transitioning) return;
    transitioning = true;
    renderCourse(courseId);

    if (prefersReducedMotion()) {
      home.classList.add('is-hidden');
      course.classList.remove('is-hidden');
      transitioning = false;
      resetScreens();
      return;
    }

    gsap.set(course, { opacity: 0 });
    course.classList.remove('is-hidden');
    transitionTitle.textContent = courseId === 'sc' ? 'Senior Course' : 'Junior Course';
    transitionMonogram.textContent = courseId.toUpperCase();
    transitionCurtain.classList.add('transition-curtain--course');
    transitionCurtain.classList.remove('is-hidden');
    gsap.set(transitionCurtain, { xPercent: 100 });
    var tl = gsap.timeline({ onComplete: function () {
      home.classList.add('is-hidden');
      transitionCurtain.classList.add('is-hidden');
      transitionCurtain.classList.remove('transition-curtain--course');
      transitioning = false;
      resetScreens();
    }});
    tl.to(home, { opacity: 0, duration: .65, ease: 'power1.inOut' }, 0)
      .to(transitionCurtain, { xPercent: 0, duration: .58, ease: 'power2.in' }, 0)
      .call(function () {
        home.classList.add('is-hidden');
        gsap.set(course, { opacity: 1 });
      }, null, .58)
      .to(transitionCurtain, { xPercent: -100, duration: .72, ease: 'power2.out' }, 1.03);
  }

  function goHome() {
    if (transitioning) return;
    transitioning = true;
    cancelPageTurn();

    if (prefersReducedMotion()) {
      course.classList.add('is-hidden');
      home.classList.remove('is-hidden');
      transitioning = false;
      resetScreens();
      return;
    }

    resetScreens();
    gsap.set(home, { opacity: 0 });
    home.classList.remove('is-hidden');
    transitionCurtain.classList.remove('is-hidden');
    transitionCurtain.classList.remove('transition-curtain--course');
    gsap.set(transitionCurtain, { xPercent: 100 });

    var tl = gsap.timeline({ onComplete: function () {
      transitioning = false;
      transitionCurtain.classList.add('is-hidden');
      resetScreens();
    }});
    tl.to(course, { opacity: 0, duration: .65, ease: 'power1.inOut' }, 0)
      .to(transitionCurtain, { xPercent: 0, duration: .58, ease: 'power2.in' }, 0)
      .call(function () {
        course.classList.add('is-hidden');
        gsap.set(home, { opacity: 1 });
      }, null, .58)
      .to(transitionCurtain, { xPercent: -100, duration: .72, ease: 'power2.out' }, .58);
  }

  /* ------------------------------------------------------------ events */
  document.getElementById('course-options').addEventListener('click', function (e) {
    var card = e.target.closest('.course-card');
    if (!card) return;
    goToCourse(card.getAttribute('data-course'));
  });

  document.getElementById('course-back').addEventListener('click', goHome);

  courseWall.addEventListener('click', function (e) {
    var clear = e.target.closest('[data-cohort-key="__clear"]');
    var key = e.target.closest('.cohort-kb-key');
    if (clear || key) {
      if (clear || key.getAttribute('data-key') === '__clear') cohortSearchQuery = '';
      else if (key.getAttribute('data-key') === '__back') cohortSearchQuery = cohortSearchQuery.slice(0, -1);
      else if (cohortSearchQuery.length < 40) cohortSearchQuery += key.getAttribute('data-key');
      renderCohortRoster(pageGroups[activePageIndex]);
      return;
    }
    var c = e.target.closest('.name-card, .podium-card[data-person]');
    if (c) openDetail(c.getAttribute('data-person'));
  });
  courseWall.addEventListener('mousedown', function (e) {
    if (e.target.closest('.cohort-kb-key, [data-cohort-key="__clear"]')) e.preventDefault();
  });

  /* --------------------------------------------------------- kiosk exit */
  function closeKiosk() {
    var panel = document.getElementById('exit-panel');
    if (panel) panel.classList.add('is-on');
    document.title = 'KIOSK_EXIT';
    try { window.open('', '_self'); window.close(); } catch (err) { /* ignored */ }
  }
  function cancelExit() {
    var panel = document.getElementById('exit-panel');
    if (panel) panel.classList.remove('is-on');
    document.title = 'SK Aneke Hall of Fame — Alumni';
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
