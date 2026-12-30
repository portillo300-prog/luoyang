/* 记忆之战 Memory battle — a retro handheld screen inside the app (our own design).
   To attack, write the word from memory: no outline, no hints. Simplified or Traditional both count (A button switches).
   Right answers in a row hit harder: 5, then 10, then 20. Miss, and the beast strikes back; block it by knowing a word fast. */
(function () {
  'use strict';
  var B = {}, host, ctx, C, state, writers = [], timers = [];
  var PAL = { '#': '#3b2310', '+': '#8a5a2b', '.': '#f7d68c', 'o': '#f2c66d' };
  var FOE = [ // the Forgetting Beast: a cloud of old dust with one eye
    '.....######.....', '...##++++++##...', '..#++......++#..', '.#+...####...+#.', '.#+..#....#..+#.', '#+..#..##..#..+#',
    '#+..#..##..#..+#', '#+...#....#...+#', '#++...####...++#', '.#+...........#.', '.#++.+....+.++#.', '..#+#.#..#.#+#..',
    '...#..#..#..#...', '..#.#..#..#.#...', '.#...#....#..#..', '................'];
  var ME = [ // you, seen from behind, with a lantern
    '......####......', '.....######.....', '.....######.....', '......####......', '....########....', '...##########...',
    '..###########.+.', '..##########.+++', '..##########.+o+', '..##########.+++', '...########...+.', '...###..###.....',
    '...###..###.....', '..####..####....', '................', '................'];
  function sprite(map, px) {
    var c = document.createElement('canvas'); c.width = map[0].length * px; c.height = map.length * px;
    var g = c.getContext('2d');
    map.forEach(function (row, y) { for (var x = 0; x < row.length; x++) { var col = PAL[row[x]]; if (col && row[x] !== '.') { g.fillStyle = col; g.fillRect(x * px, y * px, px, px); } } });
    return c;
  }
  function later(fn, ms) { var t = setTimeout(fn, ms); timers.push(t); return t; }
  function clearAll() { timers.forEach(clearTimeout); timers = []; writers.forEach(function (w) { try { w.cancelQuiz(); } catch (e) {} }); writers = []; }

  var G;
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var x = a[i]; a[i] = a[j]; a[j] = x; } return a; }

  B.stop = function () { clearAll(); };
  B.start = function (el, opts) {
    clearAll(); host = el; ctx = opts; C = opts.C; state = opts.state;
    document.body.classList.add('handheld');
    G = { me: 40, meMax: 40, foe: 80, foeMax: 80, combo: 0, turn: 0, queue: shuffle(C.words), script: state.script, busy: false };
    host.innerHTML =
      '<div class="shell"><div class="bezel"><div class="lbl">◂ 风知道 · 记忆之战 ▸</div>' +
        '<div class="lcd"><div class="arena" id="arena">' +
          '<div class="hpbox foe"><b>遗忘兽</b> Lv.3<div class="hpbar"><i id="hpFoe" style="width:100%"></i></div></div>' +
          '<div class="fighter foe" id="foe"></div><div class="fighter me" id="me"></div>' +
          '<div class="hpbox me"><b>你</b> <span id="hpMeN"></span><div class="hpbar"><i id="hpMe" style="width:100%"></i></div></div>' +
        '</div><div class="dlg" id="dlg"></div></div></div>' +
        '<div class="pad" id="pad"></div>' +
        '<div class="keys"><div class="dpad"><i class="h"></i><i class="v"></i></div>' +
          '<div class="ab"><div><button id="bB">B</button><small>放弃 skip</small></div><div><button id="bA">A</button><small>简/繁</small></div></div></div>' +
        '<div class="meta"><span id="combo">combo ×0</span><span>no hints</span></div>' +
      '</div>';
    document.getElementById('foe').appendChild(sprite(FOE, 6));
    document.getElementById('me').appendChild(sprite(ME, 5));
    document.getElementById('bA').onclick = function () { if (G.busy || !G.word) return; G.script = G.script === 's' ? 't' : 's'; ask(G.word, true); };
    document.getElementById('bB').onclick = function () { if (G.busy || !G.word) return; fail(G.word); };
    hp();
    say('<span class="big">一只遗忘兽出现了！</span><br>A Forgetting Beast appears. It eats the words you don\'t remember.');
    later(next, 1800);
  };

  function $(id) { return document.getElementById(id); }
  function say(h) { var d = $('dlg'); if (d) d.innerHTML = h; }
  function hp() {
    $('hpFoe').style.width = Math.max(0, G.foe / G.foeMax * 100) + '%';
    $('hpMe').style.width = Math.max(0, G.me / G.meMax * 100) + '%';
    $('hpMeN').textContent = Math.max(0, G.me) + '/' + G.meMax;
    $('combo').textContent = 'combo ×' + G.combo;
  }
  function hit(id) { var el = $(id); el.classList.remove('shake', 'flash'); void el.offsetWidth; el.classList.add(id === 'foe' ? 'flash' : 'shake'); }

  function next() {
    if (G.foe <= 0) return win();
    if (G.me <= 0) return lose();
    if (!G.queue.length) G.queue = shuffle(C.words);
    G.word = G.queue.shift(); G.turn++;
    ask(G.word, false);
  }

  function ask(w, again) {
    clearAll(); G.busy = false;
    var z = G.script === 't' ? w.t : w.s, chars = z.split('');
    say('<span class="big">Write: "' + ctx.esc(w.en) + '"</span><br>' + chars.length + ' characters · ' + (G.script === 't' ? '繁體' : '简体') +
      (w.s !== w.t ? ' (A switches)' : '') + (w.k ? ' · ' + ({ spoken: '口语 everyday', hsk: 'HSK', written: '书面 written' }[w.k] || '') : '') + (G.combo ? '<br>Next hit: ' + dmg(G.combo + 1) : ''));
    var pad = $('pad'); pad.innerHTML = '';
    var boxes = chars.map(function () { var b = document.createElement('div'); b.className = 'wbox'; pad.appendChild(b); return b; });
    var mistakes = 0, idx = 0;
    function quizNext() {
      if (idx >= chars.length) { G.busy = true; return success(w, mistakes); }
      var ch = chars[idx], box = boxes[idx];
      if (!window.STROKES[ch]) { box.textContent = ch; idx++; return quizNext(); }
      var size = box.clientWidth || 120;
      var wr = HanziWriter.create(box, ch, {
        width: size, height: size, padding: 8, showOutline: false, showCharacter: false,
        strokeColor: '#3b2310', drawingColor: '#3b2310', highlightColor: '#8a5a2b', outlineColor: '#e9cf8f', drawingWidth: 16,
        charDataLoader: function (c, onLoad) { onLoad(window.STROKES[c]); }
      });
      writers.push(wr);
      var onStroke = 0;
      wr.quiz({
        showHintAfterMisses: false, markStrokeCorrectAfterMisses: false, leniency: 1.3,
        onMistake: function (d) { mistakes++; if (d.mistakesOnStroke >= 3) { try { wr.cancelQuiz(); } catch (e) {} G.busy = true; fail(w); } },
        onComplete: function () { box.classList.add('done'); idx++; quizNext(); }
      });
    }
    quizNext();
  }

  function dmg(c) { return c <= 1 ? 5 : c === 2 ? 10 : 20; }
  function success(w, mistakes) {
    G.combo++; var d = dmg(G.combo); G.foe -= d; hit('foe'); hp();
    ctx.speak(w.s);
    say('<span class="big">' + ctx.esc(G.script === 't' ? w.t : w.s) + ' ' + ctx.pyWord(w.py) + '</span><br>' +
      (G.combo >= 3 ? 'Combo ×' + G.combo + '! ' : '') + 'Your memory hits for ' + d + '.' + (mistakes ? ' (' + mistakes + ' slips)' : ''));
    later(function () { if (G.foe <= 0) return win(); if (G.turn % 3 === 0) foeTurn(); else next(); }, 1700);
  }
  function fail(w) {
    clearAll(); G.busy = true; G.combo = 0; hp(); G.queue.push(w);
    var z = G.script === 't' ? w.t : w.s;
    var pad = $('pad'); pad.innerHTML = '';
    z.split('').forEach(function (ch) {
      var b = document.createElement('div'); b.className = 'wbox'; pad.appendChild(b);
      if (window.STROKES[ch]) {
        var wr = HanziWriter.create(b, ch, { width: 120, height: 120, padding: 8, strokeColor: '#3b2310', showOutline: true, outlineColor: '#e9cf8f', strokeAnimationSpeed: 1.6, delayBetweenStrokes: 120,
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
    var w = C.words[Math.floor(Math.random() * C.words.length)];
    var wrong = shuffle(C.words.filter(function (x) { return x !== w; })).slice(0, 2);
    var opts = shuffle([w].concat(wrong));
    var z = G.script === 't' ? w.t : w.s;
    $('pad').innerHTML = '';
    say('<span class="big">遗忘兽 attacks!</span> Block: what is <b>' + ctx.esc(z) + '</b>?<div class="timer" id="tm" style="width:100%"></div><div class="opts">' +
      opts.map(function (o, i) { return '<button data-k="' + i + '">' + ctx.esc(o.en) + '</button>'; }).join('') + '</div>');
    var tm = $('tm'); requestAnimationFrame(function () { tm.style.transition = 'width 6s linear'; tm.style.width = '0%'; });
    var over = false;
    function resolve(ok) {
      if (over) return; over = true;
      if (ok) { say('<span class="big">Blocked!</span> ' + ctx.esc(z) + ' = ' + ctx.esc(w.en) + '.'); }
      else { G.me -= 8; hit('me'); hp(); say('<span class="big">Ouch, −8.</span> ' + ctx.esc(z) + ' means ' + ctx.esc(w.en) + '.'); }
      later(next, 1700);
    }
    $('dlg').querySelectorAll('[data-k]').forEach(function (b) { b.onclick = function () { resolve(opts[+b.getAttribute('data-k')] === w); }; });
    later(function () { resolve(false); }, 6000);
  }

  function win() {
    clearAll(); ctx.done('battle'); $('pad').innerHTML = '';
    say('<span class="big">遗忘兽被打败了！</span><br>You remembered. The dust settles, and the shop is quiet again.<div class="opts"><button id="again">Play again</button><button id="home">Back to the shop</button></div>');
    $('again').onclick = function () { B.start(host, ctx); }; $('home').onclick = function () { ctx.nav(''); };
  }
  function lose() {
    clearAll(); $('pad').innerHTML = '';
    say('<span class="big">你忘了……</span><br>The beast wins this time. The words it ate come back first next round.<div class="opts"><button id="again">Try again</button><button id="home">Back to the shop</button></div>');
    $('again').onclick = function () { B.start(host, ctx); }; $('home').onclick = function () { ctx.nav(''); };
  }
  window.BATTLE = B;
})();
