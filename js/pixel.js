// ======================================================
// PIXEL ART — o mundo desenhado pixel a pixel (modo 👾)
// Cada coisa (casa, árvore, aldeão...) vira um "sprite" gerado uma vez
// e guardado em cache. 1 pixel de arte = 2 pontos do mundo (quadradinho = 16 px).
// Luz vem de cima e da esquerda; contorno escuro "colorido" em volta de tudo.
// ======================================================
const PA = 2, PT = TS / PA;
const OUTC = '#1c1424';

// ---------- paleta (rampas do escuro para o claro) ----------
const WOOD   = ['#2b1a1c', '#4a2a22', '#6e3f2a', '#955a35', '#b97a44', '#d9a160'];
const STONE  = ['#22202c', '#3a3846', '#575666', '#7a7a88', '#a1a2ad', '#c9cbd2', '#ecedf0'];
const ROCK   = ['#241c22', '#3c3036', '#5a4a4a', '#7c6a62', '#a08c7c', '#c4b098'];
const PLAST  = ['#4e4040', '#7e6e66', '#ab9a86', '#d2c2a4', '#ebdfc2', '#fbf4e0'];
const THATCH = ['#3e2a16', '#6a4a1e', '#957028', '#bd9634', '#dcba4a', '#f2dc7a'];
const RED    = ['#34121c', '#5a1a24', '#86272c', '#b03c36', '#d65e44', '#ee8a5e'];
const BLUE   = ['#121a36', '#1c2c5a', '#2a4686', '#3a68b0', '#5690d2', '#8cbcec'];
const SLATE  = ['#16161e', '#24263a', '#34384e', '#4a5068', '#66708a', '#8e98b0'];
const GREEN  = ['#10281e', '#1a4030', '#265a3e', '#357850', '#4c9a62', '#72bc7c'];
const GOLDR  = ['#4a2c0c', '#7a4c10', '#b07818', '#e0a824', '#ffd448', '#fff2a0'];
const PINK   = ['#3e1430', '#6a2048', '#a03466', '#d6568a', '#f282aa', '#ffc0d4'];
const WATER  = ['#0e1c3a', '#16365e', '#22588a', '#3480b4', '#5cb0da', '#a8e2f6'];
const WHITE  = ['#3e3a48', '#6a6878', '#9c9aa8', '#c8c8d0', '#e8e8ec', '#ffffff'];
const DIRT   = ['#3e2a24', '#5e3e2c', '#7e5636', '#a07448', '#bf9460', '#dab47e'];
const SNOWP  = ['#4e5570', '#6e7490', '#9097b0', '#b4bacd', '#d2d7e4', '#eef1f7'];
const GROUND = {
  verao:     ['#1f4a30', '#2c6636', '#3c803b', '#4f9641', '#6cb04a', '#94c95a'],
  primavera: ['#21503a', '#2e6e3e', '#3f8c48', '#56a84e', '#78c05a', '#a6d86c'],
  outono:    ['#3a4626', '#53632c', '#717d34', '#8e923a', '#ada646', '#d0be5a'],
  inverno:   ['#56658a', '#7b8cb0', '#a3b4d2', '#c9d6ea', '#e3ebf6', '#ffffff'],
};
const LEAF = {
  verao:     ['#0f2a1c', '#17402a', '#215a32', '#2f7a3a', '#479a44', '#6cba50'],
  primavera: ['#123020', '#1c4a2e', '#2a6a38', '#3e8c42', '#5cae4c', '#88cc60'],
  outonoA:   ['#3a1410', '#62200e', '#8e3414', '#ba501c', '#dc7428', '#f09c3c'],
  outonoB:   ['#3a2a0c', '#624410', '#8e6414', '#ba8c1c', '#dcb030', '#f0d058'],
};
const PINE = ['#0c2224', '#12362e', '#1a4a36', '#266240', '#367e4a', '#4e9c58'];
const FLOWER_C = {
  verao: ['#ffffff', '#ffd84a', '#ff7a8a', '#b48cff', '#ff9a3c'],
  primavera: ['#ffffff', '#ffc4dc', '#ff8fb1', '#fff08a', '#c8a8ff'],
  outono: ['#ffb03a', '#e8602c', '#ffd84a'],
  inverno: ['#e8463c'],
};

// ---------- cores ----------
const CC = new Map();
function C(hex, a = 1) {
  const k = hex + a; let v = CC.get(k); if (v !== undefined) return v;
  const r = parseInt(hex.slice(1, 3), 16), g = parseInt(hex.slice(3, 5), 16), b = parseInt(hex.slice(5, 7), 16);
  v = ((Math.round(a * 255) << 24) | (b << 16) | (g << 8) | r) >>> 0; CC.set(k, v); return v;
}
const TONE = new Map();
// k < 0 escurece puxando para roxo (sombra fria); k > 0 clareia puxando para creme (luz quente)
function tone(hex, k) {
  const key = hex + k; let v = TONE.get(key); if (v) return v;
  const to = k < 0 ? [42, 24, 56] : [255, 244, 216], f = Math.abs(k);
  const c = [1, 3, 5].map((i, j) => Math.round(parseInt(hex.slice(i, i + 2), 16) * (1 - f) + to[j] * f));
  v = '#' + c.map(n => n.toString(16).padStart(2, '0')).join(''); TONE.set(key, v); return v;
}
const rampOf = hex => [tone(hex, -0.72), tone(hex, -0.5), tone(hex, -0.26), hex, tone(hex, 0.28), tone(hex, 0.55)];
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
const bay = (x, y) => BAYER[(y & 3) * 4 + (x & 3)];
const hh = (x, y, s) => hash2(Math.floor(x), Math.floor(y), s);
function vn(x, y, s, seed) {
  const fx = x / s, fy = y / s, ix = Math.floor(fx), iy = Math.floor(fy), tx = fx - ix, ty = fy - iy;
  const sx = tx * tx * (3 - 2 * tx), sy = ty * ty * (3 - 2 * ty);
  const a = hash2(ix, iy, seed), b = hash2(ix + 1, iy, seed), c = hash2(ix, iy + 1, seed), d = hash2(ix + 1, iy + 1, seed);
  return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
}

// ---------- "tela" de pixels para montar sprites ----------
class Buf {
  constructor(w, h) { this.w = w; this.h = h; this.d = new Uint32Array(w * h); this.meta = { lights: [], flags: [] }; }
  p(x, y, c) {
    x = Math.floor(x); y = Math.floor(y);
    if (x < 0 || y < 0 || x >= this.w || y >= this.h || !c) return;
    this.d[y * this.w + x] = typeof c === 'string' ? C(c) : c;
  }
  get(x, y) { x = Math.floor(x); y = Math.floor(y); return x < 0 || y < 0 || x >= this.w || y >= this.h ? 0 : this.d[y * this.w + x]; }
  r(x, y, w, h, c) { const v = typeof c === 'string' ? C(c) : c; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.p(x + i, y + j, v); }
  rf(x, y, w, h, fn) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.p(x + i, y + j, fn(x + i, y + j, i, j)); }
  line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) { this.p(x0, y0, c); if (x0 === x1 && y0 === y1) break; const e2 = 2 * e; if (e2 >= dy) { e += dy; x0 += sx; } if (e2 <= dx) { e += dx; y0 += sy; } }
  }
  polyFn(pts, fn) {
    let y0 = Infinity, y1 = -Infinity;
    for (const p of pts) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
    for (let y = Math.floor(y0); y < Math.ceil(y1); y++) {
      const yc = y + 0.5; let xl = Infinity, xr = -Infinity;
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= yc && b[1] > yc) || (b[1] <= yc && a[1] > yc)) {
          const x = a[0] + (yc - a[1]) / (b[1] - a[1]) * (b[0] - a[0]); xl = Math.min(xl, x); xr = Math.max(xr, x);
        }
      }
      for (let x = Math.round(xl); x < Math.round(xr); x++) this.p(x, y, fn(x, y, xl, xr));
    }
  }
  poly(pts, c) { this.polyFn(pts, () => c); }
  ellFn(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
      const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry;
      if (dx * dx + dy * dy <= 1) this.p(x, y, fn(x, y, dx, dy));
    }
  }
  ell(cx, cy, rx, ry, c) { this.ellFn(cx, cy, rx, ry, () => c); }
  // bolha com luz de cima/esquerda e pontilhado (dither) entre os tons
  blob(cx, cy, rx, ry, R, lift = 0) {
    this.ellFn(cx, cy, rx, ry, (x, y, dx, dy) => {
      const v = 2.7 + lift - (dx * 0.75 + dy * 1.05) * 1.25 + (bay(x, y) - 0.5) * 0.9;
      return R[Math.max(1, Math.min(R.length - 1, Math.round(v)))];
    });
  }
  // contorno: cada pixel vazio encostado em algo vira uma versão bem escura da cor vizinha
  outline() {
    const { w, h, d } = this, o = new Uint32Array(d);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x; if (d[i]) continue;
      let n = 0;
      if (y + 1 < h && d[i + w] >>> 24 === 255) n = d[i + w];
      else if (y > 0 && d[i - w] >>> 24 === 255) n = d[i - w];
      else if (x > 0 && d[i - 1] >>> 24 === 255) n = d[i - 1];
      else if (x + 1 < w && d[i + 1] >>> 24 === 255) n = d[i + 1];
      if (!n) continue;
      const r = n & 255, g = (n >> 8) & 255, b = (n >> 16) & 255;
      o[i] = ((255 << 24) | (Math.round(b * 0.3 + 26) << 16) | (Math.round(g * 0.24 + 12) << 8) | Math.round(r * 0.3 + 18)) >>> 0;
    }
    this.d = o;
  }
  under(cx, cy, rx, ry, a = 0.3) {
    const v = C('#140c24', a);
    this.ellFn(cx, cy, rx, ry, (x, y) => (this.get(x, y) ? 0 : v));
  }
  canvas() {
    const c = document.createElement('canvas'); c.width = this.w; c.height = this.h;
    const g = c.getContext('2d'), img = g.createImageData(this.w, this.h);
    new Uint32Array(img.data.buffer).set(this.d); g.putImageData(img, 0, 0); return c;
  }
  flipped() {
    const f = new Buf(this.w, this.h);
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) f.d[y * this.w + x] = this.d[y * this.w + this.w - 1 - x];
    return f;
  }
}
const SPR = new Map();
function spr(key, make) {
  let s = SPR.get(key);
  if (!s) {
    if (SPR.size > 2500) SPR.clear();
    s = make(); s.c = s.b.canvas(); s.meta = s.b.meta; s.w = s.b.w; s.h = s.b.h; s.b = null; SPR.set(key, s);
  }
  return s;
}
const blit = (g, s, X, Y) => g.drawImage(s.c, Math.round(X - s.ax), Math.round(Y - s.ay));
function pr(g, x, y, w, h, c) { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); }
function pell(g, cx, cy, rx, ry, c) {
  g.fillStyle = c;
  for (let y = -ry; y <= ry; y++) {
    const k = 1 - (y * y) / ((ry + 0.5) * (ry + 0.5)); if (k <= 0) continue;
    const hw = Math.floor(rx * Math.sqrt(k) + 0.5);
    g.fillRect(Math.round(cx) - hw, Math.round(cy) + y, hw * 2 + 1, 1);
  }
}

// ======================================================
// TERRENO: pedaços de 128x128 gerados com ruído + tufos, flores e pedrinhas
// ======================================================
const CHK = 128, CHUNKS = new Map();
let chunkSeason = null;
function genChunk(cx, cy, season) {
  const N = CHK, b = new Buf(N, N), G = GROUND[season], X0 = cx * N, Y0 = cy * N;
  const out = cx < 0 || cy < 0 || cx * N >= MAP * PT || cy * N >= MAP * PT;
  const t1 = C(G[2]), t2 = C(G[3]), t3 = C(G[4]);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const X = X0 + x, Y = Y0 + y;
    const n = 0.62 * vn(X, Y, 46, 101) + 0.38 * vn(X, Y, 14, 202) + (bay(X, Y) - 0.5) * 0.14;
    b.d[y * N + x] = n < 0.41 ? t1 : n < 0.6 ? t2 : t3;
  }
  const winter = season === 'inverno', FL = FLOWER_C[season];
  for (let j = 0; j < N / PT; j++) for (let i = 0; i < N / PT; i++) {
    const tx = cx * 8 + i, ty = cy * 8 + j, bx = i * PT, by = j * PT;
    const nt = 1 + Math.floor(hash2(tx, ty, 31) * 3);
    for (let k = 0; k < nt; k++) {
      const x = bx + 2 + Math.floor(hash2(tx * 7 + k, ty, 32) * 12), y = by + 3 + Math.floor(hash2(tx, ty * 7 + k, 33) * 12);
      if (winter) { b.p(x, y + 1, G[2]); b.p(x, y, '#8c8458'); b.p(x - 1, y - 1, '#a49c66'); b.p(x + 1, y - 1, '#b8b078'); }
      else {
        b.p(x - 1, y, G[2]); b.p(x + 1, y, G[2]); b.p(x, y + 1, G[1]);
        b.p(x - 1, y - 1, G[4]); b.p(x + 1, y - 1, G[4]); b.p(x, y, G[2]); b.p(x, y - 1, G[5]);
      }
    }
    const fp = { verao: 0.2, primavera: 0.42, outono: 0.06, inverno: 0.02 }[season];
    if (hash2(tx, ty, 41) < fp) {
      const nf = 1 + Math.floor(hash2(tx, ty, 42) * 3), col = FL[Math.floor(hash2(tx, ty, 43) * FL.length)];
      for (let k = 0; k < nf; k++) {
        const x = bx + 3 + Math.floor(hash2(tx + k, ty, 44) * 10), y = by + 3 + Math.floor(hash2(tx, ty + k, 45) * 10);
        if (winter) { b.p(x, y, '#e8463c'); b.p(x + 1, y, '#b02a2a'); b.p(x, y - 1, GREEN[2]); continue; }
        b.p(x, y + 1, G[1]); b.p(x, y + 2, G[1]);
        b.p(x - 1, y, col); b.p(x + 1, y, col); b.p(x, y - 1, col); b.p(x, y + 1, tone(col, -0.3));
        b.p(x, y, col === '#ffd84a' || col === '#fff08a' ? '#ff9a3c' : '#ffe066');
      }
    }
    if (hash2(tx, ty, 51) < 0.1) {
      const x = bx + 3 + Math.floor(hash2(tx, ty, 52) * 10), y = by + 3 + Math.floor(hash2(tx, ty, 53) * 10);
      b.p(x, y, STONE[5]); b.p(x + 1, y, STONE[4]); b.p(x, y + 1, STONE[3]); b.p(x + 1, y + 1, STONE[2]); b.p(x + 2, y + 1, G[1]); b.p(x, y + 2, G[1]); b.p(x + 1, y + 2, G[1]);
    }
    if (season === 'outono' && hash2(tx, ty, 61) < 0.5) {
      for (let k = 0; k < 4; k++) { const x = bx + Math.floor(hash2(tx + k, ty, 62) * 15), y = by + Math.floor(hash2(tx, ty + k, 63) * 15); b.p(x, y, k % 2 ? '#d86a2a' : '#e8a032'); b.p(x + 1, y, '#9a3c1a'); }
    }
    if (season === 'outono' && hash2(tx, ty, 64) < 0.04) {
      const x = bx + 6, y = by + 8; b.r(x - 1, y - 1, 3, 1, '#c83a2a'); b.r(x - 2, y, 5, 1, '#e8463c'); b.p(x, y - 1, '#ffffff'); b.p(x, y + 1, PLAST[4]); b.p(x, y + 2, PLAST[3]);
    }
    if (winter && hash2(tx, ty, 71) < 0.2) { const x = bx + Math.floor(hash2(tx, ty, 72) * 14), y = by + Math.floor(hash2(tx, ty, 73) * 14); b.r(x, y, 3, 1, G[2]); b.r(x + 1, y + 1, 4, 1, G[2]); }
  }
  if (out) for (let i = 0; i < b.d.length; i++) { const x = i % N, y = (i / N) | 0; if (bay(x + X0, y + Y0) < 0.5) b.d[i] = C(G[1]); }
  return b.canvas();
}
function drawGround(g, ox, oy, w, h, season) {
  if (chunkSeason !== season) { CHUNKS.clear(); chunkSeason = season; }
  if (CHUNKS.size > 400) CHUNKS.clear();
  const t0 = performance.now();
  for (let cy = Math.floor(oy / CHK); cy <= Math.floor((oy + h) / CHK); cy++) for (let cx = Math.floor(ox / CHK); cx <= Math.floor((ox + w) / CHK); cx++) {
    const key = cx + ',' + cy; let c = CHUNKS.get(key);
    if (!c && performance.now() - t0 < 10) { c = genChunk(cx, cy, season); CHUNKS.set(key, c); }
    if (c) g.drawImage(c, cx * CHK, cy * CHK);
    else pr(g, cx * CHK, cy * CHK, CHK, CHK, GROUND[season][3]);
  }
}

