// Pilz aus schwebenden Sporen. Jede Spore hat eigene Physik: wegschieben, Wind, Zurücktreiben.
(() => {
  const root = document.getElementById('hero'), cv = root.querySelector('canvas');
  const gl = cv.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'high-performance' });
  if (!gl) { root.classList.add('nogl'); return; }
  const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const small = Math.min(innerWidth, innerHeight) < 600;

  // ---- Logo-Geometrie (Logo-Einheiten, Ursprung = Pilzmitte)
  const A = 296.0, r = 80, R = 390.3802, CY = 104.3802, B = 1.265205, BOT = 91, SX = 83, ST = -84, SB = 286, PI = Math.PI;
  function capP(u, d) {
    const L1 = A, L2 = r * (PI - B), T = L1 + L2 + R * B; let s = u * 2 * T, m = 1;
    if (s > T) { s = 2 * T - s; m = -1; }
    if (s < L1) return [-s * m, BOT + d];
    if (s < L1 + L2) { const f = (s - L1) / r; return [(-A - (r + d) * Math.sin(f)) * m, BOT - r + (r + d) * Math.cos(f)]; }
    const f = (s - L1 - L2) / R - B; return [(R + d) * Math.sin(f) * m, CY - (R + d) * Math.cos(f)];
  }
  function stemP(u, d) {
    const q = SX * PI / 2, l = SB - ST - 2 * SX, T = 2 * q + l; let s = u * 2 * T, m = 1;
    if (s > T) { s = 2 * T - s; m = -1; }
    if (s < q) { const f = s / SX; return [-(SX + d) * Math.sin(f) * m, ST + SX - (SX + d) * Math.cos(f)]; }
    if (s < q + l) return [(-SX - d) * m, ST + SX + s - q];
    const f = (s - q - l) / SX; return [-(SX + d) * Math.cos(f) * m, SB - SX + (SX + d) * Math.sin(f)];
  }
  // Bahnen vorab als Tabelle: Punkt und Normale
  const NT = 2048, table = fn => { const t = new Float32Array(NT * 4); for (let i = 0; i < NT; i++) { const a = fn(i / NT, 0), b = fn(i / NT, 1); t.set([a[0], a[1], b[0] - a[0], b[1] - a[1]], i * 4); } return t; };
  const TAB = [table(capP), table(stemP)];

  // ---- Sporen
  let seed = 11; const rnd = () => { seed = seed + 0x6D2B79F5 | 0; let x = Math.imul(seed ^ seed >>> 15, 1 | seed); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; };
  const f = small ? .6 : 1, counts = [7600, 3900, 8200, 1300, 1700, 600].map(n => Math.round(n * f)), N = counts.reduce((a, b) => a + b);
  const K = new Uint8Array(N), P1 = new Float32Array(N), P2 = new Float32Array(N), P3 = new Float32Array(N), S1 = new Float32Array(N), S2 = new Float32Array(N), LIGHT = new Float32Array(N), SPR = new Float32Array(N), DEL = new Float32Array(N);
  const X = new Float32Array(N), Y = new Float32Array(N), VX = new Float32Array(N), VY = new Float32Array(N), LIFE = new Float32Array(N);
  const stat = new Float32Array(N * 5), dyn = new Float32Array(N * 4);
  const cream = [1, .93, .78], gold = [1, .68, .27], ember = [1, .45, .18], moss = [.40, .88, .62], mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  let i = 0;
  counts.forEach((n, k) => { for (let j = 0; j < n; j++, i++) {
    K[i] = k; S1[i] = rnd(); S2[i] = rnd(); P1[i] = rnd();
    const big = Math.pow(rnd(), 9); let size, c;
    LIGHT[i] = Math.pow(rnd(), 2.2);                       // wie leicht den Wind mitnimmt
    SPR[i] = 2.2 + 3.6 * rnd();                            // wie schnell sie heimkehrt
    if (k < 2) {
      const stray = rnd() < .10; P2[i] = (rnd() < .5 ? -9.5 : 9.5) + (rnd() + rnd() + rnd() - 1.5) * (stray ? 26 : 4.2); P3[i] = stray ? 9 : 2.2;
      size = 1.7 + 1.5 * rnd() + 4.5 * big; c = mix(gold, cream, .25 + .75 * rnd()); DEL[i] = .3 + .7 * P1[i] + .5 * rnd();
    } else if (k === 2) { P2[i] = Math.acos(1 - rnd() * .79); P3[i] = rnd() < .7 ? 1 : .5 + .5 * Math.cbrt(rnd()); size = 1.3 + 1.1 * rnd() + 4.5 * big; c = rnd() < .42 ? moss : mix(gold, cream, rnd()); DEL[i] = .1 + 1.2 * rnd(); }
    else if (k === 3) { P2[i] = rnd(); size = 1.3 + rnd() + 3 * big; c = rnd() < .4 ? moss : gold; DEL[i] = .5 + rnd(); }
    else if (k === 4) { P2[i] = (rnd() * 2 - 1) * 350; P3[i] = .022 + .03 * rnd(); size = 1.5 + 1.4 * rnd() + 4 * big; c = mix(gold, rnd() < .3 ? ember : cream, rnd()); LIFE[i] = P1[i]; DEL[i] = 1.6 + rnd(); LIGHT[i] = .4 + .6 * rnd(); }
    else { P1[i] = (rnd() * 2 - 1) * 1500; P2[i] = (rnd() * 2 - 1) * 800; size = 1.2 + rnd() + 6 * big; c = rnd() < .5 ? moss : gold; LIGHT[i] = .3 + .5 * rnd(); DEL[i] = 0; }
    const an = rnd() * 2 * PI, ra = 90 + 1190 * Math.pow(rnd(), .7); X[i] = k === 5 ? P1[i] : Math.cos(an) * ra * 1.25; Y[i] = k === 5 ? P2[i] : Math.sin(an) * ra * .62 + 40;
    VX[i] = -Y[i] * .35; VY[i] = X[i] * .16;               // Anfangswirbel
    stat.set([...c, size, rnd()], i * 5);
  } });

  // ---- Maus, Finger, Wind
  const M = { x: 1e5, y: 1e5, vx: 0, vy: 0, on: 0, px: 0, py: 0 };
  let W = 0, H = 0, px = 1, ox = 0, oy = 0, T = 0, burst = null;
  const toLogo = e => { const b = cv.getBoundingClientRect(), d = W / b.width; return [((e.clientX - b.left) * d - ox) / px, ((e.clientY - b.top) * d - oy) / px]; };
  let lastT = 0;
  root.addEventListener('pointermove', e => { const [x, y] = toLogo(e), n = performance.now(), dt = Math.max(8, n - lastT) / 1000;
    if (M.on && n - lastT < 120) { M.vx += ((x - M.x) / dt - M.vx) * .5; M.vy += ((y - M.y) / dt - M.vy) * .5; } else M.vx = M.vy = 0;
    M.x = x; M.y = y; M.on = 1; lastT = n; M.px = e.clientX / innerWidth * 2 - 1; });
  const off = () => { M.on = 0; M.x = M.y = 1e5; M.px = 0; };
  root.addEventListener('pointerleave', off); root.addEventListener('pointercancel', off);
  root.addEventListener('pointerup', e => { if (e.pointerType !== 'mouse') off(); });
  root.addEventListener('pointerdown', e => { if (e.target.closest('a,button')) return; const [x, y] = toLogo(e); burst = [x, y]; });
  // Böe: Front läuft quer durchs Bild, danach Pause
  const gust = { t0: 6.5, dir: 1, pow: 1, dur: 2.6 };
  function wind(t) { if (t > gust.t0 + gust.dur + 1.2) { gust.t0 = t + 5 + Math.random() * 6; gust.dir = Math.random() < .7 ? 1 : -1; gust.pow = .7 + Math.random() * .5; } }

  let par = 0;
  function step(dt) {
    wind(T); par += (M.px - par) * .05; M.vx *= .86; M.vy *= .86;
    const gp = (T - gust.t0) / gust.dur, blowing = gp > 0 && gp < 1.45, front = gust.dir * (-1000 + 2000 * gp);
    const mv = Math.min(1600, Math.hypot(M.vx, M.vy)), RM = 92, bx = burst && burst[0], by = burst && burst[1], hasB = !!burst; burst = null;
    const intro = T < 4.2;
    for (let i = 0; i < N; i++) {
      const k = K[i], s1 = S1[i], s2 = S2[i], x = X[i], y = Y[i]; let hx, hy, z = 0, a = 1;
      const w1 = Math.sin(T * (.5 + s1) + s2 * 40), w2 = Math.cos(T * (.4 + s2) + s1 * 40);
      if (k < 2) {
        let u = P1[i] + T * (k ? -.012 : .008); u -= Math.floor(u); const q = (u * NT | 0) * 4, t = TAB[k], d = P2[i];
        hx = t[q] + t[q + 2] * d; hy = t[q + 1] + t[q + 3] * d;
        // Verflechtung: untere Bahn setzt an der Kreuzung aus
        if (k === 0) { if (Math.abs(hx + 83) < 23 && hy > 60) a = 0; } else if (Math.abs(hx - 83) < 24 && Math.abs(hy - BOT) < 23) a = 0;
        hx += w1 * P3[i]; hy += w2 * P3[i];
        a *= .62 + .38 * Math.max(0, (110 - hy) / 396);
      } else if (k === 2) {
        const th = P1[i] * 6.2832 + T * .1 + par * .4, rr = (R - 14) * P3[i], sf = Math.sin(P2[i]) * rr;
        hx = sf * Math.cos(th); z = sf * Math.sin(th); hy = CY - Math.cos(P2[i]) * rr; hy += z * .04 * Math.max(0, (hy + 286) / 377);
        const top = Math.max(0, Math.min(1, (70 - hy) / 360)); a = (.13 + .75 * top * top) * (.65 + z / 900) * Math.max(0, Math.min(1, (91 - hy) / 50));
        hx += w1 * 4; hy += w2 * 4;
      } else if (k === 3) {
        const th = P1[i] * 6.2832 - T * .16, yy = ST + 30 + (SB - ST - 60) * P2[i], c = Math.max(0, ST + SX - yy, yy - SB + SX), e = Math.sqrt(Math.max(0, (SX - 16) ** 2 - c * c));
        hx = e * Math.cos(th); hy = yy + w2 * 4; z = e * Math.sin(th); a = .32;
      } else if (k === 4) {
        let l = LIFE[i] + (T > 3 ? dt * P3[i] : 0); if (l > 1) { l = 0; X[i] = P2[i]; Y[i] = 98; VX[i] = VY[i] = 0; } LIFE[i] = l;
        hx = P2[i] * (1 + l * .9) + w1 * (15 + 70 * l); hy = 98 + l * 330 + l * l * 180; z = (s2 - .5) * 400 * l;
        a = Math.min(1, l * 16) * Math.pow(1 - l, 1.4) * .85;
      } else { hx = P1[i] + w1 * 16; hy = P2[i] + w2 * 16; z = -300 * s1; a = .32; }

      let ks = SPR[i], ax = 0, ay = 0, damp;
      const L = LIGHT[i];
      if (blowing) { // Hüllkurve um die Front, leichte Sporen fliegen weit
        const q = (x - front) * gust.dir / 340, g = Math.exp(-q * q) * gust.pow;
        if (g > .01) { const tu = Math.sin(y * .013 + T * 2.1 + s1 * 5) + .6 * Math.sin(x * .017 - T * 1.7);
          ax += gust.dir * g * (120 + 1500 * L); ay += g * (tu * (60 + 420 * L) - 330 * L); ks *= 1 - .8 * Math.min(1, g) * L; }
      }
      const dx = x - M.x, dy = y - M.y, d2 = dx * dx + dy * dy;
      if (d2 < RM * RM * 5) { const g = Math.exp(-d2 / (RM * RM)), d = Math.sqrt(d2) + 1, e = .55 + .9 * s2;
        ax += (dx / d * (1500 + mv * 1.5) + M.vx * 3.2) * g * e; ay += (dy / d * (1500 + mv * 1.5) + M.vy * 3.2) * g * e; }
      if (hasB) { const ex = x - bx, ey = y - by, e2 = ex * ex + ey * ey; if (e2 < 160000) { const d = Math.sqrt(e2) + 6, g = Math.exp(-e2 / 32000) * (500 + 700 * s1); VX[i] += ex / d * g; VY[i] += ey / d * g; } }
      const act = intro ? Math.max(0, Math.min(1, (T - DEL[i]) / .8)) : 1; if (intro) ks = 6.5 * act;
      damp = intro ? .5 + 4.4 * act : 1.75 * Math.sqrt(ks);
      ax += (hx - x) * ks - VX[i] * damp; ay += (hy - y) * ks - VY[i] * damp;
      VX[i] += ax * dt; VY[i] += ay * dt; X[i] += VX[i] * dt; Y[i] += VY[i] * dt;
      if (still) { X[i] = hx; Y[i] = hy; }
      const o = i * 4; dyn[o] = X[i]; dyn[o + 1] = Y[i]; dyn[o + 2] = z;
      // weit verwehte Sporen dürfen auch an der Kreuzung leuchten
      dyn[o + 3] = still ? a : a * act + (1 - act) * .4;
    }
  }

  // ---- Zeichnen
  const VS = `precision highp float;attribute vec4 p;attribute vec3 c;attribute vec2 s;uniform vec2 res,off;uniform float px,t,par,unit,flash;varying vec3 col;varying float sz;
  void main(){float per=1./(1.-p.z*.00055);vec2 q=p.xy*per;q.x-=par*(p.z*.03+6.);vec2 v=(q*px+off)/res;gl_Position=vec4(v.x*2.-1.,1.-v.y*2.,0.,1.);
  sz=max(s.x*per*unit,1.2);gl_PointSize=min(sz*5.,110.);float tw=.66+.34*sin(t*(.8+2.4*s.y)+s.y*50.);col=c*p.w*tw*(1.+flash);}`;
  const FS = `precision mediump float;varying vec3 col;varying float sz;void main(){float d=length(gl_PointCoord-.5)*5.;if(d>2.5)discard;
  float k=smoothstep(.62,.16,d),h=exp(-d*d*1.4)*.22*smoothstep(1.2,4.,sz)+exp(-d*d*2.4)*.10;gl_FragColor=vec4(mix(col,vec3(dot(col,vec3(.4))),k*.25)*k+col*h,1.);}`;
  const BV = `attribute vec2 q;void main(){gl_Position=vec4(q,0.,1.);}`;
  const BF = `precision highp float;uniform vec2 res,off;uniform float px,t,flash,on;const float R=390.3802,CY=104.3802;
  float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
  void main(){vec2 f=vec2(gl_FragCoord.x,res.y-gl_FragCoord.y),p=(f-off)/px,v=f/res-.5;
  vec3 c=mix(vec3(.034,.112,.075),vec3(.012,.040,.028),smoothstep(0.,.72,length(v*vec2(1.,1.15)+vec2(0.,.08))));
  vec2 g=p-vec2(0.,CY);float d=length(g)-R,an=atan(abs(g.x),-g.y),top=exp(-an*an*1.9),up=smoothstep(1.75,.7,an);
  float rim=(d>0.?exp(-d/80.):exp(d/150.))*up,br=on*(1.+.07*sin(t*.7)+flash);
  c+=br*rim*(vec3(1.,.50,.17)*.24*top+vec3(.12,.40,.25)*.15);
  c+=br*exp(-dot(p-vec2(0.,-270.),p-vec2(0.,-270.))/42000.)*vec3(1.,.60,.27)*.20;
  c+=on*vec3(.9,.5,.18)*.08*exp(-pow(length((p-vec2(0.,130.))/vec2(330.,150.)),2.));
  c=1.-exp(-c*1.25);c=mix(c,vec3(.0784,.2078,.1647),smoothstep(.86,1.,f.y/res.y));c+=(h(f+fract(t))-.5)/170.;gl_FragColor=vec4(c,1.);}`;
  const prog = (v, f) => { const p = gl.createProgram(); for (const [s, y] of [[v, gl.VERTEX_SHADER], [f, gl.FRAGMENT_SHADER]]) { const o = gl.createShader(y); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o)); gl.attachShader(p, o); }
    gl.linkProgram(p); const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name; u[n] = gl.getUniformLocation(p, n); } return { p, u, a: n => gl.getAttribLocation(p, n) }; };
  let P, Q; try { P = prog(VS, FS); Q = prog(BV, BF); } catch (e) { console.error(e); root.classList.add('nogl'); return; }
  const buf = (d, m) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, m); return b; };
  const qb = buf(new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW), sb = buf(stat, gl.STATIC_DRAW), db = buf(dyn, gl.DYNAMIC_DRAW);
  const at = (l, n, st, o) => { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, gl.FLOAT, false, st, o); };
  function draw() {
    const fl = .8 * Math.exp(-Math.pow((T - 2.7) / .45, 2)), on = still ? 1 : 1 - Math.pow(1 - Math.min(1, Math.max(0, (T - .8) / 2)), 3);
    gl.disable(gl.BLEND); gl.useProgram(Q.p); gl.bindBuffer(gl.ARRAY_BUFFER, qb); at(Q.a('q'), 2, 0, 0);
    gl.uniform2f(Q.u.res, W, H); gl.uniform2f(Q.u.off, ox, oy); gl.uniform1f(Q.u.px, px); gl.uniform1f(Q.u.t, T); gl.uniform1f(Q.u.flash, fl); gl.uniform1f(Q.u.on, on);
    gl.drawArrays(gl.TRIANGLES, 0, 3); gl.disableVertexAttribArray(Q.a('q'));
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.useProgram(P.p);
    gl.bindBuffer(gl.ARRAY_BUFFER, sb); at(P.a('c'), 3, 20, 0); at(P.a('s'), 2, 20, 12);
    gl.bindBuffer(gl.ARRAY_BUFFER, db); gl.bufferSubData(gl.ARRAY_BUFFER, 0, dyn); at(P.a('p'), 4, 0, 0);
    gl.uniform2f(P.u.res, W, H); gl.uniform2f(P.u.off, ox, oy); gl.uniform1f(P.u.px, px); gl.uniform1f(P.u.t, T); gl.uniform1f(P.u.par, par); gl.uniform1f(P.u.flash, fl); gl.uniform1f(P.u.unit, Math.max(px * 1.05, H / 1500));
    gl.drawArrays(gl.POINTS, 0, N); for (const n of ['c', 's', 'p']) gl.disableVertexAttribArray(P.a(n));
  }
  function size() { const d = Math.min(devicePixelRatio || 1, small ? 2 : 1.75); W = cv.width = Math.round(root.clientWidth * d); H = cv.height = Math.round(root.clientHeight * d);
    px = Math.min(H * .56 / 572, W * .86 / 776); ox = W / 2; oy = H * (W < H ? .47 : .405); gl.viewport(0, 0, W, H); }
  // läuft nur, solange der Kopfbereich sichtbar ist
  let last = 0, vis = true, raf = 0;
  const loop = n => { raf = 0; const dt = Math.min(.034, (n - (last || n)) / 1000); last = n; T += dt; step(dt); draw(); go(); };
  const go = () => { if (vis && !document.hidden && !still && !raf) raf = requestAnimationFrame(loop); }, wake = () => { last = 0; go(); };
  size(); if (still) { T = 12; step(0); draw(); }
  new ResizeObserver(() => { size(); draw(); }).observe(root);
  new IntersectionObserver(e => { vis = e[0].isIntersecting; wake(); }).observe(root);
  document.addEventListener('visibilitychange', wake); cv.addEventListener('webglcontextlost', () => root.classList.add('nogl')); go();
})();
