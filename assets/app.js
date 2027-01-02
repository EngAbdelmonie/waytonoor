/* WayToNoor — client behaviour. No external calls except the local
   statistics file and — only when the owner has activated it in the
   build (ANALYTICS_MEASUREMENT_ID) — the GA4 tag, which the analytics
   block below feeds with category-only events. All progress lives in
   this browser only (localStorage); there are no accounts and no
   server in this phase. */
(function () {
  'use strict';
  var STORE_KEY = 'wtn.progress.v1';
  var dataEl = document.getElementById('page-data');
  var PD = {};
  try { PD = dataEl ? JSON.parse(dataEl.textContent) : {}; } catch (e) { PD = {}; }
  var S = (PD.strings || {});

  /* ---------- internal analytics (GA4) ----------
     wtnTrack is the single door for every event. It is INERT unless the
     gtag.js snippet is present on the page — and the build emits that
     snippet only when the owner has set a Measurement ID, so with
     analytics off this costs one typeof check per call and sends
     nothing anywhere. Event parameters are fixed categories and
     numbers from the site's own structure (doorway slug, unit number,
     score BAND, surah number, reciter id): never personal data, never
     quiz answers, never anything the visitor typed. The statistics
     are internal to the project and never published on the site. */
  window.wtnTrack = function (name, params) {
    try {
      if (typeof window.gtag !== 'function') return;
      var p = {};
      if (params) {
        for (var k in params) {
          if (params[k] !== undefined && params[k] !== null) p[k] = params[k];
        }
      }
      window.gtag('event', name, p);
    } catch (e) {}
  };
  function track(name, params) { window.wtnTrack(name, params); }

  /* ---------- cookie consent: GA4 loads ONLY after explicit Accept ----------
     Owner order 2026-12-17 (security/SEO plan 06/07). No gtag script is
     fetched before consent; Reject is as prominent as Accept; the footer
     "Cookie settings" link reopens the banner to withdraw consent. */
  (function () {
    var GA_ID = 'G-7J2SVC88R6';
    var KEY = 'cookie-consent-analytics';
    var isEn = (document.documentElement.lang || '').indexOf('en') === 0;
    var T = isEn
      ? { msg: 'We use analytics cookies to understand visits to our site and improve it. Do you agree?', ok: 'Accept', no: 'Reject', priv: 'Privacy Policy', href: '/en/privacy.html', settings: 'Cookie settings' }
      : { msg: 'نستخدم كوكيز تحليلية لفهم زيارات موقعنا وتحسينه. توافق؟', ok: 'أوافق', no: 'أرفض', priv: 'سياسة الخصوصية', href: '/privacy.html', settings: 'إعدادات الكوكيز' };
    function loadGA() {
      if (window.__gaLoaded) return; window.__gaLoaded = true;
      window.dataLayer = window.dataLayer || [];
      window.gtag = function () { window.dataLayer.push(arguments); };
      window.gtag('js', new Date());
      window.gtag('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'granted' });
      window.gtag('config', GA_ID, { anonymize_ip: true, allow_ad_personalization_signals: false });
      var s = document.createElement('script');
      s.async = true;
      s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
      document.head.appendChild(s);
    }
    function banner() {
      var old = document.getElementById('cookie-banner'); if (old) old.remove();
      var d = document.createElement('div');
      d.id = 'cookie-banner';
      d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', T.msg);
      d.dir = isEn ? 'ltr' : 'rtl';
      d.style.cssText = 'position:fixed;inset-inline:12px;bottom:12px;z-index:99999;background:#123524;color:#fff;padding:14px 16px;border-radius:14px;box-shadow:0 8px 30px rgba(0,0,0,.35);font:15px/1.6 system-ui,sans-serif;display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between';
      var p = document.createElement('span'); p.textContent = T.msg + ' ';
      var a = document.createElement('a'); a.href = T.href; a.textContent = T.priv; a.style.color = '#ffd54d';
      p.appendChild(a);
      var box = document.createElement('span'); box.style.cssText = 'display:flex;gap:8px';
      [['ok', T.ok], ['no', T.no]].forEach(function (pair) {
        var b = document.createElement('button');
        b.textContent = pair[1];
        b.style.cssText = 'padding:9px 22px;border-radius:10px;border:2px solid #ffd54d;background:' + (pair[0] === 'ok' ? '#ffd54d;color:#123524' : 'transparent;color:#fff') + ';font-weight:700;cursor:pointer;font-size:15px';
        b.onclick = function () {
          try { localStorage.setItem(KEY, pair[0] === 'ok' ? 'granted' : 'denied'); } catch (e) {}
          d.remove();
          if (pair[0] === 'ok') loadGA();
        };
        box.appendChild(b);
      });
      d.appendChild(p); d.appendChild(box);
      document.body.appendChild(d);
    }
    window.openCookieSettings = function () { banner(); return false; };
    var foot = document.querySelector('.legal-links');
    if (foot && !foot.querySelector('[data-cookie-settings]')) {
      foot.appendChild(document.createTextNode(' · '));
      var link = document.createElement('a');
      link.href = '#'; link.textContent = T.settings;
      link.setAttribute('data-cookie-settings', '1');
      link.onclick = function () { return window.openCookieSettings(); };
      foot.appendChild(link);
    }
    var saved = null;
    try { saved = localStorage.getItem(KEY); } catch (e) {}
    if (saved === 'granted') loadGA();
    else if (saved !== 'denied') banner();
  })();


  /* Page identity, derived from the path the same way the reading and
     matching blocks below derive theirs. */
  var PATH = window.location.pathname;
  var mDoor = PATH.match(/\/doorways\/([a-z-]+)\.html$/);
  var mUnit = PATH.match(/\/units\/unit-(\d+)\.html$/);
  var UNIT_NO = mUnit ? parseInt(mUnit[1], 10) : null;

  if (mDoor && mDoor[1] !== 'index') {
    track('doorway_enter', { doorway: mDoor[1] });
    /* The stars doorway is a section inside the SBNR page. */
    if (mDoor[1] === 'sbnr' && window.location.hash === '#stars') {
      track('doorway_enter', { doorway: 'stars' });
    }
  }
  if (/(^|\/)community\.html$/.test(PATH)) track('community_view', {});

  /* Unit start / completion: start = the visitor's first real action
     on the unit (first micro-check or quiz answer, practice confirm);
     complete = the unit quiz fully answered AND the performed-practice
     box confirmed — the unit's own two completion halves. */
  var unitStarted = false;
  function unitStart() {
    if (!UNIT_NO || unitStarted) return;
    try {
      if (sessionStorage.getItem('wtn.ustart.' + UNIT_NO)) { unitStarted = true; return; }
      sessionStorage.setItem('wtn.ustart.' + UNIT_NO, '1');
    } catch (e) {}
    unitStarted = true;
    track('unit_start', { unit: UNIT_NO });
  }
  window.wtnUnitStart = unitStart;
  function scoreBand(pct) {
    return pct >= 90 ? '90-100' : pct >= 75 ? '75-89' : pct >= 50 ? '50-74'
      : pct >= 25 ? '25-49' : '0-24';
  }
  function unitQuizDone(quiz) {
    var a = (store().unitQuiz[quiz.id] || {}).answers || {};
    return Object.keys(a).length >= (quiz.questions || []).length;
  }
  function unitPracticeDone() {
    try {
      var all = JSON.parse(localStorage.getItem('wtn.unitpractice.v1')) || {};
      var suffix = new RegExp('#u' + UNIT_NO + '$');
      for (var k in all) { if (suffix.test(k) && all[k].done) return true; }
    } catch (e) {}
    return false;
  }
  var unitDoneFired = false;
  function unitMaybeComplete() {
    if (!UNIT_NO || unitDoneFired) return;
    var q = (PD.quizzes || []).filter(function (x) { return x.kind === 'unit'; })[0];
    if (q && unitQuizDone(q) && unitPracticeDone()) {
      unitDoneFired = true;
      track('unit_complete', { unit: UNIT_NO });
    }
  }
  window.wtnUnitPracticeChanged = unitMaybeComplete;

  function plainObj(v) { return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; }
  function load() {
    try { return plainObj(JSON.parse(localStorage.getItem(STORE_KEY))); }
    catch (e) { return {}; }
  }
  function save(st) {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(st)); } catch (e) {}
    document.dispatchEvent(new CustomEvent('wtn:progress'));
  }
  function store() { var st = load(); st.lessons = plainObj(st.lessons); st.unitQuiz = plainObj(st.unitQuiz); st.checklist = plainObj(st.checklist); st.deferred3 = plainObj(st.deferred3); if (typeof st.deferred3.note !== 'string') st.deferred3.note = ''; return st; }

  /* ---------- games in main nav (phase-0 fix, 2026-12-10) ----------
     Injected here so one file carries it to every page; the href
     prefix is borrowed from the existing Ask link so depth and
     language stay correct. Sits before Ask a Sheikh. */
  (function () {
    var nav = document.querySelector('.nav-links');
    if (!nav || nav.querySelector('[data-nav-games]')) return;
    var ask = nav.querySelector('a[href$="ask.html"]');
    if (!ask) return;
    var prefix = ask.getAttribute('href').replace(/ask\.html$/, '');
    var isEn = (document.documentElement.lang || '').indexOf('en') === 0;
    var li = document.createElement('li');
    var a = document.createElement('a');
    a.setAttribute('data-nav-games', '1');
    a.href = prefix + 'play.html';
    a.textContent = isEn ? 'Games' : 'الألعاب';
    if (/(^|\/)play\.html$/.test(window.location.pathname)) a.setAttribute('aria-current', 'page');
    li.appendChild(a);
    nav.insertBefore(li, ask.parentNode);
  })();

  /* ---------- five legal documents in footer (owner-approved 2026-12-11) ----------
     Injected here so one file carries it to every page; the href prefix is
     borrowed from the existing Privacy link so depth and language stay
     correct. Arabic text is binding; English pages are summaries. */
  (function () {
    var box = document.querySelector('.legal-links');
    if (!box || box.querySelector('[data-legal-all]')) return;
    var first = box.querySelector('a[href$="privacy.html"]');
    if (!first) return;
    var prefix = first.getAttribute('href').replace(/privacy\.html$/, '');
    var isEn = (document.documentElement.lang || '').indexOf('en') === 0;
    var docs = isEn
      ? [['terms.html', 'Terms of Use'], ['privacy.html', 'Privacy Policy'],
         ['disclaimer.html', 'Content Disclaimer'], ['ip-policy.html', 'Intellectual Property'],
         ['contact-policy.html', 'Messages & Contact']]
      : [['terms.html', 'شروط الاستخدام'], ['privacy.html', 'سياسة الخصوصية'],
         ['disclaimer.html', 'إخلاء مسؤولية المحتوى'], ['ip-policy.html', 'الملكية الفكرية'],
         ['contact-policy.html', 'الرسائل والتواصل']];
    box.textContent = '';
    docs.forEach(function (d, i) {
      if (i) box.appendChild(document.createTextNode(' · '));
      var a = document.createElement('a');
      a.href = prefix + d[0];
      a.textContent = d[1];
      if (i === 0) a.setAttribute('data-legal-all', '1');
      if (new RegExp('(^|\\/)' + d[0].replace('.', '\\.') + '$').test(window.location.pathname)) {
        a.setAttribute('aria-current', 'page');
      }
      box.appendChild(a);
    });
    /* Preserve the static footer links the rebuild above would wipe:
       Thiqa cross-link, source-tagged WhatsApp, cookie settings
       (owner orders 2026-12-17). Added here, after the clear, so each
       appears exactly once; the cookie IIFE's earlier append is the
       fallback for pages where this rebuild does not run. */
    function footLink(href, label, attr, val) {
      box.appendChild(document.createTextNode(' · '));
      var a = document.createElement('a');
      a.href = href; a.textContent = label;
      a.setAttribute(attr, val);
      box.appendChild(a);
      return a;
    }
    var thiqa = footLink('https://thiqaacademy.com/online-quran-classes?utm_source=waytonoor&utm_medium=referral',
      isEn ? "Thiqa Academy \u2014 Qur'an & Arabic" : 'أكاديمية ثقة لتعليم القرآن والعربية',
      'data-thiqa-footer', '1');
    thiqa.target = '_blank'; thiqa.rel = 'noopener';
    var waText = isEn ? 'I came from the WayToNoor website \u2014 Hello, I have a question'
                      : 'أنا جاي من موقع طريق النور \u2014 السلام عليكم، عندي سؤال';
    var wa = footLink('https://wa.me/201156307605?text=' + encodeURIComponent(waText),
      isEn ? 'Message us on WhatsApp' : 'راسلنا على واتساب', 'data-wa', 'footer');
    wa.target = '_blank'; wa.rel = 'noopener';
    var cs = footLink('#', isEn ? 'Cookie settings' : 'إعدادات الكوكيز',
      'data-cookie-settings', '1');
    cs.onclick = function () {
      return window.openCookieSettings ? window.openCookieSettings() : false;
    };
  })();


  /* ---------- Snapchat link in footer (verified @waytonoor, 2026-12-14) ---------- */
  (function () {
    var box = document.querySelector('.legal-links');
    if (!box || box.querySelector('[data-snap]')) return;
    var isEn = (document.documentElement.lang || '').indexOf('en') === 0;
    box.appendChild(document.createTextNode(' · '));
    var a = document.createElement('a');
    a.href = 'https://www.snapchat.com/@waytonoor';
    a.target = '_blank'; a.rel = 'noopener';
    a.setAttribute('data-snap', '1');
    a.textContent = isEn ? 'Snapchat' : 'سناب شات';
    box.appendChild(a);
    box.appendChild(document.createTextNode(' · '));
    var y = document.createElement('a');
    y.href = 'https://www.youtube.com/@WayToNoorOfficial';
    y.target = '_blank'; y.rel = 'noopener';
    y.setAttribute('data-yt', '1');
    y.textContent = isEn ? 'YouTube' : 'يوتيوب';
    box.appendChild(y);
  })();

  /* ---------- mobile nav ---------- */
  var toggle = document.querySelector('.nav-toggle');
  var links = document.querySelector('.nav-links');
  if (toggle && links) {
    toggle.addEventListener('click', function () {
      var open = links.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  /* ---------- journey maths ---------- */
  function lessonState(st, level, lesson) {
    return st.lessons[level + '-' + lesson] || { best: null, attempts: 0, review: false, practice: false, note: '' };
  }
  function levelInfo(n) {
    return (PD.levels || []).filter(function (l) { return l.n === n; })[0] || null;
  }
  function levelComplete(st, n) {
    var info = levelInfo(n); if (!info) return false;
    var sum = 0;
    for (var i = 1; i <= info.lessons; i++) {
      var ls = lessonState(st, n, i);
      if (!ls.practice) return false;
      if (ls.best === null || ls.best === undefined) return false;
      sum += ls.best;
    }
    return (sum / info.lessons) >= 80;
  }
  function levelUnlocked(st, n) {
    if (n <= 1) return true;
    return levelComplete(st, n - 1);
  }
  function levelProgress(st, n) {
    var info = levelInfo(n); if (!info) return { done: 0, total: 0, avg: null };
    var done = 0, sum = 0, scored = 0;
    for (var i = 1; i <= info.lessons; i++) {
      var ls = lessonState(st, n, i);
      if (ls.practice && ls.best !== null && ls.best !== undefined) done++;
      if (ls.best !== null && ls.best !== undefined) { sum += ls.best; scored++; }
    }
    return { done: done, total: info.lessons, avg: scored ? Math.round(sum / info.lessons) : null };
  }

  /* ---------- ladder rendering ---------- */
  /* Analytics: a rung counts as "lit" for the ladder_rung_lit event
     only when it lights DURING this visit — the set of rungs already
     lit when the page loaded is the baseline and fires nothing. */
  var litKnown = null;
  function trackLadder(st) {
    var lit = {};
    (PD.levels || []).forEach(function (info) {
      if (levelComplete(st, info.n)) lit[info.n] = true;
    });
    if (litKnown === null) { litKnown = lit; return; }
    var newly = Object.keys(lit).filter(function (n) { return !litKnown[n]; });
    newly.forEach(function (n) { track('ladder_rung_lit', { level: parseInt(n, 10) }); });
    litKnown = lit;
    if (newly.length && (PD.levels || []).length === 5 &&
        Object.keys(lit).length === 5) {
      track('journey_complete', {});
    }
  }
  function paintLadders() {
    var st = store();
    trackLadder(st);
    document.querySelectorAll('[data-rung]').forEach(function (el) {
      var n = parseInt(el.getAttribute('data-rung'), 10);
      var complete = levelComplete(st, n);
      var unlocked = levelUnlocked(st, n);
      el.classList.toggle('lit', complete);
      el.classList.toggle('open', !complete && unlocked);
      el.classList.toggle('locked', !unlocked);
      var stateEl = el.querySelector('[data-rung-state]');
      if (stateEl) stateEl.textContent = complete ? S.stateLit : (unlocked ? S.stateOpen : S.stateLocked);
      var progEl = el.querySelector('[data-rung-progress]');
      if (progEl) {
        var p = levelProgress(st, n);
        progEl.textContent = p.total ? (S.lessonsDone
          .replace('{done}', p.done).replace('{total}', p.total)
          + (p.avg !== null ? ' · ' + S.avgLabel.replace('{avg}', p.avg) : '')) : '';
      }
    });
    document.querySelectorAll('[data-mini-step]').forEach(function (el) {
      var n = parseInt(el.getAttribute('data-mini-step'), 10);
      el.classList.toggle('lit', levelComplete(st, n));
      el.classList.toggle('open', !levelComplete(st, n) && levelUnlocked(st, n));
    });
    document.querySelectorAll('[data-resume]').forEach(function (a) {
      var target = null;
      (PD.levels || []).forEach(function (info) {
        if (target || !levelUnlocked(st, info.n) || levelComplete(st, info.n)) return;
        for (var i = 1; i <= info.lessons; i++) {
          var ls = lessonState(st, info.n, i);
          if (!ls.practice || ls.best === null || ls.best === undefined) {
            target = info.url + '#lesson-' + i; break;
          }
        }
        if (!target) target = info.url;
      });
      a.setAttribute('href', target || a.getAttribute('href'));
    });
  }

  /* Shuffle display order of quiz options on every render (owner-approved
     2026-12-11): authored correct answers cluster at position 2, so the
     order shown must not be guessable. The input value stays the ORIGINAL
     option index, so scoring and saved answers are unchanged. */
  function shuffledOptionOrder(n) {
    var order = [];
    for (var i = 0; i < n; i++) order.push(i);
    for (var k = order.length - 1; k > 0; k--) {
      var j = Math.floor(Math.random() * (k + 1));
      var t = order[k]; order[k] = order[j]; order[j] = t;
    }
    return order;
  }

  /* ---------- unit quizzes: instant feedback, no grades ---------- */
  function renderUnitQuiz(box, quiz) {
    var st = store();
    var saved = (st.unitQuiz[quiz.id] || {}).answers || {};
    var quizDoneTracked = false;
    box.innerHTML = '';
    var title = document.createElement('h3'); title.textContent = quiz.title || ''; box.appendChild(title);
    quiz.questions.forEach(function (q, qi) {
      var block = document.createElement('div'); block.className = 'q-block';
      var qt = document.createElement('div'); qt.className = 'q-text'; qt.textContent = (qi + 1) + '. ' + q.q; block.appendChild(qt);
      var fb = document.createElement('div'); fb.className = 'feedback';
      shuffledOptionOrder(q.options.length).forEach(function (oi) { var opt = q.options[oi];
        var lab = document.createElement('label'); lab.className = 'opt';
        var inp = document.createElement('input'); inp.type = 'radio'; inp.name = quiz.id + '-q' + qi; inp.value = oi;
        var span = document.createElement('span'); span.textContent = opt;
        lab.appendChild(inp); lab.appendChild(span); block.appendChild(lab);
        if (saved[qi] !== undefined && saved[qi] !== null) {
          inp.disabled = true;
          if (oi === q.correct) lab.classList.add('correct');
          if (oi === saved[qi] && oi !== q.correct) lab.classList.add('wrong');
          if (oi === saved[qi]) inp.checked = true;
        }
        inp.addEventListener('change', function () {
          var st2 = store();
          st2.unitQuiz[quiz.id] = st2.unitQuiz[quiz.id] || { answers: {} };
          st2.unitQuiz[quiz.id].answers[qi] = oi;
          save(st2);
          unitStart();
          if (!quizDoneTracked && unitQuizDone(quiz)) {
            quizDoneTracked = true;
            var ans = st2.unitQuiz[quiz.id].answers;
            var corr = 0;
            quiz.questions.forEach(function (qq, qj) {
              if (ans[qj] === qq.correct) corr++;
            });
            track('quiz_complete', {
              quiz_kind: 'unit', unit: UNIT_NO,
              score_band: scoreBand(Math.round(corr / quiz.questions.length * 100))
            });
            unitMaybeComplete();
          }
          block.querySelectorAll('label.opt').forEach(function (l) {
            var v = parseInt(l.querySelector('input').value, 10);
            l.querySelector('input').disabled = true;
            if (v === q.correct) l.classList.add('correct');
            if (v === oi && oi !== q.correct) l.classList.add('wrong');
          });
          fb.textContent = (oi === q.correct ? '✓ ' : '✗ ') + (q.feedback || '');
          fb.classList.add('show');
        });
      });
      if (saved[qi] !== undefined && saved[qi] !== null) {
        fb.textContent = (saved[qi] === q.correct ? '✓ ' : '✗ ') + (q.feedback || '');
        fb.classList.add('show');
      }
      block.appendChild(fb);
      box.appendChild(block);
    });
  }

  /* ---------- lesson quizzes: attempts, best counts, guided review gate ---------- */
  function renderLessonQuiz(box, quiz) {
    var st = store();
    var key = quiz.level + '-' + quiz.lesson;
    var ls = lessonState(st, quiz.level, quiz.lesson);
    box.innerHTML = '';
    var title = document.createElement('h3'); title.textContent = quiz.title || ''; box.appendChild(title);

    var form = document.createElement('div');
    quiz.questions.forEach(function (q, qi) {
      var block = document.createElement('div'); block.className = 'q-block';
      var qt = document.createElement('div'); qt.className = 'q-text'; qt.textContent = (qi + 1) + '. ' + q.q; block.appendChild(qt);
      shuffledOptionOrder(q.options.length).forEach(function (oi) { var opt = q.options[oi];
        var lab = document.createElement('label'); lab.className = 'opt';
        var inp = document.createElement('input'); inp.type = 'radio'; inp.name = quiz.id + '-q' + qi; inp.value = oi;
        var span = document.createElement('span'); span.textContent = opt;
        lab.appendChild(inp); lab.appendChild(span); block.appendChild(lab);
      });
      var fb = document.createElement('div'); fb.className = 'feedback'; block.appendChild(fb);
      form.appendChild(block);
    });
    box.appendChild(form);

    var scoreLine = document.createElement('div'); scoreLine.className = 'score-line'; box.appendChild(scoreLine);
    var reviewPanel = document.createElement('div'); reviewPanel.className = 'review-panel'; box.appendChild(reviewPanel);
    var btnRow = document.createElement('div');
    var checkBtn = document.createElement('button'); checkBtn.type = 'button'; checkBtn.className = 'btn btn-primary btn-small'; checkBtn.textContent = S.checkAnswers;
    var retryBtn = document.createElement('button'); retryBtn.type = 'button'; retryBtn.className = 'btn btn-sand btn-small'; retryBtn.textContent = S.newAttempt; retryBtn.style.display = 'none';
    btnRow.appendChild(checkBtn); btnRow.appendChild(retryBtn); box.appendChild(btnRow);

    function paintScore() {
      var cur = lessonState(store(), quiz.level, quiz.lesson);
      if (cur.best !== null && cur.best !== undefined) {
        scoreLine.textContent = S.bestScore.replace('{best}', cur.best).replace('{attempts}', cur.attempts);
      } else { scoreLine.textContent = ''; }
    }
    paintScore();
    if (ls.attempts > 0 && ls.review === false && Array.isArray(ls.missed) && ls.missed.length) {
      checkBtn.disabled = true;
      setTimeout(function () { gateRetry(ls.missed.map(function (n) { return { n: n, note: '' }; })); }, 0);
    }

    function gateRetry(missed) {
      /* After a non-perfect attempt, the next attempt opens only after the
         guided-review task is confirmed — the texts' own rule. */
      if (!missed.length) { retryBtn.style.display = ''; retryBtn.disabled = false; return; }
      reviewPanel.innerHTML = '';
      var h = document.createElement('strong'); h.textContent = S.reviewTitle; reviewPanel.appendChild(h);
      var p = document.createElement('p'); p.textContent = S.reviewBody; reviewPanel.appendChild(p);
      var ul = document.createElement('ul');
      missed.forEach(function (m) {
        var li = document.createElement('li');
        li.textContent = S.reviewItem.replace('{n}', m.n) + (m.note ? ' — ' + m.note : '');
        ul.appendChild(li);
      });
      reviewPanel.appendChild(ul);
      var lab = document.createElement('label');
      var cb = document.createElement('input'); cb.type = 'checkbox';
      lab.appendChild(cb); lab.appendChild(document.createTextNode(' ' + S.reviewConfirm));
      reviewPanel.appendChild(lab);
      reviewPanel.classList.add('show');
      retryBtn.style.display = ''; retryBtn.disabled = true;
      cb.addEventListener('change', function () {
        retryBtn.disabled = !cb.checked;
        if (cb.checked) {
          var st2 = store();
          var e = lessonState(st2, quiz.level, quiz.lesson); e.review = true;
          st2.lessons[key] = e; save(st2);
        }
      });
    }

    checkBtn.addEventListener('click', function () {
      var correctCount = 0; var missed = [];
      quiz.questions.forEach(function (q, qi) {
        var sel = box.querySelector('input[name="' + quiz.id + '-q' + qi + '"]:checked');
        var block = form.children[qi];
        var fb = block.querySelector('.feedback');
        var chosen = sel ? parseInt(sel.value, 10) : -1;
        block.querySelectorAll('label.opt').forEach(function (l) {
          var v = parseInt(l.querySelector('input').value, 10);
          l.querySelector('input').disabled = true;
          if (v === q.correct) l.classList.add('correct');
          if (v === chosen && chosen !== q.correct) l.classList.add('wrong');
        });
        if (chosen === q.correct) { correctCount++; }
        else { missed.push({ n: qi + 1, note: q.feedback || '' }); }
        fb.textContent = (chosen === q.correct ? '✓ ' : '✗ ') + (q.feedback || '');
        fb.classList.add('show');
      });
      var pct = Math.round((correctCount / quiz.questions.length) * 100);
      track('quiz_complete', {
        quiz_kind: 'lesson', level: quiz.level, lesson: quiz.lesson,
        score_band: scoreBand(pct)
      });
      var st2 = store();
      var e = lessonState(st2, quiz.level, quiz.lesson);
      e.attempts = (e.attempts || 0) + 1;
      e.best = (e.best === null || e.best === undefined) ? pct : Math.max(e.best, pct);
      e.review = missed.length === 0;
      e.missed = missed.map(function (m) { return m.n; });
      st2.lessons[key] = e; save(st2);
      paintScore();
      checkBtn.style.display = 'none';
      gateRetry(missed);
      paintLadders(); paintCompletion();
    });

    retryBtn.addEventListener('click', function () {
      renderLessonQuiz(box, quiz);
      box.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  }

  /* ---------- practice confirmation ---------- */
  function wirePractice(box) {
    var level = parseInt(box.getAttribute('data-level'), 10);
    var lesson = parseInt(box.getAttribute('data-lesson'), 10);
    var key = level + '-' + lesson;
    var cb = box.querySelector('input[type=checkbox][data-practice]');
    var note = box.querySelector('input[type=text][data-practice-note]');
    var tag = box.querySelector('[data-done-tag]');
    var st = store(); var e = lessonState(st, level, lesson);
    if (cb) cb.checked = !!e.practice;
    if (note) note.value = e.note || '';
    if (tag) tag.style.display = e.practice ? '' : 'none';
    if (cb) cb.addEventListener('change', function () {
      var st2 = store(); var en = lessonState(st2, level, lesson);
      en.practice = cb.checked; st2.lessons[key] = en; save(st2);
      if (tag) tag.style.display = cb.checked ? '' : 'none';
      paintLadders(); paintCompletion();
    });
    if (note) note.addEventListener('change', function () {
      var st2 = store(); var en = lessonState(st2, level, lesson);
      en.note = note.value; st2.lessons[key] = en; save(st2);
    });
  }

  /* ---------- completion panel + checklist + arrival ---------- */
  function paintCompletion() {
    document.querySelectorAll('[data-completion]').forEach(function (panel) {
      var n = parseInt(panel.getAttribute('data-completion'), 10);
      var st = store();
      var info = levelInfo(n); if (!info) return;
      var tbody = panel.querySelector('[data-status-body]');
      if (tbody) {
        tbody.innerHTML = '';
        for (var i = 1; i <= info.lessons; i++) {
          var ls = lessonState(st, n, i);
          var tr = document.createElement('tr');
          var td1 = document.createElement('td'); td1.textContent = S.lessonWord + ' ' + i;
          var td2 = document.createElement('td');
          var sp2 = document.createElement('span');
          var bestNum = (ls.best === null || ls.best === undefined) ? null : Number(ls.best);
          if (bestNum === null || !isFinite(bestNum)) { sp2.className = 'no'; sp2.textContent = S.notYet; }
          else { sp2.className = 'ok'; sp2.textContent = Math.max(0, Math.min(100, Math.round(bestNum))) + '%'; }
          td2.appendChild(sp2);
          var td3 = document.createElement('td');
          var sp3 = document.createElement('span');
          sp3.className = ls.practice ? 'ok' : 'no';
          sp3.textContent = ls.practice ? '✓' : S.notYet;
          td3.appendChild(sp3);
          tr.appendChild(td1); tr.appendChild(td2); tr.appendChild(td3);
          tbody.appendChild(tr);
        }
      }
      var avgEl = panel.querySelector('[data-avg]');
      if (avgEl) {
        var p = levelProgress(st, n);
        avgEl.textContent = (p.avg === null ? S.noScoresYet : S.avgLabel.replace('{avg}', p.avg)) +
          ' · ' + S.lessonsDone.replace('{done}', p.done).replace('{total}', p.total);
      }
      var arrival = panel.querySelector('[data-arrival]');
      if (arrival) arrival.classList.toggle('show', levelComplete(st, n));
      /* checklist */
      var saved = (st.checklist || {})[n] || [];
      panel.querySelectorAll('input[data-check-item]').forEach(function (cb, idx) {
        cb.checked = !!saved[idx];
      });
    });
  }
  document.querySelectorAll('input[data-check-item]').forEach(function (cb) {
    cb.addEventListener('change', function () {
      var panel = cb.closest('[data-completion]');
      var n = panel.getAttribute('data-completion');
      var st = store(); st.checklist[n] = st.checklist[n] || [];
      var idx = parseInt(cb.getAttribute('data-check-item'), 10);
      st.checklist[n][idx] = cb.checked; save(st);
    });
  });

  /* ---------- Item 17 (Option 1): the deferred task of rung 3 ----------
     «Your First Ramadan Experience» is registered in this same store
     (st.deferred3) at the moment rung 3 first lights with the task
     undone — the deferred form never blocks the lighting or the opening
     of rung 4. The seasonal surfacing derives the Hijri month locally
     (Umm al-Qura calendar built into the browser; no server, no
     personal data): Sha'ban shows the preparation banner, Ramadan
     shows the opening banner — on the rung-3 page and the journey
     index, and only for a learner whose task is registered and undone.
     Mechanism (b), as adopted: the calendar alone never opens the
     task; it opens only when the learner taps the self-confirmation
     («Ramadan has begun where I live»), and only then can the task's
     own completion field — the site's existing practice chrome — be
     used. Completing it shows the deferred completion celebration. */
  function hijriMonthNow() {
    var calendars = ['en-u-ca-islamic-umalqura', 'en-u-ca-islamic'];
    for (var c = 0; c < calendars.length; c++) {
      try {
        var parts = new Intl.DateTimeFormat(calendars[c], { month: 'numeric' }).formatToParts(new Date());
        for (var i = 0; i < parts.length; i++) {
          if (parts[i].type === 'month') return parseInt(parts[i].value, 10);
        }
      } catch (e) { /* try the next calendar */ }
    }
    return null;
  }
  function paintDeferred() {
    var st = store();
    var d = st.deferred3;
    if (typeof d.registered !== 'boolean') d.registered = !!d.registered;
    if (typeof d.confirmed !== 'boolean') d.confirmed = !!d.confirmed;
    if (typeof d.done !== 'boolean') d.done = !!d.done;
    if (typeof d.note !== 'string') d.note = d.note || '';
    /* Registration: the moment rung 3 first lights with the task undone. */
    if (!d.registered && !d.done && levelComplete(st, 3)) {
      d.registered = true; st.deferred3 = d; save(st);
      st = store(); d = st.deferred3;
    }
    var month = hijriMonthNow();
    var pending = d.registered && !d.done;
    document.querySelectorAll('[data-deferred-banner]').forEach(function (el) {
      if (pending && month === 8) { el.textContent = S.deferredBannerShaban || ''; el.style.display = ''; }
      else if (pending && month === 9) { el.textContent = S.deferredBannerRamadan || ''; el.style.display = ''; }
      else { el.style.display = 'none'; }
    });
    document.querySelectorAll('[data-deferred-note]').forEach(function (el) {
      el.textContent = pending ? (S.deferredIndexNote || '') : '';
      el.style.display = pending ? '' : 'none';
    });
    document.querySelectorAll('[data-deferred-task]').forEach(function (box) {
      box.style.display = d.registered ? '' : 'none';
      var cw = box.querySelector('[data-deferred-confirm-wrap]');
      if (cw) cw.style.display = (pending && !d.confirmed && month === 9) ? '' : 'none';
      var dw = box.querySelector('[data-deferred-do]');
      if (dw) dw.style.display = (pending && d.confirmed) ? '' : 'none';
      var cb = box.querySelector('input[data-deferred-done]');
      if (cb) cb.checked = !!d.done;
      var tag = box.querySelector('[data-deferred-done-tag]');
      if (tag) tag.style.display = d.done ? '' : 'none';
      var note = box.querySelector('input[data-deferred-note]');
      if (note && document.activeElement !== note) note.value = d.note || '';
      var cel = box.querySelector('[data-deferred-celebration]');
      if (cel) cel.classList.toggle('show', !!d.done);
    });
  }
  document.querySelectorAll('[data-deferred-confirm]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var st = store(); st.deferred3.confirmed = true; save(st);
      paintDeferred();
    });
  });
  document.querySelectorAll('input[data-deferred-done]').forEach(function (cb) {
    cb.addEventListener('change', function () {
      var st = store(); st.deferred3.done = cb.checked; save(st);
      paintDeferred(); paintLadders();
    });
  });
  document.querySelectorAll('input[data-deferred-note]').forEach(function (inp) {
    inp.addEventListener('change', function () {
      var st = store(); st.deferred3.note = inp.value; save(st);
    });
  });
  document.addEventListener('wtn:progress', function () { paintDeferred(); });

  /* ---------- level page locking ---------- */
  document.querySelectorAll('[data-level-page]').forEach(function (main) {
    var n = parseInt(main.getAttribute('data-level-page'), 10);
    var st = store();
    if (!levelUnlocked(st, n)) {
      var fs = main.querySelector('fieldset[data-lessons]');
      if (fs) fs.disabled = true;
      var banner = main.querySelector('[data-lock-banner]');
      if (banner) banner.style.display = '';
    }
  });

  /* ---------- counters: real data only ---------- */
  document.querySelectorAll('[data-counters]').forEach(function (wrap) {
    var url = wrap.getAttribute('data-counters');
    fetch(url).then(function (r) { return r.json(); }).then(function (stats) {
      var shown = 0;
      wrap.querySelectorAll('[data-counter-key]').forEach(function (card) {
        var key = card.getAttribute('data-counter-key');
        var v = stats ? stats[key] : null;
        if (typeof v === 'number') {
          card.querySelector('.value').textContent = v.toLocaleString(PD.lang === 'ar' ? 'ar-EG' : 'en-US');
          shown++;
        } else { card.style.display = 'none'; }
      });
      var note = wrap.querySelector('[data-counters-note]');
      if (note) note.style.display = shown ? 'none' : '';
      var grid = wrap.querySelector('.counters');
      if (grid) grid.style.display = shown ? '' : 'none';
    }).catch(function () { /* file unreadable: keep the transparency note visible */ });
  });

  /* ---------- ask-a-human: question form (form-to-email endpoint) ---------- */
  var W3F_KEY = '4b1c8e4f-fbc1-4531-9e84-37c950315073';
  var timeoutMsg = (document.documentElement.lang || '').indexOf('en') === 0 ? 'The request timed out after 15 seconds. Please check your connection and try again.' : 'انتهت مهلة الطلب بعد 15 ثانية. تحقق من اتصالك وحاول مرة أخرى.'; var fetchTimedOut = false; function fetchWithTimeout(url, options) { if (typeof AbortController === 'undefined') return fetch(url, options); var controller = new AbortController(); fetchTimedOut = false; var timer = setTimeout(function () { fetchTimedOut = true; controller.abort(); }, 15000); options.signal = controller.signal; return fetch(url, options).then(function (r) { clearTimeout(timer); return r; }, function (err) { clearTimeout(timer); throw err; }); } var askForm = document.querySelector('[data-ask-form]');
  if (askForm) {
    var askStatus = askForm.querySelector('[data-ask-status]');
    var askBtn = askForm.querySelector('button[type="submit"]');
    function showAskStatus(msg, isError) {
      if (!askStatus) return;
      askStatus.textContent = msg;
      askStatus.style.display = '';
      askStatus.classList.toggle('error', !!isError);
    }
    askForm.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var endpoint = askForm.getAttribute('data-endpoint') || '';
      var emailEl = askForm.querySelector('[name="email"]');
      var qEl = askForm.querySelector('[name="question"]');
      var email = (emailEl.value || '').trim();
      var question = (qEl.value || '').trim();
      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !question) {
        showAskStatus(S.askInvalid, true);
        return;
      }
      if (endpoint.indexOf('OWNER_INBOX_PENDING') !== -1) {
        /* Interim state: reception is not connected yet — never fake a send. */
        showAskStatus(S.askPending, true);
        return;
      }
      var payload = {
        name: (askForm.querySelector('[name="name"]').value || '').trim(),
        email: email,
        topic: askForm.querySelector('[name="topic"]').value,
        question: question,
        access_key: W3F_KEY,
        subject: PD.lang === 'ar' ? 'WayToNoor — new question / سؤال جديد' : 'WayToNoor — new question',
        from_name: 'WayToNoor Ask Form'
      };
      /* Analytics carries the topic's fixed CODE only (data-code on the
         option) — never the label, the email or the question text. */
      var topicSel = askForm.querySelector('[name="topic"]');
      var topicOpt = topicSel ? topicSel.options[topicSel.selectedIndex] : null;
      var topicCode = (topicOpt && topicOpt.getAttribute('data-code')) || 'general';
      askBtn.disabled = true;
      showAskStatus(S.askSending, false);
      fetchWithTimeout(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(payload)
      }).then(function (r) {
        return r.json().catch(function () { return null; }).then(function (data) {
          if (!r.ok || !data || data.success !== true) throw new Error('send failed');
        });
      }).then(function () {
        askForm.reset();
        showAskStatus(S.askSent, false);
        track('ask_submit', { topic: topicCode });
      }).catch(function () {
        showAskStatus(fetchTimedOut ? timeoutMsg : S.askError, true);
      }).then(function () { askBtn.disabled = false; });
    });
  }
  var gradForm = document.querySelector('[data-graduate-form]');
  if (gradForm) gradForm.addEventListener('submit', function (ev) {
    ev.preventDefault();
    var done = document.querySelector('[data-graduate-done]');
    var status = gradForm.querySelector('[data-graduate-status]');
    var btn = gradForm.querySelector('button[type="submit"]');
    function showGrad(msg, isError) {
      if (!status) return;
      status.textContent = msg;
      status.style.display = '';
      status.classList.toggle('error', !!isError);
    }
    var endpoint = gradForm.getAttribute('data-endpoint') || '';
    var gEmail = (gradForm.querySelector('[name="email"]').value || '').trim();
    var gName = (gradForm.querySelector('[name="name"]').value || '').trim();
    if (!gName || !gEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(gEmail) || !gradForm.querySelector('[name="language"]').value || !gradForm.querySelector('[name="gender"]').value) {
      showGrad(S.gradInvalid || S.askInvalid, true);
      return;
    }
    if (endpoint.indexOf('OWNER_INBOX_PENDING') !== -1) {
      showGrad(S.askPending, true);
      return;
    }
    var payload = {
      name: gName,
      email: gEmail,
      language: gradForm.querySelector('[name="language"]').value,
      timezone: (gradForm.querySelector('[name="timezone"]').value || '').trim(),
      gender: gradForm.querySelector('[name="gender"]').value,
      access_key: W3F_KEY,
      subject: PD.lang === 'ar' ? 'WayToNoor — companion request / طلب رفيق' : 'WayToNoor — companion request',
      from_name: 'WayToNoor Companion Form'
    };
    if (btn) btn.disabled = true;
    showGrad(S.gradSending || S.askSending, false);
    fetchWithTimeout(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify(payload)
    }).then(function (r) {
      return r.json().catch(function () { return null; }).then(function (data) {
        if (!r.ok || !data || data.success !== true) throw new Error('send failed');
      });
    }).then(function () {
      if (status) status.style.display = 'none';
      if (done) done.style.display = '';
      gradForm.querySelectorAll('input,select,textarea,button').forEach(function (el) { el.disabled = true; });
      track('companion_request', {});
    }).catch(function () {
      showGrad(fetchTimedOut ? timeoutMsg : (S.gradError || S.askError), true);
    }).then(function () { if (btn && !done) btn.disabled = false; if (btn && done && done.style.display !== 'none') btn.disabled = true; else if (btn) btn.disabled = false; });
  });

  /* ---------- Thiqa handover clicks (analytics) ---------- */
  document.querySelectorAll('a[href^="https://thiqaacademy.com"]').forEach(function (a) {
    a.addEventListener('click', function () {
      var placement = 'other';
      if (a.closest('[data-ladder-top]')) placement = 'ladder_top';
      else if (a.closest('[data-arrival]')) placement = 'graduation';
      else if (PATH.indexOf('mushaf') !== -1) placement = 'mushaf_index';
      else if (PATH.indexOf('level-5') !== -1) placement = 'graduation';
      else if (/^\/(en\/)?index\.html$/.test(PATH) || PATH === '/' || PATH === '/en/') placement = 'parents';
      track('handover_click', { placement: placement });
    });
  });

  /* ---------- progress export / import (the visitor's own data, on this device) ---------- */
  (function () {
    var box = document.querySelector('[data-progress-tools]');
    if (!box) return;
    var status = box.querySelector('[data-progress-tools-status]');
    function show(msg, isError) {
      if (!status) return;
      status.textContent = msg;
      status.style.display = '';
      status.classList.toggle('error', !!isError);
    }
    function collect() {
      var out = {};
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (k && (k.indexOf('wtn.') === 0 || k === 'wtn_reciter')) out[k] = localStorage.getItem(k);
      }
      return out;
    }
    var expBtn = box.querySelector('[data-progress-export]');
    if (expBtn) expBtn.addEventListener('click', function () {
      var data = collect();
      if (!Object.keys(data).length) { show(S.progressEmpty || 'No progress yet.', true); return; }
      var blob = new Blob([JSON.stringify({ app: 'waytonoor', version: 1, exportedAt: new Date().toISOString(), data: data }, null, 2)], { type: 'application/json' });
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'waytonoor-progress.json';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
      show(S.progressExported || 'Downloaded.', false);
    });
    var eraseBtn = document.createElement('button');
    eraseBtn.type = 'button'; eraseBtn.className = 'btn btn-sand btn-small';
    eraseBtn.textContent = (PD.lang === 'en') ? 'Erase my data from this device' : 'امسح بياناتي من هذا الجهاز';
    eraseBtn.addEventListener('click', function () {
      var keys = [];
      for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (k && (k.indexOf('wtn.') === 0 || k === 'wtn_reciter' || k.indexOf('wtn_') === 0)) keys.push(k); }
      keys.forEach(function (k) { localStorage.removeItem(k); });
      show((PD.lang === 'en') ? 'Your data was erased from this device.' : 'اتمسحت بياناتك من هذا الجهاز.', false);
      setTimeout(function () { location.reload(); }, 900);
    });
    box.appendChild(eraseBtn);
    var fileInput = box.querySelector('[data-progress-file]');
    var impBtn = box.querySelector('[data-progress-import]');
    if (impBtn && fileInput) impBtn.addEventListener('click', function () { fileInput.click(); });
    if (fileInput) fileInput.addEventListener('change', function () {
      var f = fileInput.files && fileInput.files[0];
      if (!f) return;
      var reader = new FileReader();
      reader.onload = function () {
        try {
          var parsed = JSON.parse(String(reader.result || ''));
          var data = parsed && parsed.data;
          if (!data || typeof data !== 'object') throw new Error('bad file');
          var keys = Object.keys(data).filter(function (k) { return (k.indexOf('wtn.') === 0 || k === 'wtn_reciter') && typeof data[k] === 'string'; });
          if (!keys.length) throw new Error('no keys');
          var snapshot = {};
          keys.forEach(function (k) { snapshot[k] = localStorage.getItem(k); });
          try {
          keys.forEach(function (k) {
            var v = data[k];
            if (k === 'wtn.progress.v1') {
              var st = JSON.parse(v);
              if (!st || typeof st !== 'object') throw new Error('bad progress');
              var lessons = {};
              Object.keys(st.lessons || {}).forEach(function (lk) {
                var e = (st.lessons || {})[lk] || {};
                var b = (e.best === null || e.best === undefined) ? null : Number(e.best);
                lessons[lk] = {
                  best: (b === null || !isFinite(b)) ? null : Math.max(0, Math.min(100, Math.round(b))),
                  attempts: Math.max(0, Math.min(100000, Math.floor(Number(e.attempts) || 0))),
                  review: !!e.review, practice: !!e.practice,
                  note: typeof e.note === 'string' ? e.note : ''
                };
              });
              st.lessons = lessons;
              var uq = {};
              Object.keys(st.unitQuiz || {}).forEach(function (qk) {
                var ans = ((st.unitQuiz || {})[qk] || {}).answers || {};
                var clean = {};
                Object.keys(ans).forEach(function (ai) {
                  var av = Number(ans[ai]);
                  if (isFinite(av)) clean[ai] = Math.max(0, Math.min(100, Math.floor(av)));
                });
                uq[qk] = { answers: clean };
              });
              st.unitQuiz = uq;
              var cl = {};
              Object.keys(st.checklist || {}).forEach(function (ck) {
                cl[ck] = Array.isArray(st.checklist[ck]) ? st.checklist[ck].map(function (x) { return !!x; }) : [];
              });
              st.checklist = cl;
              var d3 = st.deferred3 || {};
              st.deferred3 = { registered: !!d3.registered, confirmed: !!d3.confirmed, done: !!d3.done, note: typeof d3.note === 'string' ? d3.note : '' };
              v = JSON.stringify(st);
            }
            localStorage.setItem(k, v);
          });
          } catch (err) {
            keys.forEach(function (k) { if (snapshot[k] === null) localStorage.removeItem(k); else localStorage.setItem(k, snapshot[k]); });
            throw err;
          }
          show(S.progressImported || 'Imported.', false);
          setTimeout(function () { location.reload(); }, 900);
        } catch (e) {
          show(S.progressImportError || 'Invalid file.', true);
        }
      };
      reader.readAsText(f);
    });
  })();

  /* ---------- contact channels: WhatsApp float + live chat (owner order 2026-12-07) ---------- */
  (function () {
    var lang = (PD.lang || 'ar');
    if (!document.querySelector('.wtn-wa-float')) {
      var waText = lang === 'ar'
        ? 'أنا جاي من موقع طريق النور — السلام عليكم، عندي سؤال'
        : 'I came from the WayToNoor website — Hello, I have a question';
      var a = document.createElement('a');
      a.className = 'wtn-wa-float';
      a.href = 'https://wa.me/201156307605?text=' + encodeURIComponent(waText);
      a.target = '_blank'; a.rel = 'noopener';
      a.setAttribute('aria-label', lang === 'ar' ? 'تحدث معنا على واتساب' : 'Chat with us on WhatsApp');
      a.innerHTML = '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 3C9.4 3 4 8.4 4 15c0 2.4.7 4.6 2 6.5L4 29l7.7-2c1.3.7 2.8 1 4.3 1 6.6 0 12-5.4 12-12S22.6 3 16 3zm0 21.8c-1.4 0-2.7-.4-3.9-1.1l-.3-.2-2.9 1.1 1.2-2.8-.2-.3a8.8 8.8 0 1 1 6.1 3.3zm4.9-6.5c-.3-.1-1.6-.8-1.8-.9-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a10.7 10.7 0 0 1-5.2-4.6c-.4-.7.4-.6 1.1-2 .1-.2 0-.4 0-.5l-.9-2.1c-.2-.5-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.5s1.1 2.9 1.2 3.1c.1.2 2.1 3.3 5.2 4.6.7.3 1.3.5 1.7.6.7.2 1.4.2 1.9.1.6-.1 1.6-.7 1.9-1.3.2-.6.2-1.1.2-1.3-.1-.1-.2-.2-.5-.3z"/></svg>';
      document.body.appendChild(a);
      a.addEventListener('click', function () { track('whatsapp_click', {}); });
    }
    /* tawk.to live chat — loads only when the owner property id is set below */
    var TAWK_PROPERTY_ID = 'TAWK_PENDING';
    if (TAWK_PROPERTY_ID && TAWK_PROPERTY_ID !== 'TAWK_PENDING') {
      window.Tawk_API = window.Tawk_API || {};
      window.Tawk_LoadStart = new Date();
      var s = document.createElement('script');
      s.async = true;
      s.src = 'https://embed.tawk.to/' + TAWK_PROPERTY_ID + '/default';
      s.charset = 'UTF-8';
      s.setAttribute('crossorigin', '*');
      document.head.appendChild(s);
    }
  })();

  /* ---------- service worker (registered here so every page is covered) ---------- */
  if ('serviceWorker' in navigator) {
    try {
      var appScript = document.querySelector('script[src$="assets/app.js"]');
      if (appScript) {
        var swUrl = new URL('../sw.js', appScript.src).href;
        window.addEventListener('load', function () { navigator.serviceWorker.register(swUrl).catch(function () {}); });
      }
    } catch (e) {}
  }

  /* ---------- wire everything ---------- */
  (PD.quizzes || []).forEach(function (quiz) {
    var box = document.querySelector('[data-quiz="' + quiz.id + '"]');
    if (!box) return;
    if (quiz.kind === 'unit') renderUnitQuiz(box, quiz); else renderLessonQuiz(box, quiz);
  });
  document.querySelectorAll('[data-practice-box]').forEach(wirePractice);
  paintLadders();
  paintCompletion();
  paintDeferred();
  document.addEventListener('wtn:progress', function () { paintLadders(); });

  /* ---------- round-2 structural: TOC, back-to-top, table wrapper ---------- */
  var IS_AR = (PD.lang === 'ar') || document.documentElement.lang === 'ar';
  /* Labels reuse words already in the site's own copy: «المحتوى» appears in the
     Arabic pages; the back-to-top control is a symbol with the page's own
     "top" wording avoided — aria-label uses the brand-free functional pair. */
  var TOC_LABEL = IS_AR ? 'المحتوى' : 'Contents';
  var TOP_LABEL = IS_AR ? 'العودة إلى الأعلى' : 'Back to top';

  /* Wide tables: wrap each in a horizontally scrolling box. Runs before the
     completion paint below re-renders status tables (their <table> element
     itself is static markup, so wrapping survives row repaints). */
  document.querySelectorAll('table').forEach(function (tbl) {
    if (tbl.parentElement && tbl.parentElement.classList.contains('table-scroll')) return;
    var wrap = document.createElement('div');
    wrap.className = 'table-scroll';
    tbl.parentElement.insertBefore(wrap, tbl);
    wrap.appendChild(tbl);
  });
  paintCompletion();

  /* In-page contents for long article pages (>= 4 section headings). */
  var article = document.querySelector('article.article') || document.querySelector('.article');
  if (article) {
    var headings = [];
    article.querySelectorAll('h2, h3').forEach(function (h) {
      if (h.closest('[data-quiz], .quiz, .toc')) return;
      headings.push(h);
    });
    if (headings.length >= 4) {
      var usedIds = {};
      document.querySelectorAll('[id]').forEach(function (el) { usedIds[el.id] = true; });
      function slugFor(text, i) {
        var s = (text || '').trim().replace(/\s+/g, '-').replace(/[^\p{L}\p{N}-]+/gu, '').replace(/^-+|-+$/g, '');
        if (!s) s = 'section';
        s = 'toc-' + s;
        if (usedIds[s]) s = s + '-' + (i + 1);
        usedIds[s] = true;
        return s;
      }
      var nav = document.createElement('nav');
      nav.className = 'toc';
      nav.setAttribute('aria-label', TOC_LABEL);
      var toggleBtn = document.createElement('button');
      toggleBtn.type = 'button';
      toggleBtn.className = 'toc-toggle';
      toggleBtn.setAttribute('aria-expanded', 'false');
      var titleSpan = document.createElement('span');
      titleSpan.className = 'toc-title';
      titleSpan.textContent = TOC_LABEL;
      var chev = document.createElement('span');
      chev.setAttribute('aria-hidden', 'true');
      chev.textContent = '▾';
      toggleBtn.appendChild(titleSpan);
      toggleBtn.appendChild(chev);
      var body = document.createElement('div');
      body.className = 'toc-body';
      var deskTitle = document.createElement('div');
      deskTitle.className = 'toc-title';
      deskTitle.textContent = TOC_LABEL;
      body.appendChild(deskTitle);
      var list = document.createElement('ul');
      list.className = 'toc-list';
      var currentSub = null;
      headings.forEach(function (h, i) {
        if (!h.id) h.id = slugFor(h.textContent, i);
        var li = document.createElement('li');
        var a = document.createElement('a');
        a.href = '#' + h.id;
        a.textContent = h.textContent;
        li.appendChild(a);
        if (h.tagName === 'H3') {
          if (!currentSub) {
            currentSub = document.createElement('ul');
            currentSub.className = 'toc-list toc-sub';
            list.appendChild(currentSub);
          }
          currentSub.appendChild(li);
        } else {
          currentSub = null;
          list.appendChild(li);
        }
      });
      body.appendChild(list);
      nav.appendChild(toggleBtn);
      nav.appendChild(body);
      toggleBtn.addEventListener('click', function () {
        var open = nav.classList.toggle('open');
        toggleBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
        chev.textContent = open ? '▴' : '▾';
      });
      /* Insert after the page header area: the h1, plus a lead blockquote
         when one directly follows it (the EN units' intro block). */
      var anchor = article.querySelector('h1') || article.firstElementChild;
      var insertAfter = anchor;
      if (anchor) {
        var sib = anchor.nextElementSibling;
        if (sib && sib.tagName === 'BLOCKQUOTE') insertAfter = sib;
        if (insertAfter && insertAfter.parentNode) insertAfter.parentNode.insertBefore(nav, insertAfter.nextSibling);
      }
    }
  }

  /* Back-to-top: appears after ~600px of scroll, inline-end side. */
  var topBtn = document.createElement('button');
  topBtn.type = 'button';
  topBtn.className = 'back-to-top';
  topBtn.setAttribute('aria-label', TOP_LABEL);
  topBtn.setAttribute('title', TOP_LABEL);
  topBtn.textContent = '↑';
  document.body.appendChild(topBtn);
  var ticking = false;
  function paintTopBtn() {
    topBtn.classList.toggle('show', window.scrollY > 600);
    ticking = false;
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; window.requestAnimationFrame(paintTopBtn); }
  }, { passive: true });
  paintTopBtn();
  topBtn.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
})();

