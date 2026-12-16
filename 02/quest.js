/* STORY GAME — walk around the chapter's world, talk to the characters, find and bring things, write characters, say lines out loud.
   Engine: a COPY of the adventure engine from Elena's app (adventure.js), adapted for Wandan:
   adult story, textbook sentences as narration (with the book recordings), tap-a-word in every line, pinyin on demand,
   "Say it" with the tone-curve check (say-pitch.js), comic panels as cutscenes. Her app and files are never touched.
   Data: quest-lines.js (window.QUEST.lines_u1, generated) + the level script below. Pictures: quest/img/. New voices: quest/a/.
   Route: #/quest/<unit>[/new]. Saves at the start of every part (quest.<unit> = { stage, finished, say: {lineId: best} }).
   No fail states: a wrong try explains and lets you try again. */
(window.HANZI_MODS = window.HANZI_MODS || []).push(function (A) {
  'use strict';
  var FX = A.FX, $ = A.$, app = A.app, STROKES = window.STROKES || {};
  var W = 1000, H = 620, IMG = 'quest/img/';
  var Q = window.QUEST || {};

  function T(o) { return A.script() === 't' ? (o.t || o.s) : o.s; }
  // simplified -> traditional for Chinese inside English hints, from the chapter's own line pairs
  var CMAP = null;
  function TC(html) {
    if (A.script() !== 't') return html;
    if (!CMAP) {
      CMAP = { '虫': '蟲', '与': '與', '难': '難', '弃': '棄', '剩': '剩' };
      Object.keys(Q).forEach(function (k) { var L = Q[k]; Object.keys(L || {}).forEach(function (id) { var o = L[id], a = Array.from(o.s || ''), b = Array.from(o.t || ''); if (a.length === b.length) a.forEach(function (c, i) { if (c !== b[i]) CMAP[c] = b[i]; }); }); });
    }
    return String(html).replace(/[\u4e00-\u9fff]/g, function (c) { return CMAP[c] || c; });
  }
  function wait(ms) { return new Promise(function (r) { A.later(r, ms); }); }
  function img(n) { return IMG + n + (/^r_/.test(n) ? '.jpg' : '.png'); }
  function load(id) { return A.store.get('quest.' + id, null) || { stage: 1, finished: false, say: {} }; }
  A.hasQuest = function (uid) { return !!(Q['lines_' + uid] && LEVELS[uid]); };
  var LEVELS = {};

  A.routes.quest = function (p) {
    if (!A.hasQuest(p[0])) return A.go('#/study');
    play(p[0], p[1] === 'new');
  };

  function play(uid, fresh) {
    var st = load(uid), LN = Q['lines_' + uid], COMIC = (window.COMIC || {})[uid] || { cast: {} };
    function save() { A.store.set('quest.' + uid, st); }
    if (fresh) { st.stage = 1; st.finished = false; save(); }
    st.say = st.say || {};
    var alive = true, busy = false, ents = {}, hero, goals = [], heroAnim = null, writer = null, carry = null, rec = null;
    var bounds = { x0: 60, x1: W - 60, y0: 450, y1: 600 }, speed = 0.3;
    var pyOn = A.store.get('quest.py', false);

    app.innerHTML =
      '<div class="adv qst" id="adv">' +
      '<div class="adv-top"><button class="btn" id="advquit" aria-label="Leave the game">✕</button><div class="adv-goal" id="advgoal"></div><div class="adv-bag" id="advbag"></div>' +
      '<button class="btn qst-pybtn' + (pyOn ? ' on' : '') + '" id="advpy" aria-label="Show pinyin">拼</button>' + A.soundBtn() + '</div>' +
      '<div class="adv-vp" id="advvp"><div class="adv-stage" id="advstage"><div class="adv-room" id="advroom"></div></div></div>' +
      '<div class="adv-talk" id="advtalk" hidden></div>' +
      '<div class="adv-modal" id="advmodal" hidden></div></div>';
    A.bindTop(function () {});
    var stage = $('advstage'), vp = $('advvp');
    $('advquit').onclick = function () { A.go('#/study/' + uid); };
    $('advpy').onclick = function () { pyOn = !pyOn; A.store.set('quest.py', pyOn); this.classList.toggle('on', pyOn); document.body.classList.toggle('qst-py', pyOn); };
    document.body.classList.toggle('qst-py', pyOn);
    A.onLeave(function () { alive = false; stopWriter(); stopRec(true); if (heroAnim) cancelAnimationFrame(heroAnim); window.removeEventListener('resize', fit); document.body.classList.remove('qst-py'); });
    var scale = 1;
    function fit() {
      var w = vp.clientWidth, h = vp.clientHeight;
      scale = Math.min(w / W, h / H);
      stage.style.transform = 'translate(' + ((w - W * scale) / 2) + 'px,' + ((h - H * scale) / 2) + 'px) scale(' + scale + ')';
    }
    window.addEventListener('resize', fit); fit();

    /* ---------- world entities ---------- */
    function depth(y) { return 0.86 + 0.26 * Math.max(0, Math.min(1, (y - 400) / 200)); }
    function ent(id, o) {
      var e = { id: id, x: o.x, y: o.y, h: o.h, flip: !!o.flip, flat: !!o.flat };
      var el = document.createElement('div'); el.className = 'adv-ent' + (o.cls ? ' ' + o.cls : ''); el.setAttribute('data-id', id);
      el.innerHTML = '<img draggable="false" alt="" src="' + img(o.img) + '" style="height:' + o.h + 'px">';
      e.el = el; e.im = el.firstChild; stage.appendChild(el); ents[id] = e; place(e); return e;
    }
    function place(e) {
      var d = e.flat ? 1 : depth(e.y);
      e.el.style.transform = 'translate(' + e.x + 'px,' + e.y + 'px) scale(' + (e.flip ? -d : d) + ',' + d + ')';
      e.el.style.zIndex = Math.round(e.y);
    }
    function setImg(e, n) { if (e && e.im) e.im.src = img(n); }
    function remove(id) { var e = ents[id]; if (e && e.el.parentNode) e.el.parentNode.removeChild(e.el); delete ents[id]; }
    function person(id, x, y, o) { o = o || {}; var P = PEOPLE[id]; return ent(id, { img: o.img || P.img, x: x, y: y, h: o.h || P.h, flip: o.flip, cls: 'adv-npc' }); }
    function thing(id, im, x, y, h, o) { o = o || {}; return ent(id, { img: im, x: x, y: y, h: h, flat: true, cls: o.glow === false ? '' : 'adv-thing' }); }
    function room(name) {
      clearGoals(); Object.keys(ents).forEach(remove); carry = null; $('advgoal').innerHTML = '';
      $('advroom').style.backgroundImage = "url('" + img(name) + "')";
    }
    function addHero(x, y) { hero = ent('hero', { img: 'hero_stand', x: x, y: y, h: PEOPLE.hero.h, cls: 'adv-hero' }); return hero; }

    /* ---------- walking (two side frames; the picture faces right, flipped to go left) ---------- */
    var walkDone = null, heroPose = null;
    function clampXY(x, y) { return { x: Math.max(bounds.x0, Math.min(bounds.x1, x)), y: Math.max(bounds.y0, Math.min(bounds.y1, y)) }; }
    function walkTo(x, y) {
      var p = clampXY(x, y);
      if (heroAnim) cancelAnimationFrame(heroAnim);
      if (walkDone) { var r = walkDone; walkDone = null; r(false); }
      heroPose = null;
      return new Promise(function (resolve) {
        walkDone = resolve;
        var sx = hero.x, sy = hero.y, dx = p.x - sx, dy = p.y - sy, dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 6) { walkDone = null; stand(); return resolve(true); }
        var t0 = performance.now(), dur = dist / speed;
        if (Math.abs(dx) > 4) hero.flip = dx < 0;
        function step(now) {
          if (!alive) return;
          var k = Math.min(1, (now - t0) / dur);
          hero.x = sx + dx * k; hero.y = sy + dy * k;
          if (carry) { setImg(hero, carry); var gy = hero.y; hero.y -= Math.abs(Math.sin((now - t0) / 140)) * 6; place(hero); hero.y = gy; }
          else { setImg(hero, Math.floor((now - t0) / 220) % 2 ? 'walk_2' : 'walk_1'); place(hero); }
          if (k < 1) { heroAnim = requestAnimationFrame(step); return; }
          heroAnim = null; stand();
          if (walkDone) { var r = walkDone; walkDone = null; r(true); }
        }
        heroAnim = requestAnimationFrame(step);
      });
    }
    function stand() { if (!carry) hero.flip = false; setImg(hero, carry || 'hero_stand'); place(hero); }
    function pose(n, ms) {
      setImg(hero, n); heroPose = n; hero.flip = false; place(hero);
      if (ms) A.later(function () { if (heroPose === n && !heroAnim && alive) setImg(hero, carry || 'hero_stand'); }, ms);
    }
    function setCarry(n) { carry = n; stand(); }

    /* ---------- goals: a bouncing arrow; tap it (or the thing) = walk there, then act ---------- */
    function clearGoals() { goals.forEach(function (g) { if (g.mark && g.mark.parentNode) g.mark.parentNode.removeChild(g.mark); }); goals = []; }
    function goal(id, spot, fn) {
      var e = ents[id]; if (!e) throw new Error('story game goal without a thing on the map: ' + id);
      var m = document.createElement('div'); m.className = 'adv-mark'; m.textContent = '👇';
      m.style.transform = 'translate(' + e.x + 'px,' + (e.y - e.h * (e.flat ? 1 : depth(e.y)) - 8) + 'px)';
      stage.appendChild(m);
      goals.push({ id: id, spot: spot, fn: fn, mark: m });
    }
    function dropGoal(id) { goals = goals.filter(function (g) { if (g.id === id) { if (g.mark.parentNode) g.mark.parentNode.removeChild(g.mark); return false; } return true; }); }
    function go(id, spot, fn) { return new Promise(function (r) { goal(id, spot, function () { dropGoal(id); if (!goals.length) $('advgoal').innerHTML = ''; return Promise.resolve(fn ? fn() : null).then(r); }); }); }

    stage.addEventListener('pointerdown', function (ev) {
      if (busy || !alive) return;
      var r = stage.getBoundingClientRect(), x = (ev.clientX - r.left) / scale, y = (ev.clientY - r.top) / scale;
      var hit = ev.target.closest ? ev.target.closest('.adv-ent,.adv-mark') : null, g = null;
      if (hit && hit.classList.contains('adv-mark')) { goals.forEach(function (q) { if (q.mark === hit) g = q; }); }
      else if (hit) { var id = hit.getAttribute('data-id'); goals.forEach(function (q) { if (q.id === id) g = q; }); }
      if (g) {
        busy = true;
        walkTo(g.spot[0], g.spot[1]).then(function (arrived) {
          if (!arrived || !alive) { busy = false; return; }
          return Promise.resolve(g.fn()).then(function () { busy = false; }, function (e) { busy = false; if (window.console) console.error('quest', e); });
        });
        return;
      }
      if (hit && hit.classList.contains('adv-npc')) { bump(hit); return; }
      walkTo(x, y);
    });
    function bump(el) { el.classList.remove('adv-bump'); void el.offsetWidth; el.classList.add('adv-bump'); FX.pop(); }

    function setGoal(html) { var g = $('advgoal'); g.innerHTML = TC(html); g.classList.remove('adv-flash'); void g.offsetWidth; g.classList.add('adv-flash'); }
    function zh(o) { return '<span class="adv-zt">' + A.esc(T(o)) + '</span>'; }

    /* ---------- lines: text with tap-a-word, pinyin on demand, the right recording ---------- */
    function sayLine(id, force) { var L = LN[id]; return L && L.a ? FX.clip(L.a, force, false) : null; }
    function lineRow(s) { return '<span class="wordrow">' + (s.match(/[^，。！？、：；…—]+[，。！？、：；…—"”」]*|[，。！？、：；…—"”」]+/g) || [s]).map(function (u) { return '<span class="adv-u">' + A.esc(u) + '</span>'; }).join('') + '</span>'; }
    function lineHTML(id, cls) {
      var L = LN[id];
      return '<div class="adv-zh qst-tap ' + (cls || '') + '" data-line="' + id + '">' + lineRow(T(L)) + '</div>' +
        '<div class="adv-py qst-pyrow">' + A.pinyinHTML(L.py, null, 'sm') + '</div>' +
        '<div class="adv-en" hidden>' + A.esc(L.en) + '</div>';
    }
    function bindTaps(root) {
      Array.prototype.forEach.call(root.querySelectorAll('.qst-tap'), function (el) {
        el.onclick = function (ev) {
          var en = el.parentNode.querySelector('.adv-en');
          var toggle = function () { if (en) en.hidden = !en.hidden; };
          if (!(A.wordTap && A.wordTap(ev, el, toggle))) toggle();
        };
      });
    }

    /* ---------- talking ---------- */
    function talk(seq) { return seq.reduce(function (p, it) { return p.then(function () { return alive ? talkOne(it) : null; }); }, Promise.resolve()); }
    function who(it) {   // name + face for a line: hero, narrator, or someone from the comic cast
      if (it.n === 'hero') return { name: '我', face: 'hero_wave' };
      if (it.n === 'nar') return { name: T({ s: '旁白', t: '旁白' }), face: null };
      var c = COMIC.cast[it.n] || PEOPLE[it.n] && PEOPLE[it.n].name || { s: '' };
      var P = PEOPLE[it.e] || {};
      return { name: T(c), face: P.face || P.img };
    }
    function talkOne(it) {
      var L = LN[it.line], box = $('advtalk'), w = who(it), e = it.e && ents[it.e];
      if (!L) return Promise.resolve();
      if (it.n === 'hero') pose('hero_wave', 1800);
      else if (e) { if (it.img) setImg(e, it.img); e.el.classList.add('adv-talking'); }
      box.hidden = false;
      box.innerHTML =
        '<div class="adv-talk-in' + (it.n === 'nar' ? ' qst-nar' : '') + '">' +
        '<div class="adv-face">' + (w.face ? '<img src="' + img(w.face) + '" alt="">' : '<span class="qst-book">📖</span>') + '</div>' +
        '<div class="adv-say"><div class="adv-name">' + A.esc(w.name) + (L.book ? ' <span class="clit" title="The textbook\'s own words">' + T({ s: '书', t: '書' }) + '</span>' : '') + '</div>' +
        lineHTML(it.line) + '</div>' +
        '<div class="adv-btns"><button class="btn adv-hear" aria-label="Hear it">🔊</button><button class="btn adv-enb">EN</button>' +
        '<button class="btn primary adv-next">Next ▶</button></div></div>';
      bindTaps(box);
      sayLine(it.line, false);
      return new Promise(function (resolve) {
        box.querySelector('.adv-hear').onclick = function () { sayLine(it.line, true); };
        box.querySelector('.adv-enb').onclick = function () { var en = box.querySelector('.adv-en'); en.hidden = !en.hidden; };
        box.querySelector('.adv-next').onclick = function () {
          FX.pop(); box.hidden = true;
          if (e && it.n !== 'hero') { if (it.keep) setImg(e, it.keep); e.el.classList.remove('adv-talking'); }
          resolve();
        };
      });
    }
    function narrate(html, btn) {   // an English instruction in the talk box
      var box = $('advtalk'); box.hidden = false;
      box.innerHTML = '<div class="adv-talk-in adv-note"><div class="adv-face"><img src="' + img('hero_think') + '" alt=""></div><div class="adv-say adv-notetxt">' + TC(html) + '</div>' +
        '<div class="adv-btns"><button class="btn primary adv-next">' + (btn || 'OK ▶') + '</button></div></div>';
      return new Promise(function (resolve) { box.querySelector('.adv-next').onclick = function () { FX.pop(); box.hidden = true; resolve(); }; });
    }

    /* ---------- modals ---------- */
    function modal(html, cls) { var m = $('advmodal'); m.hidden = false; m.className = 'adv-modal ' + (cls || ''); m.innerHTML = '<div class="adv-card2">' + TC(html) + '</div>'; return m; }
    function closeModal() { var m = $('advmodal'); m.hidden = true; m.innerHTML = ''; }

    // a reading check: opts [{s,t} or label, img?, ok, why?]; a wrong pick says why (or "look again"), then you try again
    function check(title, q, opts, why) {
      if (!opts[0].img && opts.some(function (o) { return o.s || o.label.length > 12; })) opts = A.shuffle(opts.slice());
      var m = modal('<div class="adv-q-title">' + title + '</div><div class="adv-q">' + q + '</div><div class="adv-opts qst-opts">' + opts.map(function (o, i) {
        return '<button class="adv-opt" data-i="' + i + '">' + (o.img ? '<img src="' + img(o.img) + '" alt="">' : '') + '<span>' + (o.s ? zh(o) : A.esc(o.label)) + '</span></button>';
      }).join('') + '</div><div class="adv-q-msg" id="advqmsg"></div>', 'adv-check');
      return new Promise(function (resolve) {
        Array.prototype.forEach.call(m.querySelectorAll('.adv-opt'), function (b) {
          b.onclick = function () {
            var o = opts[+b.getAttribute('data-i')];
            if (o.ok) { FX.ding(); b.classList.add('ok'); $('advqmsg').innerHTML = why ? '<span class="qst-why">' + TC(why) + '</span>' : ''; A.later(function () { closeModal(); resolve(); }, why ? 2200 : 800); }
            else { FX.oops(); b.classList.add('no'); $('advqmsg').innerHTML = TC(o.no || 'Not quite. Read it again 👀'); A.later(function () { b.classList.remove('no'); }, 600); }
          };
        });
      });
    }
    // choose what to say: Chinese options; the right one is said out loud by the hero
    function reply(prompt, opts, line) {
      opts = A.shuffle(opts.slice());
      var m = modal('<div class="adv-q-title">What do you say? 💬</div><div class="adv-q qst-prompt">' + prompt + '</div><div class="qst-replies">' + opts.map(function (o, i) {
        return '<button class="qst-reply" data-i="' + i + '"><span class="qst-rzh">' + A.esc(T(o)) + '</span>' + (o.py ? '<span class="qst-pyrow">' + A.pinyinHTML(o.py, null, 'sm') + '</span>' : '') + '</button>';
      }).join('') + '</div><div class="adv-q-msg" id="advqmsg"></div>', 'qst-replycard');
      return new Promise(function (resolve) {
        Array.prototype.forEach.call(m.querySelectorAll('.qst-reply'), function (b) {
          b.onclick = function () {
            var o = opts[+b.getAttribute('data-i')];
            if (o.ok) { FX.ding(); b.classList.add('ok'); A.later(function () { closeModal(); resolve(line ? talk([{ n: 'hero', line: line }]) : null); }, 600); }
            else { FX.oops(); b.classList.add('no'); $('advqmsg').innerHTML = TC(o.no); A.later(function () { b.classList.remove('no'); }, 600); }
          };
        });
      });
    }

    function stopWriter() { if (writer) { try { writer.cancelQuiz(); } catch (e) { /* ignore */ } writer = null; } }
    // write one character of a word (the blank), checked stroke by stroke
    function write(w, note) {
      var word = Array.from(T(w)), py = w.py.split(' '), ch = word[w.b];
      var m = modal(
        '<div class="adv-w-top"><div><div class="adv-w-word">' + word.map(function (c, i) { return i === w.b ? '<span class="adv-slot" id="advslot"></span>' : '<span class="adv-fix">' + A.glyph(c) + '</span>'; }).join('') + '</div>' +
        '<div class="adv-w-py">' + A.pinyinHTML(w.py, null, '') + '</div><div class="adv-w-en">' + A.esc(note || w.en) + '</div></div></div>' +
        '<div class="adv-w-board board" id="advboard"></div>' +
        '<div class="adv-w-tools"><button class="btn" id="advpeek">💡 Peek</button><span class="hint" id="hint"></span></div>', 'adv-write');
      var box = $('advboard'); box.setAttribute('data-ch', ch);
      var short = window.innerHeight < 520 && window.innerWidth > window.innerHeight;
      var size = short ? Math.max(180, Math.min(300, window.innerHeight - 76, Math.floor(window.innerWidth * 0.45))) : Math.min(300, Math.max(200, Math.floor(Math.min(window.innerWidth * 0.62, window.innerHeight * 0.45))));
      box.style.width = size + 'px'; box.style.height = size + 'px';
      return new Promise(function (resolve) {
        if (typeof HanziWriter === 'undefined' || !STROKES[ch]) { closeModal(); return resolve(); }
        stopWriter();
        var me = writer = HanziWriter.create(box, ch, {
          width: size - 4, height: size - 4, padding: Math.round(size * 0.07), showOutline: false, showCharacter: false,
          strokeColor: A.cssVar('--stroke'), outlineColor: A.cssVar('--outline-c'), highlightColor: A.cssVar('--hl'),
          highlightCompleteColor: A.cssVar('--hlc'), drawingColor: A.cssVar('--draw'),
          drawingWidth: Math.max(10, Math.round(size * 0.035)), strokeAnimationSpeed: 1, delayBetweenStrokes: 250,
          charDataLoader: function (c, ok, fail) { if (STROKES[c]) ok(STROKES[c]); else fail(); }
        });
        $('advpeek').onclick = function () { if (writer) { writer.showOutline(); A.later(function () { if (writer) writer.hideOutline(); }, 1800); } };
        me.quiz({
          leniency: 1.3, showHintAfterMisses: 2, markStrokeCorrectAfterMisses: 4, highlightOnComplete: true,
          onMistake: function () { A.hint(A.nudgeHTML()); },
          onCorrectStroke: function () { A.hint(''); FX.tink(); },
          onComplete: function () {
            if (writer !== me || !alive) return;
            writer = null;
            $('advslot').innerHTML = A.glyph(ch); $('advslot').classList.add('done');
            FX.ding(); FX.confetti({ x: 0.5, y: 0.45, n: 40 }); A.showPraise(FX.praise(), false);
            if (w.v) A.say(w.v, false);
            A.later(function () { closeModal(); pose('hero_cheer', 1400); resolve(); }, 1500);
          }
        });
      });
    }

    /* ---------- say it out loud: your tone curve over the recording's ---------- */
    var actx = null, natCache = {};
    function ac() { if (!actx) actx = new (window.AudioContext || window.webkitAudioContext)(); if (actx.state === 'suspended') actx.resume(); return actx; }
    function mono(b) { var n = b.length, out = new Float32Array(n); for (var c = 0; c < b.numberOfChannels; c++) { var d = b.getChannelData(c); for (var i = 0; i < n; i++) out[i] += d[i] / b.numberOfChannels; } return out; }
    function native(url) {
      if (natCache[url]) return Promise.resolve(natCache[url]);
      return fetch(url).then(function (r) { return r.arrayBuffer(); }).then(function (ab) { return new Promise(function (ok, no) { ac().decodeAudioData(ab, ok, no); }); })
        .then(function (b) { natCache[url] = { buf: b, tr: window.SAYPITCH.track(mono(b), b.sampleRate) }; return natCache[url]; });
    }
    function stopRec(drop) {
      if (!rec) return null; var r = rec; rec = null;
      clearTimeout(r.timer); try { r.src.disconnect(); r.proc.disconnect(); } catch (e) { /* ignore */ }
      r.stream.getTracks().forEach(function (t) { t.stop(); });
      if (drop) return null;
      var n = r.chunks.reduce(function (s, x) { return s + x.length; }, 0), all = new Float32Array(n), o = 0;
      r.chunks.forEach(function (x) { all.set(x, o); o += x.length; });
      return { samples: all, rate: ac().sampleRate };
    }
    function sayIt(id, note) {
      var L = LN[id], url = L.word || L.a, mine = null;
      var m = modal('<div class="adv-q-title">Say it out loud 🎙</div>' + (note ? '<div class="adv-w-en">' + note + '</div>' : '') +
        '<div class="qst-saybox">' + (L.word ? '<div class="adv-zh">' + A.esc(T(L)) + '</div><div class="adv-py qst-pyrow">' + A.pinyinHTML(L.py, null, 'sm') + '</div><div class="adv-en" hidden>' + A.esc(L.en) + '</div>' : lineHTML(id)) + '</div>' +
        '<canvas class="qst-cv" id="qcv" width="900" height="260"></canvas>' +
        '<div class="qst-legend"><span class="qst-k nat"></span> recording <span class="qst-k me"></span> you</div>' +
        '<div class="qst-score" id="qscore">Listen first, then record yourself.</div>' +
        '<div class="qst-sayrow"><button class="btn" id="qlisten">▶ Listen</button><button class="btn primary" id="qrec">🎙 Record</button><button class="btn" id="qme" disabled>▶ Me</button>' +
        '<button class="btn" id="qskip">Skip ⏭</button><button class="btn primary" id="qnext" hidden>Next ▶</button></div>', 'qst-saycard');
      bindTaps(m);
      function draw() {
        var cv = $('qcv'); if (!cv) return; var g = cv.getContext('2d'), Wd = cv.width, Hd = cv.height, top = 14, bot = 40;
        g.clearRect(0, 0, Wd, Hd);
        g.strokeStyle = 'rgba(128,128,128,.35)'; g.lineWidth = 1;
        for (var k = -1; k <= 1; k++) { var y0 = top + (Hd - top - bot) * (0.5 - k * 0.33); g.beginPath(); g.moveTo(8, y0); g.lineTo(Wd - 8, y0); g.stroke(); }
        var chars = Array.from(T(L).replace(/[，。！？、：；…—"“”]/g, ''));
        g.fillStyle = A.cssVar('--muted') || '#999'; g.font = '26px "PingFang SC", "PingFang TC", sans-serif'; g.textAlign = 'center';
        chars.forEach(function (c, i) { g.fillText(c, 8 + (Wd - 16) * (i + 0.5) / chars.length, Hd - 10); });
        function curve(tr, color) {   // only where a pitch was found: a gap in the voice is a gap in the line
          var pts = (tr || []).filter(function (o) { return o.st != null; }); if (pts.length < 3) return;
          var t0 = pts[0].t, t1 = pts[pts.length - 1].t, mean = pts.reduce(function (a, o) { return a + o.st; }, 0) / pts.length, prev = null;
          g.strokeStyle = color; g.lineWidth = 6; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath();
          pts.forEach(function (o) {
            var x = 8 + (Wd - 16) * (o.t - t0) / Math.max(1e-6, t1 - t0), y = top + (Hd - top - bot) * (0.5 - Math.max(-9, Math.min(9, o.st - mean)) / 18);
            if (prev && o.t - prev.t < 0.09) g.lineTo(x, y); else g.moveTo(x, y);
            prev = o;
          });
          g.stroke();
        }
        if (natCache[url]) curve(natCache[url].tr, '#7fb2e5');
        if (mine) curve(mine.tr, '#f0a04b');
      }
      native(url).then(draw).catch(function () { $('qscore').textContent = 'Could not load the recording.'; });
      return new Promise(function (resolve) {
        function done() { stopRec(true); closeModal(); resolve(); }
        $('qlisten').onclick = function () { FX.clip(url, true, false); };
        $('qskip').onclick = function () { FX.pop(); done(); };
        $('qnext').onclick = function () { FX.pop(); done(); };
        $('qme').onclick = function () { if (!mine) return; var s = ac().createBufferSource(); s.buffer = mine.buf; s.connect(ac().destination); s.start(); };
        $('qrec').onclick = function () {
          var b = this;
          if (rec) { finish(); return; }
          if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !window.SAYPITCH) { $('qscore').textContent = 'This browser cannot record. Tap Skip.'; return; }
          var c = ac();
          navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } }).then(function (stream) {
            if (!alive || !$('qrec')) { stream.getTracks().forEach(function (t) { t.stop(); }); return; }
            var src = c.createMediaStreamSource(stream), proc = c.createScriptProcessor(4096, 1, 1), chunks = [];
            proc.onaudioprocess = function (e) { chunks.push(new Float32Array(e.inputBuffer.getChannelData(0))); };
            src.connect(proc); proc.connect(c.destination);
            var maxMs = ((natCache[url] ? natCache[url].buf.duration : 4) + 3) * 1000;
            rec = { stream: stream, src: src, proc: proc, chunks: chunks, timer: setTimeout(finish, maxMs) };
            b.classList.add('on'); b.textContent = '■ Stop'; $('qscore').textContent = 'Recording… say it, then tap Stop.';
          }).catch(function (e) { $('qscore').textContent = 'Microphone blocked (' + (e && e.name || e) + '). Allow it in Settings › Safari, or tap Skip.'; });
        };
        function finish() {
          var got = stopRec(false), b = $('qrec'); if (!b) return;
          b.classList.remove('on'); b.textContent = '🎙 Again';
          if (!got || got.samples.length < got.rate * 0.3) { $('qscore').textContent = 'That was too short. Tap Record, say it, then Stop.'; return; }
          var buf = ac().createBuffer(1, got.samples.length, got.rate); buf.getChannelData(0).set(got.samples);
          mine = { buf: buf, tr: window.SAYPITCH.track(got.samples, got.rate) }; $('qme').disabled = false;
          native(url).then(function (n) {
            var s = window.SAYPITCH.match(n.tr, mine.tr), best = st.say[id] || 0;
            if (s > best) { st.say[id] = s; save(); }
            $('qscore').innerHTML = '<b>' + s + '</b> / 100 · ' + (s >= 70 ? '<span class="qst-ok">Tones match! 🎉</span>' : s >= 50 ? 'Close. Compare the two lines.' : 'The tones differ. Look where the orange line goes the other way.');
            if (s >= 70) { FX.ding(); if (best < 70) A.earn(3); } else FX.tink();
            $('qnext').hidden = false; $('qskip').hidden = true; draw();
          });
        }
      });
    }

    /* ---------- other moments ---------- */
    function panel(p, lines) {   // a comic panel as a cutscene, with the textbook lines under it
      var m = modal('<img class="qst-panel" src="comic/' + uid + '/' + p + '.jpg" alt="">' +
        lines.map(function (id) { return '<div class="qst-pline"><button class="btn qst-ph" data-l="' + id + '" aria-label="Hear it">🔊</button><div>' + lineHTML(id) + '</div></div>'; }).join('') +
        '<div class="startrow"><button class="btn primary big" id="advok">Next ▶</button></div>', 'qst-panelcard');
      bindTaps(m);
      Array.prototype.forEach.call(m.querySelectorAll('.qst-ph'), function (b) { b.onclick = function () { sayLine(b.getAttribute('data-l'), true); }; });
      if (lines[0]) sayLine(lines[0], false);
      return new Promise(function (resolve) { $('advok').onclick = function () { FX.pop(); closeModal(); resolve(); }; });
    }
    function note(id, title, btn) {   // a paper note to read (and carry)
      var m = modal('<div class="adv-q-title">' + title + '</div><div class="qst-note">' + lineHTML(id, 'qst-hand') + '</div>' +
        '<div class="startrow"><button class="btn" id="qnh">🔊</button><button class="btn" id="qne">EN</button><button class="btn primary big" id="advok">' + (btn || 'Take it ▶') + '</button></div>', 'qst-notecard');
      bindTaps(m);
      $('qnh').onclick = function () { sayLine(id, true); };
      $('qne').onclick = function () { var en = m.querySelector('.adv-en'); en.hidden = !en.hidden; };
      return new Promise(function (resolve) { $('advok').onclick = function () { FX.pop(); closeModal(); resolve(); }; });
    }
    function partCard(n, title, en) {
      var m = modal('<div class="adv-part">Part ' + n + ' of 5</div><div class="adv-part-zh">' + zh(title) + '</div><div class="adv-part-en">' + en + '</div>' +
        '<div class="startrow"><button class="btn primary big" id="advok">Let\'s go ▶</button></div>', 'adv-partcard');
      return new Promise(function (resolve) { $('advok').onclick = function () { FX.pop(); closeModal(); resolve(); }; });
    }
    function swat(n) {   // chase the mosquitoes away: tap each one before it flies off again
      var m = modal('<div class="adv-q-title">' + zh({ s: '赶蚊子！', t: '趕蚊子！' }) + ' Chase the mosquitoes away so she can sleep. <b id="qsw">0 / ' + n + '</b></div>' +
        '<div class="qst-night" id="qnight"><img src="comic/' + uid + '/p13.jpg" alt=""></div>', 'qst-swatcard');
      return new Promise(function (resolve) {
        var box = $('qnight'), got = 0, bugs = [];
        function spot(b) { b.style.left = (8 + Math.random() * 78) + '%'; b.style.top = (8 + Math.random() * 70) + '%'; b.style.transform = 'scaleX(' + (Math.random() < 0.5 ? -1 : 1) + ')'; }
        for (var i = 0; i < n; i++) {
          var b = document.createElement('button'); b.className = 'qst-bug'; b.setAttribute('aria-label', 'Mosquito');
          b.innerHTML = '<img src="' + img('o_mosquito') + '" alt="">'; box.appendChild(b); spot(b); bugs.push(b);
          b.onpointerdown = (function (bb) { return function (e) {
            e.preventDefault(); if (bb.classList.contains('gone')) return;
            bb.classList.add('gone'); FX.pop(); got++; $('qsw').textContent = got + ' / ' + n;
            if (got >= n) { clearInterval(tm); FX.ding(); FX.confetti({ x: 0.5, y: 0.4, n: 50 }); A.later(function () { closeModal(); resolve(); }, 1000); }
          }; })(b);
        }
        var tm = setInterval(function () { if (!alive || !box.isConnected) { clearInterval(tm); return; } bugs.forEach(function (b) { if (!b.classList.contains('gone') && Math.random() < 0.4) spot(b); }); }, 2200);
      });
    }
    function slide(e, x, y, ms) { e.el.style.transition = 'transform ' + ms + 'ms linear'; e.x = x; e.y = y; place(e); return wait(ms + 60).then(function () { if (e.el) e.el.style.transition = ''; }); }
    function won(n) { A.earn(10); st.stage = n; save(); return wait(400); }
    function finish(o) {
      var first = !st.finished;
      st.finished = true; st.stage = 1; save();
      var pay = first ? 30 : 10; A.earn(pay);
      var tried = Object.keys(st.say).length, said = Object.keys(st.say).filter(function (k) { return st.say[k] >= 70; }).length;
      return A.showWin({
        emoji: o.emoji, title: o.title, accent: o.accent, stars: 3,
        lines: [o.line, (tried ? 'Your tones matched on ' + said + ' of the ' + o.sayN + ' 🎙 lines. ' : 'Next time, try the 🎙 lines out loud. ') + 'You earned ⭐ ' + pay + '!'],
        primary: { label: '📖 Back to the chapter', fn: function () { A.go('#/study/' + uid); } },
        secondary: { label: '↻ Play again', fn: function () { if (location.hash === '#/quest/' + uid) window.dispatchEvent(new HashChangeEvent('hashchange')); else A.go('#/quest/' + uid); } }
      });
    }
    function run(parts) {
      parts.reduce(function (p, f, i) { return i + 1 < st.stage ? p : p.then(function () { return alive ? f() : null; }); }, Promise.resolve())
        .catch(function (e) { if (window.console) console.error('quest', e); });
    }

    var PEOPLE = {
      hero: { img: 'hero_stand', h: 300 },
      host: { img: 'host_stand', face: 'host_talk', h: 310, name: { s: '主持人', t: '主持人' } },
      judge: { img: 'judge_stand', h: 296 },
      judge2: { img: 'judge2_stand', h: 300 },
      c1: { img: 'c1_stand', face: 'c1_talk', h: 310 },
      c2: { img: 'c2_stand', h: 310 },
      c3: { img: 'sofa_shh', h: 290 }
    };
    var G = { st: st, ents: ents, bounds: bounds, LN: LN, T: T, zh: zh, img: img, wait: wait, room: room, addHero: addHero, person: person, thing: thing,
      remove: remove, setImg: setImg, place: place, pose: pose, setCarry: setCarry, walkTo: walkTo, go: go, goal: goal, dropGoal: dropGoal, clearGoals: clearGoals,
      setGoal: setGoal, talk: talk, narrate: narrate, check: check, reply: reply, write: write, sayIt: sayIt, panel: panel, note: note, partCard: partCard,
      swat: swat, slide: slide, won: won, finish: finish, run: run, save: save, PEOPLE: PEOPLE };
    LEVELS[uid](G);
  }

  /* =================== CHAPTER 1: 最恩爱的夫妻 =================== */
  LEVELS.u1 = function (G) {
    var ents = G.ents, zh = G.zh;
    function n(line, x) { return Object.assign({ n: 'nar', line: line }, x || {}); }
    var W = {   // characters to write: word, blank position
      en: { s: '恩爱', t: '恩愛', py: 'en1 ai4', b: 0, en: 'loving (of a couple)', v: { s: '恩爱' } },
      dong: { s: '感动', t: '感動', py: 'gan3 dong4', b: 1, en: 'moved, touched (a person feels it)', v: { s: '感动' } },
      bin: { s: '相敬如宾', t: '相敬如賓', py: 'xiang1 jing4 ru2 bin1', b: 3, en: 'treat each other with respect, like guests', v: { s: '相敬如宾' } },
      bie: { s: '别出声', t: '別出聲', py: 'bie2 chu1 sheng1', b: 0, en: "don't make a sound", v: { s: '别' } },
      wen: { s: '蚊子', t: '蚊子', py: 'wen2 zi5', b: 0, en: 'mosquito', v: { s: '蚊子' } }
    };

    /* ---------- part 1: the lobby ---------- */
    function part1() {
      G.st.stage = 1; G.save();
      G.room('r_lobby'); G.bounds.y0 = 420; G.bounds.y1 = 600;
      G.addHero(160, 540); G.person('host', 780, 520, { flip: true });
      G.thing('list', 'o_clip', 330, 300, 62);
      return G.partCard(1, { s: '电台大厅', t: '電台大廳' }, 'Your first day as an intern at the radio station. Today they choose the most loving couple.')
        .then(function () { return G.talk([n('r0.0')]); })
        .then(function () { G.setGoal('Say hello to the <b>host</b> 👇'); return G.go('host', [640, 530], function () { return G.talk([{ e: 'host', n: 'host', line: 'Q01' }]); }); })
        .then(function () { return G.reply('The host welcomes you. Answer him:', [
          { s: '您好！我是新来的实习生，今天来帮忙。', t: '您好！我是新來的實習生，今天來幫忙。', py: 'nin2 hao3 wo3 shi4 xin1 lai2 de5 shi2 xi2 sheng1 jin1 tian1 lai2 bang1 mang2', ok: true },
          { s: '您好！我是来参加比赛的夫妻。', t: '您好！我是來參加比賽的夫妻。', py: 'nin2 hao3 wo3 shi4 lai2 can1 jia1 bi3 sai4 de5 fu1 qi1', no: 'You are not a couple in the contest: you are the new intern (实习生).' },
          { s: '对不起，我不是这里的人。', t: '對不起，我不是這裡的人。', py: 'dui4 bu4 qi3 wo3 bu4 shi4 zhe4 li3 de5 ren2', no: 'But you do work here! You are the new intern (实习生).' }
        ], 'Q02'); })
        .then(function () { return G.talk([{ e: 'host', n: 'host', line: 'Q03' }]); })
        .then(function () { G.setGoal('Find the <b>shortlist</b> at the front desk ✨'); return G.go('list', [330, 440], function () { G.remove('list'); return G.note('r0.1', 'The shortlist 入围名单', 'Take it ▶'); }); })
        .then(function () { return G.check('Did you really read it?', 'How many couples made the shortlist (' + zh({ s: '入围', t: '入圍' }) + ')?', [{ label: 'One' }, { label: 'Two' }, { label: 'Three', ok: true }]); })
        .then(function () { G.setCarry('hero_note'); G.setGoal('Bring the list to the <b>host</b> 👇'); return G.go('host', [640, 530], function () { G.setCarry(null); return G.talk([{ n: 'hero', line: 'Q04' }, { e: 'host', n: 'host', line: 'p01-1', img: 'host_talk', keep: 'host_stand' }]); }); })
        .then(function () { return G.sayIt('r0.0', 'You are on the radio now! Announce today\'s contest.'); })
        .then(function () { return G.write(W.en, 'The contest title: 最恩爱的夫妻. Write the first character of 恩爱.'); })
        .then(function () { return G.won(2); });
    }

    /* ---------- part 2: the interview room ---------- */
    function part2() {
      G.st.stage = 2; G.save();
      G.room('r_interview'); G.bounds.y0 = 430; G.bounds.y1 = 600;
      G.addHero(120, 560); G.person('judge', 300, 480); G.person('judge2', 430, 470);
      return G.partCard(2, { s: '第一对和第二对', t: '第一對和第二對' }, 'The interviews begin. Listen to the couples\' stories.')
        .then(function () { return G.talk([n('r1.0')]); })
        .then(function () { var c = G.person('c1', 1080, 520, { flip: true }); return G.slide(c, 760, 520, 1400); })
        .then(function () { return G.talk([{ e: 'judge', n: 'judge', line: 'p02-1' }, { e: 'c1', n: 'w1', line: 'p03-1', img: 'c1_talk' }, { e: 'c1', n: 'w1', line: 'p03-2', keep: 'c1_talk' }]); })
        .then(function () { return G.panel('p04', ['r1.3', 'r1.4']); })
        .then(function () { return G.talk([{ e: 'c1', n: 'h1', line: 'p04-1' }, { e: 'c1', n: 'w1', line: 'p04-2' }, n('r1.5')]); })
        .then(function () { G.setImg(ents.judge, 'judge_tear'); return G.talk([{ e: 'judge', n: 'judge', line: 'Q05', keep: 'judge_tear' }]); })
        .then(function () {
          G.thing('tissue', 'o_tissue', 720, 287, 56);
          G.setGoal('Find a <b>tissue box</b> ✨ and bring it to the judge');
          return G.go('tissue', [700, 450], function () { G.remove('tissue'); G.setCarry('hero_tissue'); })
            .then(function () { G.setGoal('Bring the tissues to the <b>judge</b> 👇'); return G.go('judge', [190, 500], function () { G.setCarry(null); return G.talk([{ n: 'hero', line: 'Q06' }]); }); });
        })
        .then(function () { return G.check('Did you really read it?', T2('评委们听了都很____。', '評委們聽了都很____。'), [{ s: '感动', t: '感動', ok: true }, { s: '感人', t: '感人', no: '感人 describes the STORY (it moves people). The judges themselves feel 感动.' }, { s: '恩爱', t: '恩愛', no: '恩爱 is how a loving couple is, not how the judges feel.' }], 'The story is 感人 (moving); the judges are 感动 (moved).'); })
        .then(function () { return G.write(W.dong, 'The judges were moved: write the second character of 感动.'); })
        .then(function () { G.setImg(ents.judge, 'judge_stand'); return G.slide(ents.c1, 1080, 520, 1200); })
        .then(function () { G.remove('c1'); return G.talk([n('r2.0')]); })
        .then(function () { var c = G.person('c2', 1080, 520, { flip: true }); return G.slide(c, 760, 520, 1400); })
        .then(function () { return G.talk([{ e: 'c2', n: 'h2', line: 'p06-1' }, { e: 'c2', n: 'w2', line: 'p06-2', img: 'c2_bow', keep: 'c2_bow' }, n('r2.1')]); })
        .then(function () { return G.check('Did you really read it?', T2('“相敬如宾”是什么意思？', '「相敬如賓」是什麼意思？'), [
          { label: 'treat each other with respect, like guests', ok: true }, { label: 'invite many guests home', no: '宾 is a guest, but the idiom is about how the couple treats EACH OTHER.' }, { label: 'quarrel politely', no: 'They never quarreled: 从来没吵过架.' }]); })
        .then(function () { return G.sayIt('p06-2', 'Say it like the second wife. The idiom ' + G.T({ s: '相敬如宾', t: '相敬如賓' }) + ' has tones 1 4 2 1.'); })
        .then(function () { return G.write(W.bin, 'Write the last character: 宾 (guest).'); })
        .then(function () { return G.talk([n('r2.2')]); })
        .then(function () { return G.won(3); });
    }
    function T2(s, t) { return '<span class="adv-zt">' + A.esc(A.script() === 't' ? t : s) + '</span>'; }

    /* ---------- part 3: the hallway, the notes ---------- */
    function part3() {
      G.st.stage = 3; G.save();
      G.room('r_interview'); G.bounds.y0 = 430; G.bounds.y1 = 600;
      G.addHero(560, 540); G.person('judge', 300, 480); G.person('judge2', 430, 470);
      return G.partCard(3, { s: '第三对夫妻在哪儿？', t: '第三對夫妻在哪兒？' }, 'It is the third couple\'s turn… but nobody comes in.')
        .then(function () { return G.talk([n('r3.0'), { e: 'judge2', n: 'judge2', line: 'p07-1' }, n('r3.1'), { e: 'judge', n: 'judge', line: 'p07-2' }]); })
        .then(function () {
          G.room('r_hallway'); G.bounds.y0 = 470; G.bounds.y1 = 600;
          G.addHero(900, 560); G.person('judge', 760, 520, { flip: true }); G.person('judge2', 860, 500, { flip: true });
          G.person('c3', 430, 520, { img: 'sofa_shh' });
          return G.wait(300);
        })
        .then(function () { return G.talk([n('r3.2')]); })
        .then(function () { return G.check('Did you really read it?', 'Where is the man\'s head?', [{ label: 'On the woman\'s shoulder', ok: true }, { label: 'On the arm of the sofa', no: 'Look again: 男人的头靠在女人的肩膀上.' }, { label: 'On the table', no: 'Look again: 男人的头靠在女人的肩膀上.' }]); })
        .then(function () { G.setImg(ents.judge2, 'judge2_reach'); return G.slide(ents.judge2, 640, 520, 900); })
        .then(function () { return G.talk([{ e: 'judge2', n: 'judge2', line: 'p08-1', keep: 'judge2_reach' }, { e: 'c3', n: 'w3', line: 'p08-2' }, n('r3.3')]); })
        .then(function () { G.setImg(ents.judge2, 'judge2_stand'); G.setImg(ents.c3, 'sofa_write'); return G.talk([n('r3.4')]); })
        .then(function () { return G.check('Did you really read it?', T2('她为什么用左手写字？', '她為什麼用左手寫字？'), [
          { s: '因为她的右肩一直让丈夫的脑袋靠着。', t: '因為她的右肩一直讓丈夫的腦袋靠著。', ok: true },
          { s: '因为她的右手受伤了。', t: '因為她的右手受傷了。', no: 'Nothing says her hand is hurt. Look at her RIGHT shoulder.' },
          { s: '因为她习惯用左手写字。', t: '因為她習慣用左手寫字。', no: 'Her writing is 歪歪扭扭 (wobbly): she is NOT used to the left hand.' }]); })
        // note 1: from her to the judges
        .then(function () { G.setGoal('She hands you a <b>note</b>. Take it 👇'); return G.go('c3', [600, 560], function () { return G.note('p10-1', 'Her note', 'Take it to the judges ▶'); }); })
        .then(function () { G.setCarry('hero_note'); G.setGoal('Give the note to the <b>judges</b> 👇'); return G.go('judge', [700, 560], function () { G.setCarry(null); return G.talk([n('r3.5')]); }); })
        .then(function () { return G.sayIt('p10-1', 'Read the note to the judges out loud. Softly: he is asleep!'); })
        .then(function () { return G.write(W.bie, '别 = don\'t. Write it on the note.'); })
        // note 2: the judge writes back
        .then(function () { return G.talk([n('r3.6'), { e: 'judge', n: 'judge', line: 'Q07' }]); })
        .then(function () { return G.note('p10-2', 'The judge\'s answer', 'Carry it ▶'); })
        .then(function () { G.setCarry('hero_note'); G.setGoal('Bring the judge\'s note to <b>her</b> 👇'); return G.go('c3', [600, 560], function () { G.setCarry(null); }); })
        // note 3: her answer
        .then(function () { return G.talk([n('r3.7')]); })
        .then(function () { return G.note('p10-3', 'Her answer', 'Carry it ▶'); })
        .then(function () { G.setCarry('hero_note'); G.setGoal('Bring her answer to the <b>judges</b> 👇'); return G.go('judge', [700, 560], function () { G.setCarry(null); }); })
        .then(function () { return G.talk([{ e: 'judge2', n: 'judge2', line: 'p11-1' }, n('r4.0')]); })
        .then(function () { return G.check('Did you really read it?', 'What did she give up, and why?', [
          { label: 'The contest, so her husband could keep sleeping', ok: true },
          { label: 'The contest, because she was angry with the judges', no: 'She is not angry: 为了不影响丈夫睡觉 (so as not to disturb her husband\'s sleep).' },
          { label: 'Her seat, because the sofa was too small', no: 'Read the narrator again: 放弃这次机会 = give up this chance (the contest).' }]); })
        .then(function () { return G.won(4); });
    }

    /* ---------- part 4: waiting ---------- */
    function part4() {
      G.st.stage = 4; G.save();
      G.room('r_hallway'); G.bounds.y0 = 470; G.bounds.y1 = 600;
      G.addHero(700, 560); G.person('judge', 760, 520, { flip: true }); G.person('judge2', 860, 500, { flip: true });
      G.person('c3', 430, 520, { img: 'sofa_shh' });
      return G.partCard(4, { s: '再等一会儿', t: '再等一會兒' }, 'The judges must decide: wake them, or wait?')
        .then(function () { return G.talk([{ e: 'judge2', n: 'judge2', line: 'Q08' }]); })
        .then(function () { return G.reply('The young judge asks you. Answer him:', [
          { s: '先别催他们，再等一会儿吧。', t: '先別催他們，再等一會兒吧。', py: 'xian1 bie2 cui1 ta1 men5 zai4 deng3 yi2 huir4 ba5', ok: true },
          { s: '快叫醒他吧，我们没有时间。', t: '快叫醒他吧，我們沒有時間。', py: 'kuai4 jiao4 xing3 ta1 ba5 wo3 men5 mei2 you3 shi2 jian1', no: 'The story says the judges decided NOT to rush them (先不催他们).' },
          { s: '我们走吧，他们不参加了。', t: '我們走吧，他們不參加了。', py: 'wo3 men5 zou3 ba5 ta1 men5 bu4 can1 jia1 le5', no: 'The judges stay and wait (再等待一段时间).' }
        ], 'Q09'); })
        .then(function () { return G.talk([{ e: 'judge', n: 'judge', line: 'p11-2' }, n('r4.1')]); })
        .then(function () {
          var c = G.thing('clock', 'o_clock', 520, 200, 90, { glow: false }); c.el.classList.add('qst-spin');
          G.setGoal('Time passes… 🕰'); return G.wait(2600).then(function () { G.remove('clock'); G.setGoal(''); });
        })
        .then(function () { G.setImg(ents.c3, 'sofa_awake'); return G.talk([n('r4.2'), { e: 'judge', n: 'judge', line: 'p12-1' }, n('r4.3')]); })
        .then(function () { return G.sayIt('r4.3', 'Tell the story: say it out loud.'); })
        .then(function () { return G.panel('p13', ['r4.4', 'r4.5']); })
        .then(function () { return G.check('Did you really read it?', T2('男人为什么那么累？', '男人為什麼那麼累？'), [
          { s: '后半夜他一直在为老婆赶蚊子。', t: '後半夜他一直在為老婆趕蚊子。', ok: true },
          { s: '他们昨晚吵架了。', t: '他們昨晚吵架了。', no: 'Nobody quarreled. What woke him up at night?' },
          { s: '他昨晚工作到很晚。', t: '他昨晚工作到很晚。', no: 'He never mentions work. What woke him up at night? 蚊子!' }],
          'He gave up his sleep for her; she gave up the contest for his. That is the most loving couple.'); })
        .then(function () { return G.swat(6); })
        .then(function () { return G.write(W.wen, '蚊 = 虫 (insect) + 文 (the sound wén). Write it.'); })
        .then(function () { return G.won(5); });
    }

    /* ---------- part 5: the awards ---------- */
    function part5() {
      G.st.stage = 5; G.save();
      G.room('r_studio'); G.bounds.y0 = 440; G.bounds.y1 = 600;
      G.addHero(150, 560); G.person('host', 520, 500);
      G.person('c1', 300, 470, { h: 280 }); G.person('c2', 720, 470, { h: 280 }); G.person('c3', 860, 560, { img: 'sofa_awake', h: 260 });
      var aw = [
        { s: '患难与共夫妻', t: '患難與共夫妻', img: 'o_cert2', c: 'c1' },
        { s: '相敬如宾夫妻', t: '相敬如賓夫妻', img: 'o_cert1', c: 'c2' },
        { s: '最恩爱夫妻', t: '最恩愛夫妻', img: 'o_cert3', c: 'c3' }
      ];
      var who = [{ label: 'First couple', img: 'c1_stand' }, { label: 'Second couple', img: 'c2_stand' }, { label: 'Third couple', img: 'sofa_awake' }];
      function ask(i) {
        return G.check('Give out the awards 🏆', 'Which couple gets <b>' + zh(aw[i]) + '</b>?', who.map(function (w, k) {
          return { label: w.label, img: w.img, ok: k === i, no: ['患难与共 = going through hard times together: she was paralyzed and he never gave up.', '相敬如宾 = treating each other with respect, like guests: they never quarreled.', '最恩爱 = the most loving: they gave up the contest for each other\'s sleep.'][k] + ' Is that this award?' };
        }));
      }
      return G.partCard(5, { s: '颁奖', t: '頒獎' }, 'The results! Help the host give out the awards.')
        .then(function () { return G.talk([n('r5.0')]); })
        .then(function () { return ask(0); })
        .then(function () { return ask(1); })
        .then(function () { return ask(2); })
        .then(function () { return G.talk([n('r5.1'), { e: 'host', n: 'host', line: 'p14-1' }, n('r5.2'), { e: 'host', n: 'host', line: 'p14-2' }]); })
        .then(function () { return G.panel('p14', []); })
        .then(function () { ['host', 'c1', 'c2'].forEach(function (k) { if (ents[k]) ents[k].el.classList.add('adv-party'); }); G.pose('hero_cheer'); FX.confetti({ x: 0.5, y: 0.3, n: 120 }); return G.talk([{ e: 'host', n: 'host', line: 'Q10' }]); })
        .then(function () { return G.finish({ emoji: '💞', title: G.T({ s: '爱的细节', t: '愛的細節' }), accent: '#c0445a', sayN: 4, line: 'You helped run the contest, carried the notes, and gave out the awards!' }); });
    }

    G.run([part1, part2, part3, part4, part5]);
  };
});
