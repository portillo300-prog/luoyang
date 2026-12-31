/* 风知道 Fēng zhīdào ("the wind knows") — Oscar's story app. Draft, Chapter 1.
   Screens: #/ (the shop), #/read/<chapter>/<section>, #/torn, #/forgery, #/talk, #/battle (battle.js).
   Saved on this device only, under keys that start with "a03.". */
(function () {
  'use strict';
  var D = window.SHICHA, C = D.chapters[0];
  var app = document.getElementById('app');
  var KEY = 'a03.';
  function get(k, d) { try { var v = localStorage.getItem(KEY + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } }
  function set(k, v) { try { localStorage.setItem(KEY + k, JSON.stringify(v)); } catch (e) {} }
  var state = { script: get('script', 's'), py: get('py', false) };
  var here = '';   // the current screen, e.g. "read/c1/2" (kept in the page, not in the address)
  function nav(h) { here = String(h || '').replace(/^#\/?/, ''); route(); try { window.scrollTo(0, 0); } catch (e) {} }

  /* ---------- helpers ---------- */
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function $(id) { return document.getElementById(id); }
  var MARK = { a: 'āáǎà', e: 'ēéěè', i: 'īíǐì', o: 'ōóǒò', u: 'ūúǔù', v: 'ǖǘǚǜ' };
  function mark(syl) {           // "hong2" -> "hóng"; "r5" -> "r"
    var m = /^([a-z]+)([1-5])$/.exec(syl || ''); if (!m) return syl || '';
    var s = m[1].replace(/v/g, 'ü'), t = +m[2]; if (t === 5) return s;
    var plain = s.replace(/ü/g, 'v'), idx = -1;
    if (/a/.test(plain)) idx = plain.indexOf('a'); else if (/e/.test(plain)) idx = plain.indexOf('e');
    else if (/ou/.test(plain)) idx = plain.indexOf('o'); else { for (var i = plain.length - 1; i >= 0; i--) if ('aeiouv'.indexOf(plain[i]) >= 0) { idx = i; break; } }
    if (idx < 0) return s;
    var ch = plain[idx];
    return s.slice(0, idx) + MARK[ch][t - 1] + s.slice(idx + 1);
  }
  function tone(syl) { var m = /([1-5])$/.exec(syl || ''); return m ? +m[1] : 5; }
  function pyText(arr) {         // tone-marked pinyin for a whole line, joining erhua
    var out = [];
    arr.forEach(function (p) { if (!p) return; var m = mark(p); if (/^r5$/.test(p) && out.length) out[out.length - 1] += 'r'; else out.push(m); });
    return out.join(' ');
  }
  function pyWord(py) { return py.split(' ').map(mark).join(' '); }
  function txt(o, k) { k = k || ''; return state.script === 't' ? (o[k + 'T'] || o[k ? k + 'T' : 't'] || o[k || 's']) : o[k || 's']; }
  function line(l) {             // a line of story text, with ruby pinyin when it's switched on
    var z = state.script === 't' ? l.t : l.s, h = '';
    for (var i = 0; i < z.length; i++) {
      var p = l.p[i];
      if (p && state.py && p !== 'r5') h += '<ruby class="t' + tone(p) + '" data-c="' + i + '">' + esc(z[i]) + '<rt>' + esc(mark(p)) + '</rt></ruby>';
      else if (p) h += '<span data-c="' + i + '">' + esc(z[i]) + '</span>';
      else h += esc(z[i]);
    }
    return h;
  }
  var voice = null;
  function pickVoice() {
    if (!window.speechSynthesis) return;
    var vs = speechSynthesis.getVoices();
    var zh = vs.filter(function (v) { return /zh[-_]CN/i.test(v.lang); });
    function rank(v) { var n = v.name || ''; return (/premium|enhanced|高级|增强|neural|natural/i.test(n) ? 0 : /Lilian|Yu-?shu|Li-?mu|Xiaoxiao|Yunxi|Google/i.test(n) ? 1 : 2); }
    zh.sort(function (a, b) { return rank(a) - rank(b); });
    voice = zh[0] || vs.filter(function (v) { return /^zh/i.test(v.lang); })[0] || null;
  }
  if (window.speechSynthesis) { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; }
  function speak(z) {
    if (!window.speechSynthesis) return toast('This device has no voice for Chinese.');
    speechSynthesis.cancel();
    var u = new SpeechSynthesisUtterance(z.replace(/[“”《》]/g, '')); u.lang = 'zh-CN'; u.rate = 0.9; if (voice) u.voice = voice;
    speechSynthesis.speak(u);
  }
  var tt;
  function toast(m) { var t = $('toast'); t.textContent = m; t.hidden = false; clearTimeout(tt); tt = setTimeout(function () { t.hidden = true; }, 2200); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var x = a[i]; a[i] = a[j]; a[j] = x; } return a; }
  function done(k) { var d = get('done', {}); d[k] = true; set('done', d); }
  function isDone(k) { return !!get('done', {})[k]; }

  /* ---------- header ---------- */
  function paintBrand() {         // the app's name lives in data.js (SHICHA.app), so it can change in one place
    var A = D.app || { s: '风知道', t: '風知道', py: 'Fēng zhīdào' };
    document.querySelector('.brand .zh').textContent = state.script === 't' ? A.t : A.s;
    document.querySelector('.brand .py').textContent = A.py; document.title = A.s + ' ' + A.py;
  }
  function paintToggles() {
    paintBrand();
    $('tScript').textContent = state.script === 't' ? '繁' : '简';
    $('tPy').classList.toggle('on', state.py);
  }
  $('tScript').onclick = function () { state.script = state.script === 's' ? 't' : 's'; set('script', state.script); paintToggles(); route(); };
  $('tPy').onclick = function () { state.py = !state.py; set('py', state.py); paintToggles(); route(); };
  $('back').onclick = function () { nav(''); };

  /* ---------- the shop (home) ---------- */
  function home() {
    var read = isDone('read-c1');
    app.innerHTML =
      '<div class="hero"><img src="art/s1.png" alt="The antique shop on a rainy old street"><div class="cap"><div class="zh">' + (state.script === 't' ? '舊貨店' : '旧货店') + '</div><div>The antique shop</div></div></div>' +
      (D.app && D.app.tag ? '<p class="tagline"><span class="zh">' + esc(state.script === 't' ? D.app.tag.t : D.app.tag.s) + '</span><br><span class="en">' + esc(D.app.tag.en) + '</span></p>' : '') +
      '<p class="muted">Every object here remembers someone. Touch one, and you\'ll live a moment of their time.</p>' +
      '<div class="shelf">' +
        '<button class="card obj" data-go="#/read/c1/0">' + ART.cup + '<div class="zh">' + txt(C.title) + '</div><div class="en">Ch. 1 · ' + C.en + ' · ' + C.year + '</div>' + (read ? '<span class="badge">read ✓</span>' : '<span class="badge">new</span>') + '</button>' +
        '<div class="card obj locked">' + ART.note + '<div class="zh">？</div><div class="en">Ch. 2 · coming</div></div>' +
        '<div class="card obj locked">' + ART.radio + '<div class="zh">？</div><div class="en">Ch. 3 · coming</div></div>' +
      '</div>' +
      '<h3 style="margin-top:18px">Chapter 1 practice</h3>' +
      '<div class="modes">' +
        '<button class="card mode" data-go="#/dex"><span class="zh">📖 美食图鉴</span><span class="en">Food Dex: the food creatures you\'ve caught (' + dexList().length + ' / ' + (window.CREATURES ? window.CREATURES.list.length + window.CREATURES.coming.length : 0) + ')</span></button>' +
        '<button class="card mode battle" data-go="#/battle"><span class="zh">⚔ 记忆之战</span><span class="en">Food battle: your dumpling 小笼 vs. street-food rivals. Write words from memory to attack</span></button>' +
        '<button class="card mode" data-go="#/torn"><span class="zh">撕碎的信</span><span class="en">Torn letter: put sentences back together</span>' + (isDone('torn') ? ' ✓' : '') + '</button>' +
        '<button class="card mode" data-go="#/forgery"><span class="zh">找假货</span><span class="en">Spot the forgery: find the broken sentence</span>' + (isDone('forgery') ? ' ✓' : '') + '</button>' +
        '<button class="card mode" data-go="#/talk"><span class="zh">王阿姨</span><span class="en">Talk to the neighbor: say it right</span>' + (isDone('talk') ? ' ✓' : '') + '</button>' +
      '</div>' +
      '<p class="muted" style="margin-top:18px;font-size:14px">Draft for Oscar. Tap 拼 for pinyin and 简/繁 to switch characters.</p>';
  }

  /* ---------- reading ---------- */
  function read(ci, si) {
    var S = C.sections[si]; if (!S) { nav(''); return; }
    var img = S.img === 's2' || S.img === 's5' ? 'art/' + S.img + '.png' : 'art/' + S.img + '.png';
    var objs = (S.objs || []).map(function (k) { return ART[k] || ''; }).join('');
    app.innerHTML =
      '<div class="muted" style="font-size:14px">Chapter 1 · ' + (si + 1) + ' / ' + C.sections.length + '</div>' +
      '<div class="sectitle"><span class="zh">' + esc(txt(S.title)) + '</span><span class="en">' + esc(S.en) + '</span></div>' +
      '<div class="scene"><img src="' + img + '" alt="' + esc(S.en) + '" onerror="this.parentNode.style.display=\'none\'"></div>' +
      '<div class="reading"><div class="objs">' + objs + '</div>' +
      S.lines.map(function (l, i) {
        if (l.turn && !isDone('turn-' + S.id + '-' + i)) return turnCard(l, i);
        if (l.build && !isDone('build-' + S.id + '-' + i)) return '<div class="card torn build" data-b="' + i + '"><div class="who">✋ Your turn · drag the pieces</div><div class="en" style="margin:4px 0">' + esc(l.build.cue) + '</div><div data-g></div></div>';
        return '<div class="line' + (l.mini ? ' mini' : '') + '" data-i="' + i + '">' + line(l) +
          '<div class="detail"><div class="pyline">' + esc(pyText(l.p)) + '</div><div class="en">' + esc(l.en) + '</div>' +
          '<button class="say" data-say="' + i + '" aria-label="Listen">🔊</button></div></div>';
      }).join('') + '</div>' +
      '<div class="navrow">' +
        (si > 0 ? '<button class="btn ghost small" data-go="#/read/c1/' + (si - 1) + '">‹ Back</button>' : '<span></span>') +
        (si < C.sections.length - 1 ? '<button class="btn small" data-go="#/read/c1/' + (si + 1) + '">Next ›</button>'
          : '<button class="btn small" id="finish">Back to the shop</button>') +
      '</div>' +
      '<p class="muted" style="font-size:14px;margin-top:14px">Tap a line for pinyin, meaning and sound. Press and hold a word to look it up or open it in Pleco.</p>';
    app.querySelectorAll('.build').forEach(function (el) {
      var i = +el.getAttribute('data-b'), B = S.lines[i].build, pieces = state.script === 't' ? B.piecesT : B.pieces;
      tileGame(el.querySelector('[data-g]'), pieces, function (got, msg) {
        if (got.join('') === pieces.join('')) { msg.innerHTML = '<span class="ok">✓ ' + esc(pieces.join('') + B.end) + '</span>'; speak(B.pieces.join('')); done('build-' + S.id + '-' + i); setTimeout(function () { read(ci, si); }, 1500); }
        else msg.innerHTML = '<span class="no">Not quite. Try another order.</span>';
      });
    });
    app.querySelectorAll('.turn').forEach(function (el) { wireTurn(el, S, +el.getAttribute('data-t'), function () { read(ci, si); }); });
    app.querySelectorAll('.line').forEach(function (el) {
      lookupHold(el, function () { return S.lines[+el.getAttribute('data-i')]; });
      el.onclick = function (e) {
        if (el._held) { el._held = false; return; }
        var i = +el.getAttribute('data-i');
        if (e.target.closest('.say')) { speak(S.lines[i].s); return; }
        el.classList.toggle('open');
      };
    });
    var f = $('finish'); if (f) f.onclick = function () { done('read-c1'); toast('Chapter 1 read. The battle is open.'); nav(''); };
    window.scrollTo(0, 0);
  }

  /* ---------- your turn: say the character's line ---------- */
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  function turnCard(l, i) {
    var T = l.turn, who = state.script === 't' ? T.asT : T.as;
    return '<div class="card turn" data-t="' + i + '">' +
      '<div class="who">🎙 Your turn' + (T.word ? ' · one word, listen for the tones' : '') + ' · you are ' + esc(who) + '</div>' +
      '<div class="en" style="font-size:17px;margin:4px 0 8px">' + esc(T.cue) + '</div>' +
      '<div class="row"><button class="btn small" data-act="speak">🎙 Say it in Chinese</button>' +
      '<button class="btn ghost small" data-act="hear">🔊 Hear it</button>' +
      '<button class="btn ghost small" data-act="show">Show the line</button></div>' +
      '<div class="msg" data-r></div><div data-target hidden style="font-size:22px;line-height:1.9"></div></div>';
  }
  function norm(z) { return (z || '').replace(/[\s，。？！、：；“”‘’《》…,.?!:;"'·]/g, ''); }
  function lcsMask(target, heard) {      // which target characters were heard, in order
    var a = target.split(''), b = heard.split(''), n = a.length, m = b.length, dp = [];
    for (var x = 0; x <= n; x++) { dp.push(new Array(m + 1).fill(0)); }
    for (x = n - 1; x >= 0; x--) for (var y = m - 1; y >= 0; y--) dp[x][y] = a[x] === b[y] ? dp[x + 1][y + 1] + 1 : Math.max(dp[x + 1][y], dp[x][y + 1]);
    var mask = a.map(function () { return false; }); x = 0; y = 0;
    while (x < n && y < m) { if (a[x] === b[y]) { mask[x] = true; x++; y++; } else if (dp[x + 1][y] >= dp[x][y + 1]) x++; else y++; }
    return mask;
  }
  /* ---------- speaking check: compares the sounds and tones it heard with the line ---------- */
  function base(sy) { return (sy || '').replace(/[1-5]$/, ''); }
  function toneOf(sy) { var m = /([1-5])$/.exec(sy || ''); return m ? +m[1] : 5; }
  function targetSyl(T) {             // the line's Chinese characters with their pinyin, erhua 儿 folded in
    var z = T.say, out = [];
    for (var i = 0; i < z.length; i++) { var p = T.p[i]; if (!p || p === 'r5') continue; out.push({ ch: z[i], chT: (T.sayT || z)[i], py: p, at: i }); }
    return out;
  }
  function heardSyl(txt) {
    var out = [], tab = window.PYTAB || {};
    for (var i = 0; i < txt.length; i++) { var c = txt[i]; if (!/[\u4e00-\u9fff]/.test(c) || c === '儿') continue; out.push({ ch: c, rd: (tab[c] || '').split(' ').filter(Boolean) }); }
    return out;
  }
  function grade(T, transcript) {     // per target syllable: ok, tone (right sound, other tone), or miss
    var tg = targetSyl(T), hd = heardSyl(transcript), n = tg.length, m = hd.length, dp = [], x, y;
    function same(a, b) { return a.ch === b.ch || b.rd.some(function (r) { return base(r) === base(a.py); }); }
    for (x = 0; x <= n; x++) dp.push(new Array(m + 1).fill(0));
    for (x = n - 1; x >= 0; x--) for (y = m - 1; y >= 0; y--) dp[x][y] = same(tg[x], hd[y]) ? dp[x + 1][y + 1] + 1 : Math.max(dp[x + 1][y], dp[x][y + 1]);
    var res = tg.map(function (t) { return { t: t, k: 'miss' }; }); x = 0; y = 0;
    while (x < n && y < m) {
      if (same(tg[x], hd[y])) {
        var t = tg[x], h = hd[y], k = 'ok', heardPy = null;
        if (h.ch !== t.ch) {
          var exact = h.rd.filter(function (r) { return r === t.py; })[0];
          if (!exact && toneOf(t.py) !== 5) {
            var near = h.rd.filter(function (r) { return base(r) === base(t.py); })[0];
            if (near && toneOf(near) !== 5) { k = 'tone'; heardPy = near; }
          }
        }
        res[x] = { t: t, k: k, h: h.ch, hp: heardPy }; x++; y++;
      } else if (dp[x + 1][y] >= dp[x][y + 1]) x++; else y++;
    }
    var ok = res.filter(function (r) { return r.k === 'ok'; }).length;
    return { res: res, ok: ok, n: n, score: n ? ok / n : 0, heard: transcript };
  }
  function showTarget(el, T, g) {
    var z = state.script === 't' ? T.sayT : T.say, h = '', byAt = {};
    if (g) g.res.forEach(function (r) { byAt[r.t.at] = r; });
    for (var i = 0; i < z.length; i++) {
      var p = T.p[i], r = byAt[i];
      if (!p) { h += esc(z[i]); continue; }
      var cls = r ? r.k : '';
      h += '<ruby class="' + cls + '">' + esc(z[i]) + '<rt class="t' + tone(p) + '">' + esc(mark(p)) + (r && r.k === 'tone' ? '<br><span class="heard">' + esc(mark(r.hp)) + '?</span>' : '') + '</rt></ruby>';
    }
    el.innerHTML = h; el.hidden = false;
  }
  function micHelp() {
    return '<span class="no">🎙 The microphone can\'t be used here.</span> <span class="en">It works when this page is open in Safari or Chrome, not inside the Claude app. On iPhone, open the preview link in Safari, allow the microphone once (the page reloads), then tap 🎙 again.</span>';
  }
  function wireTurn(el, S, i, after) {
    var l = S.lines[i], T = l.turn, r = el.querySelector('[data-r]'), tg = el.querySelector('[data-target]'), tries = 0;
    function pass(msg) {
      done('turn-' + S.id + '-' + i);
      r.innerHTML = '<span class="ok">' + msg + '</span>';
      speak(T.say);
      setTimeout(after, 2600);
    }
    el.querySelector('[data-act="hear"]').onclick = function () { speak(T.say); };
    el.querySelector('[data-act="show"]').onclick = function () { showTarget(tg, T, null); };
    var micBtn = el.querySelector('[data-act="speak"]');
    if (!SR) { r.innerHTML = micHelp() + ' <button class="linkbtn" data-act="said">Skip this line</button>'; bindSaid(); }
    micBtn.onclick = function () {
      if (!SR) { r.innerHTML = micHelp() + ' <button class="linkbtn" data-act="said">Skip this line</button>'; bindSaid(); return; }
      var rec = new SR(); rec.lang = 'zh-CN'; rec.interimResults = false; rec.maxAlternatives = 5; rec.continuous = false;
      var got = false;
      micBtn.classList.add('live'); r.innerHTML = '🎙 Listening… say it now.';
      rec.onresult = function (e) {
        got = true;
        var best = null;
        for (var a = 0; a < e.results[0].length; a++) {
          var g = grade(T, e.results[0][a].transcript);
          if (!best || g.ok > best.ok) best = g;
        }
        tries++;
        showTarget(tg, T, best);
        var tones = best.res.filter(function (x) { return x.k === 'tone'; }), miss = best.res.filter(function (x) { return x.k === 'miss'; });
        var need = T.word ? 1 : 0.9;
        if (best.score >= need) {
          pass('✓ ' + (best.score === 1 ? 'Perfect, every sound and tone.' : 'Got it.') + ' It heard: ' + esc(best.heard) +
            (tones.length ? '<br><span class="en">Watch the tone on ' + tones.map(function (x) { return esc(x.t.ch) + ' ' + esc(mark(x.t.py)); }).join(', ') + '.</span>' : ''));
        } else {
          var tips = [];
          if (tones.length) tips.push('Tone slipped on ' + tones.map(function (x) { return esc(x.t.ch) + ': say ' + esc(mark(x.t.py)) + ', it heard ' + esc(mark(x.hp)); }).join('; '));
          if (miss.length) tips.push('Not heard: ' + miss.map(function (x) { return esc(x.t.ch) + ' ' + esc(mark(x.t.py)); }).join(', '));
          r.innerHTML = '<span class="no">' + best.ok + ' of ' + best.n + ' right. It heard: ' + esc(best.heard) + '</span><br><span class="en">' + tips.join('. ') + '. Orange means right sound, wrong tone. Red means it didn\'t hear that sound. Tap 🔊 Hear it, then try again.</span>' +
            (tries >= 3 ? ' <button class="linkbtn" data-act="said">Skip this line</button>' : '');
        }
        bindSaid();
      };
      rec.onerror = function (e) {
        got = true;
        if (e.error === 'not-allowed' || e.error === 'service-not-allowed' || e.error === 'audio-capture') r.innerHTML = micHelp() + ' <button class="linkbtn" data-act="said">Skip this line</button>';
        else if (e.error === 'no-speech') r.innerHTML = 'I didn\'t hear anything. Tap 🎙 and speak right after it says Listening.';
        else r.innerHTML = 'I didn\'t catch that. Tap 🎙 and try again.';
        bindSaid();
      };
      rec.onend = function () { micBtn.classList.remove('live'); if (!got) r.innerHTML = 'I didn\'t hear anything. Tap 🎙 and try again.'; };
      try { rec.start(); } catch (err) { micBtn.classList.remove('live'); r.innerHTML = micHelp(); }
    };
    function bindSaid() { var b = el.querySelector('[data-act="said"]'); if (b) b.onclick = function () { showTarget(tg, T, null); pass('Skipped for now. The line is shown above.'); }; }
  }

  /* ---------- tile builder: tap a tile, or drag it, to place it; drag inside the answer to reorder ---------- */
  function tileGame(host, tiles, onCheck) {
    var picked = [];
    host.innerHTML = '<div class="slots" data-slots></div><div class="tiles" data-tiles></div><div class="msg" data-msg></div>' +
      '<div class="row"><button class="btn ghost small" data-clr>Clear</button><button class="btn small" data-chk>Check</button></div>';
    var slots = host.querySelector('[data-slots]'), pool = host.querySelector('[data-tiles]'), msg = host.querySelector('[data-msg]');
    var order = shuffle(tiles.map(function (t, i) { return i; }));
    function paint() {
      slots.innerHTML = picked.length ? picked.map(function (i, k) { return '<button class="tile" data-k="' + k + '">' + esc(tiles[i]) + '</button>'; }).join('') : '<span class="muted" style="font-size:14px">Drag or tap the pieces here</span>';
      pool.innerHTML = order.map(function (i) { return '<button class="tile' + (picked.indexOf(i) >= 0 ? ' used' : '') + '" data-i="' + i + '">' + esc(tiles[i]) + '</button>'; }).join('');
    }
    function slotIndexAt(x, y) {       // where in the answer row a drop at (x, y) lands
      var kids = slots.querySelectorAll('[data-k]'), idx = kids.length;
      for (var n = 0; n < kids.length; n++) { var r = kids[n].getBoundingClientRect(); if (y < r.bottom && (y < r.top || x < r.left + r.width / 2)) { idx = n; break; } }
      return idx;
    }
    function inside(el, x, y) { var r = el.getBoundingClientRect(); return x >= r.left - 10 && x <= r.right + 10 && y >= r.top - 10 && y <= r.bottom + 10; }
    var drag = null;
    host.addEventListener('pointerdown', function (e) {
      var t = e.target.closest('.tile'); if (!t || t.classList.contains('used')) return;
      drag = { el: t, x0: e.clientX, y0: e.clientY, moved: false, ghost: null, from: t.hasAttribute('data-k') ? 'slot' : 'pool',
        id: t.hasAttribute('data-k') ? +t.getAttribute('data-k') : +t.getAttribute('data-i') };
      try { t.setPointerCapture(e.pointerId); } catch (er) {}
    });
    host.addEventListener('pointermove', function (e) {
      if (!drag) return;
      var dx = e.clientX - drag.x0, dy = e.clientY - drag.y0;
      if (!drag.moved && Math.abs(dx) + Math.abs(dy) < 8) return;
      if (!drag.moved) {
        drag.moved = true; var r = drag.el.getBoundingClientRect();
        drag.ghost = drag.el.cloneNode(true); drag.ghost.className = 'tile ghost';
        drag.ghost.style.cssText = 'position:fixed;left:' + r.left + 'px;top:' + r.top + 'px;width:' + r.width + 'px;z-index:30;pointer-events:none';
        drag.ox = drag.x0 - r.left; drag.oy = drag.y0 - r.top; document.body.appendChild(drag.ghost); drag.el.style.opacity = '.3';
      }
      drag.ghost.style.left = (e.clientX - drag.ox) + 'px'; drag.ghost.style.top = (e.clientY - drag.oy) + 'px';
      slots.classList.toggle('over', inside(slots, e.clientX, e.clientY));
      e.preventDefault();
    });
    function endDrag(e) {
      if (!drag) return; var d = drag; drag = null; slots.classList.remove('over');
      if (d.ghost) d.ghost.remove(); d.el.style.opacity = '';
      if (!d.moved) {                                   // a tap
        if (d.from === 'pool') { if (picked.indexOf(d.id) < 0) picked.push(d.id); } else picked.splice(d.id, 1);
        msg.textContent = ''; paint(); return;
      }
      var over = inside(slots, e.clientX, e.clientY);
      if (d.from === 'pool' && over) { if (picked.indexOf(d.id) < 0) picked.splice(slotIndexAt(e.clientX, e.clientY), 0, d.id); }
      else if (d.from === 'slot') {
        var item = picked.splice(d.id, 1)[0];
        if (over) { var at = slotIndexAt(e.clientX, e.clientY); if (at > d.id) at--; picked.splice(Math.max(0, at), 0, item); }
      }
      msg.textContent = ''; paint();
    }
    host.addEventListener('pointerup', endDrag);
    host.addEventListener('pointercancel', function () { if (drag) { if (drag.ghost) drag.ghost.remove(); drag.el.style.opacity = ''; drag = null; } });
    host.querySelector('[data-clr]').onclick = function () { picked = []; msg.textContent = ''; paint(); };
    host.querySelector('[data-chk]').onclick = function () { onCheck(picked.map(function (i) { return tiles[i]; }), msg); };
    paint();
  }

  /* ---------- torn letter ---------- */
  function torn(n) {
    n = n || 0; var T = C.torn[n];
    if (!T) { done('torn'); app.innerHTML = '<div class="card"><h2>信补好了 ✓</h2><p class="en">You put the whole letter back together.</p><button class="btn" data-go="#/">Back to the shop</button></div>'; return; }
    var pieces = state.script === 't' ? T.piecesT : T.pieces;
    app.innerHTML = '<h2>撕碎的信 <span class="en">Torn letter</span></h2>' +
      '<p class="muted">A letter in the shop was torn up. Put each sentence back in order. ' + (n + 1) + ' / ' + C.torn.length + '</p>' +
      '<div class="card torn"><div class="goal en">' + esc(T.en) + '</div><div id="tg"></div></div>' +
      '<p class="muted" style="font-size:14px">Grammar: ' + esc(T.g) + '</p>';
    tileGame($('tg'), pieces, function (got, msg) {
      if (got.join('') === pieces.join('')) {
        msg.innerHTML = '<span class="ok">✓ ' + esc(pieces.join('') + T.end) + '</span>'; speak(T.pieces.join(''));
        setTimeout(function () { torn(n + 1); }, 1400);
      } else msg.innerHTML = '<span class="no">Not quite. Check where the ' + esc(T.g) + ' part goes.</span>';
    });
  }

  /* ---------- spot the forgery ---------- */
  function forgery(n) {
    n = n || 0; var F = C.forgery[n];
    if (!F) { done('forgery'); app.innerHTML = '<div class="card"><h2>假货都找到了 ✓</h2><p class="en">You caught every fake.</p><button class="btn" data-go="#/">Back to the shop</button></div>'; return; }
    var opts = state.script === 't' ? F.optsT : F.opts;
    app.innerHTML = '<h2>找假货 <span class="en">Spot the forgery</span></h2>' +
      '<p class="muted">Three labels came with three objects. One label was written by a forger, and its Chinese gives it away. Tap it. ' + (n + 1) + ' / ' + C.forgery.length + '</p>' +
      opts.map(function (o, i) { return '<button class="choice" data-o="' + i + '">' + esc(o) + '</button>'; }).join('') + '<div class="msg" id="msg"></div>';
    app.onclick = null;
    app.querySelectorAll('[data-o]').forEach(function (b) {
      b.onclick = function () {
        var i = +b.getAttribute('data-o');
        if (i === F.bad) {
          b.classList.add('bad'); $('msg').innerHTML = '<span class="ok">✓ Caught it.</span> <span class="en">' + esc(F.why) + '</span>';
          var nx = document.createElement('button'); nx.className = 'btn small'; nx.textContent = 'Next'; nx.style.marginTop = '8px'; nx.onclick = function () { forgery(n + 1); };
          $('msg').appendChild(document.createElement('br')); $('msg').appendChild(nx);
        } else { b.classList.add('good'); $('msg').innerHTML = '<span class="no">That one is real. Look again.</span>'; }
      };
    });
  }

  /* ---------- talk to 王阿姨 ---------- */
  function talk(n) {
    n = n || 0; var T = C.talk[n];
    if (!T) {
      done('talk');
      app.innerHTML = '<div class="card"><h2>新的线索</h2><p>' + esc(state.script === 't' ? '王阿姨說：秀蘭等了他很多年。' : '王阿姨说：秀兰等了他很多年。') + '</p><p class="en">A new clue: Xiulan waited for him for many years. Where did the other cup go?</p><button class="btn" data-go="#/">Back to the shop</button></div>';
      return;
    }
    var T2 = state.script === 't';
    app.innerHTML = '<h2>王阿姨 <span class="en">The neighbor, Auntie Wang</span></h2>' +
      '<p class="muted">She has lived on this street for forty years. Say it right, and she\'ll tell you more. ' + (n + 1) + ' / ' + C.talk.length + '</p>' +
      '<div class="who">王阿姨</div><div class="bubble">' + esc(T2 ? T.sayT : T.say) + ' <button class="say" id="sayA">🔊</button><div class="en">' + esc(T.sayEn) + '</div></div>' +
      (T.pre ? '<div class="who" style="text-align:right">你</div><div class="bubble me">' + esc(T2 ? T.preT : T.pre) + '</div>' : '') +
      '<div class="card"><div class="goal en">Say: ' + esc(T.goal) + '</div><div id="tg"></div></div><div id="reply"></div>';
    $('sayA').onclick = function () { speak(T.say); };
    speak(T.say);
    var tiles = T2 ? T.tilesT : T.tiles, ans = (T2 ? T.answer.map(function (a) { return T.tilesT[T.tiles.indexOf(a)]; }) : T.answer).join('');
    tileGame($('tg'), tiles, function (got) {
      var r = $('reply');
      if (got.join('') === ans) {
        r.innerHTML = '<div class="who">王阿姨 😊</div><div class="bubble">' + esc(T2 ? T.okT : T.ok) + '<div class="en">' + esc(T.okEn) + '</div></div><button class="btn small" id="nx">Next</button>';
        speak(T.ok); $('nx').onclick = function () { talk(n + 1); };
      } else {
        r.innerHTML = '<div class="who">王阿姨 🤨</div><div class="bubble">' + esc(T2 ? T.noT : T.no) + '<div class="en">' + esc(T.noEn) + '</div></div>';
      }
    });
  }

  /* ---------- press and hold a word: meaning, sound, Pleco (same Pleco link as Wándàn) ---------- */
  var lk = document.createElement('div');
  lk.className = 'lk'; lk.hidden = true;
  lk.innerHTML = '<div class="lk-bg"></div><div class="lk-in" id="lkin"></div>';
  document.body.appendChild(lk);
  lk.querySelector('.lk-bg').onclick = closeLookup;
  function closeLookup() { lk.hidden = true; document.querySelectorAll('.lkon').forEach(function (x) { x.classList.remove('lkon'); }); }
  function copyText(t) { try { navigator.clipboard.writeText(t); } catch (e) {} }
  function openPleco(t) {
    copyText(t);
    toast('Opening Pleco… (copied too)');
    setTimeout(function () { window.location.href = 'plecoapi://x-callback-url/s?q=' + encodeURIComponent(t); }, 120);
  }
  function showLookup(L, a, n, lineEl) {
    var G = C.gloss || {}, ws = L.s.substr(a, n), wt = L.t.substr(a, n), g = G[ws] || {}, w = state.script === 't' ? wt : ws;
    var py = L.p.slice(a, a + n).filter(Boolean).map(mark).join(' ');
    var line = state.script === 't' ? L.t : L.s;
    lineEl.querySelectorAll('[data-c]').forEach(function (x) { var c = +x.getAttribute('data-c'); if (c >= a && c < a + n) x.classList.add('lkon'); });
    $('lkin').innerHTML =
      '<div class="lk-word">' + esc(w) + (ws !== wt ? '<span class="lk-alt">' + esc(state.script === 't' ? ws : wt) + '</span>' : '') + '</div>' +
      '<div class="lk-py">' + esc(py) + '</div>' +
      '<div class="lk-en">' + (g.en ? esc(g.en) : '<span class="muted">Not in this chapter\'s word list. Pleco has it.</span>') + (g.mine ? ' <span class="lk-tag">chapter word</span>' : '') + '</div>' +
      '<div class="lk-btns"><button data-lk="say">🔊 Listen</button><button data-lk="pleco">📖 Pleco</button><button data-lk="copy">Copy</button></div>' +
      '<button class="lk-line" data-lk="pleco-line">📖 Whole sentence in Pleco</button>';
    $('lkin').onclick = function (e) {
      var b = e.target.closest('[data-lk]'); if (!b) return;
      var k = b.getAttribute('data-lk');
      if (k === 'say') speak(ws);
      if (k === 'pleco') openPleco(w);
      if (k === 'copy') { copyText(w); toast('Copied ' + w); }
      if (k === 'pleco-line') openPleco(line.replace(/[“”《》]/g, ''));
    };
    lk.hidden = false;
  }
  function lookupHold(el, getLine) {
    var tm = 0, sx = 0, sy = 0;
    el.addEventListener('pointerdown', function (e) {
      var c = e.target.closest('[data-c]'); if (!c) return;
      sx = e.clientX; sy = e.clientY;
      clearTimeout(tm);
      tm = setTimeout(function () {
        var L = getLine(); if (!L || !L.seg) return;
        var i = +c.getAttribute('data-c'), seg = L.seg.filter(function (q) { return i >= q[0] && i < q[0] + q[1]; })[0] || [i, 1];
        el._held = true;
        try { navigator.vibrate && navigator.vibrate(15); } catch (er) {}
        showLookup(L, seg[0], seg[1], el);
      }, 450);
    });
    function cancel(e) { if (e && e.type === 'pointermove' && Math.abs(e.clientX - sx) + Math.abs(e.clientY - sy) < 10) return; clearTimeout(tm); }
    el.addEventListener('pointermove', cancel); el.addEventListener('pointerup', cancel); el.addEventListener('pointercancel', cancel);
    el.addEventListener('contextmenu', function (e) { if (e.target.closest('[data-c]')) e.preventDefault(); });
  }

  /* ---------- 美食图鉴 Food Dex ---------- */
  function dexList() { var d = get('dex', ['xlb']); if (d.indexOf('xlb') < 0) d.unshift('xlb'); return d; }
  function dexScreen(openId) {
    var CRS = window.CREATURES, have = dexList(), partner = get('partner', 'xlb');
    if (!CRS) { home(); return; }
    function nmx(o) { return state.script === 't' ? o.t : o.s; }
    var cards = CRS.list.map(function (c) {
      var got = have.indexOf(c.id) >= 0;
      return '<button class="dexcard' + (got ? '' : ' locked') + (c.id === partner ? ' partner' : '') + '" data-dex="' + c.id + '">' +
        '<img alt="" src="' + c.front + '">' +
        '<span class="zh">' + (got ? esc(nmx(c)) : '？？') + '</span><span class="en">' + (got ? esc(nmx(c.food)) : 'Beat it in battle') + '</span>' +
        (c.id === partner ? '<span class="badge">partner</span>' : '') + '</button>';
    }).join('') + CRS.coming.map(function () {
      return '<div class="dexcard future"><span class="q">?</span><span class="en">Later chapters</span></div>';
    }).join('');
    app.innerHTML = '<div class="sectitle"><span class="zh">美食图鉴</span><span class="en">Food Dex · ' + have.length + ' / ' + (CRS.list.length + CRS.coming.length) + ' caught</span></div>' +
      '<p class="muted" style="font-size:14px;margin:0 0 10px">Win a memory battle and the rival joins you. Tap a creature you\'ve caught to make it your partner.</p>' +
      '<div class="dexgrid">' + cards + '</div><div id="dexdetail"></div>' +
      '<div class="navrow"><button class="btn small" data-go="#/battle">⚔ Battle</button><button class="btn ghost small" data-go="#/">Back to the shop</button></div>';
    function detail(id) {
      var c = CRS.byId(id); if (!c) return;
      var got = have.indexOf(id) >= 0, box = $('dexdetail');
      if (!got) { box.innerHTML = '<div class="card dexinfo"><p class="en">A rival you haven\'t beaten yet. Win a battle against it to catch it.</p></div>'; return; }
      box.innerHTML = '<div class="card dexinfo"><img alt="" src="' + c.front + '"><div>' +
        '<div class="zh" style="font-size:26px">' + esc(nmx(c)) + ' <span class="muted" style="font-size:16px">' + esc(nmx(c.food)) + ' · ' + esc(c.food.py) + ' · ' + esc(c.food.en) + '</span></div>' +
        '<div style="margin:6px 0"><b>' + esc(nmx(c.move)) + '</b> <i>' + esc(c.move.py) + '</i> · ' + esc(c.move.en) + ' · HP ' + c.hp + '</div>' +
        '<p class="en" style="margin:6px 0">' + esc(c.fact) + '</p>' +
        '<div class="row"><button class="btn small" id="mkp">' + (id === partner ? '✓ Your partner' : 'Make partner') + '</button><button class="btn ghost small" id="hearc">🔊 ' + esc(c.food.s) + '</button></div></div></div>';
      $('mkp').onclick = function () { set('partner', id); toast(nmx(c) + ' is your partner now.'); dexScreen(id); };
      $('hearc').onclick = function () { speak(c.food.s); };
      box.scrollIntoView && box.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
    app.querySelectorAll('[data-dex]').forEach(function (b) { b.onclick = function () { detail(b.getAttribute('data-dex')); }; });
    if (openId) detail(openId);
  }

  /* ---------- router ---------- */
  document.addEventListener('click', function (e) {
    var g = e.target.closest('[data-go]'); if (g) { nav(g.getAttribute('data-go')); }
  });
  function route() {
    var h = here.split('/');
    document.body.classList.remove('handheld');
    $('back').hidden = !h[0];
    app.onclick = null;
    if (window.BATTLE) window.BATTLE.stop();
    if (h[0] === 'read') read(0, +h[2] || 0);
    else if (h[0] === 'torn') torn(0);
    else if (h[0] === 'forgery') forgery(0);
    else if (h[0] === 'talk') talk(0);
    else if (h[0] === 'dex') dexScreen(h[1]);
    else if (h[0] === 'battle' && window.BATTLE) window.BATTLE.start(app, { C: C, state: state, speak: speak, pyWord: pyWord, toast: toast, esc: esc, done: done, nav: nav, get: get, set: set });
    else home();
  }
  window.SHI = { route: route, nav: nav };
  paintToggles();
  document.addEventListener('DOMContentLoaded', route);
  if (document.readyState !== 'loading') setTimeout(route, 0);
})();
