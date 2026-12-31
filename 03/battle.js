/* 记忆之战 Memory battle: a full-color handheld screen inside the app (our own design), with food creatures made in Canva.
   To attack, write the word from memory: no outline, no hints. Simplified or Traditional both count (A button switches).
   Right answers in a row hit harder: 5, then 10, then 20. Miss, and the beast strikes back; block it by knowing a word fast. Music and sounds come from audio.js. */
(function () {
  'use strict';
  var B = {}, host, ctx, C, state, writers = [], timers = [];
  /* Creatures come from creatures.js. Your partner fights from the back; the rival faces you. Beat a rival and it joins your Food Dex. */
  var INTRO = {
    chuan: 'A lamb skewer, sizzling with cumin and chili, hops onto the grill. It wants to gobble up the words you forget.',
    bao: 'A big grumpy steamed bun rolls off its steamer. It sits on any word you leave behind.',
    hulu: 'A stick of candied hawthorns sparkles in. Sweet, sticky, and very good at making you forget.',
    yue: 'Old Master Mooncake raises his lantern. He has seen many autumns and remembers every word you don\'t.',
    youtiao: 'A golden fried dough stick flexes at you. Crunchy, loud, and always up at dawn.',
    doujiang: 'A bowl of warm soy milk floats over, smiling. Don\'t be fooled: it soaks up every word you drop.',
    huoguo: 'A bubbling hotpot stomps in, spicy side first. Everything goes in the pot, your words too.'
  };
  function CR() { return window.CREATURES; }
  function dex() { var d = ctx.get ? ctx.get('dex', ['xlb']) : ['xlb']; if (d.indexOf('xlb') < 0) d.unshift('xlb'); return d; }
  function pickRival() {
    var d = dex(), r = CR().rivals.filter(function (id) { return d.indexOf(id) < 0; })[0], re = false;
    if (!r) { var all = CR().rivals; r = all[Math.floor(Math.random() * all.length)]; re = true; }
    return { c: CR().byId(r), rematch: re };
  }
  function nm(o) { return G && G.script === 't' ? o.t : o.s; }
  function later(fn, ms) { var t = setTimeout(fn, ms); timers.push(t); return t; }
  function clearAll() { timers.forEach(clearTimeout); timers = []; writers.forEach(function (w) { try { w.cancelQuiz(); } catch (e) {} }); writers = []; }

  var G;
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var x = a[i]; a[i] = a[j]; a[j] = x; } return a; }

  B.stop = function () { clearAll(); if (window.SOUND) SOUND.music(false); };
  B.start = function (el, opts) {
    clearAll(); host = el; ctx = opts; C = opts.C; state = opts.state;
    document.body.classList.add('handheld');
    var P = CR().byId(ctx.get ? ctx.get('partner', 'xlb') : 'xlb') || CR().byId('xlb');
    if (dex().indexOf(P.id) < 0) P = CR().byId('xlb');
    var R = pickRival(), F = R.c, wins = +(ctx.get ? ctx.get('wins', 0) : 0) || 0;
    var flv = 3 + Math.min(12, wins), plv = 4 + Math.min(12, Math.floor(wins * 1.2));
    G = { me: P.hp, meMax: P.hp, foe: 60 + flv * 5, foeMax: 60 + flv * 5, F: F, P: P, rematch: R.rematch, flv: flv, plv: plv, combo: 0, turn: 0, queue: shuffle(C.battle || C.words), script: state.script, busy: true };
    var muted = window.SOUND && SOUND.muted();
    host.innerHTML =
      '<div class="shell"><div class="bezel"><div class="lbl"><span><i class="led"></i>风知道 · 记忆之战</span><button id="mute" aria-label="Sound on or off">' + (muted ? '🔇' : '🔊') + '</button></div>' +
        '<div class="lcd"><div class="arena" id="arena"><div class="plat foe"></div><div class="plat me"></div>' +
          '<div class="hpbox foe"><b id="foeName"></b> <span class="lv">Lv.' + flv + '</span><div class="hpbar"><i id="hpFoe" style="width:100%"></i></div></div>' +
          '<div class="fighter foe" id="foe"><img alt="" src="' + F.front + '"></div><div class="fighter me" id="me"><img alt="" src="' + P.back + '" onerror="this.onerror=null;this.src=\'' + P.front + '\';this.style.transform=\'scaleX(-1)\'"></div>' +
          '<div class="hpbox me"><b id="meName"></b> <span class="lv">Lv.' + plv + '</span><div class="hpbar"><i id="hpMe" style="width:100%"></i></div><div class="hpnum" id="hpMeN"></div></div>' +
        '</div><div class="dlg" id="dlg"></div></div></div>' +
        '<div class="pad" id="pad"></div>' +
        '<div class="keys"><div class="dpad"><i class="h"></i><i class="v"></i></div>' +
          '<div class="ab"><div><button id="bB">B</button><small>放弃 skip</small></div><div><button id="bA">A</button><small>简/繁</small></div></div></div>' +
        '<div class="meta"><span id="combo">combo ×0</span><span>no hints</span></div>' +
      '</div>';
    names();
    $('mute').onclick = function () {
      if (!window.SOUND) return; SOUND.unlock(); var m = !SOUND.muted(); SOUND.setMuted(m); this.textContent = m ? '🔇' : '🔊';
      if (!m && G.started) SOUND.music(true);
    };
    $('bA').onclick = function () { if (G.busy || !G.word) return; snd('select'); G.script = G.script === 's' ? 't' : 's'; names(); ask(G.word, true); };
    $('bB').onclick = function () { if (G.busy || !G.word) return; fail(G.word); };
    hp();
    say('<span class="big">' + nm(F.food) + ' · ' + nm(F) + (R.rematch ? ' (rematch)' : '') + '</span><br>' + INTRO[F.id] + '<br><span class="small">You fight with ' + nm(P) + '. Beat ' + nm(F) + ' and it joins your Food Dex.</span><button class="start" id="go">▶ 开战 Start</button>');
    $('go').onclick = function () {
      if (window.SOUND) { SOUND.unlock(); SOUND.sfx('appear'); SOUND.music(true); }
      G.started = true; this.remove(); later(function () { G.busy = false; next(); }, 500);
    };
  };
  function snd(n) { if (window.SOUND) SOUND.sfx(n); }
  function names() { var f = $('foeName'), m = $('meName'); if (f) f.textContent = nm(G.F); if (m) m.textContent = nm(G.P); }

  function $(id) { return document.getElementById(id); }
  function say(h) { var d = $('dlg'); if (d) d.innerHTML = h; }
  function hp() {
    bar($('hpFoe'), G.foe / G.foeMax); bar($('hpMe'), G.me / G.meMax);
    $('hpMeN').textContent = Math.max(0, G.me) + '/' + G.meMax;
    $('combo').textContent = 'combo ×' + G.combo;
  }
  function bar(el, f) { f = Math.max(0, f); el.style.width = f * 100 + '%'; el.className = f < 0.25 ? 'low' : f < 0.5 ? 'mid' : ''; }
  function lunge(who) { var el = $(who); if (!el) return; el.classList.remove('lunge-me', 'lunge-foe'); void el.offsetWidth; el.classList.add('lunge-' + who); later(function () { el.classList.remove('lunge-' + who); }, 400); }
  function hit(id) { var el = $(id); el.classList.remove('shake', 'flash'); void el.offsetWidth; el.classList.add(id === 'foe' ? 'flash' : 'shake'); }

  function next() {
    if (G.foe <= 0) return win();
    if (G.me <= 0) return lose();
    if (!G.queue.length) G.queue = shuffle(C.battle || C.words);
    G.word = G.queue.shift(); G.turn++;
    ask(G.word, false);
  }

  function ask(w, again) {
    clearAll(); G.busy = false;
    var z = G.script === 't' ? w.t : w.s, chars = z.split('');
    var clue = (G.script === 't' ? w.cT : w.c) || '';
    var clueH = ctx.esc(clue).replace(/＿+/g, function (m) { return '<span class="blank">' + m + '</span>'; });
    say('<div class="clue">' + clueH + '</div>' + (w.ce ? '<div class="clue-en">' + ctx.esc(w.ce) + '</div>' : '') +
      '<div class="clue-meta">Write the missing word: ' + chars.length + ' characters · ' + (G.script === 't' ? '繁體' : '简体') + (w.s !== w.t ? ' (A switches)' : '') +
      (w.k ? ' · ' + ({ spoken: '口语 everyday', hsk: 'HSK', written: '书面 written' }[w.k] || '') : '') + (G.combo ? ' · next hit ' + dmg(G.combo + 1) : '') + '</div>');
    var pad = $('pad'); pad.innerHTML = '';
    var row = document.createElement('div'); row.className = 'wrow n' + chars.length; pad.appendChild(row);
    var pads = chars.map(function () {
      var b = document.createElement('div'); b.className = 'wbox'; row.appendChild(b);
      return { box: b, p: window.HW ? HW.pad(b, function () { snd('stroke'); b.classList.remove('bad'); }) : null };
    });
    var ctl = document.createElement('div'); ctl.className = 'wctl';
    ctl.innerHTML = '<button class="wclear" id="wclear">↺ Clear</button><button class="wcheck" id="wcheck">✓ Check</button>';
    pad.appendChild(ctl);
    var tries = 0;
    $('wclear').onclick = function () { pads.forEach(function (q) { if (q.p) q.p.clear(); q.box.classList.remove('bad'); }); };
    $('wcheck').onclick = function () {
      if (G.busy) return;
      var empty = pads.filter(function (q) { return !q.p || !q.p.strokes().length; });
      if (empty.length) { snd('miss'); say('<div class="clue">' + clueH + '</div><div class="clue-meta">Write all ' + chars.length + ' characters first, then tap ✓ Check.</div>'); return; }
      var bad = [];
      pads.forEach(function (q, i) {
        var ok = HW.check(q.p.strokes(), [w.s.charAt(i), w.t.charAt(i)]).ok;   // simplified or traditional both count
        q.box.classList.toggle('bad', !ok); if (!ok) bad.push(i + 1);
      });
      if (!bad.length) { G.busy = true; pads.forEach(function (q) { q.box.classList.add('done'); }); return success(w, tries); }
      tries++; snd('miss');
      if (tries >= 2) { G.busy = true; return fail(w); }
      say('<div class="clue">' + clueH + '</div><div class="clue-meta">Not quite: box ' + bad.join(' and ') + ' doesn\'t match yet. Simplified or traditional both count. Clear and try once more.</div>');
    };
  }

  function dmg(c) { return c <= 1 ? 5 : c === 2 ? 10 : 20; }
  function success(w, mistakes) {
    G.combo++; var d = dmg(G.combo); lunge('me'); later(function () { G.foe -= d; hit('foe'); hp(); snd(d >= 20 ? 'crit' : 'hit'); }, 180);
    ctx.speak(w.s);
    say('<span class="big">' + ctx.esc(G.script === 't' ? w.t : w.s) + ' ' + ctx.pyWord(w.py) + '</span><br>' +
      (G.combo >= 3 ? 'Combo ×' + G.combo + '! ' : '') + nm(G.P) + ' uses ' + nm(G.P.move) + ' <i>' + G.P.move.py + '</i> (' + G.P.move.en + ') for ' + d + '.' + (mistakes ? ' (on the second try)' : ''));
    later(function () { if (G.foe <= 0) return win(); if (G.turn % 3 === 0) foeTurn(); else next(); }, 1900);
  }
  function fail(w) {
    clearAll(); G.busy = true; G.combo = 0; hp(); G.queue.push(w);
    var z = G.script === 't' ? w.t : w.s;
    var pad = $('pad'); pad.innerHTML = '';
    z.split('').forEach(function (ch) {
      var b = document.createElement('div'); b.className = 'wbox'; pad.appendChild(b);
      if (window.STROKES[ch]) {
        var wr = HanziWriter.create(b, ch, { width: 144, height: 144, padding: 8, strokeColor: '#3b2310', showOutline: true, outlineColor: '#e9cf8f', strokeAnimationSpeed: 1.6, delayBetweenStrokes: 120,
          charDataLoader: function (c, onLoad) { onLoad(window.STROKES[c]); } });
        writers.push(wr); wr.animateCharacter();
      } else b.textContent = ch;
    });
    ctx.speak(w.s);
    say('<span class="big">It was ' + ctx.esc(z) + ' ' + ctx.pyWord(w.py) + '.</span><br>The beast feeds on the gap. It comes back later.');
    later(foeTurn, 2600);
  }

  function foeTurn() {
    clearAll(); G.busy = true;
    var BW = C.battle || C.words, w = BW[Math.floor(Math.random() * BW.length)];
    var wrong = shuffle(BW.filter(function (x) { return x !== w; })).slice(0, 2);
    var opts = shuffle([w].concat(wrong));
    var z = G.script === 't' ? w.t : w.s;
    $('pad').innerHTML = '';
    snd('alert'); lunge('foe');
    say('<span class="big">' + ctx.esc(nm(G.F)) + ' attacks!</span> Block it: what does <b>' + ctx.esc(z) + '</b> mean? Take your time.<div class="opts">' +
      opts.map(function (o, i) { return '<button data-k="' + i + '">' + ctx.esc(o.en) + '</button>'; }).join('') + '</div>');
    var over = false;
    function resolve(ok) {
      if (over) return; over = true;
      if (ok) { snd('block'); say('<span class="big">Blocked!</span> ' + ctx.esc(z) + ' = ' + ctx.esc(w.en) + '.'); }
      else { G.me -= 8; hit('me'); hp(); snd('hurt'); say('<span class="big">Ouch, −8.</span> ' + ctx.esc(z) + ' means ' + ctx.esc(w.en) + '.'); }
      later(next, 1700);
    }
    $('dlg').querySelectorAll('[data-k]').forEach(function (b) { b.onclick = function () { snd('select'); resolve(opts[+b.getAttribute('data-k')] === w); }; });
  }

  function win() {
    clearAll(); ctx.done('battle'); $('pad').innerHTML = '';
    if (window.SOUND) { SOUND.music(false); SOUND.sfx('win'); }
    var d = dex(), isNew = d.indexOf(G.F.id) < 0;
    if (isNew) d.push(G.F.id);
    if (ctx.set) { ctx.set('dex', d); ctx.set('wins', (+(ctx.get('wins', 0)) || 0) + 1); }
    say('<span class="big">' + ctx.esc(nm(G.F)) + '吃饱了！</span><br>' +
      (isNew ? '<img class="caught" alt="" src="' + G.F.front + '">' + ctx.esc(nm(G.F)) + ' (' + ctx.esc(nm(G.F.food)) + ') is full and joins your Food Dex! ' + d.length + ' / ' + CR().list.length + ' caught.'
             : ctx.esc(nm(G.F)) + ' is full and gives up. Your partners grow stronger.') +
      '<div class="opts"><button id="again">Next battle</button><button id="dexbtn">📖 Open the Food Dex</button><button id="home">Back to the shop</button></div>');
    $('dexbtn').onclick = function () { ctx.nav('dex'); };
    $('again').onclick = function () { B.start(host, ctx); }; $('home').onclick = function () { ctx.nav(''); };
  }
  function lose() {
    clearAll(); $('pad').innerHTML = '';
    if (window.SOUND) { SOUND.music(false); SOUND.sfx('lose'); }
    say('<span class="big">' + ctx.esc(nm(G.P)) + '凉了……</span><br>' + ctx.esc(nm(G.P)) + ' went cold this time. The words ' + ctx.esc(nm(G.F)) + ' ate come back first next round.<div class="opts"><button id="again">Try again</button><button id="home">Back to the shop</button></div>');
    $('again').onclick = function () { B.start(host, ctx); }; $('home').onclick = function () { ctx.nav(''); };
  }
  window.BATTLE = B;
})();