// ---------- praça e caminhos de terra ligando as portas à praça ----------
let pathCache = null;
const pathSig = pathSigAll;
function buildPaths(season) {
  const L = pathLayout(), ctier = L.tier, P = season === 'inverno' ? SNOWP : DIRT;
  const pcx = Math.round(L.pcx * PT), pcy = Math.round(L.pcy * PT), rx = L.rx * PT, ry = L.ry * PT;
  const segs = L.segs.map(s => [Math.round(s[0] * PT), Math.round(s[1] * PT), Math.round(s[2] * PT), Math.round(s[3] * PT), s[4]]);
  let x0 = pcx - rx - 4, x1 = pcx + rx + 4, y0 = pcy - ry - 4, y1 = pcy + ry + 4;
  for (const s of segs) { x0 = Math.min(x0, s[0] - 6, s[2] - 6); x1 = Math.max(x1, s[0] + 6, s[2] + 6); y0 = Math.min(y0, s[1] - 6, s[3] - 6); y1 = Math.max(y1, s[1] + 6, s[3] + 6); }
  x0 = Math.floor(x0); y0 = Math.floor(y0);
  const b = new Buf(Math.ceil(x1 - x0), Math.ceil(y1 - y0)), base = C(P[3]);
  for (const s of segs) {
    const n = Math.max(Math.abs(s[2] - s[0]), Math.abs(s[3] - s[1]), 1);
    for (let k = 0; k <= n; k++) {
      const x = s[0] + (s[2] - s[0]) * k / n - x0, y = s[1] + (s[3] - s[1]) * k / n - y0, r = s[4] + (hh(x, y, 3) < 0.3 ? 1 : 0);
      for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r + 1) b.p(x + i, y + j, base);
    }
  }
  b.ellFn(pcx - x0, pcy - y0, rx + 3, ry + 3, (x, y, dx, dy) => (dx * dx + dy * dy < 0.86 + (vn(x, y, 7, 9) - 0.5) * 0.3 ? base : 0));
  const d = b.d, w = b.w, cob = ctier >= 1;
  for (let y = 0; y < b.h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x; if (!d[i]) continue;
    const edge = !d[i - 1] || !d[i + 1] || !d[i - w] || !d[i + w];
    if (edge) { d[i] = C(P[2]); continue; }
    if (!d[i + 2 * w] && y + 2 < b.h) { d[i] = C(P[2]); continue; }
    const ex = (x + x0 - pcx) / (rx * 0.72), ey = (y + y0 - pcy) / (ry * 0.72);
    if (cob && ex * ex + ey * ey < 1) {
      const row = Math.floor((y + y0) / 4), off = (row & 1) * 3, lx = (x + x0 + off) % 6, ly = (y + y0) % 4;
      const S2 = season === 'inverno' ? SNOWP : ctier >= 3 ? PLAST : STONE;
      d[i] = C(lx === 0 || ly === 3 ? S2[2] : lx === 1 && ly === 0 ? S2[5] : hash2(Math.floor((x + x0 + off) / 6), row, 5) < 0.5 ? S2[4] : S2[3]);
      continue;
    }
    const h = hh(x + x0, y + y0, 11);
    if (h < 0.05) { d[i] = C(P[4]); if (y + 1 < b.h && d[i + w]) d[i + w] = C(P[2]); }
    else if (h < 0.09) d[i] = C(P[2]);
    else if (season === 'inverno' && h < 0.2) d[i] = C(DIRT[3]);
  }
  return { c: b.canvas(), x0, y0 };
}
function drawPaths(g, season) {
  const sig = pathSig(season);
  if (!pathCache || pathCache.sig !== sig) { pathCache = buildPaths(season); pathCache.sig = sig; }
  g.drawImage(pathCache.c, pathCache.x0, pathCache.y0);
}

// ======================================================
// NATUREZA: árvores, arbustos e rochas
// ======================================================
function treeSprites(n, season, s) {
  const pine = hash2(n.sx ?? n.x, n.sy ?? n.y, 21) > 0.62, fruit = hash2(n.sx ?? n.x, n.sy ?? n.y, 4) > 0.75, vr = Math.floor(hash2(n.sx ?? n.x, n.sy ?? n.y, 23) * 3);
  const autumnB = hash2(n.sx ?? n.x, n.sy ?? n.y, 31) > 0.5;
  const key = `T:${pine ? 'p' : 'o'}:${season}:${s}:${vr}:${fruit ? 1 : 0}:${autumnB ? 1 : 0}`;
  const trunk = spr(key + ':t', () => {
    const b = new Buf(16, 16);
    const tw = pine ? 3 : 4, x = 8 - Math.floor(tw / 2);
    b.rf(x, 1, tw, 13, (px, py, i) => (i === 0 ? WOOD[4] : i === tw - 1 ? WOOD[2] : hh(px, py, 7) < 0.15 ? WOOD[2] : WOOD[3]));
    b.r(x - 1, 12, tw + 2, 2, WOOD[2]); b.p(x - 1, 12, WOOD[3]);
    b.outline(); b.under(9, 14, 7, 2.2, 0.32);
    return { b, ax: 8, ay: 14 };
  });
  const top = spr(key + ':c', () => {
    const b = new Buf(34, 40), cx = 17;
    if (pine) {
      const tiers = 4, P = PINE;
      for (let i = 0; i < tiers; i++) {
        const w = (13 - i * 2.6) * s, yb = 36 - i * 7 * s, ht = 11 * s;
        b.polyFn([[cx, yb - ht], [cx + w, yb], [cx - w, yb]], (x, y) => {
          const u = (x + 0.5 - cx) / w, low = yb - y < 2;
          let k = u < -0.25 ? 4 : u < 0.2 ? 3 : 2; if (low) k -= 1; if (hh(x, y, 9) < 0.12) k += 1;
          return P[Math.max(1, Math.min(5, k))];
        });
        if (season === 'inverno') for (let x = Math.round(cx - w * 0.7); x < cx + w * 0.55; x++) {
          const y = Math.round(yb - ht + Math.abs(x + 0.5 - cx) / w * ht) + 1;
          b.p(x, y, WHITE[5]); if (hh(x, y, 2) < 0.6) b.p(x, y + 1, WHITE[4]); if (hh(x, y, 3) < 0.25) b.p(x, y + 2, SNOWP[3]);
        }
      }
    } else if (season === 'inverno') {
      const bw = 2;
      b.r(cx - 1, 24, bw, 14, WOOD[3]); b.p(cx - 1, 30, WOOD[4]);
      const br = (x, y, a, l, d) => {
        if (d > 3 || l < 2) return;
        const x2 = x + Math.cos(a) * l, y2 = y - Math.sin(a) * l;
        b.line(x, y, x2, y2, d < 2 ? WOOD[3] : WOOD[2]);
        b.p(x2, y2 - 1, WHITE[5]); b.p(x2 + 1, y2 - 1, WHITE[4]);
        br(x2, y2, a + 0.5 + vr * 0.05, l * 0.66, d + 1); br(x2, y2, a - 0.55, l * 0.62, d + 1);
      };
      br(cx, 25, Math.PI / 2, 9 * s, 0);
      for (let x = cx - 3; x <= cx + 1; x++) b.p(x, 24, WHITE[5]);
    } else {
      const L = season === 'outono' ? (autumnB ? LEAF.outonoB : LEAF.outonoA) : LEAF[season] || LEAF.verao;
      const blobs = [[0, 4, 9, 8], [-7, 8, 6, 5.5], [7, 8, 6, 5.5], [-4, 0, 6, 5.5], [5, 1, 6, 5.5], [0, 10, 7, 5]];
      if (vr === 1) blobs.push([-9, 4, 4.5, 4]); if (vr === 2) blobs.push([9, 3, 4.5, 4]);
      const top0 = 13;
      for (const [dx, dy, rx, ry] of blobs) b.blob(cx + dx * s, top0 + dy * s, rx * s, ry * s, L, dy > 6 ? -0.6 : 0.2);
      for (let k = 0; k < 26; k++) {
        const x = cx + Math.round((hh(k, n.x, 3) - 0.5) * 22 * s), y = top0 + Math.round((hh(n.y, k, 4) - 0.5) * 18 * s);
        const c = b.get(x, y); if (!c) continue;
        b.p(x, y, L[5]); if (b.get(x + 1, y + 1)) b.p(x + 1, y + 1, L[2]);
      }
      if (season === 'primavera' && hash2(n.sx ?? n.x, n.sy ?? n.y, 4) > 0.4) for (let k = 0; k < 16; k++) {
        const x = cx + Math.round((hh(k, n.y, 6) - 0.5) * 20 * s), y = top0 + Math.round((hh(n.x, k, 7) - 0.6) * 16 * s);
        if (b.get(x, y)) { b.p(x, y, k % 3 ? '#ffc4dc' : '#ffffff'); }
      }
      if (fruit && season !== 'primavera') for (let k = 0; k < 5; k++) {
        const x = cx + Math.round((hh(k, n.x, 8) - 0.5) * 18 * s), y = top0 + 2 + Math.round((hh(n.y, k, 9) - 0.4) * 12 * s);
        if (b.get(x, y) && b.get(x + 1, y + 1)) { b.p(x, y, '#e8463c'); b.p(x + 1, y, '#b02a2a'); b.p(x, y + 1, '#b02a2a'); b.p(x + 1, y + 1, '#86202a'); b.p(x, y, '#ff8a70'); }
      }
    }
    b.outline();
    return { b, ax: cx, ay: 38 };
  });
  return { trunk, top };
}
function drawTreeP(g, n, t, season) {
  const X = Math.round((n.x + 0.5) * PT), Y = Math.round((n.y + 0.5) * PT) + 5, D = NODES[n.t], f = n.a / D.a;
  if (n.a <= 0) {
    const s = spr('stump', () => {
      const b = new Buf(14, 10);
      b.ell(7, 6, 4.5, 2.5, WOOD[2]); b.r(3, 5, 9, 3, WOOD[2]); b.r(3, 5, 1, 3, WOOD[3]);
      b.ell(7, 5, 4, 2, WOOD[5]); b.ell(7, 5, 2.5, 1.2, WOOD[4]); b.p(7, 5, WOOD[3]);
      b.p(11, 3, GREEN[4]); b.p(12, 2, GREEN[5]); b.p(12, 4, GREEN[3]);
      b.outline(); b.under(8, 8, 6, 2);
      return { b, ax: 7, ay: 8 };
    });
    blit(g, s, X, Y); return;
  }
  const s = f > 0.66 ? 1 : f > 0.33 ? 0.88 : 0.76, sp = treeSprites(n, season, s);
  blit(g, sp.trunk, X, Y);
  const sway = Math.round(Math.sin(t * 1.3 + n.x * 0.7 + n.y) * 0.8);
  blit(g, sp.top, X + sway, Y - 9);
}
function drawBushP(g, n, season) {
  const X = Math.round((n.x + 0.5) * PT), Y = Math.round((n.y + 0.5) * PT) + 6, D = NODES[n.t], f = n.a / D.a;
  const berries = n.a > 0 ? Math.ceil(f * 6) : 0;
  const s = spr(`bush:${season}:${berries}:${((n.sx ?? n.x) * 7 + (n.sy ?? n.y)) % 3}`, () => {
    const b = new Buf(22, 16), L = season === 'outono' ? LEAF.outonoA : season === 'inverno' ? PINE : LEAF.primavera;
    b.blob(7, 9, 6, 5, L, -0.3); b.blob(15, 9, 6, 5, L, -0.3); b.blob(11, 6, 7, 5.5, L, 0.3);
    for (let k = 0; k < 10; k++) { const x = 4 + Math.round(hh(k, n.x, 2) * 14), y = 3 + Math.round(hh(n.y, k, 3) * 8); if (b.get(x, y)) b.p(x, y, L[5]); }
    for (let k = 0; k < berries; k++) {
      const x = 4 + Math.round(hh(k, 9, n.x) * 13), y = 4 + Math.round(hh(9, k, n.y) * 7), c = k % 3 === 0 ? ['#6a2c9a', '#9a5ad0'] : ['#b8202e', '#ff6a6a'];
      b.p(x, y, c[0]); b.p(x + 1, y, c[0]); b.p(x, y + 1, c[0]); b.p(x + 1, y + 1, c[0]); b.p(x, y, c[1]);
    }
    if (season === 'inverno') for (let x = 4; x < 18; x++) { const y = 2 + Math.round(Math.abs(x - 11) * 0.5); if (b.get(x, y + 1)) b.p(x, y + 1, WHITE[5]); }
    b.outline(); b.under(12, 14, 9, 2.4);
    return { b, ax: 11, ay: 14 };
  });
  blit(g, s, X, Y);
}
const ORE = {
  pedra: { R: STONE, v: null },
  ferro: { R: ['#1c1a24', '#2c2a36', '#403e4c', '#575766', '#747482', '#9898a6'], v: ['#a0502a', '#d07a44', '#f0a868'] },
  ouro:  { R: ROCK, v: [GOLDR[2], GOLDR[4], GOLDR[5]] },
};
function drawRockP(g, n, t, season) {
  const X = Math.round((n.x + 0.5) * PT), Y = Math.round((n.y + 0.5) * PT) + 6, D = NODES[n.t], f = n.a / D.a, O = ORE[n.t];
  if (n.a <= 0) {
    const s = spr('rubble:' + n.t, () => {
      const b = new Buf(16, 8);
      for (const [x, y] of [[3, 5], [8, 6], [12, 4], [6, 3]]) { b.r(x, y, 2, 2, O.R[3]); b.p(x, y, O.R[4]); b.p(x + 1, y + 1, O.R[2]); }
      b.outline(); return { b, ax: 8, ay: 7 };
    });
    blit(g, s, X, Y); return;
  }
  const sz = f > 0.66 ? 2 : f > 0.33 ? 1 : 0, vr = (n.x * 3 + n.y) % 2;
  const s = spr(`rock:${n.t}:${sz}:${vr}:${season === 'inverno' ? 1 : 0}`, () => {
    const b = new Buf(28, 22), k = 0.72 + sz * 0.14, R = O.R;
    b.blob(14, 13, 11 * k, 7.5 * k, R, 0.1);
    b.blob(9 + vr * 2, 10, 6 * k, 5.5 * k, R, 0.5);
    b.blob(18 - vr, 9, 5.5 * k, 5 * k, R, 0.4);
    b.line(13, 7, 15, 12, R[1]); b.line(15, 12, 13, 16, R[2]);
    for (let x = 0; x < 28; x++) for (let y = 0; y < 22; y++) if (b.get(x, y) && !b.get(x, y + 1)) b.p(x, y, R[1]);
    if (O.v) for (let i = 0; i < 4 + sz * 2; i++) {
      const x = 7 + Math.round(hh(i, n.t.length, 5) * 14), y = 7 + Math.round(hh(n.t.length, i, 6) * 8);
      if (!b.get(x, y) || !b.get(x + 1, y + 1)) continue;
      b.p(x, y, O.v[1]); b.p(x + 1, y, O.v[0]); b.p(x, y + 1, O.v[0]); b.p(x, y - 0, O.v[2]);
    }
    if (season === 'inverno') for (let x = 5; x < 23; x++) for (let y = 0; y < 22; y++) if (b.get(x, y)) { b.p(x, y, WHITE[5]); if (hh(x, y, 1) < 0.6) b.p(x, y + 1, WHITE[4]); break; }
    b.outline(); b.under(15, 19, 12 * k, 2.8);
    return { b, ax: 14, ay: 19 };
  });
  blit(g, s, X, Y);
  if (n.t === 'ouro' || n.t === 'ferro') {
    const k = Math.floor(t * 2 + n.x) % 6;
    if (k < 2 || n.t === 'ouro') {
      const sx = X - 6 + Math.round(hh(n.x, Math.floor(t * 0.7), 3) * 12), sy = Y - 10 + Math.round(hh(Math.floor(t * 0.7), n.y, 4) * 6);
      if (Math.sin(t * 5 + n.x) > 0.4) { pr(g, sx, sy - 1, 1, 3, '#fff8c0'); pr(g, sx - 1, sy, 3, 1, '#fff8c0'); }
    }
  }
}

