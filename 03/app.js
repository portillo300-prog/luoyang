/* 时差 Shíchā — Oscar's story app. Draft, Chapter 1.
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
      if (p && state.py && p !== 'r5') h += '<ruby class="t' + tone(p) + '">' + esc(z[i]) + '<rt>' + esc(mark(p)) + '</rt></ruby>';
      else h += esc(z[i]);
    }
    return h;
  }
  var voice = null;
  function pickVoice() {
    if (!window.speechSynthesis) return;
    var vs = speechSynthesis.getVoices();
    voice = vs.filter(function (v) { return /zh[-_]CN/i.test(v.lang); })[0] || vs.filter(function (v) { return /^zh/i.test(v.lang); })[0] || null;
  }
  if (window.speechSynthesis) { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; }
  function speak(z) {
    if (!window.speechSynthesis) return toast('This device has no voice for Chinese.');
    speechSynthesis.cancel();
    var u = new SpeechSynthesisUtterance(z.replace(/[“”《》]/g, '')); u.lang = 'zh-CN'; u.rate = 0.85; if (voice) u.voice = voice;
    speechSynthesis.speak(u);
  }
  var tt;
  function toast(m) { var t = $('toast'); t.textContent = m; t.hidden = false; clearTimeout(tt); tt = setTimeout(function () { t.hidden = true; }, 2200); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var x = a[i]; a[i] = a[j]; a[j] = x; } return a; }
  function done(k) { var d = get('done', {}); d[k] = true; set('done', d); }
  function isDone(k) { return !!get('done', {})[k]; }

  /* ---------- header ---------- */
  function paintToggles() {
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
      '<p class="muted">Every object here remembers someone. Touch one, and you\'ll live a moment of their time.</p>' +
      '<div class="shelf">' +
        '<button class="card obj" data-go="#/read/c1/0">' + ART.cup + '<div class="zh">' + txt(C.title) + '</div><div class="en">Ch. 1 · ' + C.en + ' · ' + C.year + '</div>' + (read ? '<span class="badge">read ✓</span>' : '<span class="badge">new</span>') + '</button>' +
        '<div class="card obj locked">' + ART.note + '<div class="zh">？</div><div class="en">Ch. 2 · coming</div></div>' +
        '<div class="card obj locked">' + ART.radio + '<div class="zh">？</div><div class="en">Ch. 3 · coming</div></div>' +
      '</div>' +
      '<h3 style="margin-top:18px">Chapter 1 practice</h3>' +
      '<div class="modes">' +
        '<button class="card mode battle" data-go="#/battle"><span class="zh">⚔ 记忆之战</span><span class="en">Memory battle: write the words to attack</span></button>' +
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
        return '<div class="line" data-i="' + i + '">' + line(l) +
          '<div class="detail"><div class="pyline">' + esc(pyText(l.p)) + '</div><div class="en">' + esc(l.en) + '</div>' +
          '<button class="say" data-say="' + i + '" aria-label="Listen">🔊</button></div></div>';
      }).join('') + '</div>' +
      '<div class="navrow">' +
        (si > 0 ? '<button class="btn ghost small" data-go="#/read/c1/' + (si - 1) + '">‹ Back</button>' : '<span></span>') +
        (si < C.sections.length - 1 ? '<button class="btn small" data-go="#/read/c1/' + (si + 1) + '">Next ›</button>'
          : '<button class="btn small" id="finish">Back to the shop</button>') +
      '</div>' +
      '<p class="muted" style="font-size:14px;margin-top:14px">Tap a line for pinyin, meaning and sound.</p>';
    app.querySelectorAll('.line').forEach(function (el) {
      el.onclick = function (e) {
        var i = +el.getAttribute('data-i');
        if (e.target.closest('.say')) { speak(S.lines[i].s); return; }
        el.classList.toggle('open');
      };
    });
    var f = $('finish'); if (f) f.onclick = function () { done('read-c1'); toast('Chapter 1 read. The battle is open.'); nav(''); };
    window.scrollTo(0, 0);
  }

  /* ---------- tile builder (shared by torn letter and talk) ---------- */
  function tileGame(host, tiles, onCheck) {
    var picked = [];
    host.innerHTML = '<div class="slots" id="slots"></div><div class="tiles" id="tiles"></div><div class="msg" id="msg"></div>' +
      '<div class="row"><button class="btn ghost small" id="clr">Clear</button><button class="btn small" id="chk">Check</button></div>';
    var order = shuffle(tiles.map(function (t, i) { return i; }));
    function paint() {
      $('slots').innerHTML = picked.map(function (i, k) { return '<button class="tile" data-k="' + k + '">' + esc(tiles[i]) + '</button>'; }).join('');
      $('tiles').innerHTML = order.map(function (i) { return '<button class="tile' + (picked.indexOf(i) >= 0 ? ' used' : '') + '" data-i="' + i + '">' + esc(tiles[i]) + '</button>'; }).join('');
    }
    host.onclick = function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.hasAttribute('data-i')) { var i = +b.getAttribute('data-i'); if (picked.indexOf(i) < 0) picked.push(i); paint(); }
      else if (b.hasAttribute('data-k')) { picked.splice(+b.getAttribute('data-k'), 1); paint(); }
      else if (b.id === 'clr') { picked = []; $('msg').textContent = ''; paint(); }
      else if (b.id === 'chk') onCheck(picked.map(function (i) { return tiles[i]; }), $('msg'));
    };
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
    else if (h[0] === 'battle' && window.BATTLE) window.BATTLE.start(app, { C: C, state: state, speak: speak, pyWord: pyWord, toast: toast, esc: esc, done: done, nav: nav });
    else home();
  }
  window.SHI = { route: route, nav: nav };
  paintToggles();
  document.addEventListener('DOMContentLoaded', route);
  if (document.readyState !== 'loading') setTimeout(route, 0);
})();
