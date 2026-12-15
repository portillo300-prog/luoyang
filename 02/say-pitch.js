/* Tone curves: pitch track of a recording -> semitone contour, and a 0-100 match between two contours.
   Pure math, no browser APIs, so the same file is checked in node (scripts/check-say.mjs) and used by the app. */
(function (root) {
  'use strict';
  var P = {};

  /* samples (Float32Array, mono) at rate sr -> [{t, st, rms}] every 10 ms; st = null when unvoiced */
  P.track = function (samples, sr) {
    var step = Math.max(1, Math.round(sr / 8000)), rate = sr / step, n = Math.floor(samples.length / step), x = new Float32Array(n);
    for (var i = 0; i < n; i++) { var s = 0; for (var j = 0; j < step; j++) s += samples[i * step + j] || 0; x[i] = s / step; }
    var win = Math.round(rate * 0.04), hop = Math.round(rate * 0.01), minLag = Math.floor(rate / 450), maxLag = Math.ceil(rate / 70);
    var frames = [], maxRms = 0, d = new Float32Array(maxLag + 1);
    for (var st = 0; st + win + maxLag < n; st += hop) {
      var e = 0; for (i = 0; i < win; i++) e += x[st + i] * x[st + i];
      var rms = Math.sqrt(e / win); if (rms > maxRms) maxRms = rms;
      // YIN difference function + cumulative mean normalization
      d[0] = 1; var run = 0, best = -1;
      for (var lag = 1; lag <= maxLag; lag++) {
        var sum = 0; for (i = 0; i < win; i++) { var df = x[st + i] - x[st + i + lag]; sum += df * df; }
        run += sum; d[lag] = run ? sum * lag / run : 1;
      }
      for (lag = minLag; lag <= maxLag; lag++) {
        if (d[lag] < P.THR) { while (lag + 1 <= maxLag && d[lag + 1] < d[lag]) lag++; best = lag; break; }
      }
      var f = null;
      if (best > 0) {   // parabolic interpolation for a finer period
        var a = d[best - 1], b = d[best], c = d[best + 1] !== undefined ? d[best + 1] : b, den = a - 2 * b + c;
        var per = best + (den ? (a - c) / (2 * den) : 0); f = rate / per;
      }
      frames.push({ t: st / rate, f: f, rms: rms });
    }
    frames.forEach(function (fr) { if (fr.rms < maxRms * P.GATE) fr.f = null; });
    var fs = frames.map(function (fr) { return fr.f; }).filter(Boolean).sort(function (p, q) { return p - q; });
    var med = fs.length ? fs[Math.floor(fs.length / 2)] : 200;
    var out = frames.map(function (fr) { return { t: fr.t, st: fr.f ? 12 * Math.log(fr.f / med) / Math.LN2 : null, rms: fr.rms }; });
    // octave errors and lone blips: drop points far from their neighbours, then a 5-point median
    for (i = 0; i < out.length; i++) {
      var nb = []; for (j = i - 4; j <= i + 4; j++) if (j !== i && out[j] && out[j].st != null) nb.push(out[j].st);
      if (out[i].st != null && nb.length >= 3) { nb.sort(function (p, q) { return p - q; }); if (Math.abs(out[i].st - nb[nb.length >> 1]) > 7) out[i].st = null; }
      if (out[i].st != null && nb.length < 2) out[i].st = null;
    }
    var sm = out.map(function (o, k) {
      if (o.st == null) return null; var w = [];
      for (var m = k - 2; m <= k + 2; m++) if (out[m] && out[m].st != null) w.push(out[m].st);
      w.sort(function (p, q) { return p - q; }); return w[w.length >> 1];
    });
    out.forEach(function (o, k) { o.st = sm[k]; });
    // trim to the voiced span
    var first = out.findIndex(function (o) { return o.st != null; }), last = out.length - 1;
    while (last >= 0 && out[last].st == null) last--;
    return first < 0 ? [] : out.slice(first, last + 1);
  };

  /* contour -> fixed-length vector (gaps filled by straight lines), N points */
  P.resample = function (tr, N) {
    var pts = []; tr.forEach(function (o, i) { if (o.st != null) pts.push([i, o.st]); });
    if (pts.length < 3) return null;
    var full = [], k = 0;
    for (var i = 0; i < tr.length; i++) {
      while (k < pts.length - 1 && pts[k + 1][0] <= i) k++;
      var A = pts[k], B = pts[Math.min(k + 1, pts.length - 1)];
      full.push(i <= A[0] || B[0] === A[0] ? A[1] : A[1] + (B[1] - A[1]) * (i - A[0]) / (B[0] - A[0]));
    }
    var v = []; for (i = 0; i < N; i++) v.push(full[Math.round(i * (full.length - 1) / (N - 1))]);
    var mean = v.reduce(function (s, y) { return s + y; }, 0) / N;
    return v.map(function (y) { return y - mean; });
  };

  /* 0-100: shape match of two contours (DTW with a 12% band, compared in semitones) */
  P.match = function (trA, trB) {
    var N = 120, a = P.resample(trA, N), b = P.resample(trB, N);
    if (!a || !b) return null;
    var band = Math.round(N * 0.12), INF = 1e9, D = [];
    for (var i = 0; i < N; i++) { D.push(new Float64Array(N).fill(INF)); }
    for (i = 0; i < N; i++) for (var j = Math.max(0, i - band); j <= Math.min(N - 1, i + band); j++) {
      var c = Math.abs(a[i] - b[j]);
      var prev = i === 0 && j === 0 ? 0 : Math.min(i ? D[i - 1][j] : INF, j ? D[i][j - 1] : INF, i && j ? D[i - 1][j - 1] : INF);
      D[i][j] = c + prev;
    }
    var avg = D[N - 1][N - 1] / (2 * N);           // mean semitone gap along the path
    P.lastGap = avg;
    return Math.round(100 / (1 + Math.exp((avg - P.MID) / P.WIDTH)));
  };
  P.THR = 0.15; P.GATE = 0.12;
  /* calibrated 2026-12-14 on the app's own clips: the same line in two native voices differs by 0.1-0.8 semitones on average;
     a different line, the tones flipped, or a flat monotone differ by 0.94 or more. 50 = 0.95 semitones. */
  P.MID = 0.95; P.WIDTH = 0.16;

  if (typeof module !== 'undefined' && module.exports) module.exports = P; else root.SAYPITCH = P;
})(this);