// ======================================================
// CONSTRUÇÕES — peças de montar
// ======================================================
const PB = Buf.prototype;
PB.roof = function (x, y, w, h, R, o = {}) {
  const ins = o.ins ?? Math.max(1, Math.round(h * 0.2));
  this.polyFn([[x + ins, y], [x + w - ins, y], [x + w, y + h], [x, y + h]], (px, py, xl, xr) => {
    const ly = py - y, row = Math.floor(ly / 3), r3 = ly % 3;
    let k = 3;
    if (o.thatch) { k = hh(px, row, 5) < 0.5 ? 3 : 2; if (r3 === 2) k = 2; if (hh(px, py, 9) < 0.14) k = 4; }
    else if (o.plank) { k = r3 === 2 ? 2 : (px + row * 5) % 9 === 0 ? 2 : 3; if (r3 === 0 && hh(px, row, 3) < 0.3) k = 4; }
    else { const off = (row & 1) * 2; if (r3 === 2) k = 2; else if ((px + off) % 4 === 0) k = 2; else if (r3 === 0 && (px + off) % 4 === 1) k = 4; }
    if (px - xl < 1.6) k = Math.min(5, k + 1); else if (xr - px < 2.2) k = Math.max(1, k - 1);
    if (ly < 1) k = 5; else if (ly < 2) k = Math.max(k, 4);
    if (ly >= h - 1) k = 1;
    return R[k];
  });
  if (o.thatch) for (let px = x; px < x + w; px++) if (hh(px, y, 4) < 0.45) this.p(px, y + h, R[1]);
  if (o.gold) { this.r(x + ins, y, w - 2 * ins, 1, GOLDR[4]); this.r(x, y + h - 1, w, 1, GOLDR[3]); }
  if (o.snow) for (let px = x + ins - 1; px <= x + w - ins; px++) {
    const dep = 2 + Math.floor(hh(px, y, 3) * 2.5);
    for (let j = 0; j < dep; j++) this.p(px, y + j, j === dep - 1 ? WHITE[3] : WHITE[5]);
    if (hh(px, y, 8) < 0.25) this.p(px, y + dep, WHITE[4]);
  }
  if (o.snow) for (let px = x + 1; px < x + w - 1; px += 3) if (hh(px, y, 6) < 0.5) this.p(px, y + h, WHITE[4]);
};
PB.cone = function (x, y, w, h, R, o = {}) {
  const cx = x + w / 2;
  this.polyFn([[cx, y], [x + w, y + h], [x, y + h]], (px, py) => {
    const u = (px + 0.5 - cx) / (w / 2), ly = py - y;
    let k = u < -0.35 ? 4 : u < 0.25 ? 3 : 2;
    if (ly % 3 === 2 && ly > 2) k -= 1;
    if (ly >= h - 1) k = 1;
    return R[Math.max(1, Math.min(5, k))];
  });
  if (o.scallop) for (let px = x; px < x + w; px += 2) { this.p(px, y + h, R[2]); }
  if (o.snow) for (let py = y; py < y + h * 0.45; py++) { const hw = (py - y) / h * w / 2; for (let px = Math.round(cx - hw); px < cx + hw * 0.3; px++) this.p(px, py, py % 3 === 2 ? WHITE[4] : WHITE[5]); }
  if (o.gold) { this.r(Math.round(cx) - 1, y - 3, 2, 3, GOLDR[4]); this.p(Math.round(cx) - 1, y - 4, GOLDR[5]); this.r(x, y + h - 1, w, 1, GOLDR[3]); }
};
// paredes: sombra do beiral nas 2 primeiras linhas
PB.plank = function (x, y, w, h, R = WOOD) {
  this.rf(x, y, w, h, (px, py, i, j) => {
    const pl = Math.floor(i / 3); let k = i % 3 === 0 ? 1 : hash2(pl, x, 4) < 0.5 ? 3 : 2;
    if (i % 3 === 1 && k > 1) k += 1;
    if (hh(px, py, 12) < 0.05 && k > 1) k -= 1;
    if (j < 2) k = Math.max(1, k - 1); if (j === h - 1) k = 1;
    return R[Math.min(5, k)];
  });
};
PB.plaster = function (x, y, w, h, o = {}) {
  const P = o.R || PLAST, T = o.timber || WOOD;
  this.rf(x, y, w, h, (px, py, i, j) => {
    let c = P[4];
    if (j >= h - 3 && bay(px, py) < 0.5) c = P[3];
    if (i === 0) c = P[5]; if (i === w - 1) c = P[3];
    if (j < 2) c = P[2];
    return c;
  });
  if (o.timber !== false) {
    this.r(x, y, 2, h, T[2]); this.r(x, y, 1, h, T[3]); this.r(x + w - 2, y, 2, h, T[1]);
    const mid = y + Math.floor(h * 0.45); this.r(x, mid, w, 2, T[2]); this.r(x, mid, w, 1, T[3]);
    if (o.braces) { this.line(x + 2, y + h - 1, x + Math.floor(w / 2) - 4, mid + 2, T[2]); this.line(x + w - 3, y + h - 1, x + Math.ceil(w / 2) + 3, mid + 2, T[2]); }
  }
};
PB.stone = function (x, y, w, h, R = STONE, bw = 5) {
  this.rf(x, y, w, h, (px, py, i, j) => {
    const row = Math.floor(j / 3), off = (row & 1) * Math.floor(bw / 2), lx = (i + off) % bw, ly = j % 3;
    if (ly === 2 || lx === 0) return R[1];
    const v = hash2(Math.floor((i + off) / bw), row + x, 5);
    let k = v < 0.33 ? 3 : v < 0.8 ? 4 : 2;
    if (lx === 1 && ly === 0) k += 1;
    if (j < 2) k -= 1;
    if (i < 2) k += 0; else if (i >= w - 2) k -= 1;
    return R[Math.max(1, Math.min(R.length - 1, k))];
  });
};
PB.win = function (x, y, o = {}) {
  const w = o.w || 5, h = o.h || 5, F = o.frame || WOOD[1], lit = o.lit;
  const g0 = lit ? '#e08a32' : WATER[1], g1 = lit ? '#ffc65a' : WATER[2], g2 = lit ? '#fff0a8' : WATER[4];
  this.r(x - 1, y - 1, w + 2, h + 2, F);
  this.rf(x, y, w, h, (px, py, i, j) => (i + j < 2 ? g2 : j >= h - 1 ? g0 : (i === w - 1 && j === 0) ? g2 : g1));
  if (w >= 5) this.r(x + Math.floor(w / 2), y, 1, h, F);
  if (h >= 5) this.r(x, y + Math.floor(h / 2), w, 1, F);
  this.r(x - 2, y + h + 1, w + 4, 1, o.sill || PLAST[4]);
  if (o.shut) { const S2 = o.shut; this.rf(x - 3, y - 1, 2, h + 2, (px, py, i, j) => (j % 2 ? S2[2] : S2[3 + (i === 0 ? 1 : 0)])); this.rf(x + w + 1, y - 1, 2, h + 2, (px, py, i, j) => (j % 2 ? S2[1] : S2[3])); }
  if (o.box) { this.r(x - 1, y + h + 2, w + 2, 2, WOOD[2]); this.r(x - 1, y + h + 2, w + 2, 1, WOOD[3]); for (let i = -1; i <= w; i++) this.p(x + i, y + h + 1, i % 2 ? (o.boxC || '#ff7a9a') : GREEN[4]); }
  if (lit) this.meta.lights.push([x + w / 2, y + h / 2, 14]);
};
PB.door = function (x, y, w, h, R = WOOD, o = {}) {
  const F = o.frame || R[0];
  this.r(x - 1, y - 1, w + 2, h + 1, F);
  this.rf(x, y, w, h, (px, py, i, j) => {
    if (j === 0 && (i === 0 || i === w - 1)) return F;
    if (o.lit) return j < 2 ? '#ffe08a' : '#f0a848';
    let k = i % 3 === 2 ? 1 : 2 + (i % 3 === 0 ? 1 : 0); if (j < 1) k = 1;
    return R[k];
  });
  if (!o.lit) this.p(x + w - 2, y + Math.floor(h / 2) + 1, GOLDR[4]);
  this.r(x - 2, y + h, w + 4, 1, STONE[4]); this.r(x - 2, y + h + 1, w + 4, 1, STONE[2]);
};
PB.chim = function (x, y, w, h) {
  this.rf(x, y, w, h, (px, py, i, j) => (j % 3 === 2 ? '#5a2e2a' : i === 0 ? '#b0644a' : (i + (j / 3 | 0)) % 3 === 0 ? '#5a2e2a' : '#8a4a3a'));
  this.r(x - 1, y - 1, w + 2, 2, STONE[4]); this.r(x - 1, y, w + 2, 1, STONE[2]);
};
PB.barrel = function (x, y) { // (x,y) = canto de baixo à esquerda
  this.rf(x, y - 6, 5, 6, (px, py, i, j) => (j === 1 || j === 4 ? STONE[2] : i === 0 ? WOOD[4] : i === 4 ? WOOD[2] : WOOD[3]));
  this.r(x, y - 7, 5, 1, WOOD[1]); this.r(x + 1, y - 7, 3, 1, WOOD[2]);
};
PB.crate = function (x, y, s = 6) {
  this.rf(x, y - s, s, s, (px, py, i, j) => (i === 0 || j === 0 || i === s - 1 || j === s - 1 ? WOOD[2] : i === j || i === s - 1 - j ? WOOD[2] : WOOD[4]));
  this.r(x, y - s, s, 1, WOOD[5]);
};
PB.sack = function (x, y) {
  this.rf(x, y - 5, 5, 5, (px, py, i, j) => (j === 0 && (i === 0 || i === 4) ? 0 : i === 0 ? PLAST[5] : i >= 3 || j === 4 ? PLAST[3] : PLAST[4]));
  this.r(x + 1, y - 6, 3, 1, PLAST[2]);
};
PB.logs = function (x, y, n) { // pilha de toras vistas de ponta
  const pos = [[0, 0], [5, 0], [10, 0], [2.5, -4], [7.5, -4], [5, -8]];
  for (let i = 0; i < Math.min(n, pos.length); i++) {
    const [dx, dy] = pos[i], cx = x + dx, cy = y + dy;
    this.ell(cx + 2.5, cy - 2, 2.6, 2.4, WOOD[1]); this.ell(cx + 2.5, cy - 2, 1.8, 1.7, WOOD[5]); this.p(cx + 2, cy - 2, WOOD[3]); this.p(cx + 1, cy - 3, '#f0c890');
  }
};
PB.hay = function (x, y, w = 8, h = 5) { this.rf(x, y - h, w, h, (px, py, i, j) => (j === 0 ? THATCH[5] : (i + j) % 3 === 0 ? THATCH[2] : j === h - 1 ? THATCH[2] : THATCH[4])); };
PB.bush = function (x, y, rx, ry) { this.blob(x, y, rx, ry, LEAF.primavera, 0); this.p(x - 1, y - 1, LEAF.primavera[5]); };
PB.lamp = function (x, y, lit) { // poste com lampião
  this.r(x, y - 9, 1, 9, STONE[1]); this.r(x - 1, y - 1, 3, 1, STONE[2]);
  this.r(x - 1, y - 12, 3, 3, lit ? '#ffe08a' : GOLDR[3]); this.r(x - 1, y - 13, 3, 1, STONE[1]); this.p(x, y - 14, STONE[1]);
  if (lit) this.meta.lights.push([x + 0.5, y - 10.5, 16]);
};
PB.fenceH = function (x, y, w) { // cerca horizontal: (y) = base
  for (let px = x; px < x + w; px++) { this.p(px, y - 4, WOOD[4]); this.p(px, y - 3, WOOD[2]); this.p(px, y - 2, WOOD[4]); this.p(px, y - 1, WOOD[2]); }
  for (let px = x; px <= x + w - 2; px += 6) { this.r(px, y - 6, 2, 6, WOOD[3]); this.p(px, y - 6, WOOD[5]); this.p(px + 1, y - 6, WOOD[4]); this.r(px + 1, y - 5, 1, 5, WOOD[2]); }
};
PB.fenceV = function (x, y, h) {
  for (let py = y; py < y + h; py++) { this.p(x, py, WOOD[3]); this.p(x + 1, py, WOOD[2]); }
  for (let py = y; py <= y + h; py += 6) { this.r(x, py - 5, 2, 6, WOOD[3]); this.p(x, py - 5, WOOD[5]); this.p(x + 1, py - 5, WOOD[4]); }
};
PB.flowers = function (x, y, w, cols) {
  for (let i = 0; i < w; i += 2) { this.p(x + i, y + 1, GREEN[3]); this.p(x + i + 1, y + 1, GREEN[2]); this.p(x + i, y, cols[(i / 2 | 0) % cols.length]); }
};
PB.flag = function (x, y, c) { this.r(x, y, 1, 10, STONE[1]); this.p(x, y - 1, GOLDR[4]); this.meta.flags.push([x + 1, y, c]); };

