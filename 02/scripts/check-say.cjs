/* Tone-match check: proves say-pitch.js tells "same line" from "wrong line / flipped tones / monotone".
   Run: node scripts/check-say.cjs   (macOS: uses afconvert; fixtures = other-voice lines in Alfonso Tools/wandan-comic/say-fixtures) */
const fs = require('fs'), path = require('path'), os = require('os'), { execFileSync } = require('child_process');
const app = path.resolve(__dirname, '..'), P = require(path.join(app, 'say-pitch.js'));
const fx = path.resolve(app, '../../../wandan-comic/say-fixtures'), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'say-'));
function load(f) {
  const w = path.join(tmp, path.basename(f) + '.wav'); execFileSync('afconvert', ['-f', 'WAVE', '-d', 'LEI16@16000', '-c', '1', f, w]);
  const b = fs.readFileSync(w); let o = 12;
  while (o < b.length) { const id = b.toString('ascii', o, o + 4), sz = b.readUInt32LE(o + 4); if (id === 'data') { const x = new Float32Array(sz / 2); for (let i = 0; i < x.length; i++) x[i] = b.readInt16LE(o + 8 + i * 2) / 32768; return P.track(x, 16000); } o += 8 + sz + (sz % 2); }
}
const T = {
  s22: load(path.join(app, 'audio/W1-S22.m4a')), s02: load(path.join(app, 'audio/W1-S02.m4a')), p10: load(path.join(app, 'comic/u1/a/p10-1.m4a')), p07: load(path.join(app, 'comic/u1/a/p07-1.m4a')),
  v03: load(path.join(app, 'audio/W1-V03.m4a')), v15: load(path.join(app, 'audio/W1-V15.m4a')),
  s22d: load(path.join(fx, 's22_dennis.mp3')), s22j: load(path.join(fx, 's22_jill.mp3')), p10x: load(path.join(fx, 'p10_xiaoxi.mp3')), p07e: load(path.join(fx, 'p07_enko.mp3')),
};
const flip = (t) => t.map((o) => ({ ...o, st: o.st == null ? null : -o.st })), mono = (t) => t.map((o) => ({ ...o, st: o.st == null ? null : 0.3 * Math.sin(o.t * 3) }));
const bad = [];
[['s22', 's22d'], ['s22', 's22j'], ['p10', 'p10x'], ['p07', 'p07e']].forEach(([a, b]) => { const s = P.match(T[a], T[b]); if (s < 70) bad.push(`same line ${a}/${b} scored ${s} (< 70)`); });
[['s22', 's02'], ['p10', 'p07'], ['p10', 's22j'], ['p07', 's22d'], ['v03', 'v15']].forEach(([a, b]) => { const s = P.match(T[a], T[b]); if (s >= 60) bad.push(`different lines ${a}/${b} scored ${s} (>= 60)`); });
['s22', 'p10', 'p07', 's02'].forEach((a) => { const f = P.match(T[a], flip(T[a])), m = P.match(T[a], mono(T[a])); if (f >= 60) bad.push(`flipped tones ${a} scored ${f}`); if (m >= 60) bad.push(`monotone ${a} scored ${m}`); });
fs.rmSync(tmp, { recursive: true, force: true });
if (bad.length) { console.error('TONE CHECK FAILED:\n - ' + bad.join('\n - ')); process.exit(1); }
console.log('tone-match check passed (same lines >= 70, wrong lines / flipped / monotone < 60)');
