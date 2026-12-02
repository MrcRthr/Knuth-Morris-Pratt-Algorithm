'use strict';

/* ---------- Artwork used by Animation 2 (files in ./assets) ---------- */
const ASSET = {
  background: 'assets/background.jpg',
  harry: 'assets/harry-standing.png',
  voldemort: 'assets/voldemort.png',
  voldemortDefeated: 'assets/voldemort-defeated.png',
  shield: 'assets/magical-shield.png',
  wand: 'assets/wand.png',
  beam: 'assets/wand-beam.png',
  spark: 'assets/spark.png',
};
// harry-standing.png is 1019×1465; the box keeps that ratio. Hand ≈ 58.9% / 56.7% of the image.
// The clip hides the wand held in the photo, so only the aimable wand (wand.png) is shown.
const HARRY = { w: 181, h: 260, hx: 106, hy: 147,
  clip: 'polygon(0 0,100% 0,100% 56.5%,59.3% 56.5%,59.3% 68%,100% 68%,100% 100%,0 100%)' };
const WAND_LEN = 90;
// wand-beam.png is 626×259: the star sits at (141,130) and the beam runs toward (626,25).
const BEAM = { w: 626, h: 259, ox: 141, oy: 130, dx: 485, dy: -105 };

// The stage is 1280×720 (landscape) or, on a phone held upright, 720×1280 (portrait).
// Every scene has a `land` and a `port` layout; applyLayout copies the active one onto the scene.
let PORTRAIT = false, SW = 1280, SH = 720;
const applyLayout = sc => Object.assign(sc, PORTRAIT ? sc.port : sc.land);
const stage = document.getElementById('stage');

/* ---------- helpers ---------- */
function mk(tag, cls, parent, html) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (html != null) e.innerHTML = html;
  if (parent) parent.appendChild(e);
  return e;
}
function place(e, x, y, w, h) {
  e.style.left = x + 'px'; e.style.top = y + 'px';
  if (w != null) e.style.width = w + 'px';
  if (h != null) e.style.height = h + 'px';
  return e;
}
const rnd = (a, b) => a + Math.random() * (b - a);
const restart = (e, cls) => { e.classList.remove(cls); void e.offsetWidth; e.classList.add(cls); };

const CODE = { m: 'st-m', c: 'st-c', x: 'st-x', k: 'st-k', P: 'st-P', S: 'st-S', f: 'st-f' };
const DEF = { i: 0, j: 0, shift: 0, count: 0, t: '', p: '', cap: '', lpsHi: -1, ptr: true, brT: [], brP: [],
  beam: null, cast: false, floatA: false, won: false, fx: null };

const OK = s => `${s} = ${s} &nbsp;<span class="ok">✓ match</span>`;
const NO = (a, b) => `${a} ≠ ${b} &nbsp;<span class="bad">✗ mismatch</span>`;

/* =====================================================================
   Animation 1 — Standard KMP   text ABABABC · pattern ABABC
   ===================================================================== */
const scene1 = {
  n: 0, text: 'ABABABC', pattern: 'ABABC', lps: [0, 0, 1, 2, 0],
  land: { x0: 120, pitch: 106, cell: 96, textY: 200, patY: 340, capY: 585, capW: 732, table: [955, 160], labels: true },
  port: { x0: 28, pitch: 84, cell: 76, textY: 230, patY: 360, capY: 560, capW: 664, table: [235, 660], labels: false },
  steps: [
    { cap: '<b class="ci">i</b> = text index &nbsp;·&nbsp; <b class="cj">j</b> = pattern index' },
    { i: 0, j: 0, t: 'c', p: 'c', cmp: 1, cap: OK('A') },
    { i: 1, j: 1, t: 'mc', p: 'mc', cmp: 1, cap: OK('B') },
    { i: 2, j: 2, t: 'mmc', p: 'mmc', cmp: 1, cap: OK('A') },
    { i: 3, j: 3, t: 'mmmc', p: 'mmmc', cmp: 1, cap: OK('B') },
    { i: 4, j: 4, t: 'mmmmx', p: 'mmmmx', cmp: 1, cap: NO('A', 'C') + ' at i = 4, j = 4' },
    { i: 4, j: 4, t: 'mmmmx', p: 'mmmmx', cap: 'LPS[j − 1]' },
    { i: 4, j: 4, t: 'mmmmx', p: 'mmmmx', lpsHi: 3, cap: 'LPS[4 − 1] = LPS[3] = <b class="ci">2</b>' },
    { i: 4, j: 4, t: 'mmSSx', p: 'PPSSx', lpsHi: 3, brP: [[0, 1, 'prefix AB', 'P'], [2, 3, 'suffix AB', 'S']],
      cap: 'Keep <b>2</b> matched characters: <b>AB</b>' },
    { i: 4, j: 2, shift: 2, t: '..kk', p: 'kk', cap: 'j = 2 &nbsp;·&nbsp; i stays at 4' },
    { i: 4, j: 2, shift: 2, t: '..kkc', p: 'kkc', cmp: 1, cap: OK('A') },
    { i: 5, j: 3, shift: 2, t: '..kkmc', p: 'kkmc', cmp: 1, cap: OK('B') },
    { i: 6, j: 4, shift: 2, t: '..kkmmc', p: 'kkmmc', cmp: 1, cap: OK('C') },
    { i: 7, j: 5, shift: 2, t: '..fffff', p: 'fffff', end: true,
      cap: 'i = 7, j = 5 = pattern length → <b>found!</b>' },
    { i: 7, j: 5, shift: 2, t: '..fffff', p: 'fffff', end: true, brT: [[2, 6, 'index 2', 'f']],
      cap: 'start = i − pattern length = 7 − 5 = <b>2</b>' },
  ],
  build(root) {
    mk('div', 'title', root, 'KMP: find <b>ABABC</b> in <b>ABABABC</b>');
    if (this.labels) {
      place(mk('div', 'rowlbl', root, 'text'), 16, this.textY + this.cell / 2 - 12);
      place(mk('div', 'rowlbl', root, 'pattern'), 16, this.patY + this.cell / 2 - 12);
    }
    const box = buildTable(this, root, ...this.table);
    buildIter(this, box, 'With KMP', 'Without KMP', naiveSteps(this.text, this.pattern).at(-1).count);
  },
  update() {},
};