// ======================================================
// CONSTRUÇÕES — cada tipo em 4 fases (níveis 1, 3, 6 e 10)
// o: { X0,Y0,X1,Y1 (pegada no sprite), bw,bh, tier, lit, snow, lv }
// ======================================================
const UPH = { casa: 20, centro: 38, fazenda: 6, serraria: 18, moinho: 40, mina: 14, jardim: 6, armazem: 22, poco: 18, curral: 14, mercado: 20, ferraria: 28, torre: 62, coreto: 32, estatua: 34, apiario: 20, lago: 6, padaria: 22, taverna: 24, capela: 46, escola: 26 };
const FLATP = { fazenda: 1, curral: 1, jardim: 1, lago: 1 };
const BLD = {};
BLD.casa = (b, o) => {
  const T = o.tier, Y = o.Y0, lit = o.lit;
  if (T === 0) {
    b.plank(10, Y + 15, 24, 15);
    b.win(12, Y + 19, { w: 4, h: 4, lit }); b.win(28, Y + 19, { w: 4, h: 4, lit });
    b.door(19, Y + 21, 6, 9, WOOD, { lit: false });
    b.roof(7, Y - 2, 30, 18, THATCH, { thatch: 1, ins: 3, snow: o.snow });
    b.logs(35, Y + 30, 3);
  } else if (T === 1) {
    b.plaster(9, Y + 14, 26, 14, { braces: true }); b.stone(9, Y + 27, 26, 3);
    b.win(12, Y + 17, { lit }); b.win(27, Y + 17, { lit });
    b.door(19, Y + 19, 6, 10);
    b.roof(6, Y - 4, 32, 19, RED, { ins: 3, snow: o.snow });
    b.chim(28, Y - 9, 4, 9);
    b.barrel(36, Y + 30); b.flowers(9, Y + 30, 8, ['#ff7a9a', '#ffd84a']);
  } else if (T === 2) {
    b.plaster(8, Y + 13, 28, 12, { braces: false }); b.stone(8, Y + 25, 28, 5);
    b.win(11, Y + 15, { lit, shut: GREEN, box: 1, frame: WHITE[4] }); b.win(28, Y + 15, { lit, shut: GREEN, box: 1, frame: WHITE[4] });
    b.door(19, Y + 18, 6, 11, rampOf('#4a6a9a'));
    b.roof(5, Y - 6, 34, 20, RED, { ins: 4, snow: o.snow });
    b.plaster(19, Y - 1, 7, 6, { timber: false }); b.win(20, Y + 1, { w: 5, h: 3, lit }); b.roof(17, Y - 4, 11, 4, RED, { ins: 2, snow: o.snow });
    b.chim(30, Y - 11, 4, 9);
    b.bush(4, Y + 27, 4, 3.5); b.barrel(37, Y + 30);
  } else {
    b.stone(8, Y + 12, 28, 18);
    b.win(11, Y + 15, { w: 5, h: 6, lit, frame: WHITE[5], shut: BLUE, box: 1, boxC: '#ffffff' }); b.win(28, Y + 15, { w: 5, h: 6, lit, frame: WHITE[5], shut: BLUE, box: 1, boxC: '#ffffff' });
    b.r(17, Y + 15, 10, 2, STONE[5]); b.door(18, Y + 17, 8, 12, WOOD);
    b.roof(5, Y - 7, 34, 20, BLUE, { ins: 4, gold: 1, snow: o.snow });
    b.plaster(19, Y - 2, 7, 6, { timber: false, R: WHITE }); b.win(20, Y, { w: 5, h: 3, lit, frame: WHITE[5] }); b.roof(17, Y - 5, 11, 4, BLUE, { ins: 2, snow: o.snow });
    b.chim(30, Y - 12, 4, 9);
    b.r(21, Y - 10, 2, 3, GOLDR[4]); b.p(21, Y - 11, GOLDR[5]);
    b.lamp(38, Y + 31, lit); b.bush(3, Y + 28, 3.5, 3); b.flowers(9, Y + 31, 8, ['#ffffff', '#ff9ab8', '#ffd84a']);
  }
};
BLD.centro = (b, o) => {
  const T = o.tier, Y = o.Y0, lit = o.lit, sn = o.snow;
  if (T === 0) {
    for (const sx of [7, 46]) for (let x = sx; x < sx + 8; x += 3) { b.r(x, Y + 24, 2, 22, x % 2 ? WOOD[3] : WOOD[2]); b.p(x, Y + 23, WOOD[3]); b.p(x, Y + 22, WOOD[4]); b.r(x, Y + 30, 2, 1, THATCH[2]); b.r(x, Y + 40, 2, 1, THATCH[2]); }
    b.plank(14, Y + 22, 32, 24);
    b.win(17, Y + 28, { w: 4, h: 4, lit }); b.win(39, Y + 28, { w: 4, h: 4, lit });
    b.door(26, Y + 31, 8, 14);
    b.roof(10, Y + 1, 40, 23, THATCH, { thatch: 1, ins: 6, snow: sn });
    b.flag(30, Y - 10, '#e75480');
    b.barrel(15, Y + 47); b.barrel(41, Y + 47); b.logs(1, Y + 47, 3);
    return;
  }
  const R = T >= 3 ? BLUE : RED, gold = T >= 3;
  if (T === 1) {
    b.plaster(12, Y + 20, 36, 22, { braces: true }); b.stone(12, Y + 42, 36, 4);
    b.win(16, Y + 26, { w: 5, h: 6, lit }); b.win(39, Y + 26, { w: 5, h: 6, lit });
    b.door(26, Y + 31, 8, 14);
    b.roof(9, Y - 1, 42, 22, R, { ins: 5, snow: sn });
    b.plaster(26, Y - 10, 8, 11, { timber: WOOD }); b.r(28, Y - 6, 4, 4, '#1a1018'); b.r(29, Y - 5, 2, 3, GOLDR[4]);
    b.roof(24, Y - 17, 12, 8, R, { ins: 3, snow: sn });
    b.flag(30, Y - 28, '#e75480');
    b.barrel(13, Y + 48); b.crate(43, Y + 48);
    return;
  }
  for (const tx of [5, 43]) {
    b.stone(tx, Y + 6, 12, 40);
    b.win(tx + 4, Y + 14, { w: 4, h: 5, lit, frame: STONE[1] });
    b.win(tx + 4, Y + 28, { w: 4, h: 5, lit, frame: STONE[1] });
    b.cone(tx - 2, Y - 14, 16, 21, R, { snow: sn, gold });
    if (T >= 3) { b.r(tx + 4, Y + 37, 4, 7, PINK[3]); b.r(tx + 4, Y + 37, 1, 7, PINK[4]); b.r(tx + 4, Y + 41, 4, 1, GOLDR[4]); b.p(tx + 5, Y + 44, PINK[3]); }
    b.flag(tx + 6, Y - 26, T >= 3 ? GOLDR[4] : '#e75480');
  }
  b.stone(17, Y + 34, 26, 12); b.plaster(17, Y + 18, 26, 16, { timber: false, R: T >= 3 ? WHITE : PLAST });
  b.win(20, Y + 22, { lit, frame: WHITE[5], shut: T >= 3 ? BLUE : GREEN }); b.win(36, Y + 22, { lit, frame: WHITE[5], shut: T >= 3 ? BLUE : GREEN });
  b.r(25, Y + 30, 10, 2, STONE[5]); b.door(26, Y + 32, 8, 14, WOOD);
  b.roof(14, Y - 1, 32, 20, R, { ins: 4, snow: sn, gold });
  b.poly([[30, Y - 6], [37, Y + 3], [23, Y + 3]], T >= 3 ? WHITE[4] : PLAST[4]);
  b.ell(30, Y + 1, 3.2, 3.2, WHITE[5]); b.p(29, Y - 2, OUTC);
  const hr = (o.extra || 0) % 12, a = hr / 6 * Math.PI;
  b.p(30, Y + 1, OUTC); b.p(30, Y, OUTC); b.p(30 + Math.round(Math.sin(a) * 2), Y + 1 - Math.round(Math.cos(a) * 2), RED[3]);
  b.lamp(22, Y + 47, lit); b.lamp(38, Y + 47, lit);
  if (T >= 3) { b.flowers(8, Y + 48, 10, ['#ff9ab8', '#ffffff']); b.flowers(44, Y + 48, 10, ['#ffd84a', '#ff9ab8']); }
};
BLD.fazenda = (b, o) => {
  const T = o.tier, sn = o.snow;
  b.rf(8, 9, 44, 42, (px, py, i, j) => {
    const ly = (j + 4) % 6; let c = ly === 0 ? DIRT[1] : ly === 1 ? DIRT[2] : ly === 2 ? DIRT[4] : DIRT[3];
    if (j < 2 || j > 39) c = DIRT[2];
    if (sn && vn(px, py, 6, 3) > 0.45 && bay(px, py) < 0.7) c = ly === 0 ? SNOWP[3] : WHITE[5];
    return c;
  });
  b.fenceH(7, 8, 47); b.fenceV(6, 8, 45); b.fenceV(52, 8, 45);
  if (T >= 1) {
    const x = 46, y = 12;
    b.r(x, y + 6, 1, 18, WOOD[2]); b.r(x - 5, y + 9, 11, 1, WOOD[2]);
    b.r(x - 3, y + 8, 7, 7, RED[3]); b.r(x - 3, y + 8, 2, 7, RED[4]); b.r(x - 3, y + 14, 7, 1, RED[2]);
    b.r(x - 2, y + 3, 5, 5, THATCH[4]); b.p(x - 1, y + 5, OUTC); b.p(x + 1, y + 5, OUTC); b.r(x - 1, y + 7, 3, 1, THATCH[2]);
    b.r(x - 4, y + 2, 9, 1, THATCH[3]); b.r(x - 2, y, 5, 2, THATCH[3]); b.r(x - 2, y + 1, 5, 1, RED[2]);
    b.p(x - 6, y + 10, THATCH[5]); b.p(x + 6, y + 10, THATCH[5]);
  }
};
BLD.fazendaFront = (b, o) => {
  b.fenceH(7, 54, 20); b.fenceH(33, 54, 21);
  b.r(27, 49, 1, 5, WOOD[3]); b.r(32, 49, 1, 5, WOOD[3]);
  if (o.tier >= 2) { b.barrel(1, 57); b.sack(8, 57); b.sack(12, 57); }
  if (o.tier >= 3) { b.crate(47, 57); }
};
BLD.serraria = (b, o) => {
  const T = o.tier, Y = o.Y0;
  const DK = [WOOD[0], WOOD[0], WOOD[1], WOOD[2], WOOD[3], WOOD[4]];
  b.plank(9, Y + 4, 26, 14, DK);
  b.rf(8, Y + 17, 28, 13, (px, py, i, j) => (j % 3 === 2 ? WOOD[1] : j < 3 ? WOOD[1] : WOOD[2]));
  if (T >= 2) b.stone(8, Y + 28, 28, 2);
  b.r(8, Y, 2, 30, WOOD[3]); b.r(8, Y, 1, 30, WOOD[4]); b.r(34, Y, 2, 30, WOOD[2]);
  b.roof(5, Y - 7, 34, 12, T >= 2 ? RED : WOOD, { ins: 2, plank: T < 2, snow: o.snow, gold: T >= 3 });
  b.logs(10, Y + 30, 3 + Math.min(T, 3));
  b.r(24, Y + 22, 12, 2, WOOD[4]); b.r(24, Y + 23, 12, 1, WOOD[2]); b.r(25, Y + 24, 1, 5, WOOD[1]); b.r(34, Y + 24, 1, 5, WOOD[1]);
  b.meta.saw = [30, Y + 19];
  b.rf(26, Y + 26, 9, 3, (px, py, i, j) => (j === 0 ? WOOD[5] : j === 1 ? WOOD[4] : WOOD[3]));
  b.r(21, Y + 29, 3, 1, PLAST[5]); b.r(20, Y + 30, 5, 1, PLAST[4]);
  if (T >= 2) b.lamp(37, Y + 31, o.lit);
};
BLD.moinho = (b, o) => {
  const T = o.tier, Y = o.Y0, R = T === 0 ? THATCH : T >= 3 ? WHITE : PLAST;
  const top = Y - 14, bot = Y + 30;
  b.polyFn([[15, top], [29, top], [33, bot], [11, bot]], (px, py, xl, xr) => {
    const u = (px + 0.5 - (xl + xr) / 2) / ((xr - xl) / 2);
    let k = u < -0.55 ? 5 : u < 0.35 ? 4 : u < 0.7 ? 3 : 2;
    if (T === 0 && (py - top) % 4 === 3) k -= 1;
    if (T > 0 && hh(px, py, 4) < 0.05) k -= 1;
    return R[Math.max(1, k)];
  });
  if (T >= 1) b.stone(11, Y + 25, 22, 5);
  b.door(19, Y + 19, 6, 9, WOOD);
  b.win(20, Y + 3, { w: 4, h: 4, lit: o.lit, frame: WOOD[1] });
  b.cone(12, top - 12, 20, 14, T >= 3 ? BLUE : T >= 1 ? RED : THATCH, { snow: o.snow, gold: T >= 3 });
  b.r(20, top - 2, 4, 4, WOOD[1]);
  b.meta.sails = [22, top + 1, 20 + T];
  if (T >= 1) { b.sack(33, Y + 30); b.sack(36, Y + 30); }
  if (T >= 2) b.barrel(5, Y + 30);
};
BLD.mina = (b, o) => {
  const T = o.tier, Y = o.Y0, G = GROUND[seasonOf()];
  b.blob(22, Y + 16, 17, 14, ROCK, 0); b.blob(11, Y + 22, 9, 8, ROCK, 0.2); b.blob(33, Y + 21, 9, 8, ROCK, -0.2);
  for (let x = 4; x < 40; x++) for (let y = 0; y < 40; y++) if (b.get(x, y)) {
    const sn = o.snow, k = Math.floor(hh(x, 1, 3) * 3);
    for (let j = 0; j <= k; j++) b.p(x, y + j, sn ? (j === k ? WHITE[3] : WHITE[5]) : (j === k ? G[2] : G[4]));
    break;
  }
  b.rf(16, Y + 13, 13, 18, (px, py, i, j) => ((j === 0 && (i < 2 || i > 10)) || (j === 1 && (i < 1 || i > 11)) ? 0 : j < 3 ? '#20141e' : '#0c080e'));
  b.r(15, Y + 13, 2, 18, WOOD[3]); b.r(15, Y + 13, 1, 18, WOOD[4]); b.r(28, Y + 13, 2, 18, WOOD[2]);
  b.r(14, Y + 11, 17, 2, WOOD[3]); b.r(14, Y + 11, 17, 1, WOOD[4]);
  for (let x = 14; x < 42; x += 3) b.r(x, Y + 30, 2, 2, WOOD[2]);
  b.r(14, Y + 30, 28, 1, STONE[4]); b.r(14, Y + 32, 28, 1, STONE[3]);
  const cx = 31; b.rf(cx, Y + 23, 10, 6, (px, py, i, j) => (j === 0 ? STONE[4] : i === 0 ? STONE[3] : STONE[2]));
  for (let i = 0; i < 8; i++) b.p(cx + 1 + i, Y + 22 - (i % 3 === 1 ? 1 : 0), [STONE[4], '#d07a44', STONE[3], GOLDR[4]][(i + T) % (T >= 2 ? 4 : 3)]);
  b.r(cx + 1, Y + 29, 2, 2, STONE[0]); b.r(cx + 7, Y + 29, 2, 2, STONE[0]);
  b.line(8, Y + 31, 11, Y + 20, WOOD[3]); b.r(9, Y + 19, 5, 1, STONE[4]); b.p(8, Y + 20, STONE[3]); b.p(14, Y + 20, STONE[3]);
  if (T >= 1) { b.r(22, Y + 13, 1, 2, STONE[1]); b.r(21, Y + 15, 3, 3, o.lit ? '#ffe08a' : GOLDR[3]); if (o.lit) b.meta.lights.push([22.5, Y + 16.5, 18]); }
  if (T >= 2) { b.crate(3, Y + 32); b.crate(5, Y + 27, 5); }
};
BLD.jardim = (b, o) => {
  const T = o.tier, season = seasonOf(), sn = o.snow;
  b.rf(7, 9, 14, 12, (px, py, i, j) => {
    const edge = i === 0 || j === 0 || i === 13 || j === 11;
    if ((i === 0 || i === 13) && (j === 0 || j === 11)) return 0;
    if (edge) return (i + j) % 3 === 0 ? STONE[2] : j === 0 ? STONE[5] : STONE[4];
    return sn ? (bay(px, py) < 0.8 ? WHITE[5] : SNOWP[3]) : bay(px, py) < 0.4 ? DIRT[1] : DIRT[2];
  });
  const cols = season === 'inverno' ? ['#e8463c'] : season === 'outono' ? ['#ffb03a', '#e8602c', '#ffd84a'] : season === 'primavera' ? ['#ffc4dc', '#ffffff', '#ff8fb1', '#fff08a'] : ['#ff7a8a', '#ffd84a', '#b48cff', '#ffffff'];
  for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) {
    if (T >= 2 && i === 1 && j === 1) continue;
    const x = 10 + i * 4, y = 12 + j * 3, c = cols[(i + j * 2) % cols.length];
    if (sn) { b.p(x, y, c); b.p(x + 1, y, GREEN[2]); continue; }
    b.p(x, y + 1, GREEN[3]); b.p(x - 1, y + 1, GREEN[4]);
    b.p(x - 1, y, c); b.p(x + 1, y, c); b.p(x, y - 1, c); b.p(x, y, '#ffe066');
  }
  if (T >= 2) { b.blob(14, 13, 3, 3, GREEN, 0.4); b.r(14, 15, 1, 2, WOOD[2]); }
  if (T >= 3) { b.r(6, 6, 1, 4, GOLDR[3]); b.r(21, 6, 1, 4, GOLDR[3]); b.p(6, 5, GOLDR[5]); b.p(21, 5, GOLDR[5]); }
};
BLD.armazem = (b, o) => {
  const T = o.tier, Y = o.Y0, lit = o.lit;
  if (T === 0) {
    b.plank(9, Y + 14, 26, 16);
    b.door(16, Y + 17, 12, 13, WOOD);
    b.roof(6, Y - 2, 32, 17, THATCH, { thatch: 1, ins: 4, snow: o.snow });
  } else {
    b.plank(9, Y + 12, 26, 18, RED);
    b.r(9, Y + 12, 1, 18, WHITE[4]); b.r(34, Y + 12, 1, 18, WHITE[3]);
    b.rf(16, Y + 16, 12, 14, (px, py, i, j) => (i === 0 || i === 11 || j === 0 ? WHITE[4] : i % 3 === 0 ? RED[1] : RED[2]));
    b.line(17, Y + 17, 26, Y + 29, WHITE[4]); b.line(26, Y + 17, 17, Y + 29, WHITE[4]); b.r(21, Y + 17, 2, 13, WHITE[3]);
    if (T >= 2) b.stone(9, Y + 27, 26, 3);
    b.roof(6, Y - 6, 32, 19, T >= 3 ? BLUE : SLATE, { ins: 6, snow: o.snow, gold: T >= 3 });
    b.rf(19, Y - 2, 6, 5, (px, py, i, j) => (i === 0 || i === 5 || j === 0 ? WHITE[4] : j > 2 ? THATCH[4] : '#20141e'));
    if (T >= 2) { b.r(22, Y - 13, 1, 7, STONE[1]); b.r(19, Y - 12, 7, 1, T >= 3 ? GOLDR[4] : STONE[2]); b.r(20, Y - 14, 3, 2, T >= 3 ? GOLDR[4] : STONE[2]); b.p(25, Y - 13, T >= 3 ? GOLDR[4] : STONE[2]); }
    if (lit) b.meta.lights.push([22, Y + 1, 10]);
  }
  b.crate(1, Y + 31); b.crate(3, Y + 25, 5); b.barrel(36, Y + 31);
  if (T >= 1) { b.sack(37, Y + 24); b.hay(28, Y + 33, 8, 4); }
};
BLD.poco = (b, o) => {
  const T = o.tier, Y = o.Y0, R = T >= 3 ? BLUE : T >= 1 ? RED : WOOD;
  b.r(8, Y - 4, 2, 14, WOOD[3]); b.r(8, Y - 4, 1, 14, WOOD[4]); b.r(19, Y - 4, 2, 14, WOOD[2]);
  b.r(8, Y - 3, 13, 1, WOOD[2]); b.r(14, Y - 2, 1, 5, THATCH[2]); b.rf(13, Y + 3, 3, 3, (px, py, i, j) => (j === 1 ? STONE[2] : i === 0 ? WOOD[4] : WOOD[3]));
  b.stone(7, Y + 9, 15, 6, STONE, 4);
  b.ell(14.5, Y + 9, 7.5, 3.2, STONE[4]); b.ell(14.5, Y + 9, 5.5, 2.2, WATER[1]); b.p(12, Y + 8, WATER[4]); b.p(13, Y + 8, WATER[3]);
  b.roof(5, Y - 11, 19, 8, R, { ins: 3, plank: T === 0, snow: o.snow, gold: T >= 3 });
  if (T >= 1) { b.r(23, Y + 13, 3, 2, RED[3]); b.p(24, Y + 12, GREEN[4]); b.p(23, Y + 11, '#ff9ab8'); }
};
BLD.curral = (b, o) => {
  const T = o.tier, Y = o.Y0, G = GROUND[seasonOf()], sn = o.snow;
  b.rf(8, Y + 2, 44, 29, (px, py) => {
    const n = vn(px, py, 7, 5);
    if (sn) return n > 0.55 ? SNOWP[3] : bay(px, py) < 0.85 ? WHITE[5] : WHITE[4];
    return n > 0.6 ? (bay(px, py) < 0.5 ? DIRT[3] : DIRT[2]) : n > 0.5 ? (bay(px, py) < 0.5 ? G[2] : DIRT[3]) : bay(px, py) < 0.15 ? G[4] : G[3];
  });
  if (T >= 1) {
    b.plank(9, Y - 6, 15, 12, T >= 3 ? RED : WOOD);
    b.r(10, Y, 13, 6, '#20141e'); b.hay(11, Y + 6, 10, 3);
    b.roof(7, Y - 13, 19, 8, T >= 3 ? SLATE : THATCH, { ins: 2, thatch: T < 3, snow: sn });
  }
  b.rf(40, Y + 6, 11, 5, (px, py, i, j) => (j === 0 ? WOOD[4] : i === 0 || i === 10 || j === 4 ? WOOD[2] : j === 1 ? WATER[4] : WATER[3]));
  b.hay(11, Y + 25, 8, 5); if (T >= 2) { b.sack(26, Y + 9); b.sack(31, Y + 9); }
  b.fenceH(7, Y + 2, 47); b.fenceV(6, Y + 2, 31); b.fenceV(52, Y + 2, 31);
};
BLD.curralFront = (b, o) => { b.fenceH(7, o.Y1 + 2, 20); b.fenceH(33, o.Y1 + 2, 21); b.r(27, o.Y1 - 3, 1, 5, WOOD[3]); b.r(32, o.Y1 - 3, 1, 5, WOOD[3]); };
BLD.mercado = (b, o) => {
  const T = o.tier, Y = o.Y0;
  b.rf(7, Y + 15, 46, 16, (px, py, i, j) => {
    if (T === 0) return bay(px, py) < 0.3 ? DIRT[2] : DIRT[3];
    const row = Math.floor(py / 3), off = (row & 1) * 2, lx = (px + off) % 5;
    return lx === 0 || py % 3 === 2 ? STONE[3] : lx === 1 ? STONE[5] : STONE[4];
  });
  const AW = [[RED[3], '#f4ead8', RED[2]], [BLUE[3], '#f4ead8', BLUE[2]], ['#3e8e5a', '#f0d058', '#2a6a42']], n = T === 0 ? 2 : 3;
  const goods = [
    (x, y) => { for (let i = 0; i < 10; i++) b.p(x + i, y - (i % 2), i % 3 === 0 ? '#7cc040' : '#e8463c'); for (let i = 0; i < 8; i++) b.p(x + 1 + i, y - 2 + (i % 2), i % 2 ? '#ff8a70' : '#c8302e'); },
    (x, y) => { for (let i = 0; i < 3; i++) { b.r(x + i * 4, y - 2, 3, 2, THATCH[3]); b.r(x + i * 4, y - 2, 3, 1, THATCH[5]); } },
    (x, y) => { b.r(x, y - 3, 4, 3, PINK[3]); b.r(x, y - 3, 4, 1, PINK[4]); b.r(x + 5, y - 3, 5, 3, BLUE[4]); b.r(x + 5, y - 3, 5, 1, BLUE[5]); },
  ];
  for (let s = 0; s < n; s++) {
    const sx = n === 2 ? 12 + s * 19 : 8 + s * 15, A = AW[s % 3];
    b.r(sx + 1, Y - 2, 1, 26, WOOD[2]); b.r(sx + 12, Y - 2, 1, 26, WOOD[2]);
    b.plank(sx, Y + 15, 14, 7, WOOD); b.r(sx - 1, Y + 14, 16, 2, WOOD[4]); b.r(sx - 1, Y + 15, 16, 1, WOOD[3]);
    goods[s % 3](sx + 2, Y + 13);
    b.rf(sx - 1, Y, 16, 7, (px, py, i, j) => (j === 0 ? A[2] : (Math.floor(i / 2) % 2 ? A[1] : A[0])));
    for (let i = 0; i < 16; i += 2) b.p(sx - 1 + i, Y + 7, (i / 2) % 2 ? A[1] : A[0]);
    b.r(sx - 1, Y + 1, 16, 1, tone(A[0], 0.3));
    b.r(sx - 1, Y + 7, 1, 17, WOOD[3]); b.r(sx + 14, Y + 7, 1, 17, WOOD[3]);
    if (T >= 3) b.r(sx - 1, Y, 16, 1, GOLDR[4]);
  }
  if (T >= 2) { for (let x = 6; x < 54; x++) { const y = Y - 6 + Math.round(Math.sin((x - 6) / 48 * Math.PI) * 3); b.p(x, y, WOOD[2]); if (x % 4 === 0) { const c = ['#e8463c', '#f2a93b', '#6fb85c', '#3d8fd6'][(x / 4) % 4]; b.p(x, y + 1, c); b.p(x + 1, y + 1, c); b.p(x, y + 2, c); } } }
  b.barrel(1, Y + 31); b.crate(53, Y + 31, 6);
  if (T >= 1) b.sack(47, Y + 31);
  if (T >= 3) { b.lamp(5, Y + 24, o.lit); b.lamp(55, Y + 24, o.lit); }
};
BLD.ferraria = (b, o) => {
  const T = o.tier, Y = o.Y0;
  b.stone(8, Y + 12, 24, 18);
  b.rf(10, Y + 17, 11, 12, (px, py, i, j) => ((j === 0 && (i < 2 || i > 8)) || (j === 1 && (i < 1 || i > 9)) ? 0 : '#1a0e12'));
  b.meta.glow = [11, Y + 24, 9, 4];
  b.r(23, Y + 15, 1, 6, STONE[1]); b.r(25, Y + 15, 1, 5, STONE[1]); b.r(27, Y + 15, 2, 2, STONE[1]); b.r(22, Y + 14, 8, 1, WOOD[2]);
  if (T >= 1) b.win(24, Y + 21, { w: 4, h: 4, lit: true, frame: STONE[1] });
  b.roof(6, Y - 3, 28, 16, SLATE, { ins: 3, snow: o.snow, gold: T >= 3 });
  b.stone(30, Y - 15, 8, 44, STONE, 4); b.r(29, Y - 16, 10, 2, STONE[5]); b.r(31, Y - 15, 6, 1, '#e08a32');
  b.rf(23, Y + 27, 8, 2, (px, py, i, j) => (j === 0 ? STONE[3] : STONE[1])); b.r(25, Y + 29, 4, 2, STONE[1]); b.r(22, Y + 27, 2, 1, STONE[2]);
  b.barrel(2, Y + 31); b.r(3, Y + 24, 3, 1, WATER[4]);
  if (T >= 1) { b.r(14, Y + 6, 1, 3, STONE[1]); b.ell(14.5, Y + 10, 2.5, 2, T >= 3 ? GOLDR[4] : STONE[4]); b.p(14, Y + 10, STONE[1]); }
  if (T >= 2) b.crate(36, Y + 31, 5);
};
BLD.torre = (b, o) => {
  const T = o.tier, Y = o.Y0, lit = o.lit, R = T >= 3 ? BLUE : T >= 1 ? RED : THATCH;
  if (T === 0) b.plank(13, Y - 36, 18, 64); else b.stone(12, Y - 36, 20, 64, STONE, 5);
  for (let y = Y - 36; y < Y + 28; y++) { b.p(T === 0 ? 13 : 12, y, (T === 0 ? WOOD : STONE)[4]); b.p(T === 0 ? 30 : 31, y, (T === 0 ? WOOD : STONE)[1]); }
  if (T >= 1) b.stone(10, Y + 22, 24, 7);
  b.door(19, Y + 18, 6, 10, WOOD);
  for (const yy of [Y - 26, Y - 10, Y + 5]) { b.r(21, yy, 2, 5, lit ? '#ffc65a' : '#140c14'); b.r(20, yy + 5, 4, 1, STONE[5]); if (lit) b.meta.lights.push([22, yy + 2, 10]); }
  b.rf(8, Y - 42, 28, 6, (px, py, i, j) => (j === 0 ? WOOD[4] : j === 5 ? WOOD[1] : i % 3 === 0 ? WOOD[2] : j < 3 ? 0 : WOOD[3]));
  b.r(8, Y - 37, 28, 2, WOOD[2]);
  b.cone(8, Y - 60, 28, 18, R, { snow: o.snow, gold: T >= 3, scallop: true });
  b.flag(22, Y - 72, T >= 2 ? '#e75480' : '#3d8fd6');
  if (T >= 2) { b.r(13, Y - 30, 3, 9, PINK[3]); b.r(28, Y - 30, 3, 9, PINK[3]); b.r(13, Y - 23, 3, 1, GOLDR[4]); b.r(28, Y - 23, 3, 1, GOLDR[4]); }
  if (T >= 1) { b.lamp(16, Y + 29, lit); b.lamp(28, Y + 29, lit); }
};
BLD.coreto = (b, o) => {
  const Y = o.Y0, lv = o.lv, lit = o.lit;
  b.ell(22, Y + 25, 17, 6, WHITE[2]); b.rf(5, Y + 21, 34, 4, (px, py, i, j) => (i % 4 === 0 ? WHITE[2] : PINK[2]));
  b.ell(22, Y + 21, 17, 6, WHITE[4]);
  b.ellFn(22, Y + 21, 15, 5, (x, y) => (y % 2 ? WHITE[3] : WHITE[4]));
  b.rf(17, Y + 26, 10, 2, (px, py, i, j) => (j === 0 ? STONE[5] : STONE[3])); b.rf(16, Y + 28, 12, 2, (px, py, i, j) => (j === 0 ? STONE[4] : STONE[2]));
  for (const x of [7, 14, 29, 36]) { b.r(x, Y - 6, 2, 27, WHITE[5]); b.r(x + 1, Y - 6, 1, 27, WHITE[3]); }
  if (lv >= 2) for (const x of [7, 36]) for (let y = Y - 4; y < Y + 20; y += 3) { b.p(x + (y % 2), y, GREEN[4]); b.p(x + 1 - (y % 2), y + 1, GREEN[3]); if (y % 6 === 0) b.p(x, y + 1, PINK[4]); }
  b.cone(2, Y - 26, 40, 21, PINK, { snow: o.snow, scallop: true });
  b.r(2, Y - 5, 40, 1, WHITE[5]);
  for (let x = 3; x < 42; x += 3) { b.p(x, Y - 4 + (x % 2), lit ? '#fff2a0' : GOLDR[4]); if (lit && x % 6 === 0) b.meta.lights.push([x, Y - 3, 8]); }
  const hy = Y - 32; b.r(20, hy, 2, 4, RED[3]); b.r(23, hy, 2, 4, RED[3]); b.r(19, hy + 1, 7, 2, RED[3]); b.r(20, hy + 3, 5, 1, RED[3]); b.p(21, hy + 4, RED[3]); b.p(22, hy + 4, RED[3]); b.p(23, hy + 4, RED[3]); b.p(22, hy + 5, RED[2]); b.p(20, hy + 1, PINK[5]);
  if (lv >= 3) { b.flowers(2, Y + 26, 8, ['#ff8fb1', '#ffffff']); b.flowers(34, Y + 26, 8, ['#ff8fb1', '#ffffff']); }
  if (lv >= 4) { b.lamp(3, Y + 25, lit); b.lamp(41, Y + 25, lit); }
};
BLD.estatua = (b, o) => {
  const T = o.tier, Y = o.Y0, S2 = T >= 3 ? GOLDR : STONE;
  b.stone(8, Y + 23, 28, 7); b.stone(11, Y + 19, 22, 4);
  b.rf(15, Y + 6, 14, 13, (px, py, i, j) => (i === 0 ? STONE[5] : i === 13 ? STONE[2] : j === 0 ? STONE[5] : STONE[4]));
  b.r(19, Y + 11, 6, 3, GOLDR[3]); b.r(19, Y + 11, 6, 1, GOLDR[4]);
  const col = (x, y, w, h) => b.rf(x, y, w, h, (px, py, i) => S2[i === 0 ? 5 : i >= w - 1 ? 2 : i >= w - 2 ? 3 : 4]);
  col(19, Y - 2, 2, 8); col(23, Y - 2, 2, 8);
  b.polyFn([[18, Y - 12], [26, Y - 12], [28, Y - 1], [16, Y - 1]], (px) => S2[px < 19 ? 5 : px > 25 ? 2 : px > 23 ? 3 : 4]);
  b.ell(22, Y - 15, 3.2, 3.2, S2[4]); b.p(21, Y - 17, S2[5]); b.p(20, Y - 16, S2[5]); b.p(24, Y - 14, S2[2]);
  b.line(25, Y - 11, 28, Y - 20, S2[3]); b.line(26, Y - 11, 29, Y - 20, S2[4]);
  b.line(18, Y - 10, 16, Y - 3, S2[4]);
  b.r(27, Y - 25, 4, 4, GOLDR[4]); b.p(28, Y - 26, GOLDR[5]); b.p(26, Y - 24, GOLDR[5]); b.p(31, Y - 23, GOLDR[3]); b.p(29, Y - 21, GOLDR[3]);
  b.bush(5, Y + 27, 4, 3.5); b.bush(39, Y + 27, 4, 3.5);
  b.flowers(14, Y + 30, 16, ['#ff9ab8', '#ffd84a', '#ffffff']);
};
BLD.apiario = (b, o) => {
  const T = o.tier, Y = o.Y0, n = 1 + Math.min(T, 1);
  b.ellFn(14, Y + 13, 9, 3, (px, py) => (bay(px, py) < 0.4 ? GREEN[3] : GREEN[4]));
  for (let i = 0; i < n; i++) {
    const x = n === 1 ? 10 : 6 + i * 9, y = Y + 13 - i;
    b.r(x + 1, y - 1, 1, 2, WOOD[2]); b.r(x + 6, y - 1, 1, 2, WOOD[2]);
    for (let k = 0; k < 4; k++) b.rf(x, y - 4 - k * 3, 8, 3, (px, py, ii, j) => (j === 2 ? GOLDR[2] : ii === 0 ? GOLDR[5] : ii === 7 ? GOLDR[2] : GOLDR[k % 2 ? 3 : 4]));
    b.r(x - 1, y - 17, 10, 2, T >= 3 ? GOLDR[4] : WOOD[3]); b.r(x - 1, y - 17, 10, 1, T >= 3 ? GOLDR[5] : WOOD[4]);
    b.r(x + 3, y - 6, 2, 1, OUTC);
  }
  b.p(4, Y + 14, PINK[4]); b.p(23, Y + 13, '#ffd84a'); b.p(5, Y + 15, GREEN[3]); b.p(22, Y + 14, GREEN[3]);
  b.meta.bees = [14, Y - 2];
};
BLD.lago = (b, o) => {
  const T = o.tier, Y = o.Y0, ice = o.snow;
  b.ellFn(30, Y + 17, 23, 13, (px, py) => (py > Y + 20 ? DIRT[2] : DIRT[3]));
  b.ellFn(30, Y + 16, 21, 11, (px, py) => {
    const d = Math.hypot((px - 30) / 21, (py - Y - 16) / 11);
    if (ice) return d > 0.85 ? SNOWP[3] : bay(px, py) < 0.08 ? WHITE[5] : SNOWP[4];
    return d > 0.86 ? WATER[2] : d > 0.6 ? WATER[3] : (bay(px, py) < 0.06 ? WATER[5] : WATER[4]);
  });
  if (!ice) for (const [x, y] of [[14, Y + 18], [19, Y + 22], [44, Y + 11]]) { b.ell(x, y, 2.5, 1.5, GREEN[4]); b.p(x, y - 1, PINK[4]); }
  for (let i = 0; i < 6; i++) { const x = 8 + i * 2, h = 5 + (i % 3) * 2; b.r(x, Y + 28 - h, 1, h, GREEN[2]); if (i % 2) b.r(x, Y + 27 - h, 1, 3, WOOD[2]); }
  // píer
  b.rf(36, Y + 18, 14, 9, (px, py, i, j) => (j % 3 === 2 ? WOOD[2] : i === 0 ? WOOD[5] : WOOD[4]));
  b.r(37, Y + 27, 1, 4, WOOD[1]); b.r(48, Y + 27, 1, 4, WOOD[1]);
  b.line(40, Y + 19, 32, Y + 8, WOOD[3]); b.line(32, Y + 8, 31, Y + 16, WHITE[4]); b.p(31, Y + 16, RED[4]);
  if (T >= 1) b.barrel(44, Y + 22);
  if (T >= 2) { b.r(16, Y + 11, 10, 2, WOOD[3]); b.r(17, Y + 13, 8, 1, WOOD[2]); }
  if (T >= 3) b.lamp(50, Y + 27, o.lit);
};
BLD.padaria = (b, o) => {
  const T = o.tier, Y = o.Y0, lit = o.lit;
  const R = T >= 3 ? BLUE : rampOf('#c0703a');
  b.plaster(8, Y + 13, 28, 17, { braces: T === 1, R: T >= 2 ? WHITE : PLAST });
  if (T >= 1) b.stone(8, Y + 27, 28, 3);
  b.door(11, Y + 19, 6, 10, rampOf('#8a4a26'));
  b.win(27, Y + 16, { lit, shut: T >= 2 ? GREEN : undefined, box: T >= 2 ? 1 : 0 });
  b.roof(5, Y - 5, 34, 19, R, { ins: 4, snow: o.snow, gold: T >= 3 });
  b.chim(12, Y - 10, 4, 9);
  // forno de barro
  b.ellFn(33, Y + 30, 7, 7, (px, py) => (py < Y + 26 && px < 33 ? '#d0845a' : py > Y + 28 ? '#7a3a22' : '#a5552f'));
  b.rf(31, Y + 26, 5, 4, () => '#2a1a10'); b.meta.glow = [32, Y + 27, 3, 3];
  // placa
  b.r(20, Y + 14, 6, 4, PLAST[5]); b.r(21, Y + 15, 4, 2, THATCH[3]); b.p(22, Y + 15, THATCH[5]);
  b.sack(2, Y + 31);
  if (T >= 1) { for (let i = 0; i < 3; i++) { b.r(19 + i * 3, Y + 31, 2, 1, THATCH[3]); b.p(19 + i * 3, Y + 30, THATCH[4]); } }
};
BLD.taverna = (b, o) => {
  const T = o.tier, Y = o.Y0;
  const R = T >= 3 ? BLUE : T >= 1 ? rampOf('#7a4a2a') : THATCH;
  if (T >= 2) b.stone(8, Y + 20, 44, 10);
  (T >= 1 ? b.plaster.bind(b) : b.plank.bind(b))(8, Y + 10, 44, T >= 2 ? 10 : 20, T >= 1 ? { braces: true } : undefined);
  b.door(27, Y + 18, 7, 11, rampOf('#6b3a1e'), { lit: o.lit });
  for (const x of [12, 19, 40, 46]) b.win(x, Y + 13, { w: 4, h: 4, lit: o.lit || x % 2 === 0 });
  b.roof(5, Y - 7, 50, 18, R, { ins: 5, thatch: T === 0, snow: o.snow, gold: T >= 3 });
  b.chim(44, Y - 13, 4, 9);
  // placa com caneca
  b.r(35, Y + 12, 6, 1, WOOD[1]); b.r(37, Y + 13, 5, 5, WOOD[3]); b.r(38, Y + 14, 2, 3, GOLDR[4]); b.p(38, Y + 14, WHITE[5]); b.p(40, Y + 15, GOLDR[3]);
  b.barrel(2, Y + 31); b.barrel(8, Y + 32);
  b.r(44, Y + 28, 9, 2, WOOD[4]); b.r(45, Y + 30, 1, 2, WOOD[2]); b.r(51, Y + 30, 1, 2, WOOD[2]); b.p(46, Y + 27, GOLDR[4]); b.p(50, Y + 27, GOLDR[4]);
  if (T >= 3) b.lamp(55, Y + 31, o.lit);
};
BLD.capela = (b, o) => {
  const T = o.tier, Y = o.Y0, lit = o.lit;
  const R = T >= 3 ? BLUE : T >= 1 ? RED : WOOD, W2 = T >= 1 ? STONE : PLAST;
  if (T >= 1) b.stone(11, Y + 10, 22, 20); else b.plaster(11, Y + 10, 22, 20, { timber: false });
  b.polyFn([[22, Y - 2], [35, Y + 11], [9, Y + 11]], (px) => R[px < 22 ? 4 : 2]);
  for (let x = 9; x <= 35; x++) b.p(x, Y + 11, R[1]);
  if (T >= 1) b.stone(17, Y - 24, 10, 24, STONE, 4); else b.plaster(17, Y - 24, 10, 24, { timber: false });
  b.r(19, Y - 21, 6, 6, '#20162a'); b.r(21, Y - 19, 2, 3, T >= 2 ? GOLDR[4] : GOLDR[3]); b.p(21, Y - 20, GOLDR[5]);
  b.cone(15, Y - 38, 14, 14, R, { snow: o.snow, gold: T >= 3 });
  b.r(21, Y - 44, 2, 6, T >= 3 ? GOLDR[4] : WHITE[4]); b.r(19, Y - 42, 6, 2, T >= 3 ? GOLDR[4] : WHITE[4]);
  b.r(19, Y + 19, 6, 11, WOOD[1]); b.r(20, Y + 18, 4, 1, WOOD[1]); b.rf(20, Y + 19, 4, 11, (px, py, i) => (i === 1 ? WOOD[2] : WOOD[3]));
  b.r(19, Y + 30, 6, 1, STONE[4]);
  b.rf(20, Y + 12, 4, 4, (px, py, i, j) => ((i + j) % 2 ? PINK[4] : lit ? '#ffe08a' : BLUE[4]));
  for (const x of [13, 29]) b.rf(x, Y + 16, 3, 7, (px, py, i, j) => (j === 0 && i !== 1 ? W2[3] : lit ? '#ffc65a' : j % 3 === 1 ? '#ffd84a' : BLUE[3]));
  if (lit) b.meta.lights.push([22, Y + 14, 12]);
  if (T >= 2) { b.bush(6, Y + 28, 4, 3.5); b.bush(38, Y + 28, 4, 3.5); }
  if (T >= 1) b.flowers(10, Y + 31, 8, ['#ffffff', '#ff9ab8']);
};
BLD.escola = (b, o) => {
  const T = o.tier, Y = o.Y0, lit = o.lit;
  const R = T >= 3 ? BLUE : rampOf('#4a6a52');
  if (T >= 2) b.plaster(7, Y + 12, 30, 18, { timber: false, R: WHITE }); else b.plank(7, Y + 12, 30, 18, rampOf('#d98a5a'));
  b.door(19, Y + 19, 6, 10, rampOf('#3d5a8a'));
  b.win(10, Y + 16, { lit }); b.win(29, Y + 16, { lit });
  b.roof(4, Y - 5, 36, 18, R, { ins: 4, snow: o.snow, gold: T >= 3 });
  b.r(18, Y - 13, 8, 8, PLAST[5]); b.r(19, Y - 12, 6, 6, '#20162a'); b.r(21, Y - 10, 2, 2, GOLDR[4]);
  b.roof(16, Y - 18, 12, 6, R, { ins: 2, snow: o.snow });
  b.r(17, Y + 11, 10, 5, GREEN[1]); b.r(18, Y + 12, 2, 1, WHITE[5]); b.r(21, Y + 12, 2, 1, WHITE[5]); b.r(24, Y + 12, 2, 1, WHITE[5]); b.r(18, Y + 14, 6, 1, WHITE[3]);
  for (let i = 0; i < 3; i++) b.r(1 + i, Y + 31 - i * 2, 6, 2, [RED[3], BLUE[4], GOLDR[3]][i]);
  if (T >= 1) { b.line(38, Y + 31, 40, Y + 19, WOOD[3]); b.line(44, Y + 31, 42, Y + 19, WOOD[3]); b.r(40, Y + 19, 3, 1, WOOD[3]); b.r(40, Y + 26, 3, 1, RED[3]); }
  if (T >= 2) b.flag(9, Y + 1, '#3d8fd6');
};
function bldSprite(type, tier, lv, lit, snow, extra, part = '', cu = null) {
  const key = `B:${type}${part}:${tier}:${lit ? 1 : 0}:${snow ? 1 : 0}:${extra}:${seasonOf()}:${cu ? custKey(cu) : ''}`;
  return spr(key, () => {
    const D = BUILDINGS[type], bw = D.w * PT, bh = D.h * PT, up = UPH[type] || 20;
    const b = new Buf(bw + 12, bh + up + 8);
    const o = { X0: 6, Y0: up, X1: 6 + bw, Y1: up + bh, bw, bh, tier, lit, snow, lv, extra };
    (BLD[type + part] || BLD.casa)(b, o);
    if (cu) recolorBuf(b, cu.cr, cu.cw);
    if (cu && cu.fl) { const m = b.meta, f = b.flipped(); flipMeta(m, b.w); f.meta = m; return finishBld(f, type, part, bw, bh, up); }
    return finishBld(b, type, part, bw, bh, up);
  });
}
function finishBld(b, type, part, bw, bh, up) {
  if (!(typeof DECOS !== 'undefined' && DECOS[type] && (DECOS[type].link && DECOS[type].flat || DECOS[type].paint))) b.outline(); // pedaços que se emendam ficam sem contorno
  if (!FLATP[type] && !part && !isDeco(type)) b.under(6 + bw / 2 + 4, up + bh - 1, bw * 0.56, 4);
  return { b, ax: 6, ay: up };
}
// canteiro de obras (base) por tamanho
function siteSprite(w, h) {
  return spr(`site:${w}x${h}`, () => {
    const bw = w * PT, bh = h * PT, b = new Buf(bw + 12, bh + 12);
    b.rf(7, 7, bw - 2, bh - 2, (px, py, i, j) => (i === 0 || j === 0 || i === bw - 3 || j === bh - 3 ? DIRT[2] : bay(px, py) < 0.25 ? DIRT[2] : hh(px, py, 4) < 0.05 ? DIRT[4] : DIRT[3]));
    const corners = [[8, 8], [bw + 2, 8], [8, bh + 2], [bw + 2, bh + 2]];
    b.line(9, 6, bw + 3, 6, PLAST[5]); b.line(9, bh, bw + 3, bh, PLAST[5]); b.line(9, 6, 9, bh, PLAST[5]); b.line(bw + 3, 6, bw + 3, bh, PLAST[5]);
    for (const [x, y] of corners) { b.r(x, y - 6, 2, 6, WOOD[3]); b.r(x, y - 7, 2, 1, '#ff8a3c'); }
    b.rf(1, bh + 4, 10, 4, (px, py, i, j) => (j % 2 ? WOOD[3] : WOOD[5]));
    for (const [x, y] of [[bw + 4, bh + 6], [bw + 7, bh + 7], [bw + 5, bh + 3]]) { b.r(x, y, 3, 2, STONE[4]); b.p(x, y, STONE[5]); b.p(x + 2, y + 1, STONE[2]); }
    b.outline();
    return { b, ax: 6, ay: 6 };
  });
}

