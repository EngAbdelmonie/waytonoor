/* WayToNoor live games engine — all content comes from the generated
   games-data-{ar,en}.json (extracted from the site's own approved content).
   Scores live only on the visitor's device: localStorage key wtn.games.v1 */
(function () {
  "use strict";
  var S = {
    ar: {
      play: "العب", replay: "العب من جديد", check: "تحقّق", moves: "المحاولات",
      score: "النقاط", best: "أفضل نتيجة", correct: "أحسنت!", wrong: "حاول مرّة أخرى",
      win: "أحسنت! أكملت اللعبة", harder: "جولة أصعب", spin: "أدر العجلة",
      question: "السؤال", of: "من", lives: "المحاولات المتبقية", timeLeft: "الوقت",
      streak: "سلسلة إجابات صحيحة", lifeline: "وسيلة مساعدة ٥٠:٥٠",
      myCollection: "مجموعتي", zones: "مناطق الإجابة", speedMode: "وضع السرعة: ٦٠ ثانية",
      calmMode: "الوضع الهادئ", timerBonus: "مؤقّت ٩٠ ثانية لنجمة إضافية",
      finishedEarly: "انتهت الجولة", correctCount: "إجابات صحيحة",
      memoryT: "ذاكرة النور", memoryI: "اقلب البطاقتين، وطابِق كلّ مصطلح بمعناه. كلّما قلّت محاولاتك زادت نجومك — والأزواج التي تطابقها تدخل «مجموعتي».",
      orderT: "رتّب السلّم", orderI: "اضغط العنصر ليوضع في المكان التالي، واضغط أيّ مكان ممتلئ لإعادة عنصره. رتّب كلّ العناصر ثمّ اضغط «تحقّق».",
      sortT: "صنّف صح", sortI: "اقرأ العنصر الظاهر، ثمّ اضغط الصندوق الذي ينتمي إليه.",
      completeT: "أكمل الكلمة", completeI: "اختر الكلمة الناقصة من الشريط، لتكتمل الجملة كما تعلّمتها في الدرس.",
      challengeT: "تحدّي النور", challengeI: "٦٠ ثانية فقط! أجب بسرعة ودقّة: السرعة تزيد نقاطك، وثلاث إجابات صحيحة متتالية تضاعفها، ولك وسيلة مساعدة واحدة.",
      mazeT: "متاهة النور", mazeI: "قُد كرة النور عبر المتاهة إلى منطقة الإجابة الصحيحة، وتجنّب الظلال المتحركة. حرّكها بالأسهم أو أزرار الاتجاه أو السحب.",
      balloonT: "فرقع وطابِق", balloonI: "اقرأ التعريف في الأعلى، وفرقع البالون الذي يحمل مصطلحه الصحيح قبل أن يطير بعيدًا. ثلاث ضربات خاطئة تنهي الجولة.",
      wheelT: "عجلة النور", wheelI: "أدر العجلة: ستقف عند وحدة من الوحدات، فأجب عن سؤال منها لتكسب نجمة تلك الوحدة. اجمع ثلاث نجوم في خمس لفات لتفوز.",
      startFirst: "اضغط «العب» للبدء"
    },
    en: {
      play: "Play", replay: "Play again", check: "Check", moves: "Moves",
      score: "Score", best: "Best score", correct: "Well done!", wrong: "Try again",
      win: "Well done! You completed the game", harder: "Harder round", spin: "Spin the wheel",
      question: "Question", of: "of", lives: "Lives left", timeLeft: "Time",
      streak: "correct streak", lifeline: "50:50 lifeline",
      myCollection: "My collection", zones: "Answer zones", speedMode: "Speed mode: 60 seconds",
      calmMode: "Calm mode", timerBonus: "90-second timer for a bonus star",
      finishedEarly: "Round over", correctCount: "correct answers",
      memoryT: "Memory of Light", memoryI: "Flip two cards and match each term with its meaning. Fewer moves earn more stars — and every pair you match joins “My collection”.",
      orderT: "Order the Path", orderI: "Tap an item to place it in the next slot; tap a filled slot to send its item back. Order everything, then press “Check”.",
      sortT: "Sort It Right", sortI: "Read the item shown, then tap the box it belongs to.",
      completeT: "Complete the Word", completeI: "Choose the missing word from the strip so the sentence reads exactly as you learned it in the lesson.",
      challengeT: "Challenge of Light", challengeI: "Only 60 seconds! Answer fast and accurately: speed adds points, three correct answers in a row double them, and you have one lifeline.",
      mazeT: "Maze of Light", mazeI: "Guide the orb of light through the maze to the zone with the correct answer, and avoid the moving shadows. Move with the arrow keys, the direction pad, or a swipe.",
      balloonT: "Pop & Match", balloonI: "Read the definition at the top, then pop the balloon carrying its correct term before it floats away. Three wrong pops end the round.",
      wheelT: "Wheel of Light", wheelI: "Spin the wheel: it stops on a unit — answer a question from it to win that unit's star. Collect three stars in five spins to win.",
      startFirst: "Press “Play” to start"
    }
  };
  var REDUCED = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function shuffle(a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function sample(a, n) { return shuffle(a).slice(0, n); }
  function h(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function store() {
    try { return JSON.parse(localStorage.getItem("wtn.games.v1") || "{}"); }
    catch (e) { return {}; }
  }
  function saveStore(s) {
    try { localStorage.setItem("wtn.games.v1", JSON.stringify(s)); } catch (e) {}
  }
  function starStr(n) { return "★★★".slice(0, n) + "☆☆☆".slice(0, 3 - n); }

  function renderHubStars() {
    var s = store(), stars = s.stars || {};
    document.querySelectorAll("[data-game-stars]").forEach(function (el) {
      el.textContent = starStr(stars[el.getAttribute("data-game-stars")] || 0);
    });
  }

  function makeShell(el, ctx, titleKey, instrKey) {
    el.innerHTML = "";
    var head = h("div", "g-head");
    head.appendChild(h("h3", null, ctx.t[titleKey]));
    head.appendChild(h("p", null, ctx.t[instrKey]));
    el.appendChild(head);
    var bar = h("div", "g-bar");
    bar.innerHTML = "";
    var left = h("span", "g-status"), right = h("span", "g-stars");
    bar.appendChild(left); bar.appendChild(right);
    el.appendChild(bar);
    var stage = h("div", "g-stage");
    el.appendChild(stage);
    return {
      stage: stage,
      setStatus: function (txt) { left.textContent = txt; },
      setStars: function (n) { right.textContent = starStr(n); },
      finish: function (score, stars, note) {
        var s = store();
        s.best = s.best || {}; s.stars = s.stars || {};
        if (score != null && (s.best[ctx.key] == null || score > s.best[ctx.key])) s.best[ctx.key] = score;
        if (stars > (s.stars[ctx.game] || 0)) s.stars[ctx.game] = stars;
        saveStore(s); renderHubStars();
        var win = h("div", "g-win g-pop");
        win.appendChild(h("div", "big-stars", starStr(stars)));
        win.appendChild(h("h4", null, ctx.t.win));
        var p = h("p", null, (score != null ? ctx.t.score + ": " + score : "") +
          (note ? " · " + note : "") +
          (s.best[ctx.key] != null && score != null ? " · " + ctx.t.best + ": " + s.best[ctx.key] : ""));
        win.appendChild(p);
        var b = h("button", "g-btn gold", ctx.t.replay);
        b.type = "button";
        b.addEventListener("click", function () { MOUNT[ctx.game](el, ctx); });
        win.appendChild(b);
        stage.appendChild(win);
        win.scrollIntoView({ block: "nearest", behavior: REDUCED ? "auto" : "smooth" });
      }
    };
  }

  function startGate(sh, ctx, cb) {
    var d = h("div", "g-center");
    var b = h("button", "g-btn gold", ctx.t.play);
    b.type = "button";
    b.addEventListener("click", function () { d.remove(); cb(); });
    d.appendChild(b);
    sh.stage.appendChild(d);
  }

  /* ---------------- 1. Memory pairs ---------------- */
  function gameMemory(el, ctx) {
    var sh = makeShell(el, ctx, "memoryT", "memoryI");
    var pairs = ctx.station.pairs || 6;
    startGate(sh, ctx, function () { round(Math.min(pairs, ctx.terms.length)); });
    function round(nPairs) {
      sh.stage.innerHTML = "";
      var chosen = sample(ctx.terms, nPairs);
      var cards = [];
      chosen.forEach(function (tm, i) {
        cards.push({ k: i, txt: tm.t, kind: "t" });
        cards.push({ k: i, txt: tm.g, kind: "m" });
      });
      cards = shuffle(cards);
      var grid = h("div", "g-mem-grid");
      var open = [], done = 0, moves = 0, lock = false;
      var meaning = h("div", "g-meaning"); meaning.style.display = "none";
      var collectWrap = h("div");
      collectWrap.appendChild(h("div", "g-center", ctx.t.myCollection));
      var collect = h("div", "g-collect");
      collectWrap.appendChild(collect);
      function status() { sh.setStatus(ctx.t.moves + ": " + moves + " · " + done + "/" + nPairs); }
      status();
      cards.forEach(function (c) {
        var btn = h("button", "g-mem-card"); btn.type = "button";
        var inner = h("div", "g-mem-in");
        inner.appendChild(h("div", "g-mem-face g-mem-back", "✦"));
        inner.appendChild(h("div", "g-mem-face g-mem-front", c.txt));
        btn.appendChild(inner);
        btn.addEventListener("click", function () {
          if (lock || btn.classList.contains("flip")) return;
          btn.classList.add("flip"); open.push({ btn: btn, c: c });
          if (open.length === 2) {
            moves++; status();
            var a = open[0], b = open[1]; open = [];
            if (a.c.k === b.c.k && a.c.kind !== b.c.kind) {
              lock = true;
              setTimeout(function () {
                a.btn.classList.add("done"); b.btn.classList.add("done");
                done++; status();
                collect.appendChild(h("span", null, chosen[a.c.k].t));
                meaning.textContent = chosen[a.c.k].t + " — " + chosen[a.c.k].m;
                meaning.style.display = "block";
                lock = false;
                if (done === nPairs) {
                  var stars = moves <= nPairs + 3 ? 3 : moves <= nPairs * 2 ? 2 : 1;
                  sh.finish(null, stars, ctx.t.moves + ": " + moves);
                  if (ctx.terms.length > nPairs) {
                    var hb = h("button", "g-btn", ctx.t.harder);
                    hb.type = "button";
                    hb.addEventListener("click", function () { round(Math.min(nPairs + 2, ctx.terms.length)); });
                    sh.stage.appendChild(h("div", "g-center")).appendChild(hb);
                  }
                }
              }, REDUCED ? 60 : 420);
            } else {
              lock = true;
              setTimeout(function () {
                a.btn.classList.remove("flip"); b.btn.classList.remove("flip"); lock = false;
              }, REDUCED ? 200 : 800);
            }
          }
        });
        grid.appendChild(btn);
      });
      sh.stage.appendChild(grid);
      sh.stage.appendChild(meaning);
      sh.stage.appendChild(collectWrap);
    }
  }

  /* ---------------- 2. Order the path ---------------- */
  function gameOrder(el, ctx) {
    var sh = makeShell(el, ctx, "orderT", "orderI");
    var items = ctx.orderItems, useTimer = false;
    var ctl = h("div", "g-center");
    var tb = h("button", "g-btn ghost", "⏱ " + ctx.t.timerBonus);
    tb.type = "button";
    tb.addEventListener("click", function () { useTimer = !useTimer; tb.classList.toggle("gold", useTimer); });
    ctl.appendChild(tb); sh.stage.appendChild(ctl);
    startGate(sh, ctx, play);
    function play() {
      var wrap = h("div", "g-ord-wrap");
      var slotsCol = h("div"), chipsCol = h("div");
      var placed = new Array(items.length).fill(null);
      var shuffled = shuffle(items.map(function (txt, i) { return { txt: txt, idx: i }; }));
      var timer = null, left = 90;
      shuffled.forEach(function (it) {
        var chip = h("button", "g-chip", it.txt); chip.type = "button";
        chip.addEventListener("click", function () {
          var s = placed.indexOf(null);
          if (s === -1 || chip.classList.contains("used")) return;
          placed[s] = it; chip.classList.add("used"); draw();
        });
        chipsCol.appendChild(chip); it.el = chip;
      });
      var slotEls = items.map(function (_, i) {
        var s = h("div", "g-slot");
        s.appendChild(h("span", "num", String(i + 1)));
        s.appendChild(h("span", "slot-txt", ""));
        s.addEventListener("click", function () {
          if (placed[i]) { placed[i].el.classList.remove("used"); placed[i] = null; draw(); }
        });
        slotsCol.appendChild(s); return s;
      });
      function draw() {
        slotEls.forEach(function (s, i) {
          s.querySelector(".slot-txt").textContent = placed[i] ? placed[i].txt : "";
          s.classList.toggle("filled", !!placed[i]);
        });
        sh.setStatus(placed.filter(Boolean).length + "/" + items.length +
          (useTimer ? " · ⏱ " + left : ""));
      }
      var chk = h("button", "g-btn gold", ctx.t.check); chk.type = "button";
      chk.addEventListener("click", function () {
        if (placed.indexOf(null) !== -1) return;
        if (timer) { clearInterval(timer); timer = null; }
        var wrong = 0;
        placed.forEach(function (it, i) {
          var ok = it.idx === i;
          slotEls[i].classList.add(ok ? "right" : "wrong");
          if (!ok) wrong++;
        });
        var stars = wrong === 0 ? (useTimer && left > 0 ? 3 : 2) : wrong <= 2 ? 1 : 0;
        if (wrong === 0 && !useTimer) stars = 2;
        sh.finish(items.length - wrong, Math.max(stars, wrong === 0 ? 2 : stars),
          ctx.t.correctCount + ": " + (items.length - wrong) + "/" + items.length);
      });
      wrap.appendChild(slotsCol); wrap.appendChild(chipsCol);
      sh.stage.appendChild(wrap);
      var cc = h("div", "g-center"); cc.appendChild(chk); sh.stage.appendChild(cc);
      draw();
      if (useTimer) {
        timer = setInterval(function () {
          left--; draw();
          if (left <= 0) { clearInterval(timer); timer = null; chk.click(); }
        }, 1000);
      }
    }
  }

  /* ---------------- 3. Sort it right ---------------- */
  function gameSort(el, ctx) {
    var sh = makeShell(el, ctx, "sortT", "sortI");
    var mode = "calm";
    var ctl = h("div", "g-center");
    var mb = h("button", "g-btn ghost", "⏱ " + ctx.t.speedMode);
    mb.type = "button";
    mb.addEventListener("click", function () {
      mode = mode === "calm" ? "speed" : "calm";
      mb.textContent = mode === "speed" ? "☁ " + ctx.t.calmMode : "⏱ " + ctx.t.speedMode;
    });
    ctl.appendChild(mb); sh.stage.appendChild(ctl);
    startGate(sh, ctx, play);
    function play() {
      sh.stage.querySelectorAll(".g-sort-play").forEach(function (n) { n.remove(); });
      var box = h("div", "g-sort-play");
      var pool = [];
      ctx.sortData.bins.forEach(function (b) { b.items.forEach(function (t) { pool.push({ t: t, bin: b.id }); }); });
      var queue = shuffle(pool), qi = 0, score = 0, firstTry = 0, cur = null, curTried = false;
      var timer = null, left = 60;
      var card = h("div", "g-sort-card");
      var bins = h("div", "g-bins");
      ctx.sortData.bins.forEach(function (b) {
        var btn = h("button", "g-bin", b.name); btn.type = "button";
        btn.appendChild(h("small", null, "0"));
        btn.addEventListener("click", function () {
          if (!cur) return;
          if (cur.bin === b.id) {
            score++; if (!curTried) firstTry++;
            btn.querySelector("small").textContent = String(parseInt(btn.querySelector("small").textContent, 10) + 1);
            card.classList.add("g-pop");
            setTimeout(function () { card.classList.remove("g-pop"); }, 320);
            next();
          } else {
            curTried = true;
            card.classList.add("g-shake");
            setTimeout(function () { card.classList.remove("g-shake"); }, 380);
          }
          status();
        });
        bins.appendChild(btn);
      });
      function status() {
        sh.setStatus(ctx.t.score + ": " + score +
          (mode === "speed" ? " · ⏱ " + left : " · " + Math.min(qi, queue.length) + "/" + queue.length));
      }
      function next() {
        if (mode === "calm" && qi >= queue.length) { end(); return; }
        if (qi >= queue.length) { queue = shuffle(pool); qi = 0; }
        cur = queue[qi++]; curTried = false;
        card.textContent = cur.t;
        status();
      }
      function end() {
        if (timer) clearInterval(timer);
        cur = null;
        var stars = mode === "speed" ? (score >= 14 ? 3 : score >= 9 ? 2 : score >= 5 ? 1 : 0)
          : (firstTry === pool.length ? 3 : firstTry >= pool.length - 2 ? 2 : firstTry >= pool.length / 2 ? 1 : 0);
        sh.finish(score, stars, ctx.t.correctCount + ": " + (mode === "speed" ? score : firstTry));
      }
      box.appendChild(card); box.appendChild(bins);
      sh.stage.appendChild(box);
      if (mode === "speed") {
        timer = setInterval(function () { left--; status(); if (left <= 0) end(); }, 1000);
      }
      next();
    }
  }

  /* ---------------- 4. Complete the word ---------------- */
  function gameComplete(el, ctx) {
    var sh = makeShell(el, ctx, "completeT", "completeI");
    startGate(sh, ctx, play);
    function play() {
      var items = shuffle(ctx.completeItems), i = 0, firstTry = 0, curTried = false;
      var sent = h("div", "g-sentence");
      var chips = h("div", "g-chips");
      var dots = h("div", "g-dots");
      sh.stage.appendChild(sent); sh.stage.appendChild(chips); sh.stage.appendChild(dots);
      function drawDots() {
        dots.textContent = items.map(function (_, k) { return k < i ? "●" : "○"; }).join(" ");
        dots.className = "g-dots";
      }
      function status() { sh.setStatus(ctx.t.question + " " + Math.min(i + 1, items.length) + " " + ctx.t.of + " " + items.length); }
      function next() {
        if (i >= items.length) {
          var stars = firstTry === items.length ? 3 : firstTry >= items.length - 2 ? 2 : firstTry >= items.length / 2 ? 1 : 0;
          sh.finish(firstTry, stars, ctx.t.correctCount + ": " + firstTry + "/" + items.length);
          return;
        }
        curTried = false;
        var it = items[i];
        sent.innerHTML = "";
        sent.appendChild(document.createTextNode(it.pre + " "));
        var blank = h("span", "g-blank", ctx.lang === "ar" ? "؟؟؟" : "???");
        sent.appendChild(blank);
        sent.appendChild(document.createTextNode(" " + it.post));
        chips.innerHTML = "";
        shuffle(it.options).forEach(function (opt) {
          var b = h("button", "g-chipbtn", opt); b.type = "button";
          b.addEventListener("click", function () {
            if (opt === it.answer) {
              if (!curTried) firstTry++;
              blank.textContent = opt; blank.classList.add("ok");
              i++; drawDots(); status();
              setTimeout(next, REDUCED ? 150 : 650);
            } else {
              curTried = true;
              b.classList.add("bad", "g-shake");
              setTimeout(function () { b.classList.remove("g-shake"); }, 380);
            }
          });
          chips.appendChild(b);
        });
        drawDots(); status();
      }
      next();
    }
  }

  /* timer cleanup registry (per station element) */
  function regTimer(el, id) { (el._wtTimers = el._wtTimers || []).push(id); }
  function clearTimers(el) {
    (el._wtTimers || []).forEach(function (id) { clearInterval(id); clearTimeout(id); cancelAnimationFrame(id); });
    el._wtTimers = [];
  }

  /* ---------------- 5. Timed challenge ---------------- */
  function gameChallenge(el, ctx) {
    var sh = makeShell(el, ctx, "challengeT", "challengeI");
    startGate(sh, ctx, play);
    function play() {
      var pool = shuffle(ctx.quizPool), qi = 0;
      var score = 0, streak = 0, correct = 0, left = 60, lifeUsed = false, lock = false;
      var bar = h("div", "g-timerbar"); var fill = h("i"); bar.appendChild(fill);
      var qEl = h("div", "g-q");
      var opts = h("div", "g-opts");
      var streakEl = h("div", "g-streak");
      var lifeBtn = h("button", "g-btn ghost", "✂ " + ctx.t.lifeline); lifeBtn.type = "button";
      var lc = h("div", "g-center"); lc.appendChild(lifeBtn);
      sh.stage.appendChild(bar); sh.stage.appendChild(qEl); sh.stage.appendChild(opts);
      sh.stage.appendChild(streakEl); sh.stage.appendChild(lc);
      var qStart = Date.now();
      var timer = setInterval(function () {
        left -= 0.1;
        fill.style.width = Math.max(0, left / 60 * 100) + "%";
        sh.setStatus(ctx.t.score + ": " + score + " · ⏱ " + Math.ceil(Math.max(0, left)));
        if (left <= 0) { clearInterval(timer); end(); }
      }, 100);
      regTimer(el, timer);
      function end() {
        clearTimers(el);
        var stars = score >= 170 ? 3 : score >= 120 ? 2 : score >= 70 ? 1 : 0;
        qEl.textContent = ""; opts.innerHTML = ""; streakEl.textContent = ""; lc.remove();
        sh.finish(score, stars, ctx.t.correctCount + ": " + correct);
      }
      function next() {
        if (left <= 0) return;
        if (qi >= pool.length) { pool = shuffle(ctx.quizPool); qi = 0; }
        var q = pool[qi++]; lock = false; qStart = Date.now();
        qEl.textContent = q.q;
        opts.innerHTML = "";
        var order = shuffle(q.options.map(function (o, i) { return { o: o, i: i }; }));
        var btns = [];
        order.forEach(function (it) {
          var b = h("button", "g-opt", it.o); b.type = "button";
          b.addEventListener("click", function () {
            if (lock) return; lock = true;
            if (it.i === q.correct) {
              correct++;
              var bonus = Math.max(0, 5 - Math.floor((Date.now() - qStart) / 1000));
              var mult = streak >= 3 ? 2 : 1;
              score += 10 * mult + bonus;
              streak++;
              b.classList.add("right");
            } else {
              streak = 0;
              b.classList.add("wrong");
              btns.forEach(function (x) { if (x._i === q.correct) x.classList.add("right"); });
            }
            streakEl.textContent = streak >= 2 ? "🔥 " + streak + " " + ctx.t.streak + (streak >= 3 ? " ×2" : "") : "";
            setTimeout(next, REDUCED ? 120 : 550);
          });
          b._i = it.i; btns.push(b); opts.appendChild(b);
        });
        lifeBtn.onclick = function () {
          if (lifeUsed) return; lifeUsed = true; lifeBtn.disabled = true;
          var wrongs = shuffle(btns.filter(function (x) { return x._i !== q.correct; }));
          wrongs.slice(0, 2).forEach(function (x) { x.classList.add("hide"); });
        };
      }
      next();
    }
  }

  /* ---------------- 6. Maze chase ---------------- */
  function gameMaze(el, ctx) {
    var sh = makeShell(el, ctx, "mazeT", "mazeI");
    startGate(sh, ctx, play);
    function mulberry(seed) {
      return function () {
        seed |= 0; seed = seed + 0x6D2B79F5 | 0;
        var t = Math.imul(seed ^ seed >>> 15, 1 | seed);
        t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
        return ((t ^ t >>> 14) >>> 0) / 4294967296;
      };
    }
    function buildMaze() {
      var CW = 8, CH = 5, W = CW * 2 + 1, H = CH * 2 + 1;
      var wall = [], x, y;
      for (y = 0; y < H; y++) { wall.push([]); for (x = 0; x < W; x++) wall[y].push(true); }
      var rnd = mulberry(20261127);
      var stack = [[0, 0]], seen = { "0,0": true };
      wall[1][1] = false;
      while (stack.length) {
        var cur = stack[stack.length - 1], cx = cur[0], cy = cur[1];
        var dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(function (d) {
          var nx = cx + d[0], ny = cy + d[1];
          return nx >= 0 && ny >= 0 && nx < CW && ny < CH && !seen[nx + "," + ny];
        });
        if (!dirs.length) { stack.pop(); continue; }
        var d = dirs[Math.floor(rnd() * dirs.length)];
        var nx2 = cx + d[0], ny2 = cy + d[1];
        wall[cy * 2 + 1 + d[1]][cx * 2 + 1 + d[0]] = false;
        wall[ny2 * 2 + 1][nx2 * 2 + 1] = false;
        seen[nx2 + "," + ny2] = true;
        stack.push([nx2, ny2]);
      }
      return { wall: wall, W: W, H: H };
    }
    /* Zone placement (integration-round fix): a zone must never sit
       on a chokepoint. With the seeded maze, the corner (W-2, H-2) is
       the ONLY bridge to the corner (1, H-2): stepping on it while it
       is a wrong zone resets the player, which made that corner's
       questions unwinnable. So zones are chosen greedily from the
       preferred corners, then the farthest floor cells: a candidate
       is accepted only if every zone stays reachable from the start
       without crossing another zone. */
    function pickZones(wall, W, H) {
      var start = { x: 1, y: 1 };
      function reachable(from, to, blocked) {
        var seen = {}, q = [from];
        seen[from.x + "," + from.y] = 1;
        while (q.length) {
          var c = q.shift();
          if (c.x === to.x && c.y === to.y) return true;
          [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) {
            var nx = c.x + d[0], ny = c.y + d[1], k = nx + "," + ny;
            if (nx < 0 || ny < 0 || nx >= W || ny >= H) return;
            if (wall[ny][nx] || blocked[k] || seen[k]) return;
            seen[k] = 1; q.push({ x: nx, y: ny });
          });
        }
        return false;
      }
      function distFrom(from) {
        var dist = {}, q = [from];
        dist[from.x + "," + from.y] = 0;
        while (q.length) {
          var c = q.shift();
          [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) {
            var nx = c.x + d[0], ny = c.y + d[1], k = nx + "," + ny;
            if (nx < 0 || ny < 0 || nx >= W || ny >= H) return;
            if (wall[ny][nx] || dist[k] != null) return;
            dist[k] = dist[c.x + "," + c.y] + 1; q.push({ x: nx, y: ny });
          });
        }
        return dist;
      }
      var dist = distFrom(start);
      var pref = [{ x: W - 2, y: 1 }, { x: 1, y: H - 2 }, { x: W - 2, y: H - 2 }];
      var rest = [];
      for (var y = 0; y < H; y++) for (var x = 0; x < W; x++) {
        if (wall[y][x] || (x === start.x && y === start.y)) continue;
        if (pref.some(function (p) { return p.x === x && p.y === y; })) continue;
        rest.push({ x: x, y: y, d: dist[x + "," + y] || 0 });
      }
      rest.sort(function (a, b) { return b.d - a.d || a.y - b.y || a.x - b.x; });
      var chosen = [];
      pref.concat(rest).forEach(function (cand) {
        if (chosen.length >= 3) return;
        if (cand.x === start.x && cand.y === start.y) return;
        if (wall[cand.y][cand.x]) return;
        if (chosen.some(function (p) { return p.x === cand.x && p.y === cand.y; })) return;
        var blocked = {};
        chosen.forEach(function (p) { blocked[p.x + "," + p.y] = 1; });
        if (!reachable(start, cand, blocked)) return;
        // Invariant: every chosen zone stays reachable from the
        // start with all OTHER chosen zones (and this candidate)
        // blocked. Each later candidate re-verifies it for all
        // earlier ones, so the final set is mutually crossable-free.
        var ok = chosen.every(function (p) {
          var b2 = {};
          chosen.forEach(function (q2) {
            if (q2 !== p) b2[q2.x + "," + q2.y] = 1;
          });
          b2[cand.x + "," + cand.y] = 1;
          return reachable(start, p, b2);
        });
        if (ok) chosen.push({ x: cand.x, y: cand.y });
      });
      return chosen;
    }
    function play() {
      var mz = buildMaze(), W = mz.W, H = mz.H, wall = mz.wall;
      var tile = Math.max(20, Math.floor(Math.min(560, el.clientWidth - 48) / W));
      var wrap = h("div", "g-maze-wrap");
      wrap.style.width = W * tile + "px"; wrap.style.height = H * tile + "px";
      var zx, zy;
      for (zy = 0; zy < H; zy++) for (zx = 0; zx < W; zx++) {
        if (!wall[zy][zx]) continue;
        var c = h("div", "g-maze-cell g-maze-wall");
        c.style.cssText = "left:" + zx * tile + "px;top:" + zy * tile + "px;width:" + tile + "px;height:" + tile + "px";
        wrap.appendChild(c);
      }
      var zonesPos = pickZones(wall, W, H);
      var letters = ctx.lang === "ar" ? ["أ", "ب", "ج"] : ["A", "B", "C"];
      var zoneEls = zonesPos.map(function (p, i) {
        var z = h("div", "g-maze-cell g-maze-zone", letters[i]);
        z.style.cssText = "left:" + p.x * tile + "px;top:" + p.y * tile + "px;width:" + tile + "px;height:" + tile + "px";
        wrap.appendChild(z); return z;
      });
      var orb = h("div", "g-orb");
      orb.style.width = orb.style.height = Math.floor(tile * 0.78) + "px";
      wrap.appendChild(orb);
      var shadows = [0, 1].map(function (k) {
        var s = h("div", "g-shadow");
        s.style.width = s.style.height = Math.floor(tile * 0.8) + "px";
        wrap.appendChild(s);
        return { el: s, x: k ? W - 4 : 3, y: k ? 1 : H - 2, dx: k ? -1 : 1, dy: 0 };
      });
      var legend = h("div", "g-legend");
      var qEl = h("div", "g-q");
      sh.stage.appendChild(qEl); sh.stage.appendChild(legend); sh.stage.appendChild(wrap);
      var pad = h("div", "g-pad");
      [["", "▲", ""], ["◀", "", "▶"], ["", "▼", ""]].forEach(function (row, ri) {
        row.forEach(function (sym, ci) {
          if (!sym) { pad.appendChild(h("span", "sp")); return; }
          var b = h("button", null, sym); b.type = "button";
          var dx = ci - 1, dy = ri - 1;
          b.addEventListener("click", function () { move(dx, dy); });
          pad.appendChild(b);
        });
      });
      sh.stage.appendChild(pad);
      var player = { x: 1, y: 1 }, lives = 3, correctN = 0, score = 0, secs = 0, over = false;
      var questions = shuffle(ctx.quizPool), qi = 0, correctZone = -1;
      function drawPlayer() {
        orb.style.left = (player.x * tile + tile * 0.11) + "px";
        orb.style.top = (player.y * tile + tile * 0.11) + "px";
      }
      function drawShadows() {
        shadows.forEach(function (s) {
          s.el.style.left = (s.x * tile + tile * 0.1) + "px";
          s.el.style.top = (s.y * tile + tile * 0.1) + "px";
        });
      }
      function status() {
        sh.setStatus(ctx.t.score + ": " + score + " · " + ctx.t.lives + ": " + "●".repeat(lives) + "○".repeat(3 - lives) +
          " · " + ctx.t.question + " " + Math.min(correctN + 1, 5) + "/5 · ⏱ " + secs);
      }
      function hitCheck() {
        return shadows.some(function (s) { return s.x === player.x && s.y === player.y; });
      }
      function loseLife() {
        lives--; status();
        wrap.classList.add("g-shake");
        setTimeout(function () { wrap.classList.remove("g-shake"); }, 380);
        player = { x: 1, y: 1 }; drawPlayer();
        if (lives <= 0) end(false);
      }
      function move(dx, dy) {
        if (over) return;
        var nx = player.x + dx, ny = player.y + dy;
        if (nx < 0 || ny < 0 || nx >= W || ny >= H || wall[ny][nx]) return;
        player = { x: nx, y: ny }; drawPlayer();
        var zi = zonesPos.findIndex(function (p) { return p.x === nx && p.y === ny; });
        if (zi !== -1) {
          if (zi === correctZone) {
            correctN++; score += 100;
            zoneEls[zi].style.background = "#2e7d4f"; zoneEls[zi].style.color = "#fff";
            status();
            if (correctN >= 5) { end(true); return; }
            setTimeout(function () { zoneEls.forEach(function (z) { z.style.background = ""; z.style.color = ""; }); nextQ(); }, REDUCED ? 150 : 600);
          } else { loseLife(); }
          return;
        }
        if (hitCheck()) loseLife();
      }
      function nextQ() {
        if (qi >= questions.length) { questions = shuffle(ctx.quizPool); qi = 0; }
        var q = questions[qi++];
        qEl.textContent = q.q;
        var allOpts = q.options.map(function (o, i) { return { o: o, i: i }; });
        if (allOpts.length > 3) {
          var corr = allOpts.filter(function (x) { return x.i === q.correct; });
          var rest = shuffle(allOpts.filter(function (x) { return x.i !== q.correct; })).slice(0, 2);
          allOpts = corr.concat(rest);
        }
        var order = shuffle(allOpts);
        legend.innerHTML = "";
        order.forEach(function (it, zi) {
          var row = h("div", null);
          row.appendChild(h("b", null, letters[zi] + " — "));
          row.appendChild(document.createTextNode(it.o));
          legend.appendChild(row);
          if (it.i === q.correct) correctZone = zi;
        });
        status();
      }
      var enemyTimer = setInterval(function () {
        if (over) return;
        shadows.forEach(function (s) {
          var nx = s.x + s.dx, ny = s.y + s.dy;
          var isZone = zonesPos.some(function (p) { return p.x === nx && p.y === ny; });
          if (nx < 0 || ny < 0 || nx >= W || ny >= H || wall[ny][nx] || isZone) {
            s.dx = -s.dx; s.dy = -s.dy; nx = s.x + s.dx; ny = s.y + s.dy;
            if (nx < 0 || ny < 0 || nx >= W || ny >= H || wall[ny][nx]) return;
          }
          s.x = nx; s.y = ny;
        });
        drawShadows();
        if (hitCheck()) loseLife();
      }, REDUCED ? 1200 : 620);
      regTimer(el, enemyTimer);
      var clock = setInterval(function () { if (!over) { secs++; status(); } }, 1000);
      regTimer(el, clock);
      function end(won) {
        over = true; clearTimers(el);
        score = Math.max(0, score - secs);
        var stars = won ? Math.max(1, lives) : (correctN >= 3 ? 1 : 0);
        sh.finish(score, stars, ctx.t.correctCount + ": " + correctN + "/5");
      }
      function keyHandler(e) {
        var map = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] };
        if (map[e.key] && el.offsetParent !== null) { e.preventDefault(); move(map[e.key][0], map[e.key][1]); }
      }
      document.addEventListener("keydown", keyHandler);
      var touchStart = null;
      wrap.addEventListener("touchstart", function (e) { touchStart = [e.touches[0].clientX, e.touches[0].clientY]; }, { passive: true });
      wrap.addEventListener("touchend", function (e) {
        if (!touchStart) return;
        var dx = e.changedTouches[0].clientX - touchStart[0], dy = e.changedTouches[0].clientY - touchStart[1];
        if (Math.abs(dx) > Math.abs(dy)) move(dx > 0 ? 1 : -1, 0); else move(0, dy > 0 ? 1 : -1);
        touchStart = null;
      }, { passive: true });
      drawPlayer(); drawShadows(); nextQ();
    }
  }

  /* ---------------- 7. Balloon pop ---------------- */
  function gameBalloon(el, ctx) {
    var sh = makeShell(el, ctx, "balloonT", "balloonI");
    startGate(sh, ctx, play);
    var COLORS = ["#28536A", "#C3AA7C", "#3E6E8C", "#8C6D3F", "#07303C", "#5B84A0"];
    function play() {
      var defs = sample(ctx.terms, Math.min(8, ctx.terms.length));
      var di = 0, strikes = 0, done = 0, over = false, startT = Date.now();
      var def = h("div", "g-def");
      var sky = h("div", "g-sky");
      sh.stage.appendChild(def); sh.stage.appendChild(sky);
      var balloons = [], lastSpawn = 0;
      function status() {
        sh.setStatus(ctx.t.score + ": " + Math.max(0, done * 50 - strikes * 10) +
          " · " + done + "/" + defs.length + " · ✖ " + strikes + "/3");
      }
      function setDef() {
        def.innerHTML = "";
        def.appendChild(document.createTextNode(defs[di].g + "  ←  "));
        def.appendChild(h("span", "slot", ctx.lang === "ar" ? "؟" : "?"));
        status();
      }
      function spawn(forceCorrect) {
        var cur = defs[di]; if (!cur) return;
        var isCorrect = forceCorrect || !balloons.some(function (b) { return b.correct; });
        var term = isCorrect ? cur : null;
        if (!term) {
          var others = ctx.terms.filter(function (t) { return t.t !== cur.t; });
          term = others[Math.floor(Math.random() * others.length)];
        }
        var bEl = h("div", "g-balloon");
        var bal = h("div", "bal", term.t);
        bal.style.background = COLORS[Math.floor(Math.random() * COLORS.length)];
        bEl.appendChild(bal); bEl.appendChild(h("div", "str"));
        var b = { el: bEl, correct: isCorrect, x: 10 + Math.random() * (sky.clientWidth - 120), y: 440, speed: (REDUCED ? 14 : 26) + Math.random() * 16, ph: Math.random() * 6.28 };
        bEl.style.left = b.x + "px";
        bEl.addEventListener("pointerdown", function () { pop(b); });
        sky.appendChild(bEl); balloons.push(b);
      }
      function pop(b) {
        if (over || b.dead) return;
        b.dead = true;
        if (b.correct) {
          b.el.classList.add("burst");
          var drop = h("div", "g-drop", defs[di].t);
          drop.style.left = b.x + "px"; drop.style.top = b.y + "px";
          sky.appendChild(drop);
          requestAnimationFrame(function () { drop.style.top = "6px"; });
          setTimeout(function () { drop.remove(); }, 800);
          done++; di++;
          balloons = balloons.filter(function (x) { return !x.dead; });
          balloons.forEach(function (x) { x.el.remove(); });
          balloons = [];
          if (di >= defs.length) { end(); return; }
          setDef();
        } else {
          strikes++;
          b.el.classList.add("burst");
          setTimeout(function () { b.el.remove(); }, 260);
          balloons = balloons.filter(function (x) { return x !== b; });
          status();
          if (strikes >= 3) end();
        }
      }
      function end() {
        over = true; clearTimers(el);
        var stars = done === defs.length && strikes === 0 ? 3 : done === defs.length ? 2 : done >= defs.length - 3 ? 1 : 0;
        sh.finish(Math.max(0, done * 50 - strikes * 10), stars,
          ctx.t.correctCount + ": " + done + "/" + defs.length);
      }
      var last = performance.now();
      function loop(now) {
        if (over) return;
        var dt = Math.min(0.05, (now - last) / 1000); last = now;
        if (now - lastSpawn > 1400 && balloons.length < 5) { spawn(false); lastSpawn = now; }
        balloons = balloons.filter(function (b) {
          b.y -= b.speed * dt; b.ph += dt * 1.4;
          b.el.style.transform = "translate(" + Math.sin(b.ph) * 7 + "px," + b.y + "px)";
          if (b.y < -140) {
            b.el.remove();
            if (b.correct) setTimeout(function () { if (!over) spawn(true); }, 300);
            return false;
          }
          return true;
        });
        regTimer(el, requestAnimationFrame(loop));
      }
      setDef(); spawn(true); spawn(false);
      regTimer(el, requestAnimationFrame(loop));
    }
  }

  /* ---------------- 8. Spin the wheel ---------------- */
  function gameWheel(el, ctx) {
    var sh = makeShell(el, ctx, "wheelT", "wheelI");
    startGate(sh, ctx, play);
    function play() {
      var units = ctx.wheelUnits, N = units.length, seg = 360 / N;
      var colors = ["#28536A", "#C3AA7C", "#07303C", "#3E6E8C"];
      var wrap = h("div", "g-wheel-wrap");
      var wheel = h("div", "g-wheel");
      var grad = units.map(function (_, i) {
        return colors[i % colors.length] + " " + i * seg + "deg " + (i + 1) * seg + "deg";
      }).join(",");
      wheel.style.background = "conic-gradient(from -" + seg / 2 + "deg, " + grad + ")";
      var labelEls = units.map(function (u, i) {
        var segEl = h("div", "g-seg");
        segEl.style.transform = "rotate(" + i * seg + "deg)";
        var sp = h("span", null, u.label);
        segEl.appendChild(sp); wheel.appendChild(segEl); return sp;
      });
      wrap.appendChild(h("div", "g-pointer"));
      wrap.appendChild(wheel);
      wrap.appendChild(h("div", "g-hubdot", "✦"));
      var qBox = h("div");
      var spinBtn = h("button", "g-btn gold", ctx.t.spin); spinBtn.type = "button";
      var sc = h("div", "g-center"); sc.appendChild(spinBtn);
      sh.stage.appendChild(wrap); sh.stage.appendChild(sc); sh.stage.appendChild(qBox);
      var rotation = 0, spins = 5, starsGot = 0, score = 0, busy = false;
      function status() {
        sh.setStatus(ctx.t.score + ": " + score + " · ★ " + starsGot + " · " + spins + " ⟳");
      }
      status();
      spinBtn.addEventListener("click", function () {
        if (busy || spins <= 0) return;
        busy = true; spinBtn.disabled = true; qBox.innerHTML = "";
        var target = Math.floor(Math.random() * N);
        var jitter = (Math.random() - 0.5) * (seg - 14);
        var targetMod = ((-target * seg) % 360 + 360) % 360;
        var curMod = ((rotation % 360) + 360) % 360;
        var delta = ((targetMod + jitter - curMod) % 360 + 360) % 360;
        rotation += 5 * 360 + delta;
        wheel.style.transition = REDUCED ? "none" : "transform 4.4s cubic-bezier(.12,.8,.08,1)";
        wheel.style.transform = "rotate(" + rotation + "deg)";
        setTimeout(function () { ask(target); }, REDUCED ? 60 : 4600);
      });
      function ask(ui) {
        spins--;
        var u = units[ui];
        var qs = ctx.data.unitQuizzes[String(u.n)] || ctx.data.pool;
        var q = qs[Math.floor(Math.random() * qs.length)];
        qBox.innerHTML = "";
        qBox.appendChild(h("div", "g-q", q.q));
        var opts = h("div", "g-opts");
        shuffle(q.options.map(function (o, i) { return { o: o, i: i }; })).forEach(function (it) {
          var b = h("button", "g-opt", it.o); b.type = "button";
          b.addEventListener("click", function () {
            if (it.i === q.correct) {
              b.classList.add("right"); score += 100; starsGot++;
              labelEls[ui].textContent = "★ " + units[ui].label;
            } else {
              b.classList.add("wrong");
              opts.querySelectorAll(".g-opt").forEach(function (x) { x.style.pointerEvents = "none"; });
              b.style.pointerEvents = "auto";
              return;
            }
            opts.querySelectorAll(".g-opt").forEach(function (x) { x.style.pointerEvents = "none"; });
            status();
            setTimeout(function () {
              busy = false; qBox.innerHTML = "";
              if (spins <= 0) {
                var stars = starsGot >= 4 ? 3 : starsGot === 3 ? 2 : starsGot === 2 ? 1 : 0;
                sh.finish(score, stars, "★ " + starsGot + "/5");
              } else spinBtn.disabled = false;
            }, REDUCED ? 150 : 700);
          });
          opts.appendChild(b);
        });
        qBox.appendChild(opts);
        status();
      }
    }
  }

  var MOUNT = {
    memory: gameMemory, order: gameOrder, sort: gameSort, complete: gameComplete,
    challenge: gameChallenge, maze: gameMaze, balloon: gameBalloon, wheel: gameWheel
  };
  Object.keys(MOUNT).forEach(function (k) {
    var fn = MOUNT[k];
    MOUNT[k] = function (el, ctx) { clearTimers(el); fn(el, ctx); };
  });

  /* ---------------- bootstrap ---------------- */
  function dataUrl(lang) {
    var s = document.getElementById("wtn-games-js");
    if (s && s.getAttribute("data-json-" + lang)) return s.getAttribute("data-json-" + lang);
    if (s && s.src) return s.src.replace(/games\.js(\?.*)?$/, "games-data-" + lang + ".json");
    return "assets/games-data-" + lang + ".json";
  }
  var cache = {};
  function loadData(lang) {
    if (!cache[lang]) {
      cache[lang] = fetch(dataUrl(lang)).then(function (r) { return r.json(); });
    }
    return cache[lang];
  }
  function buildCtx(el, data) {
    var lang = el.getAttribute("data-lang") || data.lang;
    var game = el.getAttribute("data-game");
    var unit = el.getAttribute("data-unit");
    var set = el.getAttribute("data-set");
    var ctx = { t: S[lang], lang: lang, game: game, data: data, station: {} };
    ctx.key = game + (unit ? "-u" + unit : "") + (set ? "-" + set : "");
    if (el.getAttribute("data-pairs")) ctx.station.pairs = parseInt(el.getAttribute("data-pairs"), 10);
    if (game === "memory" || game === "balloon") {
      if (unit && unit !== "mix") ctx.terms = data.terms[unit] || [];
      else {
        var seen = {}, all = [];
        Object.keys(data.terms).forEach(function (u) {
          data.terms[u].forEach(function (tm) { if (!seen[tm.t]) { seen[tm.t] = 1; all.push(tm); } });
        });
        ctx.terms = all;
      }
    }
    if (game === "order") {
      if (set === "pillars") ctx.orderItems = (data.pillarsIslam || []).slice();
      else if (set === "ladder") ctx.orderItems = (data.ladder || []).slice();
      else if (set === "units") {
        var from = parseInt(el.getAttribute("data-from") || "1", 10);
        var count = parseInt(el.getAttribute("data-count") || "5", 10);
        ctx.orderItems = data.units.slice(from - 1, from - 1 + count).map(function (u) { return u.short; });
      }
    }
    if (game === "sort") ctx.sortData = { bins: [
      { id: "islam", name: data.units[6].label, items: (data.pillarsIslam || []).slice() },
      { id: "iman", name: data.units[7].label, items: (data.pillarsIman || []).slice() } ] };
    if (game === "complete") {
      var items = [];
      if (!set || set === "phrases" || set === "both") items = items.concat(data.complete[unit] || []);
      if (set === "verses" || set === "both") items = items.concat(data.verses || []);
      ctx.completeItems = items;
    }
    if (game === "challenge" || game === "maze") {
      ctx.quizPool = unit ? (data.unitQuizzes[unit] || data.pool) : data.pool;
    }
    if (game === "wheel") ctx.wheelUnits = data.units.slice(0, 8);
    return ctx;
  }
  function init() {
    renderHubStars();
    document.querySelectorAll(".game-station").forEach(function (el) {
      var lang = el.getAttribute("data-lang") ||
        ((document.documentElement.lang || "ar").indexOf("ar") === 0 ? "ar" : "en");
      loadData(lang).then(function (data) {
        var ctx = buildCtx(el, data);
        if (MOUNT[ctx.game]) MOUNT[ctx.game](el, ctx);
      }).catch(function () {
        el.innerHTML = '<p class="note" role="alert">' + (lang === 'ar'
          ? 'تعذّر تحميل بيانات اللعبة — تحقّق من اتصالك ثم حدّث الصفحة.'
          : 'The game data could not be loaded — check your connection and refresh the page.') + '</p>';
      });
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