/* =====================================================================
   Animation 2 — Harry Potter: Finding the Spell   text AVAXAVADA · pattern AVADA
   ===================================================================== */
const scene2 = {
  n: 1, text: 'AVAXAVADA', pattern: 'AVADA', lps: [0, 0, 1, 0, 1],
  // shield = top-left of the barrier; Voldemort, the spell target and the shatter centre are placed relative to it
  land: { x0: 40, pitch: 88, cell: 80, textY: 150, patY: 270, capY: 8, capW: 784,
          table: [905, 22], harryTop: 440, harryMax: 600, shieldAt: [870, 380], castOff: [35, 155] },
  port: { x0: 24, pitch: 68, cell: 60, textY: 170, patY: 280, capY: 14, capW: 672,
          table: [24, 760], harryTop: 450, harryMax: 539, shieldAt: [330, 820], castOff: [170, 40] },
  steps: [
    { cap: 'Find the spell <b>AVADA</b> &nbsp;·&nbsp; <b class="ci">i</b> = text &nbsp;·&nbsp; <b class="cj">j</b> = pattern' },
    { i: 0, j: 0, t: 'c', p: 'c', beam: 'ok', cap: OK('A') },
    { i: 1, j: 1, t: 'mc', p: 'mc', beam: 'ok', cap: OK('V') },
    { i: 2, j: 2, t: 'mmc', p: 'mmc', beam: 'ok', cap: OK('A') },
    { i: 3, j: 3, t: 'mmmx', p: 'mmmx', beam: 'bad', cap: NO('X', 'D') + ' at i = 3, j = 3' },
    { i: 3, j: 3, t: 'mmmx', p: 'mmmx', lpsHi: 2, cap: 'LPS[j − 1] = LPS[2] = <b class="ci">1</b>' },
    { i: 3, j: 3, t: 'mmSx', p: 'PmSx', lpsHi: 2, brP: [[0, 0, 'prefix A', 'P'], [2, 2, 'suffix A', 'S']],
      cap: 'Keep <b>1</b> matched character: <b>A</b>' },
    { i: 3, j: 3, t: '..kx', p: 'k..x', lpsHi: 2, floatA: true, fx: 'dissolve', cap: 'Harry keeps the <b>A</b>' },
    { i: 3, j: 1, shift: 2, t: '..k', p: 'k', floatA: true, cap: 'j = 1 &nbsp;·&nbsp; i stays at 3' },
    { i: 3, j: 1, shift: 2, t: '..kx', p: 'kx', floatA: true, beam: 'bad', cap: NO('X', 'V') },
    { i: 3, j: 0, shift: 3, lpsHi: 0, cap: 'LPS[0] = 0 → j = 0 &nbsp;·&nbsp; i stays at 3' },
    { i: 3, j: 0, shift: 3, t: '...x', p: 'x', beam: 'bad', cap: NO('X', 'A') + ' and j = 0' },
    { i: 4, j: 0, shift: 4, cap: 'Move on: i = 4, j = 0' },
    { i: 4, j: 0, shift: 4, t: '....c', p: 'c', beam: 'ok', cap: OK('A') },
    { i: 5, j: 1, shift: 4, t: '....mc', p: 'mc', beam: 'ok', cap: OK('V') },
    { i: 6, j: 2, shift: 4, t: '....mmc', p: 'mmc', beam: 'ok', cap: OK('A') },
    { i: 7, j: 3, shift: 4, t: '....mmmc', p: 'mmmc', beam: 'ok', cap: OK('D') },
    { i: 8, j: 4, shift: 4, t: '....mmmmc', p: 'mmmmc', beam: 'ok', cap: OK('A') },
    { i: 9, j: 5, shift: 4, t: '....fffff', p: 'fffff', end: true,
      cap: 'i = 9, j = 5 = pattern length → <b>AVADA found!</b>' },
    { i: 9, j: 5, shift: 4, t: '....fffff', p: 'fffff', end: true, brT: [[4, 8, 'index 4', 'f']],
      cap: 'start = i − pattern length = 9 − 5 = <b>4</b>' },
    { i: 9, j: 5, shift: 4, t: '....fffff', p: 'fffff', ptr: false, brT: [[4, 8, 'index 4', 'f']],
      cast: true, won: true, fx: 'cast', cap: 'Voldemort is defeated. Hogwarts is safe again!' },
  ],
  build(root) {
    root.style.backgroundImage = `url(${ASSET.background})`;
    mk('div', 'shade', root);
    const box = buildTable(this, root, ...this.table, true);
    buildIter(this, box, 'With KMP', 'Without KMP', naiveSteps(this.text, this.pattern).at(-1).count);

    // Voldemort inside the shield
    const [sx, sy] = this.shieldAt;
    this.vold = place(mk('img', 'vold', root), sx + 125, sy + 50, 131, 270);
    this.vold.src = ASSET.voldemort;
    this.voldDown = place(mk('img', 'vold down', root), sx + 115, sy + 85, 150, 240);
    this.voldDown.src = ASSET.voldemortDefeated;
    this.shield = place(mk('div', 'shield', root), sx, sy, 380, 338);
    this.shield.style.backgroundImage = `url(${ASSET.shield})`;
    this.castAt = { x: sx + this.castOff[0], y: sy + this.castOff[1] }; // where the final spell hits the barrier
    this.shatterAt = { x: sx + 190, y: sy + 170 }; // centre of the barrier

    // Harry + wand + beam
    this.harry = place(mk('img', 'harry', root), 0, this.harryTop, HARRY.w, HARRY.h);
    this.harry.src = ASSET.harry;
    this.harry.style.clipPath = HARRY.clip;
    this.wand = mk('div', 'wand', root, `<img class="tip-spark" src="${ASSET.spark}" alt="">`);
    this.wand.style.width = WAND_LEN + 'px';
    this.wand.style.backgroundImage = `url(${ASSET.wand})`;
    this.beam = place(mk('img', 'beam', root), 0, 0, BEAM.w, BEAM.h);
    this.beam.src = ASSET.beam;
    this.floatA = mk('div', 'floatA', root, 'A');
    this.fxLayer = mk('div', 'fx', root);
  },
  update(st, fw) {
    const { x0, pitch, cell, patY } = this;
    const colC = n => x0 + n * pitch + cell / 2;

    // Harry walks with the text pointer i
    const hl = Math.max(0, Math.min(this.harryMax, colC(st.i) - HARRY.hx - 90));
    this.harry.style.left = hl + 'px';

    // wand aims at the pattern letter being compared, or at the shield
    const pv = { x: hl + HARRY.hx, y: this.harryTop + HARRY.hy };
    const target = st.beam ? { x: colC(st.shift + st.j), y: patY + cell } : st.cast ? this.castAt : null;
    const ang = target ? Math.atan2(target.y - pv.y, target.x - pv.x) : -1.05;
    place(this.wand, pv.x, pv.y - 4);
    this.wand.style.transform = `rotate(${ang}rad)`;
    this.wand.classList.toggle('lit', !!target);
    const tip = { x: pv.x + WAND_LEN * Math.cos(ang), y: pv.y + WAND_LEN * Math.sin(ang) };

    // spell beam sprite from the wand tip to the target
    const b = this.beam;
    b.className = 'beam';
    if (target) {
      const d = Math.hypot(target.x - tip.x, target.y - tip.y);
      const sy = st.cast ? 1 : 0.6;
      const sx = Math.sqrt(Math.max(1, d * d - (BEAM.dy * sy) ** 2)) / BEAM.dx;
      const rot = ang - Math.atan2(BEAM.dy * sy, BEAM.dx * sx);
      place(b, tip.x - BEAM.ox, tip.y - BEAM.oy);
      b.style.transformOrigin = `${BEAM.ox}px ${BEAM.oy}px`;
      b.style.transform = `rotate(${rot}rad) scale(${sx},${sy})`;
      b.style.animationDelay = st.cast ? '0.2s' : '0.6s';
      b.classList.add(st.beam === 'bad' ? 'bad' : 'ok');
      restart(b, 'on');
    }

    // floating A kept after the LPS fallback
    const fx = hl + HARRY.hx + 80, fy = this.harryTop + 15;
    if (fw && st.fx === 'dissolve') {
      const f = this.floatA;
      f.style.transition = 'none';
      place(f, x0 + 2 * pitch, this.textY);
      void f.offsetWidth;
      f.style.transition = '';
    }
    this.floatA.classList.toggle('on', st.floatA);
    place(this.floatA, fx, fy);

    this.shield.classList.toggle('broken', st.won);
    this.vold.classList.toggle('gone', st.won);
    this.voldDown.classList.toggle('on', st.won);

    // funny bits: a happy hop on a match, an "oops" wobble on a mismatch, a victory dance
    this.harry.classList.remove('hop', 'oops', 'cheer');
    void this.harry.offsetWidth;
    if (st.won) this.harry.classList.add('cheer');
    else if (st.beam === 'ok') this.harry.classList.add('hop');
    else if (st.beam === 'bad') this.harry.classList.add('oops');

    if (fw && st.fx === 'dissolve') this.dissolve();
    if (fw && st.fx === 'cast') this.timers.push(setTimeout(() => this.shatter(), 750));
  },
  dissolve() {
    const { x0, pitch, cell, textY, patY } = this;
    [[0, textY, 'A'], [1, textY, 'V'], [1, patY, 'V'], [2, patY, 'A']].forEach(([n, y, ch]) => {
      const x = x0 + n * pitch;
      const g = place(mk('div', 'ghost', this.fxLayer, ch), x, y, cell, cell);
      g.animate([{ opacity: 1, filter: 'blur(0)' }, { opacity: 0, filter: 'blur(6px)', transform: 'translateY(-20px) scale(1.2)' }],
                { duration: 900, easing: 'ease-out', fill: 'forwards' }).onfinish = () => g.remove();
      for (let k = 0; k < 16; k++) {
        const p = place(mk('div', 'particle', this.fxLayer), x + cell / 2 - 4, y + cell / 2 - 4);
        p.style.background = p.style.color = k % 2 ? '#f5c518' : '#c9a8ff';
        const a = rnd(0, Math.PI * 2), d = rnd(30, 100);
        p.animate([{ transform: 'translate(0,0)', opacity: 1 },
                   { transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d - 40}px) scale(.3)`, opacity: 0 }],
                  { duration: rnd(900, 1500), delay: rnd(0, 200), easing: 'cubic-bezier(.2,.6,.3,1)', fill: 'both' })
          .onfinish = () => p.remove();
      }
    });
  },
  shatter() {
    restart(this.root, 'quake'); // screen shake on impact
    const cx = this.shatterAt.x, cy = this.shatterAt.y;
    const sp = place(mk('img', 'bigspark', this.fxLayer), this.castAt.x - 170, this.castAt.y - 170, 340, 340);
    sp.src = ASSET.spark;
    sp.animate([{ transform: 'scale(.3)', opacity: 1 }, { transform: 'scale(1.6)', opacity: 0 }],
               { duration: 1000, easing: 'ease-out', fill: 'forwards' }).onfinish = () => sp.remove();
    for (let k = 0; k < 34; k++) {
      const a = (k / 34) * Math.PI * 2 + rnd(-.1, .1), s = rnd(16, 44);
      const e = place(mk('div', 'shard', this.fxLayer), cx + 185 * Math.cos(a) - s / 2, cy + 165 * Math.sin(a) - s / 2, s, s);
      e.style.clipPath = `polygon(${rnd(0, 100)}% 0%, 100% ${rnd(0, 100)}%, ${rnd(0, 100)}% 100%)`;
      const d = rnd(80, 240);
      e.animate([{ transform: 'translate(0,0) rotate(0)', opacity: 1 },
                 { transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d + 80}px) rotate(${rnd(-540, 540)}deg)`, opacity: 0 }],
                { duration: rnd(1000, 1600), easing: 'cubic-bezier(.2,.6,.4,1)', fill: 'forwards' }).onfinish = () => e.remove();
    }
  },
};