// ======================================================
// PESSOAS E BICHOS
// ======================================================
function villSprite(skin, hair, shirt, pants, girl, hat, frame, dir) {
  return spr(`V:${skin}${hair}${shirt}${pants}${girl ? 1 : 0}${hat}:${frame}:${dir}`, () => {
    let b = new Buf(12, 20);
    const S = rampOf(skin), H = rampOf(hair), T = rampOf(shirt), P = rampOf(pants), lf = [0, 1, 0, -1][frame], arm = [0, 1, 0, -1][frame];
    const y0 = 2;
    // pernas
    if (!girl) {
      b.r(4 - lf, y0 + 13, 2, 3, P[2]); b.r(6 + lf, y0 + 13, 2, 3, P[3]);
      b.r(4 - lf, y0 + 15, 2, 1, WOOD[1]); b.r(6 + lf, y0 + 15, 3, 1, WOOD[1]);
    } else {
      b.r(4 - lf, y0 + 14, 1, 2, S[2]); b.r(7 + lf, y0 + 14, 1, 2, S[3]);
      b.p(4 - lf, y0 + 15, WOOD[1]); b.r(7 + lf, y0 + 15, 2, 1, WOOD[1]);
    }
    // braço de trás
    b.r(2 - (arm > 0 ? 0 : 1) * 0, y0 + 8, 1, 3, T[1]); b.p(2, y0 + 11 - (arm < 0 ? 1 : 0), S[2]);
    // corpo
    b.rf(3, y0 + 7, 6, 5, (px, py, i, j) => (i === 0 ? T[4] : i === 5 ? T[2] : j === 4 ? T[2] : T[3]));
    if (!girl) b.r(3, y0 + 12, 6, 1, P[1]);
    else b.polyFn([[3, y0 + 11], [9, y0 + 11], [10, y0 + 15], [2, y0 + 15]], (px) => (px <= 3 ? T[4] : px >= 8 ? T[1] : T[2]));
    b.p(6, y0 + 7, T[5]); b.p(7, y0 + 7, T[4]);
    // braço da frente balançando
    const ax = 8 + (arm > 0 ? 1 : 0);
    b.r(ax, y0 + 8, 1, 3, T[3]); b.p(ax + (arm > 0 ? 0 : 0), y0 + 11 - (arm < 0 ? 1 : 0), S[3]);
    // cabeça
    b.rf(4, y0 + 1, 5, 6, (px, py, i, j) => (j === 5 ? S[2] : i === 4 ? S[3] : j === 0 ? S[4] : S[3]));
    b.p(6, y0 + 2, S[5]);
    b.r(3, y0, 6, 2, H[3]); b.r(4, y0 - 1, 4, 1, H[3]); b.r(4, y0 - 1, 2, 1, H[4]); b.r(3, y0 + 2, 1, 3, H[2]); b.p(4, y0 + 2, H[2]);
    b.p(8, y0 + 1, H[3]);
    if (girl) { b.r(2, y0 + 1, 2, 7, H[2]); b.p(3, y0 + 1, H[3]); b.r(5, y0 + 1, 3, 1, H[3]); b.p(2, y0 + 8, H[1]); }
    b.p(7, y0 + 3, OUTC); b.p(7, y0 + 4, OUTC); b.p(8, y0 + 5, PINK[4]);
    // chapéus
    if (hat === 'palha') { b.r(1, y0, 10, 1, THATCH[4]); b.r(3, y0 - 2, 6, 2, THATCH[3]); b.r(3, y0 - 1, 6, 1, RED[3]); b.p(1, y0, THATCH[5]); }
    else if (hat === 'capacete') { b.r(3, y0 - 2, 6, 3, GOLDR[4]); b.r(4, y0 - 2, 2, 1, GOLDR[5]); b.r(2, y0, 8, 1, GOLDR[3]); }
    else if (hat === 'bone') { b.r(3, y0 - 2, 6, 2, RED[3]); b.r(4, y0 - 2, 2, 1, RED[4]); b.r(8, y0, 3, 1, RED[2]); b.p(6, y0 - 2, WHITE[5]); }
    else if (hat === 'cartola') { b.r(3, 0, 6, 2, '#2c2c38'); b.r(3, 1, 6, 1, RED[3]); b.r(2, y0, 8, 1, '#1a1a22'); }
    else if (hat === 'flores') { [PINK[4], GOLDR[4], WHITE[5], '#b28cff', PINK[4], GREEN[4]].forEach((c, i) => b.p(3 + i, y0 - (i === 0 || i === 5 ? 0 : 1), c)); }
    else if (hat === 'gorro') { b.r(3, y0 - 2, 6, 2, BLUE[3]); b.r(3, y0 - 1, 6, 1, RED[3]); b.r(3, y0, 6, 1, WHITE[5]); b.p(6, 0, WHITE[5]); }
    else if (hat === 'laco') { b.r(2, y0, 2, 2, PINK[4]); b.p(4, y0, PINK[3]); b.r(5, y0 - 1, 1, 1, PINK[4]); }
    else if (hat === 'coroa') { b.r(3, y0 - 1, 6, 2, GOLDR[4]); b.p(3, y0 - 2, GOLDR[5]); b.p(6, y0 - 2, GOLDR[5]); b.p(8, y0 - 2, GOLDR[5]); b.p(5, y0, RED[4]); }
    else if (hat === 'pirata') { b.r(2, y0 - 1, 8, 2, '#22222c'); b.r(4, y0 - 2, 4, 1, '#22222c'); b.p(6, y0 - 1, WHITE[5]); }
    else if (hat === 'chef') { b.r(3, 0, 6, 3, WHITE[5]); b.r(3, y0, 6, 1, WHITE[4]); b.p(4, 0, WHITE[4]); }
    else if (hat === 'abobora') { b.r(3, y0 - 2, 6, 3, '#e0802a'); b.p(5, y0 - 2, '#f39a2a'); b.p(7, y0 - 1, '#f39a2a'); b.p(6, 0, GREEN[3]); }
    else if (hat === 'cowboy') { b.r(1, y0, 10, 1, WOOD[2]); b.r(3, y0 - 2, 6, 2, WOOD[3]); b.r(3, y0 - 1, 6, 1, WOOD[1]); }
    else if (hat === 'festa') { b.poly([[3, y0], [9, y0], [6, y0 - 4]], '#b28cff'); b.p(6, 0, GOLDR[4]); b.p(5, y0 - 1, GOLDR[4]); }
    else if (hat && hat[0] === '#') { const HR = rampOf(hat); b.r(1, y0, 10, 1, HR[2]); b.poly([[3, y0], [9, y0], [6 + 1, y0 - 6]], HR[3]); b.p(5, y0 - 2, HR[4]); b.p(6, y0 - 4, HR[4]); }
    if (dir < 0) { const m = b.meta; b = b.flipped(); b.meta = m; }
    b.outline();
    b.under(6, 18, 4.5, 1.6, 0.3);
    return { b, ax: 6, ay: 18 };
  });
}
const CARRY_PIX = {
  madeira: [[-3, 0, 6, 2, WOOD[3]], [-3, 0, 6, 1, WOOD[4]], [2, 0, 1, 2, '#e8c890']],
  comida: [[-2, 0, 4, 3, WOOD[3]], [-2, 0, 4, 1, WOOD[4]], [-1, -1, 1, 1, '#e8463c'], [0, -1, 1, 1, '#b02a3a'], [1, -1, 1, 1, '#e8463c']],
  pedra: [[-2, -1, 3, 3, STONE[3]], [-2, -1, 2, 1, STONE[5]]],
  ferro: [[-2, 0, 4, 2, SLATE[3]], [-2, 0, 4, 1, SLATE[5]]],
  ouro: [[-1, 0, 3, 2, GOLDR[3]], [-1, 0, 2, 1, GOLDR[5]]],
};
function drawToolP(g, X, Y, dir, kind, f) {
  const P = (x, y, c) => pr(g, X + (dir > 0 ? x : -x - 1), Y + y, 1, 1, c);
  const H = WOOD[3];
  if (kind === 'axe' || kind === 'pick' || kind === 'hammer') {
    const head = kind === 'axe' ? STONE[5] : kind === 'hammer' ? STONE[2] : STONE[4];
    if (f === 0) { for (let i = 0; i < 6; i++) P(4, -9 - i, H); P(5, -15, head); P(5, -14, head); P(3, -15, head); if (kind !== 'hammer') { P(6, -14, head); P(2, -14, kind === 'pick' ? head : H); } }
    else { for (let i = 0; i < 6; i++) P(4 + i, -9 + (i > 3 ? 1 : 0), H); P(10, -11, head); P(10, -10, head); P(9, -11, head); if (kind !== 'hammer') { P(10, -9, head); P(10, -12, head); } }
  } else if (kind === 'basket') {
    for (let i = 0; i < 4; i++) P(5 + i, -6, WOOD[4]); for (let i = 0; i < 4; i++) P(5 + i, -5, WOOD[2]);
    P(6, -7, '#e8463c'); P(7, -7, '#b02a3a');
  }
}
function drawVillagerP(g, v, t, extra = {}) {
  const X = Math.round(v.x * PT), Y = Math.round(v.y * PT), dir = v.dir < 0 ? -1 : 1;
  const frame = v.moving ? Math.floor(v.phase / (Math.PI / 2)) & 3 : 0;
  const shirt = v.shirt || (v.site ? '#e8862a' : v.job ? JOBS[v.job].color : '#d8d0bc');
  const hat = v.site ? (v.hatC || 'capacete') : v.hatT || v.hatC || (!v.job ? 'palha' : '');
  const pants = v.site ? '#6a4a2e' : v.job === 'comida' ? '#5a6a2e' : '#3e4a6a';
  const bob = v.moving ? (frame & 1) : (v.act ? Math.floor(t * 6 + (v.i || 0)) & 1 : 0);
  const s = villSprite(v.skin, v.hair, shirt, pants, !!v.girl, hat, frame, dir);
  g.drawImage(s.c, X - s.ax, Y - s.ay - bob);
  if (extra.prop) extra.prop(X, Y - bob, dir);
  if (v.act === 'gather' || v.act === 'build') {
    const kind = v.act === 'build' ? 'hammer' : v.job === 'madeira' ? 'axe' : v.job === 'comida' ? 'basket' : 'pick';
    drawToolP(g, X - 6 * dir + (dir > 0 ? 0 : 0), Y - bob, dir, kind, Math.floor(t * 5 + (v.i || 0)) & 1);
  }
  if (v.carry >= 1 && v.act !== 'gather') {
    const L = CARRY_PIX[v.carryT]; if (L) for (const [x, y, w, h, c] of L) pr(g, X + x, Y - 21 - bob + y, w, h, c);
  }
}
function animalSprite(kind, frame, dir) {
  return spr(`A:${kind}:${frame}:${dir}`, () => {
    let b = new Buf(16, 13);
    const lf = frame ? 1 : 0;
    if (kind === 'galinha') {
      b.ell(7, 8, 3.5, 2.6, WHITE[4]); b.r(5, 9, 5, 1, WHITE[3]); b.r(4, 6, 2, 2, WHITE[5]);
      b.r(9, 4 + lf, 3, 3, WHITE[5]); b.p(10, 3 + lf, '#e8463c'); b.p(11, 3 + lf, '#e8463c'); b.p(12, 5 + lf, '#f2a93b'); b.p(11, 5 + lf, OUTC); b.p(11, 7 + lf, '#e8463c');
      b.p(6, 11, '#f2a93b'); b.p(8, 11, '#f2a93b');
      b.under(7, 11.5, 3.5, 1.2);
    } else if (kind === 'ovelha') {
      b.r(4 - lf, 9, 1, 3, STONE[1]); b.r(10 + lf, 9, 1, 3, STONE[1]); b.r(6 + lf, 9, 1, 3, STONE[1]); b.r(8 - lf, 9, 1, 3, STONE[1]);
      b.blob(7, 6, 5.5, 3.8, WHITE, 0.6);
      for (const [x, y] of [[4, 4], [7, 3], [10, 4], [5, 7], [9, 7]]) b.p(x, y, WHITE[5]);
      b.r(12, 4, 3, 4, STONE[1]); b.p(13, 5, WHITE[5]); b.p(12, 4, STONE[2]); b.p(11, 4, STONE[2]);
      b.under(8, 12, 5, 1.3);
    } else {
      b.r(3 - lf, 8, 2, 4, WHITE[3]); b.r(10 + lf, 8, 2, 4, WHITE[3]); b.r(3 - lf, 11, 2, 1, STONE[0]); b.r(10 + lf, 11, 2, 1, STONE[0]);
      b.rf(2, 3, 11, 6, (px, py, i, j) => (j === 0 ? WHITE[5] : j === 5 ? WHITE[3] : WHITE[4]));
      b.r(4, 4, 3, 3, STONE[1]); b.r(9, 3, 2, 2, STONE[1]); b.p(5, 4, STONE[2]);
      b.r(12, 2, 3, 5, WHITE[5]); b.r(13, 5, 3, 2, '#f2b8b8'); b.p(14, 3, OUTC); b.p(12, 1, PLAST[4]); b.p(14, 1, PLAST[4]);
      b.p(1, 4, STONE[1]); b.p(1, 5, STONE[1]);
      b.under(8, 12, 6.5, 1.3);
    }
    if (dir < 0) b = b.flipped();
    b.outline();
    return { b, ax: 8, ay: 12 };
  });
}
function dogSprite(frame, dir, wag) {
  return spr(`D:${frame}:${dir}:${wag}`, () => {
    let b = new Buf(16, 12); const R = rampOf('#c98a45'), lf = frame ? 1 : 0;
    b.r(4 - lf, 8, 1, 3, R[2]); b.r(10 + lf, 8, 1, 3, R[3]); b.r(6 + lf, 8, 1, 3, R[2]); b.r(9 - lf, 8, 1, 3, R[3]);
    b.rf(3, 5, 9, 4, (px, py, i, j) => (j === 0 ? R[4] : j === 3 ? R[2] : R[3]));
    b.r(9, 7, 3, 2, PLAST[5]);
    b.rf(10, 2, 5, 4, (px, py, i, j) => (j === 0 ? R[4] : R[3])); b.r(14, 4, 2, 2, R[3]); b.p(15, 4, OUTC); b.p(13, 3, OUTC);
    b.r(10, 1, 2, 3, R[1]); b.p(10, 4, R[1]);
    b.line(3, 6, 1, wag ? 2 : 4, R[3]);
    b.p(12, 6, '#e8463c');
    if (dir < 0) b = b.flipped();
    b.outline(); b.under(8, 11, 5.5, 1.3);
    return { b, ax: 8, ay: 11 };
  });
}
function catSprite(color, frame, dir, nap) {
  return spr(`K:${color}:${frame}:${dir}:${nap ? 1 : 0}`, () => {
    let b = new Buf(14, 10); const R = rampOf(color);
    if (nap) {
      b.blob(7, 6, 4.5, 2.8, R, 0.3); b.r(9, 3, 3, 3, R[3]); b.p(9, 2, R[3]); b.p(11, 2, R[3]); b.p(10, 4, R[1]); b.p(11, 4, R[1]);
      b.line(3, 7, 2, 5, R[2]); b.p(3, 4, R[3]);
    } else {
      const lf = frame ? 1 : 0;
      b.r(3 - lf, 7, 1, 2, R[2]); b.r(8 + lf, 7, 1, 2, R[2]); b.r(5 + lf, 7, 1, 2, R[3]);
      b.rf(3, 4, 7, 3, (px, py, i, j) => (j === 0 ? R[4] : j === 2 ? R[2] : R[3]));
      b.rf(9, 1, 4, 4, (px, py, i, j) => (j === 0 ? R[4] : R[3])); b.p(9, 0, R[3]); b.p(12, 0, R[3]); b.p(12, 2, OUTC); b.p(13, 3, PINK[4]);
      b.line(3, 4, 1, frame ? 0 : 1, R[3]);
    }
    if (dir < 0) b = b.flipped();
    b.outline(); b.under(7, 9, 4.5, 1);
    return { b, ax: 7, ay: 9 };
  });
}
function drawVisitorP(g, v, t) {
  const V = VISITORS[v.kind], X = Math.round(v.x * PT), Y = Math.round(v.y * PT);
  if (v.kind === 'gato') { const s = catSprite(v.color || '#f2a65a', v.moving ? Math.floor(t * 8) & 1 : 0, v.dir < 0 ? -1 : 1, false); blit(g, s, X, Y); }
  else if (v.kind === 'fada') {
    const fy = Y - 8 + Math.round(Math.sin(t * 3 + v.id) * 2), flap = Math.floor(t * 12) & 1;
    for (const [r, a] of [[9, 0.1], [6, 0.14], [3, 0.2]]) pell(g, X, fy - 2, r, r, `rgba(255, 220, 250, ${a})`);
    const s = spr(`fada:${flap}`, () => {
      const b = new Buf(13, 12);
      if (flap) { b.r(1, 1, 3, 4, '#c8f0ff'); b.r(9, 1, 3, 4, '#c8f0ff'); b.p(2, 2, '#ffffff'); b.p(10, 2, '#ffffff'); }
      else { b.r(0, 3, 4, 3, '#c8f0ff'); b.r(9, 3, 4, 3, '#c8f0ff'); }
      b.r(5, 6, 3, 4, PINK[4]); b.r(4, 9, 5, 1, PINK[3]); b.r(5, 2, 3, 3, '#ffdbac'); b.r(5, 1, 3, 1, GOLDR[4]); b.p(4, 2, GOLDR[4]); b.p(7, 3, OUTC);
      b.outline(); return { b, ax: 6, ay: 10 };
    });
    pell(g, X, Y, 3, 1, 'rgba(20,12,36,.2)');
    blit(g, s, X, fy);
    if (Math.sin(t * 6) > 0.3) { pr(g, X + 5, fy - 9, 1, 3, '#fff8c0'); pr(g, X + 4, fy - 8, 3, 1, '#fff8c0'); }
  } else {
    const vv = { ...v, i: v.id, act: null, carry: 0, skin: '#e0ac69', hair: '#3b2314', girl: v.kind === 'bardo' ? false : v.id % 2 === 0, shirt: V.shirt, hatC: V.hat };
    drawVillagerP(g, vv, t, {
      prop: (x, y, d) => {
        const P = (dx, dy, w, h, c) => pr(g, d > 0 ? x + dx : x - dx - w, y + dy, w, h, c);
        if (v.kind === 'mercador') { P(-6, -14, 4, 7, WOOD[3]); P(-6, -14, 4, 1, WOOD[5]); P(-6, -11, 4, 1, WOOD[1]); }
        if (v.kind === 'bardo') { P(2, -9, 3, 3, WOOD[4]); P(3, -8, 1, 1, WOOD[1]); P(5, -11, 3, 1, WOOD[2]); }
        if (v.kind === 'viajante') { P(4, -15, 1, 15, WOOD[3]); P(4, -16, 1, 1, WOOD[5]); P(-5, -12, 3, 3, RED[2]); }
      },
    });
  }
}
function drawChestP(g, c, t) {
  const X = Math.round(c.x * PT), Y = Math.round(c.y * PT);
  const s = spr('chest', () => {
    const b = new Buf(16, 13);
    b.rf(2, 5, 12, 6, (px, py, i, j) => (j === 0 ? WOOD[2] : i === 0 ? WOOD[4] : i === 11 ? WOOD[2] : WOOD[3]));
    b.rf(2, 1, 12, 4, (px, py, i, j) => (j === 0 ? ((i === 0 || i === 11) ? 0 : WOOD[5]) : i === 0 ? WOOD[4] : WOOD[4]));
    b.r(2, 4, 12, 1, GOLDR[3]); b.r(4, 1, 1, 10, GOLDR[3]); b.r(11, 1, 1, 10, GOLDR[3]); b.p(4, 1, GOLDR[5]); b.p(11, 1, GOLDR[5]);
    b.r(7, 4, 2, 3, GOLDR[4]); b.p(7, 6, OUTC);
    b.outline(); b.under(8, 11, 7, 1.5);
    return { b, ax: 8, ay: 11 };
  });
  blit(g, s, X, Y - (Math.floor(t * 2) & 1));
  for (let i = 0; i < 3; i++) {
    const a = t * 2 + i * 2.1, sx = X + Math.round(Math.cos(a) * 9), sy = Y - 8 + Math.round(Math.sin(a * 1.3) * 5), on = Math.sin(t * 5 + i) > 0;
    if (on) { pr(g, sx, sy - 1, 1, 3, '#fff8c0'); pr(g, sx - 1, sy, 3, 1, '#fff8c0'); } else pr(g, sx, sy, 1, 1, '#fff8c0');
  }
}
function drawXmasP(g, x, y, t, lightsP) {
  const X = Math.round(x * PT), Y = Math.round(y * PT);
  const s = spr('xmas', () => {
    const b = new Buf(30, 36), cx = 15;
    b.r(13, 30, 4, 4, WOOD[3]); b.r(13, 30, 1, 4, WOOD[4]);
    for (let i = 0; i < 3; i++) {
      const w = 12 - i * 3, yb = 31 - i * 8;
      b.polyFn([[cx, yb - 11], [cx + w, yb], [cx - w, yb]], (px, py) => PINE[(px + 0.5 - cx) < -2 ? 4 : (px - cx) > 3 ? 2 : 3]);
    }
    b.r(20, 30, 6, 5, '#e8463c'); b.r(22, 30, 1, 5, GOLDR[4]); b.r(20, 32, 6, 1, GOLDR[4]); b.r(3, 31, 6, 4, BLUE[3]); b.r(5, 31, 1, 4, GOLDR[4]);
    b.outline(); b.under(16, 34, 12, 2);
    return { b, ax: 15, ay: 34 };
  });
  blit(g, s, X, Y);
  const bc = ['#e8463c', '#ffd84a', '#3d8fd6', '#ff8fb1'];
  for (let i = 0; i < 12; i++) {
    const lx = X + Math.round((hash2(i, 3, 9) - 0.5) * 18 * (1 - i / 14)), ly = Y - 5 - Math.round(i * 2.2);
    pr(g, lx, ly, 1, 1, Math.sin(t * 3 + i) > 0 ? bc[i % 4] : '#fff6c0');
    if (i % 3 === 0) lightsP.push([lx, ly, 6]);
  }
  const sy = Y - 34; pr(g, X - 1, sy, 3, 3, GOLDR[4]); pr(g, X, sy - 2, 1, 7, GOLDR[4]); pr(g, X - 3, sy + 1, 7, 1, GOLDR[4]); pr(g, X, sy + 1, 1, 1, GOLDR[5]);
  lightsP.push([X, sy + 1, 10]);
}
function drawBonfireP(g, x, y, t, lightsP) {
  const X = Math.round(x * PT), Y = Math.round(y * PT);
  pr(g, X - 6, Y - 1, 12, 2, WOOD[2]); pr(g, X - 5, Y - 2, 10, 1, WOOD[3]); pr(g, X - 4, Y, 3, 1, WOOD[1]);
  const f = Math.floor(t * 8) % 3, hs = [[7, 5, 3], [8, 6, 3], [6, 5, 2]][f];
  pell(g, X, Y - 3, 3, hs[0] / 2, '#e8463c'); pell(g, X + (f - 1), Y - 3, 2, hs[1] / 2, '#f2a93b'); pell(g, X, Y - 2, 1, hs[2] / 2, '#ffe08a');
  pr(g, X + (f - 1), Y - 3 - hs[0], 1, 1, '#f2a93b');
  lightsP.push([X, Y - 3, 22]);
}
function drawFlagLineP(g, x0, y0, x1, y1, t, kind) {
  const n = Math.round(Math.hypot(x1 - x0, y1 - y0));
  const cols = kind === 'love' ? ['#e75480', '#ff8fb1', '#ffffff'] : ['#e8463c', '#f2a93b', '#6fb85c', '#3d8fd6', '#b28cff'];
  for (let i = 0; i <= n; i++) {
    const f = i / n, x = x0 + (x1 - x0) * f, y = y0 + (y1 - y0) * f + Math.sin(f * Math.PI) * 5;
    pr(g, x, y, 1, 1, WOOD[1]);
    if (i % 4 === 2) {
      const c = cols[(i / 4 | 0) % cols.length], sw = Math.floor(t * 3 + i) & 1;
      if (kind === 'love') { pr(g, x - 1, y + 1, 1, 1, c); pr(g, x + 1, y + 1, 1, 1, c); pr(g, x - 1, y + 2, 3, 1, c); pr(g, x, y + 3, 1, 1, c); }
      else { pr(g, x - 1, y + 1, 3, 1, c); pr(g, x - 1 + sw, y + 2, 2, 1, c); pr(g, x + sw * 0, y + 3, 1, 1, c); }
    }
  }
}
function drawPartP(g, p) {
  const k = p.life / p.max, x = Math.round(p.x * PT), y = Math.round(p.y * PT);
  switch (p.kind) {
    case 'smoke': { const r = 1 + Math.floor(k * 4); g.globalAlpha = 0.65 * (1 - k); pell(g, x, y, r, r, k < 0.3 ? '#e8e4ec' : '#c8c4d0'); g.globalAlpha = 1; break; }
    case 'dust': g.globalAlpha = 0.8 * (1 - k); pr(g, x, y, 2, 1, DIRT[4]); pr(g, x + 1, y - 1, 1, 1, DIRT[5]); g.globalAlpha = 1; break;
    case 'leaf': pr(g, x + Math.round(Math.sin(p.life * 8) * 2), y, 2, 1, GREEN[4]); break;
    case 'chip': pr(g, x, y, 1, 1, p.sub === 'ouro' ? GOLDR[4] : p.sub === 'ferro' ? '#d07a44' : STONE[4]); break;
    case 'spark': pr(g, x, y, 1, 1, k < 0.5 ? '#ffe08a' : '#f07a2a'); break;
    case 'snow': g.globalAlpha = Math.min(1, (1 - k) * 4); pr(g, x + Math.round(Math.sin(p.life * 2 + p.x) * 2), y, (p.rot || 0) > 3 ? 2 : 1, 1, '#ffffff'); g.globalAlpha = 1; break;
    case 'fall': case 'petal': {
      const xx = x + Math.round(Math.sin(p.life * 2.5 + p.rot) * 3), flip = Math.floor(p.life * 4 + p.rot) & 1;
      const c = p.kind === 'petal' ? '#ffc4dc' : (p.rot > 3 ? '#e08a32' : '#c4592c');
      g.globalAlpha = Math.min(1, (1 - k) * 4); pr(g, xx, y, flip ? 2 : 1, flip ? 1 : 2, c); g.globalAlpha = 1; break;
    }
    case 'heart': g.globalAlpha = 1 - k; pr(g, x - 2, y - 3, 2, 1, '#ff5c8a'); pr(g, x + 1, y - 3, 2, 1, '#ff5c8a'); pr(g, x - 2, y - 2, 5, 1, '#ff5c8a'); pr(g, x - 1, y - 1, 3, 1, '#e83a6a'); pr(g, x, y, 1, 1, '#e83a6a'); pr(g, x - 2, y - 3, 1, 1, '#ffc0d4'); g.globalAlpha = 1; break;
    case 'note': g.globalAlpha = 1 - k; pr(g, x, y - 5, 1, 5, PINK[1]); pr(g, x - 2, y - 1, 3, 2, PINK[1]); pr(g, x + 1, y - 5, 2, 1, PINK[1]); g.globalAlpha = 1; break;
    case 'sparkle': { const s2 = k < 0.5 ? 2 : 1; g.globalAlpha = 1 - k; pr(g, x - s2, y, s2 * 2 + 1, 1, '#fff8c0'); pr(g, x, y - s2, 1, s2 * 2 + 1, '#fff8c0'); g.globalAlpha = 1; break; }
    case 'confetti': { const flip = Math.floor(p.life * 6 + p.rot) & 1; g.globalAlpha = Math.min(1, (1 - k) * 3); pr(g, x, y, flip ? 2 : 1, flip ? 1 : 2, p.sub); g.globalAlpha = 1; break; }
  }
}

