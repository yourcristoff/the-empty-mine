// The five maps as numbers: where land, water and hills are. No drawing here, so it runs in Node.
export const N = 96, CELL = 16, HALF = N * CELL / 2, N2 = N * N;
const {sin, cos, min, max, abs, floor, hypot, exp} = Math;
const cl = (v, a = 0, b = 1) => max(a, min(b, v)), sm = (a, b, v) => { v = cl((v - a) / (b - a)); return v * v * (3 - 2 * v); }, mix = (a, b, t) => a + (b - a) * t;
const hs = (x, y) => { let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
export const noise = (x, y) => { const i = floor(x), j = floor(y); let f = x - i, g = y - j; f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g); return mix(mix(hs(i, j), hs(i + 1, j), f), mix(hs(i, j + 1), hs(i + 1, j + 1), f), g); };
export const fbm = (x, y, o = 4) => { let a = .5, s = 0; for (let i = 0; i < o; i++) { s += a * noise(x, y); const t = x * 1.6 + y * 1.2; y = y * 1.6 - x * 1.2; x = t + 7.3; a *= .5; } return s; };
const ridge = (x, y) => { let a = .5, s = 0; for (let i = 0; i < 4; i++) { const v = noise(x, y) * 2 - 1; s += a * (1.08 - Math.sqrt(v * v + .012)) * (i > 1 ? .7 : 1); const t = x * 1.6 + y * 1.2; y = y * 1.6 - x * 1.2; x = t + 3.1; a *= .5; } return s; };
const w = (x, z, k = 60) => (fbm(x / 210 + 5, z / 210 + 9) - .47) * k * 2.6; // bends a straight coast