/* =====================================================================
   Tab 3 — Without KMP (brute force), auto-playing loop
   1 iteration = 1 letter comparison.
   ===================================================================== */
function lpsOf(p) {
  const l = [0]; let len = 0;
  for (let q = 1; q < p.length;) {
    if (p[q] === p[len]) l[q++] = ++len;
    else if (len) len = l[len - 1];
    else l[q++] = 0;
  }
  return l;
}
function kmpIterations(text, pat) {
  const lps = lpsOf(pat); let i = 0, j = 0, c = 0;
  while (i < text.length) {
    c++;
    if (text[i] === pat[j]) { i++; j++; if (j === pat.length) return c; }
    else if (j > 0) j = lps[j - 1];
    else i++;
  }
  return c;
}
function naiveSteps(text, pat) {
  const steps = [{ count: 0, cap: 'Without KMP: on a mismatch, slide by 1 and start over' }];
  let count = 0;
  for (let s = 0; s + pat.length <= text.length; s++) {
    for (let j = 0; j < pat.length; j++) {
      count++;
      const i = s + j, ok = text[i] === pat[j];
      const t = '.'.repeat(s) + 'm'.repeat(j) + (ok ? 'c' : 'x');
      const p = 'm'.repeat(j) + (ok ? 'c' : 'x');
      let cap = ok ? OK(text[i]) : NO(text[i], pat[j]);
      if (!ok) cap += j > 0 ? ` → <span class="bad">i goes back to ${s + 1}</span>` : ' → slide by 1';
      steps.push({ i, j, shift: s, t, p, count, cap });
      if (!ok) break;
      if (j === pat.length - 1) {
        steps.push({ i, j, shift: s, t: '.'.repeat(s) + 'f'.repeat(pat.length), p: 'f'.repeat(pat.length), ptr: false, count,
          brT: [[s, s + pat.length - 1, 'index ' + s, 'f']], cap: `Found at index <b>${s}</b> after <b>${count}</b> iterations` });
        return steps;
      }
    }
  }
  return steps;
}