// ======================================================
// O QUADRO INTEIRO
// ======================================================
function drawBldP(g, b, t, lit, season, lightsP, part) {
  const D = BUILDINGS[b.t], X = b.x * PT, Y = b.y * PT, bw = D.w * PT, bh = D.h * PT;
  const vl = visLevel(b), tier = tierOf(vl), snow = season === 'inverno', cu = custKey(b) ? b : null;
  const extra = isDeco(b.t) ? decoExtra(b) : b.t === 'centro' && tier >= 2 ? new Date().getHours() % 12 : b.t === 'coreto' ? Math.min(b.l, 5) : '';
  if (part) { blit(g, bldSprite(b.t, tier, vl, lit, snow, extra, 'Front', cu), X, Y); return; }
  if (b.l === 0) { drawSiteP(g, b, t); return; }
  const s = bldSprite(b.t, tier, vl, lit, snow, extra, '', cu);
  blit(g, s, X, Y);
  const ox = X - s.ax, oy = Y - s.ay, m = s.meta;
  if (b.t === 'fazenda') drawCropsP(g, X, Y, tier, t, season);
  if (m.saw) {
    const cx = ox + m.saw[0], cy = oy + m.saw[1], a = Math.floor(t * (6 + tier * 2)) % 4;
    pell(g, cx, cy, 4, 4, STONE[1]); pell(g, cx, cy, 3, 3, STONE[4]);
    const T4 = [[0, -5], [4, -3], [5, 0], [3, 4], [0, 5], [-4, 3], [-5, 0], [-3, -4]];
    for (let i = a % 2; i < 8; i += 2) pr(g, cx + T4[i][0], cy + T4[i][1], 1, 1, STONE[5]);
    pr(g, cx, cy, 1, 1, STONE[1]); pr(g, cx - 1, cy - 2, 1, 1, '#ffffff');
  }
  if (m.bees) for (let i = 0; i < 3 + tier; i++) {
    const a = t * (2 + i * 0.4) + i * 2.1;
    pr(g, ox + m.bees[0] + Math.cos(a) * (5 + i), oy + m.bees[1] + Math.sin(a * 1.3) * 4, 1, 1, i % 2 ? '#ffd84a' : OUTC);
  }
  if (m.sails) drawSailsP(g, ox + m.sails[0], oy + m.sails[1], m.sails[2], t, tier);
  if (m.glow) {
    const [gx, gy, gw, gh] = m.glow;
    for (let i = 0; i < gw; i++) for (let j = 0; j < gh; j++) {
      const v = hash2(i + Math.floor(t * 6), j, 3);
      pr(g, ox + gx + i, oy + gy + j, 1, 1, v < 0.3 ? '#ffe08a' : v < 0.7 ? '#f07a2a' : '#b02a2a');
    }
    lightsP.push([ox + gx + gw / 2, oy + gy + gh / 2, 22]);
  }
  for (const [fx, fy, c] of m.flags) {
    const R = rampOf(c), f = Math.floor(t * 4 + b.x) & 1;
    for (let i = 0; i < 6; i++) { const dy = (f ? [0, 0, 1, 1, 0, 0] : [0, 1, 1, 0, 0, 1])[i]; pr(g, ox + fx + i, oy + fy + dy - 1, 1, 6, OUTC); }
    for (let i = 0; i < 6; i++) { const dy = (f ? [0, 0, 1, 1, 0, 0] : [0, 1, 1, 0, 0, 1])[i]; pr(g, ox + fx + i, oy + fy + dy, 1, 4, R[3]); pr(g, ox + fx + i, oy + fy + dy, 1, 1, R[4]); pr(g, ox + fx + i, oy + fy + dy + 3, 1, 1, R[2]); }
  }
  if (lit) for (const [lx, ly, r] of m.lights) lightsP.push([ox + lx, oy + ly, r]);
  if (b.up) drawUpgP(g, b, s, t);
  if (isDeco(b.t)) decoAnimP(g, b, s, ox, oy, t);
  if (W.own && cam.z >= 0.6 && b.t !== 'jardim' && !isDeco(b.t) && !photoMode) {
    const bx = (X + bw - 4) * PA, by = (Y - (UPH[b.t] || 20) + 10) * PA;
    uiLayer(null, ctx => {
      ctx.font = `bold 8px ${uiFont()}`;
      const txt = `Nível ${b.l}`, tw = ctx.measureText(txt).width + 8;
      ctx.fillStyle = '#181425'; ctx.fillRect(bx - tw / 2 - 1.5, by - 7.5, tw + 3, 15); ctx.fillStyle = '#feae34'; ctx.fillRect(bx - tw / 2, by - 6, tw, 12); ctx.fillStyle = '#fee761'; ctx.fillRect(bx - tw / 2, by - 6, tw, 2);
      ctx.fillStyle = '#3f3427'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(txt, bx, by + 0.5); ctx.textBaseline = 'alphabetic';
    });
  }
}
const CROP = {
  trigo: [[[0, 0, GREEN[4]], [0, -1, GREEN[5]]], [[0, 0, GREEN[3]], [0, -1, GREEN[3]], [0, -2, GREEN[4]], [-1, -1, GREEN[4]], [1, -2, GREEN[5]]],
    [[0, 0, GREEN[2]], [0, -1, GREEN[3]], [0, -2, GREEN[3]], [0, -3, GREEN[4]], [0, -4, GREEN[5]], [-1, -2, GREEN[4]], [1, -3, GREEN[4]]],
    [[0, 0, THATCH[2]], [0, -1, THATCH[3]], [0, -2, THATCH[3]], [0, -3, THATCH[4]], [0, -4, THATCH[5]], [0, -5, THATCH[4]], [-1, -4, THATCH[4]], [1, -5, THATCH[4]], [-1, -2, GREEN[3]]]],
  couve: [[[0, 0, GREEN[4]], [1, 0, GREEN[4]]], [[-1, 0, GREEN[3]], [0, 0, GREEN[4]], [1, 0, GREEN[3]], [0, -1, GREEN[5]]],
    [[-1, 0, GREEN[2]], [0, 0, GREEN[3]], [1, 0, GREEN[2]], [-1, -1, GREEN[4]], [0, -1, GREEN[5]], [1, -1, GREEN[4]]],
    [[-2, 0, GREEN[2]], [-1, 0, GREEN[3]], [0, 0, GREEN[3]], [1, 0, GREEN[3]], [2, 0, GREEN[2]], [-1, -1, '#9ad06a'], [0, -1, '#c4e88a'], [1, -1, '#9ad06a'], [-2, -1, GREEN[4]], [2, -1, GREEN[4]], [0, -2, '#9ad06a']]],
  cenoura: [[[0, 0, GREEN[4]]], [[0, 0, GREEN[3]], [-1, -1, GREEN[4]], [1, -1, GREEN[4]]], [[0, 0, GREEN[3]], [0, -1, GREEN[4]], [-1, -2, GREEN[5]], [1, -2, GREEN[5]]],
    [[0, 0, '#e07028'], [1, 0, '#c45a1c'], [0, -1, GREEN[3]], [-1, -2, GREEN[4]], [1, -2, GREEN[4]], [0, -3, GREEN[5]]]],
  abobora: [[[0, 0, GREEN[4]]], [[0, 0, GREEN[3]], [1, -1, GREEN[4]]], [[0, 0, '#e8a032'], [1, 0, GREEN[3]], [-1, -1, GREEN[4]]],
    [[-1, 0, '#c45a1c'], [0, 0, '#e07028'], [1, 0, '#e07028'], [2, 0, '#c45a1c'], [-1, -1, '#e07028'], [0, -1, '#f0a050'], [1, -1, '#e07028'], [2, -1, '#c45a1c'], [0, -2, GREEN[2]]]],
};
function drawCropsP(g, X, Y, tier, t, season) {
  const winter = season === 'inverno', kinds = tier >= 2 ? ['trigo', 'couve', 'trigo', 'cenoura', 'trigo', tier >= 3 ? 'abobora' : 'couve'] : ['trigo'];
  for (let r = 0; r < 6; r++) {
    const ry = Y - 6 + 9 + 2 + r * 6 + 3, kind = kinds[r % kinds.length];
    let gr = ((Math.sin(t * 0.25 + r * 1.3 + X) + 1) / 2) * (winter ? 0.35 : 1);
    for (let cx = X - 6 + 11; cx < X - 6 + 50; cx += kind === 'abobora' || kind === 'couve' ? 6 : 4) {
      if (tier >= 1 && r <= 2 && cx > X - 6 + 40) continue;
      const st = Math.min(3, Math.floor((gr + hh(cx, ry, 3) * 0.12) * 4));
      const sw = st >= 2 && kind === 'trigo' ? Math.round(Math.sin(t * 2 + cx * 0.3) * 0.6) : 0;
      for (const [dx, dy, c] of CROP[kind][st]) pr(g, cx + dx + (dy < -2 ? sw : 0), ry + dy, 1, 1, c);
    }
  }
}
function drawSailsP(g, hx, hy, L, t, tier) {
  const a = t * (0.9 + tier * 0.25), cloth = tier >= 3 ? '#fff6e0' : '#efe2c4', lat = WOOD[1];
  for (let i = 0; i < 4; i++) {
    const ang = a + i * Math.PI / 2, dx = Math.cos(ang), dy = Math.sin(ang), nx = -dy, ny = dx;
    for (let s = 3; s <= L; s++) {
      for (let k = 1; k <= 4; k++) {
        const px = hx + dx * s + nx * k, py = hy + dy * s + ny * k;
        pr(g, px, py, 1, 1, s % 4 === 0 || k === 4 || s === L ? lat : (k === 1 ? tone(cloth, -0.15) : cloth));
      }
      pr(g, hx + dx * s, hy + dy * s, 1, 1, WOOD[2]);
    }
  }
  pr(g, hx - 1, hy - 1, 3, 3, WOOD[1]); pr(g, hx, hy, 1, 1, WOOD[4]);
}
function drawSiteP(g, b, t) {
  const D = BUILDINGS[b.t], X = b.x * PT, Y = b.y * PT, bw = D.w * PT, bh = D.h * PT;
  const p = clamp((now() - b.up.s) / (b.up.e - b.up.s), 0, 1);
  blit(g, siteSprite(D.w, D.h), X, Y);
  const s = bldSprite(b.t, 0, 1, false, seasonOf() === 'inverno', b.t === 'coreto' ? 1 : '');
  let top = Y + bh;
  if (p > 0.12) {
    const f = (p - 0.12) / 0.88, full = s.h, show = Math.max(1, Math.round(full * f));
    const sy = full - show;
    g.drawImage(s.c, 0, sy, s.w, show, X - s.ax, Y - s.ay + sy, s.w, show);
    top = Y - s.ay + sy;
  }
  scaffoldP(g, X, Y, bw, bh, Math.max(top - 3, Y - (UPH[b.t] || 20)));
  barP(g, X + bw / 2, Y - (UPH[b.t] || 20) - 2, Math.max(16, bw * 0.7), p);
}
function scaffoldP(g, X, Y, bw, bh, top) {
  const bottom = Y + bh;
  for (const x of [X + 2, X + Math.floor(bw / 2), X + bw - 3]) { pr(g, x, top, 1, bottom - top, WOOD[2]); pr(g, x + 1, top, 1, bottom - top, WOOD[1]); }
  for (let y = bottom - 6; y > top; y -= 8) { pr(g, X, y, bw, 1, WOOD[4]); pr(g, X, y + 1, bw, 1, WOOD[1]); }
}
function barP(g, cx, y, w, p) {
  w = Math.round(w); const x = Math.round(cx - w / 2); y = Math.round(y);
  pr(g, x - 1, y - 1, w + 2, 5, OUTC); pr(g, x, y, w, 3, '#4a3a40');
  const fw = Math.max(1, Math.round(w * p)); pr(g, x, y, fw, 3, GOLDR[3]); pr(g, x, y, fw, 1, GOLDR[5]);
}
function drawUpgP(g, b, s, t) {
  const D = BUILDINGS[b.t], X = b.x * PT, Y = b.y * PT, bw = D.w * PT, bh = D.h * PT;
  const p = clamp((now() - b.up.s) / (b.up.e - b.up.s), 0, 1);
  scaffoldP(g, X - 1, Y, bw + 2, bh, Y + bh - Math.round((bh + (UPH[b.t] || 20) * 0.5) * (0.4 + 0.6 * (1 - p))));
  barP(g, X + bw / 2, Y - (UPH[b.t] || 20) - 2, Math.max(16, bw * 0.7), p);
}
function drawGhostP(g, t) {
  const D = ghost.node ? { w: 1, h: 1 } : BUILDINGS[ghost.t], X = ghost.x * PT, Y = ghost.y * PT, bw = D.w * PT, bh = D.h * PT;
  g.fillStyle = ghost.ok ? 'rgba(120, 255, 120, .3)' : 'rgba(255, 90, 90, .38)'; g.fillRect(X, Y, bw, bh);
  const L = ghost.moveId ? (bldById(ghost.moveId)?.l || 1) : 1;
  g.globalAlpha = 0.7;
  if (ghost.node) { const gn = { ...ghost.node, sx: ghost.node.sx ?? ghost.node.x, sy: ghost.node.sy ?? ghost.node.y, x: ghost.x, y: ghost.y }; if (gn.t === 'arvore') drawTreeP(g, gn, t, seasonOf()); else if (gn.t === 'arbusto') drawBushP(g, gn, seasonOf()); else drawRockP(g, gn, t, seasonOf()); } else blit(g, bldSprite(ghost.t, tierOf(L), L, false, false, ''), X, Y);
  g.globalAlpha = 1;
  const c = ghost.ok ? '#3fd13f' : '#ff4d4d', ph = Math.floor(t * 6) & 3;
  for (let i = 0; i < bw; i++) if (((i + ph) & 3) < 2) { pr(g, X + i, Y, 1, 1, c); pr(g, X + i, Y + bh - 1, 1, 1, c); }
  for (let j = 0; j < bh; j++) if (((j + ph) & 3) < 2) { pr(g, X, Y + j, 1, 1, c); pr(g, X + bw - 1, Y + j, 1, 1, c); }
}
function drawSelectP(g, b, t) {
  const D = BUILDINGS[b.t], X = b.x * PT - 2, Y = b.y * PT - 2, w = D.w * PT + 4, h = D.h * PT + 4, o = Math.floor(t * 3) & 1;
  for (const [cx, cy, sx, sy] of [[X, Y, 1, 1], [X + w, Y, -1, 1], [X, Y + h, 1, -1], [X + w, Y + h, -1, -1]]) {
    const x = cx - o * sx, y = cy - o * sy;
    pr(g, sx > 0 ? x : x - 5, sy > 0 ? y : y - 1, 5, 1, OUTC); pr(g, sx > 0 ? x : x - 1, sy > 0 ? y : y - 5, 1, 5, OUTC);
    pr(g, sx > 0 ? x + 1 : x - 5, sy > 0 ? y + 1 : y - 2, 4, 1, '#ffffff'); pr(g, sx > 0 ? x + 1 : x - 2, sy > 0 ? y + 1 : y - 5, 1, 4, '#ffffff');
  }
}
function drawCritters(g, ox, oy, w, h, t, season, na) {
  if (na > 0.15 && (season === 'verao' || season === 'primavera' || season === 'outono')) {
    for (let i = 0; i < 14; i++) {
      const x = ox + ((hash2(i, 1, 5) * w + Math.sin(t * 0.4 + i) * 20) % w + w) % w, y = oy + ((hash2(1, i, 6) * h + Math.cos(t * 0.33 + i * 2) * 14) % h + h) % h;
      if (Math.sin(t * 1.7 + i * 3) > -0.2) { pr(g, x, y, 1, 1, '#f4ff9a'); }
    }
  } else if (na < 0.05 && (season === 'verao' || season === 'primavera')) {
    const BC = ['#ffffff', '#ffd84a', '#ff9ab8', '#9ad0ff'];
    for (let i = 0; i < 6; i++) {
      const x = ox + ((hash2(i, 2, 7) * w + t * (6 + i) + Math.sin(t * 1.1 + i) * 12) % w + w) % w, y = oy + ((hash2(2, i, 8) * h + Math.sin(t * 0.8 + i * 2) * 10) % h + h) % h;
      const fl = Math.floor(t * 10 + i) & 1, c = BC[i % 4];
      pr(g, x, y, 1, 2, OUTC);
      if (fl) { pr(g, x - 2, y - 1, 2, 2, c); pr(g, x + 1, y - 1, 2, 2, c); } else { pr(g, x - 1, y, 1, 2, c); pr(g, x + 1, y, 1, 2, c); }
    }
  }
}

