// Sporen, die beim Scrollen mitreisen. Eine Leinwand über der ganzen Seite, unter dem Text.
// Jede Spore gehört je nach Scrollstand zu einem Bild: Kreislauf (Myzel und Pilze), Wiese, Korb, Logo. Dazwischen treibt sie frei.
(() => {
  const doc = document.documentElement, cv = document.getElementById('sporen'), zy = document.getElementById('kreislauf');
  const gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false });
  if (!gl) return;
  const still = matchMedia('(prefers-reduced-motion:reduce)').matches, small = Math.min(innerWidth, innerHeight) < 600;
  const N = small ? 6500 : 13000, PI2 = Math.PI * 2;
  let seed = 5; const rnd = () => { seed = seed + 0x6D2B79F5 | 0; let x = Math.imul(seed ^ seed >>> 15, 1 | seed); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; };
  const cl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, ss = (a, b, v) => { v = cl((v - a) / (b - a)); return v * v * (3 - 2 * v); };

  const LOGO = [["M419.5 449H779A72 72 0 0 0 847.66 355.34A382.38 382.38 0 0 0 118.34 355.34A72 72 0 0 0 187 449H380.5","M558 437.5V365A75 75 0 0 0 408 365V569A75 75 0 0 0 558 569V476.5","M419.5 465H779A88 88 0 0 0 862.92 350.52A398.38 398.38 0 0 0 103.08 350.52A88 88 0 0 0 187 465H380.5","M574 437.5V365A91 91 0 0 0 392 365V569A91 91 0 0 0 574 569V476.5"],["M183 708L183 572L253 669.92L323 572L323 708","M643 572L713 708L783 572","M516.18 757.67A40.02 31.01 0 1 0 483 806.02A46 36.99 0 1 1 443.99 862.61"]];

  // ---- Formen: auf eine kleine Leinwand zeichnen, dann Sporen aus den hellen Stellen ziehen
  function sample(w, h, n, draw) {
    const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: true });
    g.lineCap = g.lineJoin = 'round'; draw(g, a => `rgba(255,255,255,${a})`);
    const d = g.getImageData(0, 0, w, h).data, cum = new Float64Array(w * h); let s = 0; for (let i = 0; i < w * h; i++) cum[i] = s += d[i * 4 + 3];
    const o = new Float32Array(n * 2); for (let i = 0; i < n; i++) { const t = rnd() * s; let a = 0, b = w * h - 1; while (a < b) { const m = a + b >> 1; cum[m] < t ? a = m + 1 : b = m; } o[i * 2] = a % w + rnd(); o[i * 2 + 1] = (a / w | 0) + rnd(); }
    return o;
  }
  // Pilze in einem Feld 200 x 220, Fuß bei (100, 214)
  const PILZ = [
    (g, a) => { // Steinpilz
      const st = new Path2D('M78 112C76 150 60 176 62 198C64 216 136 216 138 198C140 176 124 150 122 112Z'), k = new Path2D('M14 104C12 44 56 14 100 14C144 14 188 44 186 104C184 122 150 116 100 116C50 116 16 122 14 104Z');
      g.fillStyle = a(.06); g.fill(st); g.fillStyle = a(.10); g.fill(k); g.lineWidth = 3.4; g.strokeStyle = a(1); g.stroke(st); g.save(); g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000'; g.fill(k); g.restore(); g.fillStyle = a(.10); g.fill(k); g.stroke(k); },
    (g, a) => { // Fliegenpilz mit Ring und Tupfen
      const st = new Path2D('M86 104L80 200C80 216 120 216 120 200L114 104Z'), k = new Path2D('M10 104C18 40 60 18 100 18C140 18 182 40 190 104C150 118 50 118 10 104Z');
      g.fillStyle = a(.06); g.fill(st); g.lineWidth = 3.2; g.strokeStyle = a(1); g.stroke(st); g.stroke(new Path2D('M72 142C88 132 112 132 128 142'));
      g.save(); g.globalCompositeOperation = 'destination-out'; g.fill(k); g.fillStyle = '#000'; g.fill(k); g.restore(); g.fillStyle = a(.09); g.fill(k); g.stroke(k);
      g.fillStyle = a(1); for (const [x, y, r] of [[100, 42, 9], [62, 58, 8], [138, 60, 8], [98, 78, 10], [40, 88, 7], [160, 88, 7], [130, 94, 5], [68, 96, 5]]) { g.beginPath(); g.ellipse(x, y, r * 1.2, r * .85, 0, 0, 7); g.fill(); } },
    (g, a) => { // Parasol
      const k = new Path2D('M6 74C30 66 70 34 88 28C94 18 106 18 112 28C130 34 170 66 194 74C160 88 40 88 6 74Z');
      g.lineWidth = 3; g.strokeStyle = a(1); g.stroke(new Path2D('M94 84L91 200C90 216 110 216 109 200L106 84')); g.stroke(new Path2D('M78 116C90 108 110 108 122 116')); g.fillStyle = a(.09); g.fill(k); g.stroke(k);
      g.fillStyle = a(.9); for (const [x, y] of [[70, 56], [100, 46], [130, 56], [48, 70], [86, 68], [116, 70], [152, 70]]) { g.beginPath(); g.ellipse(x, y, 8, 3.6, 0, 0, 7); g.fill(); } },
    (g, a) => { // Eierschwammerl
      const k = new Path2D('M8 44C20 24 44 44 66 36C90 26 112 26 136 38C156 46 180 24 192 44C196 74 138 92 126 136C120 164 124 190 118 206C112 216 88 216 82 206C76 190 80 164 74 136C62 92 4 74 8 44Z');
      g.fillStyle = a(.07); g.fill(k); g.strokeStyle = a(1); g.lineWidth = 3.2; g.stroke(k); g.lineWidth = 2; g.strokeStyle = a(.75); for (const s of ['M34 62C66 84 84 110 90 166', 'M70 52C86 84 94 112 96 170', 'M130 52C114 84 106 112 104 170', 'M166 62C134 84 116 110 110 166']) g.stroke(new Path2D(s)); }
  ];
  const MN = 2600, FORM = PILZ.map(d => sample(200, 220, MN, d));

  // ---- Zuordnung der Sporen
  const R1 = new Float32Array(N), R2 = new Float32Array(N), R3 = new Float32Array(N), SPR = new Float32Array(N), X = new Float32Array(N), Y = new Float32Array(N), VX = new Float32Array(N), VY = new Float32Array(N), AL = new Float32Array(N), MODE = new Int8Array(N).fill(-1), GEN = new Int32Array(N);
  const stat = new Float32Array(N * 4), dyn = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) { R1[i] = rnd(); R2[i] = rnd(); R3[i] = rnd(); SPR[i] = 9 + 16 * rnd(); stat.set([1.5 + 1.3 * rnd() + 4.2 * Math.pow(rnd(), 10), rnd(), rnd(), 0], i * 4); }

  // ---- Kreislauf: Myzel als verzweigte Fäden, wächst von Keimpunkten aus
  let W = 1, H = 1, D = 1, SY = 0, wide = true, pilze = [], myz = null, lens = 0;
  const CK = new Uint8Array(N), CA = new Float32Array(N), CB = new Float32Array(N), CC = new Float32Array(N); // Art, x, y, Geburt
  const BODEN = () => H * (wide ? .60 : .66);
  function baue() {
    seed = 77; const g = BODEN(), tief = H - g, x0 = wide ? .53 : .0, bw = wide ? .44 : 1, hb = Math.min(H, W * (wide ? .62 : 2.1));
    pilze = (wide ? [[.13, .23, 0, .2], [.31, .12, 3, .7], [.52, .32, 1, 0], [.72, .11, 0, .8], [.88, .26, 2, .4]] : [[.2, .19, 0, .3], [.42, .10, 3, .7], [.66, .26, 1, 0], [.91, .12, 3, .5]])
      .map(([x, h, t, d]) => ({ x: (x0 + x * bw) * W, h: h * hb, t, d }));
    let fad = [], mx = 0, pb = .085; const punkte = [], gew = [];
    const faden = (x, y, a, t0, len, tiefe) => {
      const p = [[x, y, t0]]; let l = 0, turn = 0; const st = 7;
      while (l < len) { turn = turn * .86 + (rnd() - .5) * .22; a += turn; const down = Math.atan2(Math.sin(a), Math.cos(a));
        if (y < g + 12 && Math.sin(a) < .1) a += Math.cos(down) > 0 ? .25 : -.25; if (y > H - 14 && Math.sin(a) > 0) a -= Math.cos(down) > 0 ? .25 : -.25;
        x += Math.cos(a) * st; y += Math.sin(a) * st; l += st; if (x < -30 || x > W + 30 || y > H + 20 || y < g + 3) break; p.push([x, y, t0 + l]);
        if (tiefe < 4 && rnd() < pb * (1 - tiefe * .12)) faden(x, y, a + (rnd() < .5 ? -1 : 1) * (.45 + rnd() * .75), t0 + l, (len - l) * (.45 + .5 * rnd()), tiefe + 1); }
      if (p.length > 2) { p.tf = tiefe; fad.push(p); mx = Math.max(mx, p[p.length - 1][2]); } };
    const keime = pilze.concat(wide ? [{ x: W * .1 }, { x: W * .29 }] : []);
    const ziel = N * .48 * 2.1 / 7; // so viele Fadenstücke, dass die Sporen dicht liegen
    for (let v = 0; v < 14; v++) { fad = []; mx = 0; seed = 77 + v; for (const k of keime) for (let j = 0, n = 3; j < n; j++) faden(k.x + (rnd() - .5) * 8, g + 5, .25 + (j + .5) / n * 2.64 + (rnd() - .5) * .3, 0, tief * 1.15 * (.6 + .6 * rnd()), 0); if (fad.reduce((s, p) => s + p.length, 0) < ziel) break; pb *= .86; }
    let ges = 0; for (const p of fad) { for (let k = 1; k < p.length; k++) { ges += p.tf === 0 ? 2.4 : p.tf === 1 ? 1.4 : 1; gew.push(ges); punkte.push(p[k - 1], p[k]); } }
    myz = { keime, mx }; let iM = 0; const flae = pilze.reduce((s, p) => s + Math.pow(p.h, 1.45), 0), anteil = []; let c = 0; for (const p of pilze) anteil.push(c += Math.pow(p.h, 1.45) / flae);
    for (let i = 0; i < N; i++) { const r = i / N;   // 48 % Myzel, 40 % Pilze, 12 % Luft
      if (r < .48) { CK[i] = 0; let lo = 0, hi = gew.length - 1; const zz = rnd() * ges; while (lo < hi) { const mm = lo + hi >> 1; gew[mm] < zz ? lo = mm + 1 : hi = mm; } const q = lo * 2, a = punkte[q], b = punkte[q + 1], f = rnd(); CA[i] = a[0] + (b[0] - a[0]) * f + (rnd() - .5) * 1.6; CB[i] = a[1] + (b[1] - a[1]) * f + (rnd() - .5) * 1.6; CC[i] = (a[2] + (b[2] - a[2]) * f) / mx; }
      else if (r < .88) { CK[i] = 1; const t = rnd(); let k = 0; while (anteil[k] < t) k++; CA[i] = k; CB[i] = rnd() * MN | 0; CC[i] = 0; }
      else { CK[i] = 2; CA[i] = rnd() * keime.length | 0; CB[i] = rnd(); CC[i] = rnd() * pilze.length | 0; } }
  }

  // ---- Bilder an festen Stellen der Seite
  const BILD = [...document.querySelectorAll('[data-sporen]')].map(el => ({ el, art: el.dataset.sporen, top: 0, x: 0, w: 1, h: 1, pts: null }));
  function form(b) {
    seed = 31; const w = Math.round(b.w), h = Math.round(b.h); if (!w || !h) { b.pts = null; return; }
    if (b.art === 'logo') { const s = Math.min(w / 800, h / 850); b.pts = sample(w, h, N, (g, a) => { g.translate(w / 2 - 483 * s, h / 2 - 480 * s); g.scale(s, s); g.strokeStyle = a(1); g.lineWidth = 7; for (const d of LOGO[0]) g.stroke(new Path2D(d)); g.lineWidth = 17; for (const d of LOGO[1]) g.stroke(new Path2D(d)); }); }
    else if (b.art === 'korb') { const s = Math.min(w / 420, h / 370); b.pts = sample(w, h, N, (g, a) => { g.translate(w / 2 - 210 * s, h - 366 * s); g.scale(s, s);
      for (const [x, y, q, t, r] of [[64, 66, .62, 3, -.3], [222, 60, .66, 2, .26], [128, 26, .84, 0, -.04]]) { g.save(); g.translate(x + 100 * q, y + 200 * q); g.rotate(r); g.scale(q, q); g.translate(-100, -200); PILZ[t](g, a); g.restore(); }
      const k = new Path2D('M46 196L374 196C370 270 352 330 326 352C300 362 120 362 94 352C68 330 50 270 46 196Z'); g.save(); g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000'; g.fill(k); g.restore(); g.save(); g.clip(k); g.strokeStyle = a(.75); g.lineWidth = 3;
      for (let r = 0; r < 6; r++) for (let c = -1; c < 11; c++) { const x = 40 + c * 34 + (r % 2) * 17, y = 214 + r * 27; g.beginPath(); g.moveTo(x, y + 8); g.quadraticCurveTo(x + 17, y - 14, x + 34, y + 8); g.stroke(); } g.restore();
      g.strokeStyle = a(1); g.lineWidth = 4; g.stroke(k); g.lineWidth = 9; g.stroke(new Path2D('M38 196L382 196')); g.lineWidth = 5; g.stroke(new Path2D('M58 190C60 -56 360 -56 362 190')); }); }
    else { const s = h / 220; b.pts = sample(w, h, N, (g, a) => { let x = 10, k = 0; while (x < w - 20) { const q = s * (.34 + .6 * rnd()); g.save(); g.translate(x, h - 214 * q - 2); g.scale(q, q); PILZ[[0, 3, 1, 0, 2, 3][k++ % 6]](g, a); g.restore(); x += 200 * q * (.95 + .8 * rnd()); }
      g.strokeStyle = a(.6); g.lineWidth = 1.6; for (let i = 0; i < w / 11; i++) { const x = rnd() * w, l = 8 + 20 * rnd(), n = (rnd() - .5) * 14; g.beginPath(); g.moveTo(x, h); g.quadraticCurveTo(x, h - l * .6, x + n, h - l); g.stroke(); } }); }
  }

  // ---- Maße
  let zone = [], zTop = 0, zLen = 1, heroH = 1, cw = 0, ch = 0;
  function mass() {
    const sy = scrollY, top = e => e.getBoundingClientRect().top + sy; W = doc.clientWidth; H = cv.clientHeight; wide = W > 820; D = Math.min(devicePixelRatio || 1, small ? 2 : 1.5);
    const w = Math.round(W * D), h = Math.round(H * D); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    zTop = top(zy); zLen = Math.max(1, zy.offsetHeight - H); heroH = document.getElementById('hero').offsetHeight;
    zone = [...document.querySelectorAll('[data-boden]')].map(e => [top(e), +e.dataset.boden]);
    if (cw !== W || Math.abs(ch - H) > 130) { baue(); cw = W; ch = H; }
    for (const b of BILD) { const r = b.el.getBoundingClientRect(); b.top = r.top + sy; b.x = r.left; if (!b.pts || Math.abs(b.w - r.width) > 2 || Math.abs(b.h - r.height) > 2) { b.w = r.width; b.h = r.height; form(b); } }
  }

  // ---- Maus
  const M = { x: -1e4, y: -1e4, vx: 0, vy: 0, t: 0 };
  addEventListener('pointermove', e => { const n = performance.now(), dt = Math.max(8, n - M.t) / 1000; if (n - M.t < 120) { M.vx += ((e.clientX - M.x) / dt - M.vx) * .5; M.vy += ((e.clientY - M.y) / dt - M.vy) * .5; } else M.vx = M.vy = 0; M.x = e.clientX; M.y = e.clientY; M.t = n; }, { passive: true });
  const weg = () => { M.x = M.y = -1e4; }; doc.addEventListener('pointerleave', weg); addEventListener('pointercancel', weg); addEventListener('pointerup', e => { if (e.pointerType !== 'mouse') weg(); });

  // ---- Texte im Kreislauf
  const txt = [...zy.querySelectorAll('.phase')], GR = [[-1, .2], [.23, .5], [.53, .80], [.83, 2]];
  doc.classList.add('sporen');

  let T = 0, lastY = scrollY, sv = 0, P = 0;
  function step(dt) {
    SY = scrollY; const ds = cl(SY - lastY, -H, H); lastY = SY; sv += (ds / Math.max(dt, .008) - sv) * .12; M.vx *= .85; M.vy *= .85;
    const pz = (SY - zTop) / zLen; P = still ? pz : P + (pz - P) * Math.min(1, dt * 9); if (Math.abs(pz - P) > .5) P = pz; const p = P;
    txt.forEach((t, i) => { const o = ss(GR[i][0] - .03, GR[i][0], p) * (1 - ss(GR[i][1], GR[i][1] + .03, p)); t.style.opacity = o; t.style.transform = `translateY(${((p < (GR[i][0] + GR[i][1]) / 2 ? 1 : -1) * (1 - o) * 24).toFixed(1)}px)`; });
    // Gewichte: welches Bild ist gerade nah?
    const zy0 = zTop - SY, wz = ss(H * .75, H * .1, zy0) * ss(-H * .55, -H * .05, zy0 + zLen), g = BODEN(), cum = []; let s = wz;
    cum.push(s); for (const b of BILD) { b.y = b.top - SY; const mid = b.y + b.h / 2; b.g = b.pts ? ss(H * 1.12, H * .72, b.y + b.h * .5) * ss(-b.h * .6, 0, mid) : 0; b.auf = b.pts ? ss(H * 1.05, H * .7, b.y + b.h * .75) : 0; s += b.g; cum.push(s); }
    const norm = Math.max(1, s), frei = ss(heroH * .06, heroH * .55, SY);
    const gm = ss(.17, .60, p) * 1.12, gmA = 1 - .5 * ss(.8, 1, p), aus = ss(.86, 1.0, p), wind = Math.sin(T * .23) * .5 + Math.sin(T * .61 + 2) * .5, still2 = still ? 0 : 1;
    let any = false;
    for (let i = 0; i < N; i++) {
      const r1 = R1[i], r2 = R2[i], r3 = R3[i], w1 = Math.sin(T * (.5 + r1) + r2 * 40) * still2, w2 = Math.cos(T * (.4 + r2) + r1 * 40) * still2; let hx, hy, a, m = 0, gen = 0, k = SPR[i], tr = .9;
      const u = r3 * norm; while (m < cum.length && u >= cum[m]) m++; if (m === cum.length) m = -1;
      if (m === 0) {
        const c = CK[i];
        if (c === 0) { const b = CC[i], e = gm - b; hx = CA[i] + w1 * 1.3; hy = CB[i] + w2 * 1.3 + zy0 * (zy0 > 0 ? 1 : 0); if (zy0 + zLen < 0) hy += zy0 + zLen;
          const pu = Math.sin((b * 5 - T * .32 + r1 * .06) * PI2); a = ss(0, .035, e) * gmA * (.36 + 1.1 * Math.exp(-e * e * 900) + .75 * Math.pow(Math.max(0, pu), 14)); }
        else { const vs = zy0 > 0 ? zy0 : zy0 + zLen < 0 ? zy0 + zLen : 0;
          if (c === 1) { const q = pilze[CA[i]], t0 = .53 + q.d * .13, f = ss(t0, t0 + .16, p), F = FORM[q.t], j = CB[i] * 2, sc = q.h / 214; let lx = F[j] - 100, ly = 214 - F[j + 1];
            const auf = .34 + .66 * ss(.35, 1, f), kopf = ss(70, 120, ly); lx *= auf + (1 - kopf) * (1 - auf) * .7; const wieg = Math.sin(T * .7 + q.x) * .02 * still2;
            hx = q.x + (lx + ly * wieg) * sc * Math.min(1, f * 1.6) + w1 * 1.1; hy = g - ly * sc * f + vs + w2 * 1.1; a = ss(.02, .25, f) * .85;
            if (aus > r1) { const l = (T * (.05 + .06 * r2) + r2 * 7) % 1; if (r3 * 97 % 1 < .3) { gen = 1 + Math.floor(T * (.05 + .06 * r2) + r2 * 7); hx += (30 + 260 * l) * (wind + .6) + w1 * 30 * l; hy += -l * 190 + l * l * 120; a *= (1 - l) * ss(0, .05, l); } } }
          else { const kx = myz.keime[CA[i]].x, land = .05 + r1 * .13, f = still ? ss(land - .05, land, p) : ss(land - .06, land + .02, p), l0 = T * (.03 + .04 * r2) + r3 * 9, l = still ? r3 * 9 % 1 : l0 % 1;
            const sx = CB[i] * W + Math.sin(l * 5 + r1 * 9) * 40 + w1 * 14, sy = l * (g + 30) - 30; // fallende Sporen
            if (p < .5) { gen = f > .5 ? 0 : Math.floor(l0); hx = sx + (kx + (r1 - .5 + r2 - .5) * 110 - sx) * f; hy = sy + (g + 2 + (r3 * 31 % 1) * 12 - sy) * f + vs; a = (1 - .2 * f) * (f > .5 ? 1 : ss(0, .08, l)); if (f > .98) a *= 1 - ss(.25, .45, p) * .8; }
            else { const q = pilze[CC[i]], d = (CB[i] - .5) * q.h * .8; gen = 50 + Math.floor(l0); hx = q.x + d * (1 + l) + (wind + .5) * 180 * l * l + w1 * 12; hy = g - q.h * .52 + l * q.h * .5 + vs; a = ss(.70, .82, p) * ss(0, .06, l) * (1 - l) * .95; } } }
      } else if (m > 0) { const b = BILD[m - 1], j = i * 2; const f = b.art === 'wiese' ? .02 + .98 * ss(r1 * .15, .8 + r1 * .2, b.auf) : 1; hx = b.x + b.pts[j] + w1 * 1.2; hy = b.y + b.h - (b.h - b.pts[j + 1]) * f + w2 * 1.2; a = (R1[i] * 61 % 1 < b.w * b.h * .06 / N ? .82 : 0) * (b.art === 'wiese' ? ss(0, .2, b.auf) : 1); }
      else { // frei treibend, vor allem am Rand
        const t = r2 * 7 + (T * (.012 + .02 * r1) * still2) - SY * (.12 + .3 * r1) / H, q = r1 * 13 % 1, rand = q < .5 ? Math.pow(q * 2, 4) * .5 : 1 - Math.pow(2 - q * 2, 4) * .5; gen = Math.floor(t);
        hx = rand * W + w1 * 26 + wind * 30; hy = (t - gen) * (H + 60) - 30; a = (i * 7919 % 1000) < (wide ? 55 : 28) ? .7 : 0; if (a) for (let q = zone.length; q--;) if (hy + SY >= zone[q][0]) { if (zone[q][1] && Math.abs(rand - .5) < .44) a = 0; break; } k = 3 + 3 * r1; tr = .5; }
      a *= frei; const o = i * 3;
      if (MODE[i] !== m && AL[i] < .01) { // unsichtbare Sporen starten in der Nähe ihres Ziels
        X[i] = hx + (r1 - .5) * 160; Y[i] = hy + (r2 - .5) * 160; VX[i] = VY[i] = 0; }
      if (MODE[i] === m && GEN[i] !== gen) { X[i] = hx; Y[i] = hy; VX[i] = VY[i] = 0; AL[i] = 0; } MODE[i] = m; GEN[i] = gen;
      let x = X[i], y = Y[i] - ds * tr * (m === 0 && zy0 <= 0 && zy0 + zLen >= 0 ? .1 : 1);
      if (still) { x = hx; y = hy; AL[i] = a; }
      else { const da = 1.8 * Math.sqrt(k); let ax = (hx - x) * k - VX[i] * da, ay = (hy - y) * k - VY[i] * da; const dx = x - M.x, dy = y - M.y, d2 = dx * dx + dy * dy;
        if (d2 < 22000) { const q = Math.exp(-d2 / 4200) * (.5 + r2), d = Math.sqrt(d2) + 1, mv = Math.min(1400, Math.hypot(M.vx, M.vy)); ax += (dx / d * (1500 + mv * 2) + M.vx * 3) * q; ay += (dy / d * (1500 + mv * 2) + M.vy * 3) * q; }
        const dist = Math.abs(hx - x) + Math.abs(hy - y); if (dist > 90) { ax += Math.sin(y * .012 + T * 2 + r1 * 6) * 420; ay += Math.cos(x * .011 - T * 1.7 + r2 * 6) * 420; }
        VX[i] += ax * dt; VY[i] += ay * dt; x += VX[i] * dt; y += VY[i] * dt; AL[i] += (a - AL[i]) * Math.min(1, dt * 7); }
      X[i] = x; Y[i] = y; dyn[o] = x; dyn[o + 1] = y; dyn[o + 2] = AL[i]; if (AL[i] > .01) any = true;
    }
    return any;
  }

  // ---- Zeichnen: auf Dunkel leuchten sie, auf hellem Grund werden sie zu dunklem Sporenstaub
  const VS = `precision highp float;attribute vec3 p;attribute vec4 s;uniform vec2 res;uniform float d,t;uniform vec2 z[8];varying vec4 c;varying float hell,sz;
  void main(){float b=0.;for(int i=0;i<8;i++)if(p.y>=z[i].x)b=z[i].y;hell=step(.5,b);float tw=.72+.28*sin(t*(.8+2.4*s.z)+s.z*50.);
  vec3 g=mix(vec3(1.,.68,.27),vec3(1.,.93,.78),s.y);if(s.z<.13)g=vec3(.45,.92,.62);vec3 k=b>1.5?mix(vec3(.055,.17,.13),vec3(.30,.13,.07),step(.62,s.y)):mix(vec3(.45,.20,.10),vec3(.10,.22,.17),step(.6,s.y));
  float a=clamp(p.z,0.,1.6);c=hell>.5?vec4(k,min(a*1.05,.95)):vec4(g*a*tw,0.);sz=s.x*(hell>.5?1.1:1.06)*d;gl_Position=vec4(p.x/res.x*2.-1.,1.-p.y/res.y*2.,0.,1.);if(a<.012)gl_Position=vec4(3.);gl_PointSize=hell>.5?sz+1.5:sz*5.;}`;
  const FS = `precision mediump float;varying vec4 c;varying float hell,sz;void main(){float r=length(gl_PointCoord-.5);if(hell>.5){float k=smoothstep(.5,.5-1.2/(sz+1.5),r)*c.a;gl_FragColor=vec4(c.rgb*k,k);}
  else{float d=r*5.;if(d>2.5)discard;gl_FragColor=vec4(c.rgb*(smoothstep(.62,.16,d)+exp(-d*d*1.4)*.2*smoothstep(1.5,5.,sz)+exp(-d*d*2.4)*.10),0.);}}`;
  const pr = gl.createProgram(); for (const [q, y] of [[VS, gl.VERTEX_SHADER], [FS, gl.FRAGMENT_SHADER]]) { const o = gl.createShader(y); gl.shaderSource(o, q); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) { console.error(gl.getShaderInfoLog(o)); doc.classList.remove('sporen'); return; } gl.attachShader(pr, o); }
  gl.linkProgram(pr); gl.useProgram(pr); const U = n => gl.getUniformLocation(pr, n), uR = U('res'), uD = U('d'), uT = U('t'), uZ = U('z[0]'), buf = (n, k, d, m) => { const b = gl.createBuffer(), l = gl.getAttribLocation(pr, n); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, m); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, k, gl.FLOAT, false, 0, 0); };
  buf('s', 4, stat, gl.STATIC_DRAW); buf('p', 3, dyn, gl.DYNAMIC_DRAW); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  const zs = new Float32Array(16);
  function draw() { gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); zs.fill(1e6); zone.forEach((q, i) => { zs[i * 2] = q[0] - SY; zs[i * 2 + 1] = q[1]; }); gl.uniform2fv(uZ, zs); gl.uniform2f(uR, W, H); gl.uniform1f(uD, D); gl.uniform1f(uT, T); gl.bufferSubData(gl.ARRAY_BUFFER, 0, dyn); gl.drawArrays(gl.POINTS, 0, N); }

  let last = 0, raf = 0, leer = false;
  const loop = n => { raf = 0; const dt = Math.min(.033, (n - (last || n)) / 1000); last = n; T += dt;
    if (scrollY < heroH * .05 && leer) { lastY = scrollY; } else { leer = !step(dt) && scrollY < heroH * .05; draw(); } go(); };
  const go = () => { if (!document.hidden && !still && !raf) raf = requestAnimationFrame(loop); };
  const einmal = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; T = 3; step(.016); draw(); }); };
  mass(); new ResizeObserver(() => { mass(); if (still) einmal(); }).observe(document.body); addEventListener('resize', () => { mass(); if (still) einmal(); });
  document.addEventListener('visibilitychange', () => { last = 0; go(); }); cv.addEventListener('webglcontextlost', () => doc.classList.remove('sporen'));
  if (still) { addEventListener('scroll', einmal, { passive: true }); einmal(); } else go();
})();