const scene3 = {
  n: 2, text: 'AAAAAAAAAB', pattern: 'AAAB', auto: true,
  land: { x0: 40, pitch: 88, cell: 80, textY: 220, patY: 350, capY: 585, capW: 872, table: [960, 200] },
  port: { x0: 24, pitch: 68, cell: 60, textY: 250, patY: 360, capY: 540, capW: 672, table: [230, 650] },
  build(root) {
    this.steps = naiveSteps(this.text, this.pattern);
    mk('div', 'title', root, 'Without KMP: find <b>AAAB</b> in <b>AAAAAAAAAB</b>');
    const box = place(mk('div', 'tbox', root), ...this.table);
    buildIter(this, box, 'Without KMP', 'With KMP', kmpIterations(this.text, this.pattern));
  },
  update() {},
};

/* =====================================================================
   Tab 4 — Time & space complexity graphs
   ===================================================================== */
const KMP_BLUE = '#1f6feb', BRUTE_ORANGE = '#e8590c';

// Simple SVG line chart with direct labels, a legend (≥ 2 series) and a hover crosshair + tooltip.
function lineChart(parent, { xMax, yMax, xStep, yStep, xLabel, yLabel, series }) {
  const W = 580, H = 400, L = 64, R = 150, T = 16, B = 56, pw = W - L - R, ph = H - T - B;
  const X = v => L + (v / xMax) * pw, Y = v => T + ph - (Math.min(v, yMax) / yMax) * ph;
  let s = `<svg class="chart" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">`;
  for (let v = 0; v <= yMax; v += yStep)
    s += `<line class="grid" x1="${L}" x2="${L + pw}" y1="${Y(v)}" y2="${Y(v)}"/><text class="tick" x="${L - 10}" y="${Y(v) + 5}" text-anchor="end">${v}</text>`;
  for (let v = 0; v <= xMax; v += xStep)
    s += `<text class="tick" x="${X(v)}" y="${T + ph + 24}" text-anchor="middle">${v}</text>`;
  s += `<line class="axis" x1="${L}" x2="${L + pw}" y1="${T + ph}" y2="${T + ph}"/>`;
  s += `<text class="alabel" x="${L + pw / 2}" y="${H - 6}" text-anchor="middle">${xLabel}</text>`;
  s += `<text class="alabel" transform="translate(16 ${T + ph / 2}) rotate(-90)" text-anchor="middle">${yLabel}</text>`;
  series.forEach(se => {
    const pts = []; let lastX = 0;
    for (let x = 0; x <= xMax; x++) { const y = se.f(x); pts.push(`${X(x)},${Y(y)}`); lastX = x; if (y > yMax) break; }
    s += `<polyline class="ln" pathLength="1" points="${pts.join(' ')}" stroke="${se.color}"/>`;
    const ly = Y(se.f(lastX));
    s += `<circle cx="${X(lastX)}" cy="${ly}" r="5" fill="${se.color}" stroke="#fff" stroke-width="2"/>`;
    s += `<text class="dlabel" x="${X(lastX) + 10}" y="${ly + 5}">${se.name}</text>`;
  });
  s += `<line class="xhair" x1="0" x2="0" y1="${T}" y2="${T + ph}"/>`;
  series.forEach((se, k) => { s += `<circle class="hdot" data-k="${k}" r="6" fill="${se.color}" stroke="#fff" stroke-width="2"/>`; });
  s += `<rect class="hit" x="${L}" y="${T}" width="${pw}" height="${ph}" fill="transparent"/></svg>`;
  const wrap = mk('div', 'chartwrap', parent, s);
  if (series.length > 1)
    mk('div', 'legend', wrap, series.map(se => `<span><i style="background:${se.color}"></i>${se.name}</span>`).join(''));
  const tip = mk('div', 'tip', wrap);
  const svg = wrap.querySelector('svg'), xh = svg.querySelector('.xhair'), dots = svg.querySelectorAll('.hdot');
  // pointer events: mouse hover on desktop, touch-and-drag on phones
  const hit = svg.querySelector('.hit');
  const readout = e => {
    const r = svg.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width * W;
    const xv = Math.max(0, Math.min(xMax, Math.round((px - L) / pw * xMax)));
    xh.setAttribute('x1', X(xv)); xh.setAttribute('x2', X(xv)); xh.style.opacity = 1;
    dots.forEach(d => { const se = series[d.dataset.k]; const y = se.f(xv);
      d.setAttribute('cx', X(xv)); d.setAttribute('cy', Y(y)); d.style.opacity = y <= yMax ? 1 : 0; });
    tip.innerHTML = `<b>${xLabel.split(' (')[0]} = ${xv}</b>` +
      series.map(se => `<div><i style="background:${se.color}"></i>${se.name}: <b>${se.f(xv)}</b></div>`).join('');
    // keep the tooltip inside the chart: right of the line on the left half, left of it on the right half
    const flip = xv > xMax / 2;
    tip.style.left = flip ? 'auto' : (X(xv) + 14) + 'px';
    tip.style.right = flip ? (W - X(xv) + 14) + 'px' : 'auto';
    tip.style.top = '24px'; tip.style.opacity = 1;
  };
  hit.addEventListener('pointermove', readout);
  hit.addEventListener('pointerdown', readout);
  hit.addEventListener('pointerleave', () => {
    xh.style.opacity = 0; tip.style.opacity = 0; dots.forEach(d => { d.style.opacity = 0; });
  });
  return wrap;
}