/* WayToNoor — Thiqa handover, ladder-top reveal (integration round).
   The journey index carries the graduation handover card inside
   [data-ladder-top], hidden until every rung is lit. This block is
   self-contained: it reads the same stored progress ('wtn.progress.v1')
   and the same page-data lesson counts, and applies the site's own
   completion maths (every lesson practised, best scores averaging
   at least 80) — the same rule paintLadders uses for the rungs. */
(function () {
  'use strict';
  var box = document.querySelector('[data-ladder-top]');
  if (!box) return;
  var dataEl = document.getElementById('page-data');
  var PD = {};
  try { PD = dataEl ? JSON.parse(dataEl.textContent) : {}; } catch (e) { PD = {}; }
  function levelComplete(st, info) {
    if (!info) return false;
    var sum = 0;
    for (var i = 1; i <= info.lessons; i++) {
      var ls = (st.lessons || {})[info.n + '-' + i] || {};
      if (!ls.practice) return false;
      if (ls.best === null || ls.best === undefined) return false;
      sum += ls.best;
    }
    return (sum / info.lessons) >= 80;
  }
  function check() {
    var st = {};
    try { st = JSON.parse(localStorage.getItem('wtn.progress.v1')) || {}; } catch (e) { st = {}; }
    var levels = PD.levels || [];
    var all = levels.length === 5 && levels.every(function (info) { return levelComplete(st, info); });
    box.style.display = all ? '' : 'none';
  }
  document.addEventListener('wtn:progress', check);
  window.addEventListener('storage', check);
  check();
})();
/* WayToNoor — Mushaf reader player (staging).
   Mirrors the Thiqa platform's mushaf behaviour (lib/quran.js +
   MushafReader.js): per-ayah audio streamed from the Islamic Network
   CDN, keyed by the ayah's GLOBAL number (1..6236); four real recorded
   murattal recitations, Alafasy the default; a failed file on another
   reciter falls back once to Alafasy for that ayah; the reciter choice
   persists in localStorage. Audio is streamed by the visitor's browser
   at play time — never downloaded, hosted or proxied by the site.
   Recitation is a real human recording only; nothing is synthesised
   and no music ever plays under it.

   The reader page renders its ayahs at build time (each .ayah carries
   data-n and data-g); this script only drives playback + highlighting.
   Deliberate difference from Thiqa: repeat defaults to x1 (WayToNoor
   is a reading/listening site for new Muslims, not a memorisation
   tool); the x3/x5/x10 control is present, as on Thiqa. */
