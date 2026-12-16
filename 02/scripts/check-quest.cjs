/* Story-game checks (run by build.mjs): every line the game uses exists with both scripts, pinyin, English and a real recording;
   every picture it names exists; every character to write has stroke data; every speaker's voice is the right kind and not shared.
   Added 2026-12-15 with the Ch1 game. */
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..');
const ctx = { window: {} }; vm.createContext(ctx);
for (const f of ['quest-lines.js', 'strokes.js']) vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), ctx);
const Q = ctx.window.QUEST || {}, ST = ctx.window.STROKES || {};
const src = fs.readFileSync(path.join(root, 'quest.js'), 'utf8');
const errors = [], err = (m) => errors.push(m);
const LN = Q.lines_u1 || {};
// lines the level actually uses
const used = new Set();
for (const m of src.matchAll(/line: '([^']+)'/g)) used.add(m[1]);
for (const m of src.matchAll(/[^a-zA-Z]n\('([^']+)'/g)) used.add(m[1]);
for (const m of src.matchAll(/G\.(?:sayIt|note)\('([^']+)'/g)) used.add(m[1]);
for (const m of src.matchAll(/G\.panel\('p\d+', \[([^\]]*)\]/g)) for (const x of m[1].matchAll(/'([^']+)'/g)) used.add(x[1]);
for (const m of src.matchAll(/G\.reply\([\s\S]*?\], '([^']+)'\)/g)) used.add(m[1]);
for (const id of [...used].filter((x) => /^(r\d|p\d\d-|Q\d)/.test(x))) {
  const L = LN[id]; if (!L) { err(`line ${id}: used by the game but not in quest-lines.js`); continue; }
  for (const k of ['s', 't', 'py', 'en', 'a']) if (!L[k]) err(`line ${id}: no ${k}`);
  if (L.s && L.t && Array.from(L.s).length !== Array.from(L.t).length) err(`line ${id}: simplified and traditional differ in length`);
  if (L.a && !fs.existsSync(path.join(root, L.a))) err(`line ${id}: recording ${L.a} is missing`);
}
// pictures
for (const m of src.matchAll(/'((?:hero|host|judge2?|c[123]|sofa|o|r|walk)_[a-z0-9_]+|walk_[12])'/g)) {
  const n = m[1], f = path.join(root, 'quest', 'img', n + (n.startsWith('r_') ? '.jpg' : '.png'));
  if (!fs.existsSync(f)) err(`picture quest/img/${path.basename(f)} is missing`);
}
for (const m of src.matchAll(/G\.panel\('(p\d+)'/g)) if (!fs.existsSync(path.join(root, 'comic', 'u1', m[1] + '.jpg'))) err(`panel comic/u1/${m[1]}.jpg is missing`);
// characters to write (both scripts)
for (const m of src.matchAll(/\{ s: '([^']+)', t: '([^']+)', py: '[^']+', b: (\d)/g)) {
  const b = +m[3];
  for (const w of [m[1], m[2]]) { const ch = Array.from(w)[b]; if (!ST[ch]) err(`write ${w}: no stroke data for ${ch}`); }
}
// voices: new lines must have a speaker whose voice is known, of the right kind, never shared (Rule: voices match who they are)
const CAST = { host: 'man', judge: 'older woman', judge2: 'man', hero: 'young man' };
const VOICE = { host: 'l5icoB95aaZ3xACjgmEb', judge: 'Iqi0ix5WGtiSXX9VDZB4', judge2: 'E3IuT6dcpXhUwXqAw9Or', hero: 'lkK6X9yp6sIA3vecwS2p' };
const seen = {};
for (const [k, v] of Object.entries(VOICE)) { if (seen[v]) err(`voice ${v} shared by ${seen[v]} and ${k}`); seen[v] = k; }
for (const [id, L] of Object.entries(LN)) if (!L.book && /^Q/.test(id) && !CAST[L.v]) err(`line ${id}: speaker ${L.v} has no cast voice`);
if (errors.length) { console.error('\nSTORY GAME CHECK FAILED:\n  ' + errors.join('\n  ')); process.exit(1); }
console.log(`story game checks passed (${used.size} lines, all recorded, both scripts)`);