const scene4 = {
  n: 3, static: true, steps: [{}],
  land: { timeAt: [40, 96], spaceAt: [660, 96] },  // side by side
  port: { timeAt: [70, 90], spaceAt: [70, 680] },  // stacked
  build(root) {
    mk('div', 'title', root, 'KMP complexity &nbsp;·&nbsp; <span class="sub">n = text length, m = pattern length</span>');
    const M = 5;
    const left = place(mk('div', 'cx', root,
      `<div class="big">Time: <b style="color:${KMP_BLUE}">O(n + m)</b></div>
       <div class="why">KMP never moves i back, so each letter is read about once.</div>`), ...this.timeAt);
    lineChart(left, { xMax: 50, yMax: 250, xStep: 10, yStep: 50, xLabel: `text length n (pattern m = ${M})`, yLabel: 'iterations',
      series: [{ name: 'With KMP', color: KMP_BLUE, f: n => n + M },
               { name: 'Without KMP', color: BRUTE_ORANGE, f: n => n * M }] });
    const right = place(mk('div', 'cx', root,
      `<div class="big">Space: <b style="color:${KMP_BLUE}">O(m)</b></div>
       <div class="why">Only the LPS table is stored: one number per pattern letter.</div>`), ...this.spaceAt);
    lineChart(right, { xMax: 50, yMax: 50, xStep: 10, yStep: 10, xLabel: 'pattern length m', yLabel: 'memory (LPS cells)',
      series: [{ name: 'LPS table', color: KMP_BLUE, f: m => m }] });
    this.charts = [...root.querySelectorAll('.chart')];
  },
  update() { this.charts.forEach(c => restart(c, 'draw')); },
};