(function () {
  "use strict";

  var RECITERS = [
    { id: "alafasy",    edition: "ar.alafasy",           bitrate: 128, name_ar: "مشاري راشد العفاسي",  name_en: "Mishary Rashid Alafasy" },
    { id: "minshawi",   edition: "ar.minshawi",          bitrate: 128, name_ar: "محمد صديق المنشاوي",  name_en: "Mohamed Siddiq El-Minshawi" },
    { id: "husary",     edition: "ar.husary",            bitrate: 128, name_ar: "محمود خليل الحصري",   name_en: "Mahmoud Khalil Al-Husary" },
    { id: "abdulbasit", edition: "ar.abdulbasitmurattal", bitrate: 64, name_ar: "عبد الباسط عبد الصمد", name_en: "Abdul Basit Abdul Samad" }
  ];
  var STORAGE_KEY = "wtn_reciter";
  var FALLBACK = RECITERS[0];

  function urlFor(reciter, g) {
    return "https://cdn.islamic.network/quran/audio/" + reciter.bitrate + "/" + reciter.edition + "/" + g + ".mp3";
  }

  /* ---------------- reader pages ---------------- */
  var root = document.querySelector(".mushaf-reader");
  if (root) {
    var lang = root.getAttribute("data-lang") || "ar";
    var ayahs = Array.prototype.slice.call(root.querySelectorAll(".ayah"));
    var audio = root.querySelector(".mp-audio");
    var btnToggle = root.querySelector('[data-action="toggle"]');
    var btnStop = root.querySelector('[data-action="stop"]');
    var btnPrev = root.querySelector('[data-action="prev"]');
    var btnNext = root.querySelector('[data-action="next"]');
    var selRepeat = root.querySelector(".mp-repeat");
    var selReciter = root.querySelector(".mp-reciter");
    var nowLine = root.querySelector(".mp-now");
    var creditName = root.querySelector(".mp-reciter-name");
    var errLine = root.querySelector(".mp-error");
    var enToggle = root.querySelector(".mp-en-toggle input");

    var state = { idx: -1, playing: false, repeatLeft: 0, fellBack: false };
    /* Analytics session flag: set by stopAll, cleared by playIdx — so
       play-after-STOP counts as a new listening start (one more
       mushaf_play) while pause/resume stays the same session. */
    var stopped = false;
    var reciter = FALLBACK;
    try {
      var saved = window.localStorage.getItem(STORAGE_KEY);
      for (var i = 0; i < RECITERS.length; i++) if (RECITERS[i].id === saved) reciter = RECITERS[i];
    } catch (e) { /* storage unavailable — default stays */ }
    if (selReciter) {
      selReciter.value = reciter.id;
      updateCredit();
      selReciter.addEventListener("change", function () {
        stopAll();
        for (var j = 0; j < RECITERS.length; j++) if (RECITERS[j].id === selReciter.value) reciter = RECITERS[j];
        try { window.localStorage.setItem(STORAGE_KEY, reciter.id); } catch (e) {}
        updateCredit();
      });
    }
    function updateCredit() {
      if (creditName) creditName.textContent = lang === "ar" ? reciter.name_ar : reciter.name_en;
    }
    function repeatTimes() { return selRepeat ? parseInt(selRepeat.value, 10) || 1 : 1; }

    function setHighlight() {
      ayahs.forEach(function (el, i) { el.classList.toggle("playing", i === state.idx && state.playing); });
      if (state.idx >= 0 && ayahs[state.idx]) {
        var el = ayahs[state.idx];
        if (nowLine) {
          nowLine.textContent = (lang === "ar" ? "الآية " : "Ayah ") + el.getAttribute("data-n");
        }
        var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        el.scrollIntoView({ block: "center", behavior: reduce ? "auto" : "smooth" });
      } else if (nowLine) {
        nowLine.textContent = "";
      }
    }

    function playIdx(idx, times) {
      if (idx < 0 || idx >= ayahs.length) { stopAll(); return; }
      var wasPlaying = state.playing;
      state.idx = idx;
      state.repeatLeft = times || repeatTimes();
      state.fellBack = false;
      state.playing = true;
      /* Analytics: one mushaf_play per listening START (a fresh press
         of play / an ayah tap from silence) — the auto-advance between
         ayahs keeps state.playing true and fires nothing. Categories
         only: surah number, reciter id, repeat setting. */
      if (!wasPlaying && window.wtnTrack) {
        window.wtnTrack('mushaf_play', {
          surah: parseInt(root.getAttribute("data-surah"), 10) || null,
          reciter: reciter.id,
          repeat: state.repeatLeft
        });
      }
      stopped = false;
      if (errLine) errLine.textContent = "";
      audio.src = urlFor(reciter, ayahs[idx].getAttribute("data-g"));
      var p = audio.play();
      if (p && p.catch) p.catch(handleError);
      setHighlight();
      syncToggleLabel();
    }

    function handleError() {
      if (!state.fellBack && reciter.id !== FALLBACK.id && state.idx >= 0) {
        state.fellBack = true;
        audio.src = urlFor(FALLBACK, ayahs[state.idx].getAttribute("data-g"));
        var p = audio.play();
        if (p && p.catch) p.catch(showError);
        return;
      }
      showError();
    }
    function showError() {
      state.playing = false;
      if (errLine) {
        errLine.textContent = lang === "ar"
          ? "تعذّر تشغيل التلاوة — تحقّق من اتصالك ثم حاول مرة أخرى."
          : "The recitation could not be played — check your connection and try again.";
      }
      setHighlight(); syncToggleLabel();
    }

    function stopAll() {
      audio.pause();
      state.playing = false;
      state.repeatLeft = 0;
      stopped = true;
      setHighlight(); syncToggleLabel();
    }
    function syncToggleLabel() {
      if (!btnToggle) return;
      var playing = state.playing && !audio.paused;
      btnToggle.textContent = playing
        ? (lang === "ar" ? "⏸ إيقاف مؤقت" : "⏸ Pause")
        : (lang === "ar" ? "▶ تشغيل السورة" : "▶ Play the surah");
    }

    if (audio) {
      audio.addEventListener("ended", function () {
        if (state.repeatLeft > 1) {
          state.repeatLeft -= 1;
          audio.currentTime = 0;
          var p = audio.play(); if (p && p.catch) p.catch(handleError);
          return;
        }
        if (state.idx + 1 < ayahs.length) playIdx(state.idx + 1, repeatTimes());
        else stopAll();
      });
      audio.addEventListener("error", function () { if (state.playing) handleError(); });
      audio.addEventListener("pause", syncToggleLabel);
      audio.addEventListener("play", syncToggleLabel);
    }
    if (btnToggle) btnToggle.addEventListener("click", function () {
      if (state.playing && !audio.paused) { audio.pause(); return; }
      if (state.idx >= 0 && audio.src) {
        var p = audio.play(); if (p && p.catch) p.catch(handleError);
        state.playing = true; setHighlight();
        /* Play pressed after a STOP (not a pause): a new listening
           start — one mushaf_play, same categories as in playIdx. */
        if (stopped && window.wtnTrack) {
          window.wtnTrack('mushaf_play', {
            surah: parseInt(root.getAttribute("data-surah"), 10) || null,
            reciter: reciter.id,
            repeat: repeatTimes()
          });
        }
        stopped = false;
        return;
      }
      playIdx(0, repeatTimes());
    });
    if (btnStop) btnStop.addEventListener("click", stopAll);
    if (btnPrev) btnPrev.addEventListener("click", function () { playIdx(Math.max(0, (state.idx < 0 ? 0 : state.idx - 1)), repeatTimes()); });
    if (btnNext) btnNext.addEventListener("click", function () { playIdx(Math.min(ayahs.length - 1, state.idx + 1), repeatTimes()); });
    ayahs.forEach(function (el, i) {
      el.addEventListener("click", function (ev) {
        if (ev.target.closest && ev.target.closest("a,button,select,input,label")) return;
        playIdx(i, repeatTimes());
      });
      var b = el.querySelector(".ayah-play");
      if (b) b.addEventListener("click", function () { playIdx(i, repeatTimes()); });
    });
    if (enToggle) enToggle.addEventListener("change", function () {
      root.classList.toggle("hide-en", !enToggle.checked);
    });
  }

  /* ---------------- index page: live search ----------------
     Arabic-normalised both ways (2027-01-02 owner order): ة/ه,
     إأآ/ا, ى/ي, ؤ/و, ئ/ي, diacritics and tatweel dropped, Eastern
     digits ٠-٩ / ۰-۹ read as 0-9, apostrophes/hyphens ignored, so
     «الفاتحه» «ال عمران» «الاسراء» «الانبياء» «٢» all find their
     surah. A digits-only query matches the surah number exactly. */
  var search = document.querySelector(".mushaf-search input");
  if (search) {
    var rows = Array.prototype.slice.call(document.querySelectorAll(".surah-row"));
    var empty = document.querySelector(".surah-empty");
    var norm = function (t) {
      return (t || "").toLowerCase()
        .replace(/[\u064B-\u0652\u0670\u0640]/g, "")
        .replace(/[إأآٱ]/g, "ا")
        .replace(/ة/g, "ه")
        .replace(/ى/g, "ي")
        .replace(/ؤ/g, "و")
        .replace(/ئ/g, "ي")
        .replace(/[٠-٩]/g, function (d) { return "٠١٢٣٤٥٦٧٨٩".indexOf(d); })
        .replace(/[۰-۹]/g, function (d) { return "۰۱۲۳۴۵۶۷۸۹".indexOf(d); })
        .replace(/['’`\-]/g, " ")
        .replace(/\s+/g, " ")
        .trim();
    };
    var hays = rows.map(function (row) {
      return norm((row.getAttribute("data-search") || "") + " " + (row.textContent || ""));
    });
    search.addEventListener("input", function () {
      var q = norm(search.value);
      var shown = 0;
      rows.forEach(function (row, i) {
        var hay = hays[i];
        var hit;
        if (!q) hit = true;
        else if (/^\d+$/.test(q)) hit = hay.split(" ")[0] === q;
        else hit = q.split(" ").every(function (tok) {
          return hay.indexOf(tok) !== -1;
        });
        row.style.display = hit ? "" : "none";
        if (hit) shown++;
      });
      if (empty) empty.style.display = shown ? "none" : "block";
    });
  }
})();

/* WayToNoor — hybrid round (2026-11-27): reveal-on-scroll, the sticky
   progress header (chips from the page's own headings + a reading
   track), unit status pills, and the journey progress track.
   Self-contained: reads the same #page-data blob and the same
   'wtn.progress.v1' store as the other blocks, and applies the site's
   own completion maths for the track. */
(function () {
  'use strict';
  var dataEl = document.getElementById('page-data');
  var PD = {};
  try { PD = dataEl ? JSON.parse(dataEl.textContent) : {}; } catch (e) { PD = {}; }
  var S = PD.strings || {};
  var reduced = window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- reveal-on-scroll ---------- */
  var rvEls = document.querySelectorAll('.rv');
  if (rvEls.length) {
    if (reduced || !('IntersectionObserver' in window)) {
      rvEls.forEach(function (el) { el.classList.add('in'); });
    } else {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
        });
      }, { threshold: 0.08 });
      rvEls.forEach(function (el) { io.observe(el); });
    }
  }

  /* ---------- unit status pills ---------- */
  var statusBox = document.querySelector('[data-hy-status]');
  if (statusBox && PD.quizzes && PD.quizzes.length === 1 &&
      PD.quizzes[0].kind === 'unit') {
    var nq = (PD.quizzes[0].questions || []).length;
    function pill(text, solid) {
      var s = document.createElement('span');
      s.className = 'hy-pill' + (solid ? ' solid' : '');
      s.textContent = text;
      return s;
    }
    if (S.hyState) statusBox.appendChild(pill(S.hyState, true));
    if (S.hyQuiz && nq) statusBox.appendChild(pill(S.hyQuiz.replace('{n}', nq)));
    if (S.hyNoGrades) statusBox.appendChild(pill(S.hyNoGrades));
  }

  /* ---------- sticky progress header (unit / level pages) ---------- */
  var bar = document.querySelector('[data-hy-progress]');
  var article = document.querySelector('article.article');
  if (bar && article) {
    var chipsBox = bar.querySelector('.hy-chips');
    var fill = bar.querySelector('.hy-track i');
    var heads = Array.prototype.slice.call(article.querySelectorAll('h2'));
    heads.forEach(function (h, i) {
      if (!h.id) h.id = 'hy-sec-' + (i + 1);
      var a = document.createElement('a');
      a.className = 'hy-chip';
      a.href = '#' + h.id;
      a.textContent = h.textContent;
      chipsBox.appendChild(a);
    });
    var chips = Array.prototype.slice.call(chipsBox.querySelectorAll('.hy-chip'));
    function onScroll() {
      var doc = document.documentElement;
      var max = doc.scrollHeight - window.innerHeight;
      var y = window.scrollY || doc.scrollTop;
      if (fill) fill.style.width =
        (max > 0 ? Math.min(100, Math.round(y / max * 100)) : 0) + '%';
      var current = -1;
      heads.forEach(function (h, i) {
        if (h.getBoundingClientRect().top < 200) current = i;
      });
      chips.forEach(function (c, i) { c.classList.toggle('now', i === current); });
      /* Hybrid redesign: the chain station whose heading is current
         lights its medallion too (the chunk holding that heading). */
      article.querySelectorAll('.hy-chunk.now').forEach(function (c) {
        c.classList.remove('now');
      });
      if (current >= 0 && heads[current].closest) {
        var ch = heads[current].closest('.hy-chunk');
        if (ch) ch.classList.add('now');
      }
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ---------- journey index progress track ---------- */
  var jtrack = document.querySelector('[data-hy-jtrack]');
  if (jtrack) {
    var jfill = jtrack.querySelector('.track i');
    function levelComplete(st, info) {
      if (!info) return false;
      var sum = 0;
      for (var i = 1; i <= info.lessons; i++) {
        var ls = (st.lessons || {})[info.n + '-' + i] || {};
        if (!ls.practice) return false;
        if (ls.best === null || ls.best === undefined) return false;
        sum += ls.best;
      }
      return (sum / info.lessons) >= 80;
    }
    function paint() {
      var st = {};
      try { st = JSON.parse(localStorage.getItem('wtn.progress.v1')) || {}; }
      catch (e) { st = {}; }
      var levels = PD.levels || [];
      var lit = levels.filter(function (info) {
        return levelComplete(st, info);
      }).length;
      if (jfill && levels.length) {
        jfill.style.width = (lit / levels.length * 100) + '%';
      }
      /* Hybrid redesign (concept C finale): the ascending rung
         columns above the ladder-top state light rung by rung. */
      document.querySelectorAll('[data-finale-bar]').forEach(function (b) {
        var n = parseInt(b.getAttribute('data-finale-bar'), 10);
        var info = levels.filter(function (l) { return l.n === n; })[0];
        b.classList.toggle('lit', levelComplete(st, info));
      });
    }
    document.addEventListener('wtn:progress', paint);
    window.addEventListener('storage', paint);
    paint();
  }
})();

