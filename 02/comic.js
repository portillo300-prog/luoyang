/* COMIC ADVENTURE — a chapter told as a vertical comic (webtoon style).
   Data: comic-data.js (window.COMIC). Pictures: comic/<unit>/<panel>.jpg. Dialogue audio: comic/<unit>/a/<panel>-<n>.m4a (optional).
   The narrator box is the textbook reading itself (same markup as the reading screen), so tap-a-word, select-to-save, Pleco,
   expressions and the sentence recordings all work here unchanged. Bubbles use section 'c' (panel, bubble) for saved phrases.
   Quick checks stop the story until answered, then the next panels open. Route: #/comic/<unit>. */
(window.HANZI_MODS = window.HANZI_MODS || []).push(function (A) {
  'use strict';
  var app = A.app, $ = A.$, C = window.CONTENT, FX = A.FX;
  function esc(s) { return A.esc(s); }
  function pick(o) { return A.script() === 't' ? (o.t || o.s) : o.s; }
  function unitById(id) { return (C.units || []).filter(function (u) { return u.id === id; })[0]; }
  function comicFor(uid) { var c = window.COMIC && window.COMIC[uid]; return c && !c.draft ? c : null; }   // draft = still being made, hidden
  A.hasComic = function (uid) { return !!comicFor(uid); };
  /* a bubble as a sentence, for phrases.js (saved highlights inside bubbles) */
  A.comicSentence = function (uid, p, k) { var c = comicFor(uid), pn = c && c.panels[p]; return pn && pn.bubbles[k]; };

  function keyDone(uid) { return 'comic.done.' + uid; }
  var cur = null;

  function narrHTML(u, ref) {
    var pk = ref.split('.'), pi = +pk[0], k = +pk[1], p = u.reading.paragraphs[pi], x = p && p.sentences && p.sentences[k];
    if (!x) return '';
    var V = window.OWNV, spk = V ? V.btn(V.sentId(u, pi, k), 'Hear this sentence') : '';
    var inner = A.markup ? A.markup(u.id, 'r', pi, k, x) : esc(pick(x));
    return '<div class="rpara sent" data-i="' + pi + '" data-sec="r"><div class="rzh">' + spk +
      '<span class="rsent" data-k="' + k + '" data-en="' + esc(x.en) + '">' + inner + '</span></div></div>';
  }
  function bubbleHTML(c, u, b, pi, bi, side) {
    var who = c.cast[b.who] || { s: '', c: '#888' }, kind = b.kind || 'say';
    var inner = A.markup ? A.markup(u.id, 'c', pi, bi, b) : esc(pick(b));
    var spk = b.a ? '<button type="button" class="ownsp" data-ca="' + esc(b.a) + '" aria-label="Hear this line">🔊</button>' : '';
    return '<div class="cbub ' + kind + ' ' + side + '" style="--who:' + who.c + '">' +
      '<div class="cwho">' + esc(pick(who)) + (b.lit ? ' <span class="clit" title="The textbook\'s own words">' + pick({ s: '书', t: '書' }) + '</span>' : '') + '</div>' +
      '<div class="rpara sent" data-i="' + pi + '" data-sec="c"><div class="rzh">' + spk +
      '<span class="rsent" data-k="' + bi + '" data-en="' + esc(b.en) + '">' + inner + '</span></div></div></div>';
  }
  /* show the choices in a mixed order (the right one is not always first), the same order every time for that panel */
  function order(n, seed) {
    var a = [], s = seed * 9301 + 49297, i, j, x;
    for (i = 0; i < n; i++) a.push(i);
    for (i = n - 1; i > 0; i--) { s = (s * 9301 + 49297) % 233280; j = Math.floor(s / 233280 * (i + 1)); x = a[i]; a[i] = a[j]; a[j] = x; }
    return a;
  }
  function checkHTML(ch, pi, done) {
    var seed = pi + 1 + (cur ? +String(cur.id).replace(/\D/g, '') * 31 : 0);
    var opts = order(ch.choices.length, seed).map(function (i) { var o = ch.choices[i];
      var cls = done ? (i === ch.answer ? ' right' : ' dim') : '';
      return '<button class="cfuopt cchoice' + cls + '" data-p="' + pi + '" data-i="' + i + '"' + (done ? ' disabled' : '') + '>' + esc(pick(o)) + '</button>';
    }).join('');
    return '<div class="ccheck" id="cc' + pi + '"><div class="cck">🔎 Quick check</div>' +
      '<div class="ccq">' + esc(pick(ch.q)) + '</div><div class="ccen">' + esc(ch.en) + '</div>' +
      '<div class="cfuopts">' + opts + '</div><div class="ccwhy"' + (done ? '' : ' hidden') + '>' + esc(typeof ch.why === 'string' ? ch.why : pick(ch.why)) + '</div></div>';
  }

  function render(u) {
    var c = comicFor(u.id); if (!c) return A.go('#/study/' + u.id);
    cur = u;
    var done = A.store.get(keyDone(u.id), {}), out = '', stop = false, n = c.panels.length;
    c.panels.forEach(function (pn, pi) {
      if (stop) return;
      var side = 0;
      out += '<div class="cpanel" id="cp' + pi + '">' +
        '<div class="cnarr">' + pn.narr.map(function (r) { return narrHTML(u, r); }).join('') + '</div>' +
        '<div class="cimg"><img loading="lazy" src="comic/' + u.id + '/' + pn.img + '.jpg" alt="" onerror="this.parentNode.classList.add(\'noimg\')"><span class="cnum">' + (pi + 1) + ' / ' + n + '</span></div>' +
        (pn.bubbles.length ? '<div class="cbubs">' + pn.bubbles.map(function (b, bi) {
          var prev = bi && pn.bubbles[bi - 1].who; if (bi && b.who !== prev) side ^= 1;
          return bubbleHTML(c, u, b, pi, bi, side ? 'r' : 'l');
        }).join('') + '</div>' : '') + '</div>';
      if (pn.check) { out += checkHTML(pn.check, pi, done[pi] != null); if (done[pi] == null) stop = true; }
    });
    if (!stop) out += '<div class="cend"><div class="bigemoji">🎬</div><h3>' + esc(pick(u.title)) + ' · 完</h3>' +
      '<button class="btn big" id="creset">↺ Read the comic again</button>' +
      '<button class="btn primary big" data-go="#/study/' + u.id + '">📖 Back to the reading</button></div>';
    var L = A.allLessons.filter(function (x) { return x.id === u.lessonId; })[0];
    app.innerHTML = '<div class="screen study unit comic has-tabs" style="--acc:' + (L ? A.acc(L) : '#4fd1c5') + '">' +
      '<div class="topbar"><button class="btn" data-go="#/study/' + u.id + '">‹ ' + esc(pick(u.title)) + '</button><span class="spacer"></span>' + A.themeSeg() + A.scriptToggle() + A.walletPill() + '</div>' +
      '<div class="uscroll" data-uid="' + u.id + '"><div class="chero">🎬 Comic · ' + esc(u.en) + '<small>Gray boxes = the textbook. Bubbles = the characters. ' + pick({ s: '书', t: '書' }) + ' = the textbook\'s own words. Tap a word, or select to save.</small></div>' +
      out + '</div>' + A.tabbar('study') + '</div>';
    A.bindTop(function () { redraw(); });
    bind(u, c);
  }

  function bind(u, c) {
    Array.prototype.forEach.call(app.querySelectorAll('.comic .rsent'), function (sp) {
      function toggleEn() {
        var nxt = sp.nextElementSibling;
        if (nxt && nxt.classList.contains('ren-inline')) { nxt.parentNode.removeChild(nxt); sp.classList.remove('on'); }
        else { sp.insertAdjacentHTML('afterend', '<span class="ren-inline">' + esc(sp.getAttribute('data-en')) + '</span>'); sp.classList.add('on'); }
      }
      sp.onclick = function (ev) {
        var g = window.getSelection && window.getSelection();
        if (g && !g.isCollapsed) return;
        if (A.wordTap && A.wordTap(ev, sp, toggleEn)) return;
        toggleEn();
      };
    });
    if (window.OWNV) window.OWNV.bind(app);
    Array.prototype.forEach.call(app.querySelectorAll('[data-ca]'), function (b) {
      b.onclick = function (e) { e.stopPropagation(); FX.clip('comic/' + u.id + '/a/' + b.getAttribute('data-ca') + '.m4a', true, false); };
    });
    Array.prototype.forEach.call(app.querySelectorAll('.cchoice:not([disabled])'), function (b) {
      b.onclick = function () {
        var pi = +b.getAttribute('data-p'), i = +b.getAttribute('data-i'), ch = c.panels[pi].check, box = $('cc' + pi);
        Array.prototype.forEach.call(box.querySelectorAll('.cchoice'), function (x) { x.disabled = true; });
        var right = i === ch.answer;
        b.classList.add(right ? 'right' : 'wrong');
        if (!right) box.querySelector('.cchoice[data-i="' + ch.answer + '"]').classList.add('right');
        box.querySelector('.ccwhy').hidden = false;
        if (right) { FX.ding(); A.earn(2); } else FX.oops();
        var d = A.store.get(keyDone(u.id), {}); d[pi] = i; A.store.set(keyDone(u.id), d);
        A.later(function () {
          var sc = app.querySelector('.uscroll'), y = sc ? sc.scrollTop : 0;
          render(u);
          var sc2 = app.querySelector('.uscroll'); if (sc2) { sc2.scrollTop = y; var nx = $('cp' + (pi + 1)); if (nx) sc2.scrollTo({ top: nx.offsetTop - 70, behavior: 'smooth' }); }
        }, right ? 1400 : 2600);
      };
    });
    var rs = $('creset'); if (rs) rs.onclick = function () { A.store.set(keyDone(u.id), {}); render(u); };
    if (A.afterUnit) A.afterUnit(u);
  }

  function redraw() {
    var sc = app.querySelector('.uscroll'), y = sc ? sc.scrollTop : 0;
    render(cur);
    var sc2 = app.querySelector('.uscroll'); if (sc2 && y) sc2.scrollTop = y;
  }
  /* saving a phrase redraws "the unit": in the comic, redraw the comic instead */
  var origRedraw = A.redrawUnit;
  A.redrawUnit = function () { if (cur && app.querySelector('.comic .uscroll')) return redraw(); if (origRedraw) origRedraw(); };

  A.routes.comic = function (parts) {
    var u = unitById(parts[0]);
    if (!u || !comicFor(u.id)) return A.go('#/study');
    render(u);
  };
});