// "Iterations" counter: one live row (this tab's algorithm) and one fixed total (the other algorithm).
function buildIter(sc, box, liveLabel, otherLabel, otherVal) {
  const cls = l => (l === 'With KMP' ? 'kmp' : 'brute');
  mk('div', 'tcap icap', box, 'Iterations');
  mk('table', 'cnt', box,
    `<tr><td>${liveLabel}</td><td class="num live ${cls(liveLabel)}">0</td></tr>` +
    `<tr><td>${otherLabel}</td><td class="num ${cls(otherLabel)}">${otherVal}</td></tr>`);
  mk('div', 'tnote', box, '1 iteration = 1 letter comparison');
  sc.live = box.querySelector('.live');
}

/* =====================================================================
   Shared building / rendering
   ===================================================================== */
// The one table: LPS of the pattern, one row per j.
function buildTable(sc, root, x, y, dark) {
  const box = place(mk('div', 'tbox' + (dark ? ' dark' : ''), root, '<div class="tcap">LPS table</div>'), x, y);
  const t = mk('table', 'lps', box, '<tr><th>j</th><th>pattern</th><th>LPS</th></tr>');
  sc.lpsRows = sc.lps.map((v, n) => mk('tr', '', t, `<td>${n}</td><td><b>${sc.pattern[n]}</b></td><td>${v}</td>`));
  return box;
}