/* WayToNoor — interactivity round (WS-B): mid-lesson micro-checks and
   key-term tap-to-reveal cards. Self-contained like the blocks above:
   reads the same #page-data blob and the same 'wtn.progress.v1' store.
   Micro-checks reuse a subset of the page's OWN quiz questions (from
   #page-data) with their own authored feedback; answers persist under
   store.micro and NEVER touch unit-quiz answers, lesson best scores,
   attempts or the ladder maths. */
(function () {
  'use strict';
  var STORE_KEY = 'wtn.progress.v1';
  var dataEl = document.getElementById('page-data');
  var PD = {};
  try { PD = dataEl ? JSON.parse(dataEl.textContent) : {}; } catch (e) { PD = {}; }
  var S = PD.strings || {};
  function load() {
    try { return JSON.parse(localStorage.getItem(STORE_KEY)) || {}; }
    catch (e) { return {}; }
  }
  function save(st) {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(st)); } catch (e) {}
    document.dispatchEvent(new CustomEvent('wtn:progress'));
  }

  /* Shuffle display order of quiz options on every render (owner-approved
     2026-12-11): authored correct answers cluster at position 2, so the
     order shown must not be guessable. The input value stays the ORIGINAL
     option index, so scoring and saved answers are unchanged. */
  function shuffledOptionOrder(n) {
    var order = [];
    for (var i = 0; i < n; i++) order.push(i);
    for (var k = order.length - 1; k > 0; k--) {
      var j = Math.floor(Math.random() * (k + 1));
      var t = order[k]; order[k] = order[j]; order[j] = t;
    }
    return order;
  }

  /* ---------- mid-lesson / mid-text micro-checks ---------- */
  document.querySelectorAll('[data-micro]').forEach(function (box) {
    var qid = box.getAttribute('data-micro');
    var qidx = parseInt(box.getAttribute('data-qidx'), 10);
    var quiz = (PD.quizzes || []).filter(function (q) { return q.id === qid; })[0];
    if (!quiz || !quiz.questions || !quiz.questions[qidx]) return;
    var q = quiz.questions[qidx];
    var key = qid + ':' + qidx;
    var saved = ((load().micro || {})[key]);
    box.innerHTML = '';
    var title = document.createElement('h3');
    title.textContent = S.microTitle || '';
    box.appendChild(title);
    var block = document.createElement('div'); block.className = 'q-block';
    var qt = document.createElement('div'); qt.className = 'q-text';
    qt.textContent = q.q;
    block.appendChild(qt);
    var fb = document.createElement('div'); fb.className = 'feedback';
    shuffledOptionOrder(q.options.length).forEach(function (oi) { var opt = q.options[oi];
      var lab = document.createElement('label'); lab.className = 'opt';
      var inp = document.createElement('input');
      inp.type = 'radio'; inp.name = 'micro-' + key; inp.value = oi;
      var span = document.createElement('span'); span.textContent = opt;
      lab.appendChild(inp); lab.appendChild(span); block.appendChild(lab);
      if (saved !== undefined && saved !== null) {
        inp.disabled = true;
        if (oi === q.correct) lab.classList.add('correct');
        if (oi === saved && oi !== q.correct) lab.classList.add('wrong');
        if (oi === saved) inp.checked = true;
      }
      inp.addEventListener('change', function () {
        var st = load(); st.micro = st.micro || {};
        st.micro[key] = oi; save(st);
        if (window.wtnUnitStart) window.wtnUnitStart();
        block.querySelectorAll('label.opt').forEach(function (l) {
          var v = parseInt(l.querySelector('input').value, 10);
          l.querySelector('input').disabled = true;
          if (v === q.correct) l.classList.add('correct');
          if (v === oi && oi !== q.correct) l.classList.add('wrong');
        });
        fb.textContent = (oi === q.correct ? '✓ ' : '✗ ') + (q.feedback || '');
        fb.classList.add('show');
      });
    });
    if (saved !== undefined && saved !== null) {
      fb.textContent = (saved === q.correct ? '✓ ' : '✗ ') + (q.feedback || '');
      fb.classList.add('show');
    }
    block.appendChild(fb);
    box.appendChild(block);
  });

  /* ---------- key-term tap-to-reveal cards ---------- */
  /* Also serves the doorway reveal cards (Law-2 Step 3, GAP 1), which
     carry their own generic show/hide chrome on the button
     (data-kp-show / data-kp-hide) instead of the terms' wording. */
  document.querySelectorAll('[data-kp-toggle]').forEach(function (btn) {
    var card = btn.closest('.kp-card');
    var body = card ? card.querySelector('.kp-body') : null;
    var state = btn.querySelector('.kp-state');
    if (!body) return;
    var showTxt = btn.getAttribute('data-kp-show') || S.kpShow || '';
    var hideTxt = btn.getAttribute('data-kp-hide') || S.kpHide || '';
    btn.addEventListener('click', function () {
      var open = body.hidden;
      body.hidden = !open;
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (state) state.textContent = open ? hideTxt : showTxt;
    });
  });
})();

