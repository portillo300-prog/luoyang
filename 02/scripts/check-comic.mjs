/* Comic checks (run by build.mjs): every comic must be complete in BOTH scripts and point only at things that exist.
   Added 2026-12-14 after a check explanation showed simplified Chinese while the app was set to traditional. */
import fs from 'node:fs';
import path from 'node:path';
const HAN = /\p{Script=Han}/u;
export function checkComic(COMIC, C, root) {
  const errors = []; const err = (m) => errors.push(m);
  const both = (v, tag) => {
    if (typeof v === 'string') { if (HAN.test(v)) err(`${tag}: has Chinese but no traditional version (use { s, t })`); return; }
    if (!v || !v.s || !v.t) err(`${tag}: missing s or t`);
    else if (Array.from(v.s).length !== Array.from(v.t).length) err(`${tag}: simplified and traditional differ in length`);
  };
  for (const [uid, c] of Object.entries(COMIC || {})) {
    const u = (C.units || []).find((x) => x.id === uid);
    if (!u) { err(`comic ${uid}: no such unit`); continue; }
    if (c.draft) {   // still being made: list what is missing, but do not stop the build (the app hides it)
      const pics = c.panels.filter((p) => !fs.existsSync(path.join(root, 'comic', uid, p.img + '.jpg'))).length;
      const clips = c.panels.reduce((n, p) => n + (p.bubbles || []).filter((b) => b.a && !fs.existsSync(path.join(root, 'comic', uid, 'a', b.a + '.m4a'))).length, 0);
      console.log(`  note: comic ${uid} is a draft (hidden): ${pics} pictures and ${clips} voice clips still to make`);
    }
    for (const [k, w] of Object.entries(c.cast || {})) { both(w, `comic ${uid} cast ${k}`); if (!w.c) err(`comic ${uid} cast ${k}: no color`); }
    c.panels.forEach((p, i) => {
      const tag = `comic ${uid} panel ${i + 1}`;
      if (!c.draft && !fs.existsSync(path.join(root, 'comic', uid, p.img + '.jpg'))) err(`${tag}: picture comic/${uid}/${p.img}.jpg is missing`);
      for (const r of p.narr || []) { const [a, b] = r.split('.').map(Number); if (!u.reading.paragraphs[a] || !u.reading.paragraphs[a].sentences[b]) err(`${tag}: narration ${r} is not a reading sentence`); }
      (p.bubbles || []).forEach((b, j) => {
        const bt = `${tag} bubble ${j + 1}`;
        both(b, bt); if (!b.en) err(`${bt}: no English`);
        if (!c.cast[b.who]) err(`${bt}: speaker "${b.who}" is not in the cast`);
        if (!c.draft && b.a && !fs.existsSync(path.join(root, 'comic', uid, 'a', b.a + '.m4a'))) err(`${bt}: audio ${b.a}.m4a is missing`);
      });
      if (p.check) {
        const ch = p.check; both(ch.q, `${tag} check question`); both(ch.why, `${tag} check explanation`);
        if (ch.en && HAN.test(ch.en)) err(`${tag} check English has Chinese`);
        (ch.choices || []).forEach((o, k) => both(o, `${tag} check choice ${k + 1}`));
        if (!(ch.answer >= 0 && ch.answer < (ch.choices || []).length)) err(`${tag}: check answer index is out of range`);
      }
    });
  }
  return errors;
}