function buildScene(sc) {
  applyLayout(sc);
  const root = sc.root = mk('div', 'scene', stage);
  root.id = 'sc' + sc.n;
  sc.timers = [];
  sc.lpsRows = [];
  sc.live = null;
  sc.fxLayer = null;
  sc.build(root);
  sc.pos = sc.pos || 0;
  if (sc.static) return;
  const { x0, pitch, cell, textY, patY } = sc;

  // running iteration count: +1 on every step that compares two letters
  let c = 0;
  sc.steps.forEach(s => { if (s.count == null) { if (s.cmp || s.beam) c++; s.count = c; } });

  sc.textRow = place(mk('div', 'row', root), x0, textY);
  sc.tCells = [...sc.text].map((ch, n) => {
    place(mk('div', 'idx', sc.textRow, n), n * pitch, -30, cell);
    return place(mk('div', 'cell', sc.textRow, ch), n * pitch, 0, cell, cell);
  });
  sc.tBr = mk('div', '', sc.textRow);

  sc.patRow = place(mk('div', 'row pat-row', root), x0, patY);
  sc.pCells = [...sc.pattern].map((ch, n) => {
    place(mk('div', 'idx', sc.patRow, n), n * pitch, cell + 6, cell);
    return place(mk('div', 'cell', sc.patRow, ch), n * pitch, 0, cell, cell);
  });
  sc.pBr = mk('div', '', sc.patRow);
  [...sc.tCells, ...sc.pCells].forEach(c => { c.style.fontSize = Math.round(cell * 0.52) + 'px'; });
  // empty dashed slots just past the end: where i and j point once the whole pattern has matched
  sc.ends = [place(mk('div', 'cell endcell', sc.textRow), sc.text.length * pitch, 0, cell, cell),
             place(mk('div', 'cell endcell', sc.patRow), sc.pattern.length * pitch, 0, cell, cell)];

  sc.ptrI = mk('div', 'ptr ptr-i', root, '<div class="lbl"></div><div class="arr">▼</div>');
  sc.ptrJ = mk('div', 'ptr ptr-j', root, '<div class="arr">▲</div><div class="lbl"></div>');
  sc.ptrI.style.top = (textY - 90) + 'px';
  sc.ptrJ.style.top = (patY + cell + 32) + 'px';

  sc.cap = place(mk('div', 'cap', root), x0, sc.capY, sc.capW);
}

function drawBrackets(layer, list, sc, below) {
  layer.innerHTML = '';
  list.forEach(([a, b, label, kind]) => {
    const e = mk('div', `br ${below ? 'below' : 'above'} k-${kind}`, layer, `<span>${label}</span>`);
    place(e, a * sc.pitch, below ? sc.cell + 34 : -56, (b - a) * sc.pitch + sc.cell);
  });
}

function render(sc, k, fw) {
  sc.timers.forEach(clearTimeout); sc.timers = [];
  if (sc.fxLayer && !fw) sc.fxLayer.innerHTML = '';
  if (sc.static) { sc.update(); return; }
  const st = Object.assign({}, DEF, sc.steps[k]);

  // found letters jump one after another (a little "wave")
  const paint = (cells, codes) => cells.forEach((c, n) => {
    c.className = 'cell ' + (CODE[codes[n]] || '');
    c.style.animationDelay = codes[n] === 'f' ? `0s, ${(n - codes.indexOf('f')) * 0.08}s` : '';
  });
  paint(sc.tCells, st.t);
  paint(sc.pCells, st.p);
  sc.ends.forEach(e => e.classList.toggle('on', !!st.end));
  if (sc.live && sc.live.textContent !== String(st.count)) { sc.live.textContent = st.count; restart(sc.live, 'bump'); }
  sc.patRow.style.transform = `translateX(${st.shift * sc.pitch}px)`;

  const half = sc.cell / 2 - 50;
  sc.ptrI.style.left = (sc.x0 + st.i * sc.pitch + half) + 'px';
  sc.ptrJ.style.left = (sc.x0 + (st.shift + st.j) * sc.pitch + half) + 'px';
  sc.ptrI.querySelector('.lbl').textContent = 'i = ' + st.i;
  sc.ptrJ.querySelector('.lbl').textContent = 'j = ' + st.j;
  sc.ptrI.style.opacity = sc.ptrJ.style.opacity = st.ptr ? 1 : 0;

  drawBrackets(sc.tBr, st.brT, sc, false);
  drawBrackets(sc.pBr, st.brP, sc, true);
  sc.lpsRows.forEach((tr, n) => tr.classList.toggle('hi', n === st.lpsHi));

  sc.cap.innerHTML = st.cap;
  restart(sc.cap, 'fade');

  sc.update(st, fw);
}