// land(x, z): metres from the water's edge, more than 0 is land. hill(x, z): height of the hills. EZ: the row where the old highway comes in from the west.
export const MAPS = [
  {id: 'bay', name: 'Crescent Bay', text: 'A wide warm bay, a river and green hills behind.', easy: 'Easy', wind: 1, money: 1, sky: 0, tree: 1, EZ: 40, EL: 34,
    land: (x, z) => { const c = 250 - z + 230 * (x / 700) ** 2 + w(x, z, 50), rx = 330 + 70 * sin(z / 170) + w(z, x, 14), r = abs(x - rx) - 38 - max(0, z) * .05; return min(c, r); },
    hill: (x, z) => { const d = -z - 560 - 120 * (fbm(x / 300, 3) - .5); return max(0, d) * .3 * (.35 + ridge(x / 420, z / 420) * 1.25) + 60 * sm(780, 1300, abs(x)) * ridge(x / 300, z / 300) * sm(200, -200, z); }},
  {id: 'isles', name: 'Lantern Isles', text: 'Five islands in a blue sea. Bridges, ships and sky roads tie them together.', easy: 'Tricky', wind: 1.4, money: 1.35, sky: 0, tree: .8, EZ: 46, EL: 30,
    land: (x, z) => { let m = -999; for (const [a, b, r, q] of [[-330, 0, 270, 1], [170, -330, 230, 1.3], [260, 170, 235, 1], [-170, 500, 190, 1.5], [620, -40, 150, .8], [-560, -520, 200, 1]]) m = max(m, r - hypot((x - a) / q, z - b)); m = max(m, 34 - abs(z + 24) - max(0, x + 300) * 9); return m + w(x, z, 34); },
    hill: (x, z) => { let m = 0; for (const [a, b, r, h] of [[230, -470, 170, 60], [-620, -560, 260, 130], [1500, -900, 700, 260], [-1700, 1100, 800, 300], [700, -1900, 800, 340], [-900, -1900, 900, 300]]) { const d = hypot(x - a, z - b) / r; if (d < 1) m = max(m, (1 - d) ** 1.3 * h * (.4 + ridge(x / 260, z / 260))); } return m; }},
  {id: 'lake', name: 'Stillwater', text: 'A calm lake in a deep green valley. Mountains keep the smoke in.', easy: 'Easy', wind: .8, money: 1, sky: 0, tree: 1.5, EZ: 58, EL: 36,
    land: (x, z) => { const l = hypot((x - 130) / 1.5, z + 130) - 185 + w(x, z, 60), s = abs(z + 130 - 110 * sin(x / 260)) - 24 + (x < 300 ? 999 : 0); return min(l, s); },
    hill: (x, z) => { const d = hypot(x * .86, z) - 690 - 160 * (fbm(x / 260, z / 260) - .5); return max(0, d) * .62 * (.3 + ridge(x / 520, z / 520) * 1.2) * sm(20, 120, abs(z + 130 - 110 * sin(x / 260))); }},
  {id: 'mesa', name: 'Red Canyon', text: 'Hot red rock and one river. Lots of sun, little water.', easy: 'Tricky', wind: .9, money: 1.2, sky: 1, tree: .22, EZ: 50, EL: 34,
    land: (x, z) => abs(z + 210 + 150 * sin(x / 230 + 1) + 40 * sin(x / 90)) - 40 + w(x, z, 12),
    hill: (x, z) => { let h = 0; const t = fbm(x / 330 + 2, z / 330 + 4), e = hypot(x, z); const a = sm(.56, .6, t + sm(560, 1000, e) * .22 - sm(620, 200, e) * .16); h = a * (52 + 60 * sm(700, 1500, e)) + sm(.66, .69, t + sm(560, 1000, e) * .2 - sm(620, 200, e) * .16) * 46; return h * sm(56, 90, abs(z + 210 + 150 * sin(x / 230 + 1) + 40 * sin(x / 90)) - 0) * (.93 + .14 * noise(x / 14, z / 14)); }},
  {id: 'fjord', name: 'Frost Fjord', text: 'Snow, steep walls and northern lights. Long nights, strong wind.', easy: 'Hard', wind: 1.8, money: 1.1, sky: 2, tree: 1.1, EZ: 60, EL: 34,
    land: (x, z) => { const a = abs(z + 60 - 130 * sin(x / 420) - 40) - 74, b = abs(x - 210 - 60 * sin(z / 200)) - 44 + (z > -100 ? 999 : 0); return min(x < -420 ? a + (-420 - x) * .55 : a, b) + w(x, z, 26); },
    hill: (x, z) => { const d = max(abs(z) - 520, abs(x) - 900) - 120 * (fbm(x / 240, z / 240) - .5), v = sm(50, 170, abs(z + 60 - 130 * sin(x / 420) - 40)); return max(0, d) * .85 * (.35 + ridge(x / 460, z / 460) * 1.1) * v; }},
];
const corr = (M, x, z) => { const ez = (M.EZ + .5) * CELL - HALF, ex = (M.EL + .5) * CELL - HALF, out = max(0, x - ex) * 1.2; return hypot(max(0, abs(z - ez) - 40), out); }; // keeps the highway and the first streets on dry flat land
export const height = (M, x, z) => {
  const c = corr(M, x, z), k = sm(0, 90, c); let l = M.land(x, z); l = max(l, 60 - c);
  if (l < 0) return -min(26, .9 + -l * .22);
  return M.hill(x, z) * k * sm(0, 90, l);
};
export const cx = i => (i + .5) * CELL - HALF, toCell = x => floor((x + HALF) / CELL);
// 0 flat land, 1 water, 2 hill
export const landOf = M => { const L = new Uint8Array(N2); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { let lo = 9, hi = -99; for (const [a, b] of [[-.5, -.5], [.5, -.5], [-.5, .5], [.5, .5], [0, 0]]) { const h = height(M, cx(i) + a * CELL, cx(j) + b * CELL); lo = min(lo, h); hi = max(hi, h); } L[j * N + i] = lo < -.05 ? 1 : hi > 1.1 ? 2 : 0; } return L; };