/* WayToNoor — WS-B (iv): per-page reading progress, stored locally.
   Section-based: a section (an article <h2>, mirrored by the sticky
   header's chips) counts as read once its heading has passed the
   viewport's middle. Read sections and the percentage live in
   'wtn.reading.v1' keyed by page path; on a revisit the chips of
   already-read sections carry the .read state and the track shows a
   ghost marker at the furthest percentage reached in earlier visits.
   Nothing leaves the browser; no scores or ladder state are touched. */
(function () {
  'use strict';
  var KEY = 'wtn.reading.v1';
  var bar = document.querySelector('[data-hy-progress]');
  var article = document.querySelector('article.article');
  if (!bar || !article) return;
  var heads = Array.prototype.slice.call(article.querySelectorAll('h2'));
  var chips = Array.prototype.slice.call(bar.querySelectorAll('.hy-chip'));
  if (!heads.length || !chips.length) return;
  var ghost = bar.querySelector('.hy-ghost');
  var path = window.location.pathname;
  function loadAll() {
    try { return JSON.parse(localStorage.getItem(KEY)) || {}; }
    catch (e) { return {}; }
  }
  var entry = loadAll()[path] || { pct: 0, secs: [] };
  var read = {};
  (entry.secs || []).forEach(function (id) { read[id] = true; });
  function paintChips() {
    heads.forEach(function (h, i) {
      if (chips[i]) chips[i].classList.toggle('read', !!read[h.id]);
    });
  }
  if (entry.pct > 0 && ghost) {
    ghost.hidden = false;
    ghost.style.insetInlineStart = Math.min(100, entry.pct) + '%';
  }
  paintChips();
  var ticking = false;
  function update() {
    ticking = false;
    var mid = window.innerHeight * 0.55;
    var changed = false;
    heads.forEach(function (h) {
      if (!read[h.id] && h.getBoundingClientRect().top < mid) {
        read[h.id] = true; changed = true;
      }
    });
    var pct = Math.round(Object.keys(read).length / heads.length * 100);
    if (pct > (entry.pct || 0)) { entry.pct = pct; changed = true; }
    if (changed) {
      entry.secs = Object.keys(read);
      var all = loadAll(); all[path] = entry;
      try { localStorage.setItem(KEY, JSON.stringify(all)); } catch (e) {}
      paintChips();
    }
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; window.requestAnimationFrame(update); }
  }, { passive: true });
  update();
})();