function drawPixelWorld(g, ox, oy, w, h, t) {
  const season = seasonOf(), ev = W.own && S ? eventToday() : null, na = nightAlpha(), lit = na > 0.12;
  g.setTransform(1, 0, 0, 1, -ox, -oy);
  g.imageSmoothingEnabled = false;
  drawGround(g, ox, oy, w, h, season);
  drawPaths(g, season);
  g.fillStyle = 'rgba(30, 40, 70, .08)';
  for (const cl of W.clouds) pell(g, cl.x * PT, cl.y * PT, Math.round(cl.s * PT), Math.round(cl.s * PT * 0.55), 'rgba(30, 40, 70, .08)');
  const x0 = Math.floor(ox / PT) - 3, y0 = Math.floor(oy / PT) - 3, x1 = Math.ceil((ox + w) / PT) + 3, y1 = Math.ceil((oy + h) / PT) + 6;
  const inView = (x, y) => x >= x0 && x <= x1 && y >= y0 && y <= y1;
  const items = [], lightsP = [], c = wCentro();
  for (const n of W.nodes) if (inView(n.x, n.y)) items.push({ y: n.y + 0.9, f: () => (n.t === 'arvore' ? drawTreeP(g, n, t, season) : n.t === 'arbusto' ? drawBushP(g, n, season) : drawRockP(g, n, t, season)) });
  for (const n of decoTrees(x0, y0, x1, y1)) items.push({ y: n.y + 0.9, f: () => drawTreeP(g, n, t, season) });
  for (const b of W.blds) {
    const D = BUILDINGS[b.t]; if (!inView(b.x, b.y) && !inView(b.x + D.w, b.y + D.h)) continue;
    const flat = b.l > 0 && FLATP[b.t];
    items.push({ y: flat ? b.y + 0.2 : b.y + D.h, f: () => drawBldP(g, b, t, lit, season, lightsP) });
    if (b.l > 0 && (b.t === 'fazenda' || b.t === 'curral')) items.push({ y: b.y + D.h + 0.05, f: () => drawBldP(g, b, t, lit, season, lightsP, true) });
  }
  for (const v of W.vill) if (!v.away && inView(v.x, v.y)) items.push({ y: v.y, f: () => drawVillPx(g, v, t) });
  for (const id in W.animals) for (const a of W.animals[id]) items.push({ y: a.y, f: () => blit(g, animalSprite(a.kind, a.moving ? Math.floor(a.phase / Math.PI) & 1 : 0, a.dir < 0 ? -1 : 1), Math.round(a.x * PT), Math.round(a.y * PT)) });
  if (W.dog) items.push({ y: W.dog.y, f: () => {
    const d = W.dog, X = Math.round(d.x * PT), Y = Math.round(d.y * PT);
    blit(g, dogSprite(d.moving ? Math.floor(d.phase / Math.PI) & 1 : 0, d.dir < 0 ? -1 : 1, Math.floor(t * 8) & 1), X, Y);
    if (W.own && S && petReady()) uiLayer(null, ctx => { ctx.font = '12px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('💛', X * PA, (Y - 14) * PA - Math.abs(Math.sin(t * 3)) * 3); });
  } });
  for (const v of W.visitors) items.push({ y: v.y, f: () => {
    drawVisitorP(g, v, t);
    if (!v.done && !v.leaving) {
      const px = v.x * TS, by = v.y * TS - 34 - Math.abs(Math.sin(t * 3)) * 3, V = VISITORS[v.kind];
      uiLayer(null, ctx => { ctx.fillStyle = '#181425'; ctx.fillRect(px - 9, by - 9, 18, 18); ctx.fillStyle = '#fff'; ctx.fillRect(px - 7.5, by - 7.5, 15, 15); ctx.font = '9px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#000'; ctx.fillText(V.e, px, by + 0.5); ctx.textBaseline = 'alphabetic'; });
    }
  } });
  for (const k of W.cats) if (inView(k.x, k.y)) items.push({ y: k.y, f: () => {
    const X = Math.round(k.x * PT), Y = Math.round(k.y * PT);
    blit(g, catSprite(k.color, k.moving ? Math.floor(k.phase / Math.PI) & 1 : 0, (k.dir || 1) < 0 ? -1 : 1, k.nap), X, Y);
    if (k.nap) { const zy = Y - 10 - (Math.floor(t * 2) & 1); pr(g, X + 5, zy, 3, 1, '#9ab0e8'); pr(g, X + 6, zy + 1, 1, 1, '#9ab0e8'); pr(g, X + 5, zy + 2, 3, 1, '#9ab0e8'); }
  } });
  if (W.own && S) for (const ch of S.chests) items.push({ y: ch.y, f: () => drawChestP(g, ch, t) });
  vidaItemsP(items, g, t, inView, lightsP);
  if (ev === 'natal') items.push({ y: c.y + 4.6, f: () => drawXmasP(g, c.x + 4.3, c.y + 4.6, t, lightsP) });
  if (ev === 'junina') items.push({ y: c.y + 4.4, f: () => drawBonfireP(g, c.x + 1.5, c.y + 4.4, t, lightsP) });
  items.sort((a, b) => a.y - b.y);
  for (const it of items) it.f();

  if (ev === 'junina' || ev === 'aniversario' || ev === 'namorados' || ev === 'natal') {
    const kind = ev === 'junina' || ev === 'natal' ? 'junina' : 'love';
    const fx0 = (c.x - 1.2) * PT, fx1 = (c.x + 4.2) * PT, fy0 = (c.y + 3.2) * PT, mx = (c.x + 1.5) * PT;
    drawFlagLineP(g, fx0, fy0, mx, fy0 + 5, t, kind); drawFlagLineP(g, mx, fy0 + 5, fx1, fy0, t, kind);
  }
  for (const p of W.parts) drawPartP(g, p);
  drawCritters(g, ox, oy, w, h, t, season, na);

  // fora do território
  const R = wR(), a0 = (C0 - R) * PT, a1 = (C0 + R) * PT, full = MAP * PT;
  g.fillStyle = 'rgba(16, 22, 40, .45)';
  g.fillRect(-400, -400, full + 800, a0 + 400); g.fillRect(-400, a1, full + 800, full - a1 + 400);
  g.fillRect(-400, a0, a0 + 400, a1 - a0); g.fillRect(a1, a0, full - a1 + 400, a1 - a0);
  for (let i = a0; i < a1; i += 4) { pr(g, i, a0, 2, 1, '#fff6d8'); pr(g, i, a1 - 1, 2, 1, '#fff6d8'); pr(g, a0, i, 1, 2, '#fff6d8'); pr(g, a1 - 1, i, 1, 2, '#fff6d8'); }
  for (let i = a0; i <= a1; i += PT * 2) for (const [x, y] of [[i, a0], [i, a1], [a0, i], [a1, i]]) { pr(g, x - 1, y - 5, 2, 6, WOOD[3]); pr(g, x - 1, y - 6, 2, 1, '#fff6d8'); pr(g, x - 2, y, 4, 1, 'rgba(16,10,30,.4)'); }

  if (ghost) drawGhostP(g, t);
  if (selected && selected.kind === 'bld' && W.blds.includes(selected.ref)) drawSelectP(g, selected.ref, t);

  uiLayer(null, ctx => {
    ctx.textAlign = 'center'; ctx.font = `bold 12px ${uiFont()}`;
    for (const f of W.floats) {
      ctx.globalAlpha = 1 - f.life / 1.6;
      ctx.fillStyle = '#181425'; ctx.fillText(f.text, f.x * TS + 1, f.y * TS + 1);
      ctx.fillStyle = '#fff'; ctx.fillText(f.text, f.x * TS, f.y * TS);
    }
    ctx.globalAlpha = 1;
  });

  // noite: escurece e acende as luzes em anéis (bem pixel art)
  if (na > 0) {
    g.fillStyle = `rgba(18, 16, 64, ${na * 1.05})`; g.fillRect(ox, oy, w, h);
    g.globalCompositeOperation = 'lighter';
    for (const [lx, ly, r] of lightsP) {
      if (lx < ox - r || lx > ox + w + r || ly < oy - r || ly > oy + h + r) continue;
      for (const [k, a] of [[1, 0.1], [0.66, 0.12], [0.36, 0.16]]) { const rr2 = Math.max(1, Math.round(r * k)); pell(g, lx, ly, rr2, Math.max(1, Math.round(rr2 * 0.8)), `rgba(255, 176, 80, ${a * na * 2.2})`); }
    }
    g.globalCompositeOperation = 'source-over';
  }
  vidaSkyP(g, ox, oy, w, h, t);
}

// ======================================================
// LIGAÇÃO COM O JOGO: troca o desenho conforme o modo escolhido
// ======================================================
let pcv2 = null, pg2 = null;
function renderFrame(ctx, cw, ch, t, dpr) {
  if (GFX !== 'pixel') { ctx.imageSmoothingEnabled = true; drawWorld(ctx, cw, ch, t, dpr); return; }
  const z = cam.z, sc = z * PA;
  const vx0 = cam.x - cw / 2 / z, vy0 = cam.y - ch / 2 / z;
  const ox = Math.floor(vx0 / PA), oy = Math.floor(vy0 / PA);
  const w = Math.ceil(cw / sc) + 2, h = Math.ceil(ch / sc) + 2;
  if (!pcv2) { pcv2 = document.createElement('canvas'); pg2 = pcv2.getContext('2d'); }
  if (pcv2.width !== w || pcv2.height !== h) { pcv2.width = w; pcv2.height = h; }
  deferUI = [];
  const list = deferUI;
  try { drawPixelWorld(pg2, ox, oy, w, h, t); } finally { deferUI = null; }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(pcv2, 0, 0, w, h, (ox * PA - vx0) * z * dpr, (oy * PA - vy0) * z * dpr, w * sc * dpr, h * sc * dpr);
  ctx.setTransform(dpr * z, 0, 0, dpr * z, dpr * (cw / 2 - cam.x * z), dpr * (ch / 2 - cam.y * z));
  for (const f of list) f(ctx);
}