/* =====================================================================
   Controls
   ===================================================================== */
const scenes = [scene1, scene2, scene3, scene4];
let cur = 0;
const btnNext = document.getElementById('next');
const btnBack = document.getElementById('back');
const lbl = document.getElementById('stepLbl');

function show(fw) {
  const sc = scenes[cur];
  scenes.forEach(s => s.root.classList.toggle('on', s === sc));
  render(sc, sc.pos, fw);
  lbl.textContent = sc.static ? '' : sc.auto ? 'Auto-playing' : `Step ${sc.pos + 1} / ${sc.steps.length}`;
  btnBack.disabled = sc.auto || sc.static || sc.pos === 0;
  btnNext.disabled = sc.auto || sc.static || sc.pos === sc.steps.length - 1;
  document.querySelectorAll('.scene-btn').forEach(b => b.classList.toggle('active', +b.dataset.scene === cur));
  clearTimeout(autoTimer);
  if (sc.auto) {
    // fast steps; hold 5 s on the found word, then loop back to the start
    const last = sc.pos === sc.steps.length - 1;
    const delay = last ? 5000 : sc.pos === 0 ? 1500 : 450;
    autoTimer = setTimeout(() => { sc.pos = last ? 0 : sc.pos + 1; show(!last); }, delay);
  }
}
let autoTimer = null;
function next() { const sc = scenes[cur]; if (!sc.auto && sc.pos < sc.steps.length - 1) { sc.pos++; show(true); } }
function back() { const sc = scenes[cur]; if (!sc.auto && sc.pos > 0) { sc.pos--; show(false); } }

btnNext.onclick = next;
btnBack.onclick = back;
document.getElementById('restart').onclick = () => { scenes[cur].pos = 0; show(false); };
document.querySelectorAll('.scene-btn').forEach(b => b.onclick = () => { cur = +b.dataset.scene; show(false); });
document.addEventListener('keydown', e => {
  if (e.key === 'ArrowRight' || e.key === ' ') { e.preventDefault(); next(); }
  if (e.key === 'ArrowLeft') { e.preventDefault(); back(); }
});

// Swipe left / right on the animation = Next / Back (phones and tablets)
const wrap = document.getElementById('stageWrap');
let swipe = null;
wrap.addEventListener('touchstart', e => { const t = e.touches[0]; swipe = { x: t.clientX, y: t.clientY }; }, { passive: true });
wrap.addEventListener('touchend', e => {
  if (!swipe) return;
  const t = e.changedTouches[0], dx = t.clientX - swipe.x, dy = t.clientY - swipe.y;
  swipe = null;
  if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) (dx < 0 ? next : back)();
});

// Fit the stage into the space between the bars. Pick the portrait layout when it would be clearly bigger.
const toolbar = document.getElementById('toolbar');
const controls = document.querySelector('#toolbar .controls');
function fit() {
  const fixedBottom = getComputedStyle(controls).position === 'fixed';
  const pad = innerWidth < 900 || innerHeight < 600 ? 8 : 32;
  const aw = innerWidth - pad;
  const ah = innerHeight - toolbar.offsetHeight - (fixedBottom ? controls.offsetHeight : 0) - pad;
  const portrait = Math.min(aw / 720, ah / 1280) > 1.15 * Math.min(aw / 1280, ah / 720);
  if (portrait !== PORTRAIT || !scenes[0].root) {
    PORTRAIT = portrait;
    [SW, SH] = PORTRAIT ? [720, 1280] : [1280, 720];
    stage.style.width = SW + 'px';
    stage.style.height = SH + 'px';
    stage.innerHTML = '';
    scenes.forEach(buildScene);
    show(false);
  }
  const s = Math.min(aw / SW, ah / SH);
  wrap.style.width = SW * s + 'px';
  wrap.style.height = SH * s + 'px';
  wrap.style.marginTop = (pad / 2) + 'px';
  stage.style.transform = `scale(${s})`;
}
addEventListener('resize', fit);
addEventListener('orientationchange', () => setTimeout(fit, 200));
fit();