/* WayToNoor — matching drill (تدريب مطابقة): a shuffle-and-match
   exercise built EXCLUSIVELY from the page's own key-term card pairs,
   carried verbatim in #page-data as PD.terms (term / pronunciation /
   meaning — the exact inner HTML of the tap-to-reveal cards above it).
   No new terms, no new meanings, nothing authored here. Results live
   ONLY under their own store key 'wtn.match.v1': this block never
   reads or writes 'wtn.progress.v1' or 'wtn.reading.v1' and never
   dispatches 'wtn:progress', so quiz scores, micro-checks, reading
   progress and the ladder maths cannot be affected by it. */
(function () {
  'use strict';
  var KEY = 'wtn.match.v1';
  var box = document.querySelector('[data-matchdrill]');
  if (!box) return;
  var dataEl = document.getElementById('page-data');
  var PD = {};
  try { PD = dataEl ? JSON.parse(dataEl.textContent) : {}; } catch (e) { PD = {}; }
  var S = PD.strings || {};
  var terms = PD.terms || [];
  if (terms.length < 2) return;
  var path = window.location.pathname;

  function loadAll() {
    try { return JSON.parse(localStorage.getItem(KEY)) || {}; }
    catch (e) { return {}; }
  }
  function record(done) {
    var all = loadAll();
    all[path] = { done: !!done, total: terms.length };
    try { localStorage.setItem(KEY, JSON.stringify(all)); } catch (e) {}
  }
  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  var title = document.createElement('h3');
  title.textContent = S.matchTitle || '';
  var hint = document.createElement('p');
  hint.className = 'md-hint';
  hint.textContent = S.matchHint || '';
  var progress = document.createElement('p');
  progress.className = 'md-progress';
  var cols = document.createElement('div');
  cols.className = 'md-cols';
  var fb = document.createElement('div');
  fb.className = 'feedback';
  var again = document.createElement('button');
  again.type = 'button';
  again.className = 'btn btn-sand md-again';
  again.textContent = S.matchAgain || '';
  again.hidden = true;
  box.appendChild(title);
  box.appendChild(hint);
  box.appendChild(progress);
  box.appendChild(cols);
  box.appendChild(fb);
  box.appendChild(again);

  var selected = null;   // pair index of the currently selected term
  var matched = {};      // pair index -> true
  var matchedCount = 0;

  function paintProgress() {
    progress.textContent = (S.matchProgress || '')
      .replace('{done}', matchedCount).replace('{total}', terms.length);
  }

  function build() {
    selected = null;
    matched = {};
    matchedCount = 0;
    fb.textContent = '';
    fb.classList.remove('show');
    again.hidden = true;
    cols.innerHTML = '';
    var termCol = document.createElement('div');
    termCol.className = 'md-col';
    var meanCol = document.createElement('div');
    meanCol.className = 'md-col';
    terms.forEach(function (pair, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'md-item md-term';
      b.setAttribute('data-pair', i);
      b.setAttribute('aria-pressed', 'false');
      b.innerHTML = '<span class="kp-term">' + pair.t + '</span> ' +
                    '<span class="kp-pron">' + pair.p + '</span>';
      b.addEventListener('click', function () { pickTerm(i, b); });
      termCol.appendChild(b);
    });
    shuffle(terms.map(function (_p, i) { return i; })).forEach(function (i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'md-item md-mean';
      b.setAttribute('data-pair', i);
      b.innerHTML = terms[i].m;
      b.addEventListener('click', function () { pickMeaning(i, b); });
      meanCol.appendChild(b);
    });
    cols.appendChild(termCol);
    cols.appendChild(meanCol);
    paintProgress();
  }

  function clearWrong() {
    cols.querySelectorAll('.md-item.wrong').forEach(function (el) {
      el.classList.remove('wrong');
    });
  }

  function pickTerm(i, btn) {
    if (matched[i]) return;
    clearWrong();
    selected = i;
    cols.querySelectorAll('.md-term').forEach(function (el) {
      var on = parseInt(el.getAttribute('data-pair'), 10) === i;
      el.classList.toggle('sel', on);
      el.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    if (btn) btn.classList.add('sel');
  }

  function pickMeaning(i, btn) {
    if (matched[i] || selected === null) return;
    clearWrong();
    if (i === selected) {
      matched[i] = true;
      matchedCount += 1;
      cols.querySelectorAll('[data-pair="' + i + '"]').forEach(function (el) {
        el.classList.add('matched');
        el.classList.remove('sel');
        el.disabled = true;
        el.setAttribute('aria-pressed', 'false');
      });
      selected = null;
      fb.textContent = '✓';
      fb.classList.add('show');
      paintProgress();
      if (matchedCount === terms.length) {
        fb.textContent = S.matchDone || '✓';
        record(true);
        again.hidden = false;
      }
    } else {
      btn.classList.add('wrong');
      fb.textContent = '✗';
      fb.classList.add('show');
    }
  }

  again.addEventListener('click', build);
  build();
})();

/* WayToNoor — unit practice box (Law-2 Step 3, GAP 4): the performed
   practice task on unit pages. The task text is the unit's own §9
   «one next step», verbatim, seated in the journey practice pattern
   (confirm checkbox + «how was it?» review field). State lives ONLY
   under its own store key 'wtn.unitpractice.v1': this block never
   reads or writes 'wtn.progress.v1', 'wtn.reading.v1' or
   'wtn.match.v1', never dispatches 'wtn:progress', and gates or
   unlocks nothing — quiz scores, micro-checks, reading progress,
   matching drills and the ladder maths cannot be affected by it. */
(function () {
  'use strict';
  var KEY = 'wtn.unitpractice.v1';
  var boxes = document.querySelectorAll('[data-unit-practice-box]');
  if (!boxes.length) return;
  var path = window.location.pathname;
  function loadAll() {
    try { return JSON.parse(localStorage.getItem(KEY)) || {}; }
    catch (e) { return {}; }
  }
  function saveAll(all) {
    try { localStorage.setItem(KEY, JSON.stringify(all)); } catch (e) {}
  }
  boxes.forEach(function (box) {
    var id = path + '#u' + box.getAttribute('data-unit');
    var cb = box.querySelector('input[type=checkbox][data-unit-practice]');
    var note = box.querySelector('input[type=text][data-unit-practice-note]');
    var tag = box.querySelector('[data-done-tag]');
    var entry = loadAll()[id] || {};
    if (cb) cb.checked = !!entry.done;
    if (note) note.value = entry.note || '';
    if (tag) tag.style.display = entry.done ? '' : 'none';
    if (cb) cb.addEventListener('change', function () {
      var all = loadAll();
      var e = all[id] || {};
      e.done = cb.checked;
      all[id] = e; saveAll(all);
      if (tag) tag.style.display = cb.checked ? '' : 'none';
      if (window.wtnUnitStart) window.wtnUnitStart();
      if (window.wtnUnitPracticeChanged) window.wtnUnitPracticeChanged();
    });
    if (note) note.addEventListener('change', function () {
      var all = loadAll();
      var e = all[id] || {};
      e.note = note.value;
      all[id] = e; saveAll(all);
    });
  });
})();

/* WayToNoor — hybrid redesign (2026-11-27): the chain states.
   Self-contained like the blocks above: paints [data-chain-unit]
   nodes (homepage path medallions + units-index cards) from the
   visitor's LOCAL progress only — the unit's own completion maths
   (its quiz fully answered in 'wtn.progress.v1' AND its performed
   practice confirmed in 'wtn.unitpractice.v1'). Completed = gold
   with a check badge; the first uncompleted = current, carrying
   the «أنت هنا» chip; the rest stay neutral. Nothing is ever
   locked: every node remains a live link, exactly as the site's
   open text promises. */
(function () {
  'use strict';
  var dataEl = document.getElementById('page-data');
  var PD = {};
  try { PD = dataEl ? JSON.parse(dataEl.textContent) : {}; } catch (e) { PD = {}; }
  var S = PD.strings || {};
  var counts = PD.unit_quiz_counts || {};

  function unitDone(n) {
    var need = counts[n];
    var st = {};
    try { st = JSON.parse(localStorage.getItem('wtn.progress.v1')) || {}; }
    catch (e) { st = {}; }
    if (need) {
      var a = ((st.unitQuiz || {})['u' + n] || {}).answers || {};
      if (Object.keys(a).length < need) return false;
    }
    try {
      var all = JSON.parse(localStorage.getItem('wtn.unitpractice.v1')) || {};
      var suffix = new RegExp('#u' + n + '$');
      for (var k in all) { if (suffix.test(k) && all[k].done) return true; }
    } catch (e) {}
    return false;
  }

  function paintChain() {
    var nodes = document.querySelectorAll('[data-chain-unit]');
    if (!nodes.length) return;
    var currentSet = false;
    nodes.forEach(function (el) {
      var n = parseInt(el.getAttribute('data-chain-unit'), 10);
      var done = unitDone(n);
      el.classList.toggle('done', done);
      var isNow = !done && !currentSet;
      if (isNow) currentSet = true;
      el.classList.toggle('now', isNow);
      var chip = el.querySelector('[data-chain-here]');
      if (chip) {
        if (isNow && S.chainHere) {
          chip.textContent = S.chainHere;
          chip.hidden = false;
        } else {
          chip.hidden = true;
        }
      }
    });
  }

  paintChain();
  document.addEventListener('wtn:progress', paintChain);
  window.addEventListener('storage', paintChain);
})();

/* WayToNoor tasmee mode (QC-2026-2306, owner approved 2026-12-28):
   self-recitation word by word inside every surah page, over the
   existing Tanzil Uthmani text. No automatic error detection. */
(function () {
  'use strict';
  var root = document.querySelector('.mushaf-reader');
  if (!root) return;
  var lang = root.getAttribute('data-lang') === 'en' ? 'en' : 'ar';
  var L = lang === 'en' ? {
    title: 'Recite from memory, word by word',
    honest: 'Honesty note: this is self-practice. Words are hidden and revealed one by one, and you mark your own mistakes. It does not detect errors automatically, it may miss a mistake, and it does not replace a teacher.',
    start: 'Start recitation practice', exit: 'Exit practice',
    nextWord: 'Next word', showAyah: 'Show the ayah',
    mark: 'Mark last word as a mistake',
    prevAyah: 'Previous ayah', nextAyah: 'Next ayah',
    ayah: 'Ayah', shown: 'shown', marked: 'marked'
  } : {
    title: 'سمّع من حفظك، كلمة بكلمة',
    honest: 'وسم صدق: ده تدريب حفظ ذاتي، الكلمات بتتخفى وتظهر كلمة بكلمة وانت تعلّم مكان غلطك بنفسك. مش كشف أخطاء تلقائي، وقد يفوتك خطأ، ولا يغني عن معلم.',
    start: 'ابدأ التسميع', exit: 'اخرج من التسميع',
    nextWord: 'الكلمة اللي بعدها', showAyah: 'اظهر الآية',
    mark: 'علّم آخر كلمة غلط',
    prevAyah: 'الآية اللي قبلها', nextAyah: 'الآية اللي بعدها',
    ayah: 'آية', shown: 'ظهر', marked: 'معلّمة'
  };
  var ayahs = Array.prototype.slice.call(root.querySelectorAll('.ayah'));
  if (!ayahs.length) return;
  var originals = ayahs.map(function (a) {
    var el = a.querySelector('.ayah-ar');
    return el ? el.textContent : '';
  });
  var on = false, idx = 0, revealed = 0, mistakes = {};
  var bar = document.createElement('div');
  bar.className = 'tasmee-bar';
  bar.innerHTML = '<strong class="tasmee-title"></strong>' +
    '<p class="tasmee-honest" hidden></p>' +
    '<div class="tasmee-btns">' +
    '<button type="button" class="mp-btn tasmee-toggle"></button>' +
    '<span class="tasmee-tools" hidden>' +
    '<button type="button" class="mp-btn" data-t="nextWord"></button>' +
    '<button type="button" class="mp-btn" data-t="showAyah"></button>' +
    '<button type="button" class="mp-btn" data-t="mark"></button>' +
    '<button type="button" class="mp-btn" data-t="prevAyah"></button>' +
    '<button type="button" class="mp-btn" data-t="nextAyah"></button>' +
    '</span></div><p class="tasmee-prog" aria-live="polite"></p>';
  bar.querySelector('.tasmee-title').textContent = L.title;
  bar.querySelector('.tasmee-honest').textContent = L.honest;
  var toggle = bar.querySelector('.tasmee-toggle');
  var tools = bar.querySelector('.tasmee-tools');
  var honest = bar.querySelector('.tasmee-honest');
  var prog = bar.querySelector('.tasmee-prog');
  toggle.textContent = L.start;
  tools.querySelectorAll('button').forEach(function (b) {
    b.textContent = L[b.getAttribute('data-t')];
  });
  var player = root.querySelector('.mushaf-player');
  if (player && player.parentNode) player.parentNode.insertBefore(bar, player.nextSibling);
  else root.insertBefore(bar, root.firstChild);

  function words() { return originals[idx].split(/\s+/).filter(Boolean); }
  function render() {
    ayahs.forEach(function (a, i) {
      var el = a.querySelector('.ayah-ar');
      if (!el) return;
      a.classList.toggle('tasmee-current', on && i === idx);
      if (!on || i !== idx) { el.textContent = originals[i]; return; }
      el.textContent = '';
      words().forEach(function (w, wi) {
        var s = document.createElement('span');
        s.className = 'tasmee-w' + (wi >= revealed ? ' tasmee-hidden' : '') +
          (mistakes[wi] ? ' tasmee-mistake' : '');
        s.textContent = w;
        s.setAttribute('data-wi', wi);
        el.appendChild(s);
        el.appendChild(document.createTextNode(' '));
      });
    });
    if (on) {
      var m = Object.keys(mistakes).length;
      prog.textContent = L.ayah + ' ' + (idx + 1) + ' / ' + ayahs.length +
        ' — ' + L.shown + ' ' + Math.min(revealed, words().length) + ' / ' + words().length +
        (m ? ' — ' + L.marked + ' ' + m : '');
    } else prog.textContent = '';
  }
  function setOn(v) {
    on = v; revealed = 0; mistakes = {};
    toggle.textContent = on ? L.exit : L.start;
    tools.hidden = !on; honest.hidden = !on;
    render();
    if (on && ayahs[idx]) ayahs[idx].scrollIntoView({ block: 'center' });
  }
  toggle.addEventListener('click', function () { setOn(!on); });
  tools.addEventListener('click', function (e) {
    var t = e.target.getAttribute && e.target.getAttribute('data-t');
    if (!t) return;
    if (t === 'nextWord') revealed = Math.min(words().length, revealed + 1);
    else if (t === 'showAyah') revealed = words().length;
    else if (t === 'mark' && revealed > 0) mistakes[revealed - 1] = true;
    else if (t === 'nextAyah') { idx = Math.min(ayahs.length - 1, idx + 1); revealed = 0; mistakes = {}; }
    else if (t === 'prevAyah') { idx = Math.max(0, idx - 1); revealed = 0; mistakes = {}; }
    render();
    if ((t === 'nextAyah' || t === 'prevAyah') && ayahs[idx]) ayahs[idx].scrollIntoView({ block: 'center' });
  });
  root.addEventListener('click', function (e) {
    if (!on || !e.target.classList || !e.target.classList.contains('tasmee-w')) return;
    var wi = parseInt(e.target.getAttribute('data-wi'), 10);
    if (wi >= revealed) revealed = wi + 1;
    else if (mistakes[wi]) delete mistakes[wi];
    else mistakes[wi] = true;
    render();
  });
})();

/* WayToNoor — ayah anchors + saved reading position (2027-01-02,
   owner order: fix surah search, ayah anchors, save reading spot).
   Every ayah gets a shareable #a{n} anchor (the ayah number itself
   becomes the link), opening such a link scrolls to and highlights
   that ayah, and the reader's place is kept on this device only
   under 'wtn.mushaf.v1' (so the site's export/erase covers it) with
   a "continue where you left off" bar on the mushaf index and on
   the surah page. No account, no server, nothing leaves the device. */
(function () {
  'use strict';
  var KEY = 'wtn.mushaf.v1';
  var isEn = (document.documentElement.lang || '').toLowerCase().indexOf('en') === 0;
  function load() {
    try { return JSON.parse(localStorage.getItem(KEY)) || null; } catch (e) { return null; }
  }
  function save(v) {
    try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) {}
  }
  function resumeBar(href, label, btn) {
    var bar = document.createElement('p');
    bar.className = 'mushaf-resume';
    var span = document.createElement('span');
    span.textContent = label;
    var a = document.createElement('a');
    a.className = 'btn mushaf-resume-btn';
    a.href = href;
    a.textContent = btn;
    bar.appendChild(span);
    bar.appendChild(a);
    return bar;
  }

  var root = document.querySelector('.mushaf-reader');
  var searchBox = document.querySelector('.mushaf-search');

  /* ---- mushaf index: continue where you left off ---- */
  if (!root && searchBox) {
    var saved = load();
    if (saved && saved.surah && saved.ayah > 1) {
      var file = ('00' + saved.surah).slice(-3) + '.html#a' + saved.ayah;
      var name = saved.name || (isEn ? ('Surah ' + saved.surah) : ('سورة ' + saved.surah));
      var label = isEn
        ? ('Continue where you left off: ' + name + ', ayah ' + saved.ayah + '.')
        : ('أكمل من حيث وقفت: ' + name + '، آية ' + saved.ayah + '.');
      searchBox.parentNode.insertBefore(
        resumeBar(file, label, isEn ? 'Continue reading' : 'أكمل القراءة'),
        searchBox);
    }
    return;
  }
  if (!root) return;

  var ayahs = Array.prototype.slice.call(root.querySelectorAll('.ayah'));
  if (!ayahs.length) return;
  var surahNo = parseInt(root.getAttribute('data-surah'), 10) || 0;
  var h1 = root.querySelector('h1');
  var surahName = h1 ? h1.textContent.trim() : '';

  /* ---- anchors: id per ayah, number becomes its link ---- */
  ayahs.forEach(function (el) {
    var n = el.getAttribute('data-n');
    if (!n) return;
    if (!el.id) el.id = 'a' + n;
    var num = el.querySelector('.ayah-num');
    if (num && num.tagName !== 'A') {
      var a = document.createElement('a');
      a.className = num.className;
      a.href = '#a' + n;
      a.textContent = num.textContent;
      a.title = isEn ? ('Link to ayah ' + n) : ('رابط الآية ' + n);
      a.setAttribute('aria-label', a.title);
      num.parentNode.replaceChild(a, num);
    }
  });

  function goToHash() {
    var m = /^#(?:a|ayah-)(\d+)$/.exec(window.location.hash || '');
    ayahs.forEach(function (el) { el.classList.remove('ayah-target'); });
    if (!m) return false;
    var el = document.getElementById('a' + m[1]);
    if (!el) return false;
    el.classList.add('ayah-target');
    el.scrollIntoView({ block: 'center' });
    return true;
  }
  window.addEventListener('hashchange', goToHash);

  /* ---- saved position: nearest ayah to the top third, on scroll ---- */
  var ticking = false;
  function record() {
    ticking = false;
    var line = window.innerHeight / 3;
    var current = null;
    for (var i = 0; i < ayahs.length; i++) {
      var r = ayahs[i].getBoundingClientRect();
      if (r.top <= line) current = ayahs[i];
      else break;
    }
    if (!current) return;
    var n = parseInt(current.getAttribute('data-n'), 10);
    if (!n) return;
    var prev = load();
    if (prev && prev.surah === surahNo && prev.ayah === n) return;
    save({ surah: surahNo, ayah: n, name: surahName, ts: Date.now() });
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; window.setTimeout(record, 250); }
  }, { passive: true });

  /* ---- resume bar on the surah page (only when no anchor given) ---- */
  var hadHash = goToHash();
  if (!hadHash) {
    var s2 = load();
    if (s2 && s2.surah === surahNo && s2.ayah > 1) {
      var player = root.querySelector('.mushaf-player');
      var bar2 = resumeBar('#a' + s2.ayah,
        isEn ? ('You stopped at ayah ' + s2.ayah + ' last time.')
             : ('وقفت عند الآية ' + s2.ayah + ' آخر مرة.'),
        isEn ? 'Go to it' : 'اذهب إليها');
      if (player && player.parentNode) {
        player.parentNode.insertBefore(bar2, player.nextSibling);
      }
    }
  }
})();
