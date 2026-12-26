// Racikan suara: setiap bunyi dihitung sebagai deretan angka, tanpa berkas rekaman. Bisa diuji tanpa browser.
import { acakBerbenih, halus, TAU } from '../inti/mat.js';

export const LAJU = 24000; // angka per detik

// ---------- alat dasar ----------
const kosong = d => new Float32Array(Math.ceil(d * LAJU));
const desis = (n, acak) => { const x = new Float32Array(n); for (let i = 0; i < n; i++) x[i] = acak() * 2 - 1; return x; };
// Menyaring nada: rendah, tinggi, atau hanya di sekitar f. q = seberapa tajam
export function saring(x, jenis, f, q = .7) {
  const w = TAU * Math.min(f, LAJU * .46) / LAJU, c = Math.cos(w), a = Math.sin(w) / (2 * q), k = 1 + a, [b0, b1, b2] = jenis === 'rendah' ? [(1 - c) / 2, 1 - c, (1 - c) / 2] : jenis === 'tinggi' ? [(1 + c) / 2, -1 - c, (1 + c) / 2] : [a, 0, -a]; let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  for (let i = 0; i < x.length; i++) { const v = x[i], y = (b0 * v + b1 * x1 + b2 * x2 + 2 * c * y1 - (1 - a) * y2) / k; x2 = x1; x1 = v; y2 = y1; y1 = y; x[i] = y; } return x;
}
const luruh = (t, d) => Math.exp(-t / d), naik = (t, d) => Math.min(1, t / d);
// Menambah nada pada saat t0; nada = [frekuensi, keras, lama luruh]
function nada(x, t0, isi, { serang = .002, geser = 0 } = {}) { const a = Math.round(t0 * LAJU); for (const [f, k, d] of isi) { let p = 0; for (let i = a; i < x.length; i++) { const t = (i - a) / LAJU; if (t > d * 7) break; p += TAU * f * (1 + geser * t) / LAJU; x[i] += Math.sin(p) * k * naik(t, serang) * luruh(t, d); } } return x; }
// Menambah desis pendek yang sudah disaring
function letup(x, t0, acak, jenis, f, q, keras, d, serang = .002) { const a = Math.round(t0 * LAJU), n = Math.min(x.length - a, Math.ceil(d * 7 * LAJU)); if (n <= 0) return x; const s = saring(desis(n, acak), jenis, f, q); for (let i = 0; i < n; i++) { const t = i / LAJU; x[a + i] += s[i] * keras * naik(t, serang) * luruh(t, d); } return x; }
// Menyamakan puncak, dan menghaluskan kedua ujung supaya tidak berbunyi "tek"
function rapi(x, puncak = .8) { let m = 1e-6, r = 0; for (const v of x) r += v; r /= x.length; for (let i = 0; i < x.length; i++) { x[i] -= r; m = Math.max(m, Math.abs(x[i])); } const n = Math.min(120, x.length >> 2); for (let i = 0; i < x.length; i++) x[i] *= puncak / m * Math.min(1, i / n, (x.length - 1 - i) / n); return x; }
// Menjadikan bunyi bisa diulang terus: ekornya dilebur ke awal
function ulang(x, lebur, puncak = .8) { const m = Math.round(lebur * LAJU), n = x.length - m, y = x.slice(0, n); for (let i = 0; i < m; i++) { const t = i / m; y[i] = x[i] * Math.sqrt(t) + x[n + i] * Math.sqrt(1 - t); } let p = 1e-6, r = 0; for (const v of y) r += v; r /= n; for (let i = 0; i < n; i++) { y[i] -= r; p = Math.max(p, Math.abs(y[i])); } for (let i = 0; i < n; i++) y[i] *= puncak / p; return y; }

// ---------- bunyi sekali ----------
const langkah = (bawah, atas, q, dBawah, dAtas, kAtas) => benih => { const a = acakBerbenih(benih + 11), x = kosong(.2), v = a.antara(.88, 1.14); letup(x, 0, a, 'rendah', bawah * v, .8, 1.6, dBawah); letup(x, .004, a, 'pita', atas * v, q, kAtas, dAtas); letup(x, .055 * v, a, 'pita', atas * 1.25 * v, q, kAtas * .55, dAtas * .8); return rapi(x, .7); };
export const SEKALI = {
  langkahBatu: langkah(210, 1900, .9, .016, .012, .9), langkahTanah: langkah(170, 780, .6, .02, .028, 1), langkahRumput: langkah(150, 2900, .5, .018, .036, .6),
  lompat: b => { const a = acakBerbenih(b + 21), x = kosong(.2); letup(x, 0, a, 'pita', 620, .7, 1, .05, .03); return rapi(x, .4); },
  mendarat: b => { const a = acakBerbenih(b + 31), x = kosong(.3); nada(x, 0, [[82, 1, .045]], { geser: -1.5 }); letup(x, 0, a, 'rendah', 420, .7, 1.4, .03); letup(x, .01, a, 'pita', 1700, .7, .35, .03); return rapi(x, .75); },
  klik: () => { const x = kosong(.07); nada(x, 0, [[1050, 1, .008], [2100, .35, .005], [520, .5, .012]], { serang: .001 }); return rapi(x, .5); },
  koin: b => { const a = acakBerbenih(b + 41), x = kosong(.55); [0, .07, .16].forEach((t, i) => { const f = a.antara(.95, 1.06) * (1 + i * .04); nada(x, t, [[3350 * f, .5, .07], [4870 * f, .42, .05], [6930 * f, .3, .035], [8450 * f, .16, .02]], { serang: .0006 }); }); return rapi(x, .5); },
  kertas: b => { const a = acakBerbenih(b + 51), x = kosong(.4); for (let i = 0; i < 9; i++) letup(x, .02 + i * .033 + a() * .015, a, 'tinggi', 2300, .7, a.antara(.3, 1), .012, .004); return rapi(x, .4); },
  kresek: b => { const a = acakBerbenih(b + 61), x = kosong(.55); for (let i = 0; i < 34; i++) letup(x, a() * .42, a, 'pita', a.antara(2400, 6500), 1.2, a() ** 2, .004, .0008); return rapi(x, .45); },
  lonceng: () => { const x = kosong(2.6); for (const t of [0, .62]) nada(x, t, [[784, .8, .5], [1570, .55, .36], [2362, .4, .24], [3190, .28, .15], [4710, .18, .08], [392, .3, .6]], { serang: .001 }); return rapi(x, .65); },
  benar: () => { const x = kosong(.7); nada(x, 0, [[659, 1, .11], [1318, .22, .05], [2640, .08, .02]]); nada(x, .11, [[988, 1, .17], [1976, .2, .07], [3950, .07, .025]]); return rapi(x, .5); },
  salah: () => { const x = kosong(.6); nada(x, 0, [[262, 1, .11], [524, .25, .05]], { serang: .006 }); nada(x, .14, [[208, 1, .15], [416, .22, .06]], { serang: .006 }); return rapi(x, .5); },
  kapur: b => { const a = acakBerbenih(b + 71), x = kosong(.5); for (let i = 0; i < 4; i++) letup(x, i * .1 + a() * .02, a, 'pita', a.antara(2100, 3100), 1.4, 1, .012, .002); return rapi(x, .4); },
  klakson: () => { const x = kosong(.62), f = [415, 523]; for (let i = 0; i < x.length; i++) { const t = i / LAJU, e = t < .13 ? naik(t, .008) * naik(.13 - t, .012) : t > .2 && t < .56 ? naik(t - .2, .008) * naik(.56 - t, .02) : 0; if (e > 0) for (const q of f) for (let h = 1; h < 8; h += 1) x[i] += Math.sin(TAU * q * h * t) / h ** 1.25 * e; } saring(x, 'pita', 900, .5); return rapi(x, .6); },
  siul: () => { const x = kosong(.5), a = acakBerbenih(81), d = saring(desis(x.length, a), 'pita', 2100, 5); let p = 0; for (let i = 0; i < x.length; i++) { const t = i / LAJU, u = t / .46, f = 1500 + 950 * Math.sin(Math.min(1, u) * Math.PI * .82) ** 2, e = u < 1 ? Math.sin(u * Math.PI) ** .5 : 0; p += TAU * f / LAJU; x[i] = (Math.sin(p) * .8 + d[i] * .7) * e; } return rapi(x, .45); },
  pintu: b => { const a = acakBerbenih(b + 91), x = kosong(.75), s = saring(desis(x.length, a), 'pita', 480, .8); for (let i = 0; i < x.length; i++) { const t = i / LAJU; x[i] = s[i] * (t < .4 ? halus(0, .3, t) * .9 : 0) * (.7 + .3 * Math.sin(TAU * 23 * t)); } nada(x, .4, [[96, 1.1, .05], [178, .5, .03]], { geser: -1 }); letup(x, .4, a, 'pita', 1300, .8, .8, .02); return rapi(x, .7); },
  standar: b => { const a = acakBerbenih(b + 101), x = kosong(.3); for (const [t, k] of [[0, .7], [.075, 1]]) { nada(x, t, [[1720, .4 * k, .02], [2890, .35 * k, .015], [4300, .2 * k, .01]], { serang: .0005 }); letup(x, t, a, 'pita', 1500, .8, .5 * k, .008, .0006); } return rapi(x, .45); },
  belSepeda: () => { const x = kosong(1); for (const t0 of [0, .3]) for (let i = 0; i < 5; i++) nada(x, t0 + i * .042, [[2350, .5, .12], [2362, .3, .12], [5120, .25, .05], [7050, .12, .025]], { serang: .0005 }); return rapi(x, .5); },
  makan: b => { const a = acakBerbenih(b + 111), x = kosong(.75); for (const t of [0, .2, .46]) { const f = a.antara(.93, 1.08); nada(x, t, [[2480 * f, .5, .045], [3920 * f, .35, .03], [6100 * f, .18, .018]], { serang: .0007 }); letup(x, t, a, 'pita', 1900, .8, .25, .01); } return rapi(x, .35); },
  minum: () => { const x = kosong(.75); [0, .2, .39].forEach((t, i) => { const a = Math.round(t * LAJU); let p = 0; for (let j = 0; j < .13 * LAJU; j++) { const u = j / (.13 * LAJU); p += TAU * (240 + i * 25 + 330 * u * u) / LAJU; x[a + j] += Math.sin(p) * Math.sin(u * Math.PI) ** 1.4; } }); return rapi(x, .45); },
  // laga
  ayun: b => { const a = acakBerbenih(b + 151), x = kosong(.24), s = saring(desis(x.length, a), 'pita', 900, .9); for (let i = 0; i < x.length; i++) { const u = i / x.length; x[i] = s[i] * Math.sin(u * Math.PI) ** 2; } return rapi(x, .5); },
  hantam: b => { const a = acakBerbenih(b + 161), x = kosong(.26); nada(x, 0, [[118 * a.antara(.9, 1.1), 1, .035], [64, .7, .05]], { geser: -3 }); letup(x, 0, a, 'pita', 1250, .7, 1.3, .012, .0008); return rapi(x, .75); },
  hantamKeras: b => { const a = acakBerbenih(b + 171), x = kosong(.45); nada(x, 0, [[86, 1.1, .07], [52, .9, .1]], { geser: -2 }); letup(x, 0, a, 'pita', 900, .6, 1.6, .024, .0008); letup(x, .02, a, 'rendah', 300, .7, 1, .06); return rapi(x, .8); },
  tepok: b => { const a = acakBerbenih(b + 181), x = kosong(.2); letup(x, 0, a, 'pita', 2300, .6, 1.5, .009, .0005); letup(x, .006, a, 'pita', 1100, .8, 1, .016); return rapi(x, .65); },
  hentakan: () => { const a = acakBerbenih(191), x = kosong(.9); nada(x, 0, [[58, 1.3, .16], [39, 1, .2]], { geser: -.8 }); letup(x, 0, a, 'rendah', 340, .7, 2, .09); letup(x, .05, a, 'pita', 700, .5, .5, .14, .02); return rapi(x, .85); },
  pecah: b => { const a = acakBerbenih(b + 192), x = kosong(.5); for (let i = 0; i < 9; i++) letup(x, a() * .2 * (i > 0), a, 'pita', a.antara(500, 2300), 1.6, a.antara(.4, 1), .014, .0006); nada(x, 0, [[180, .8, .04]], { geser: -2 }); return rapi(x, .7); },
  naikLevel: () => { const x = kosong(1.5); [[523, 0], [659, .1], [784, .2], [1047, .32]].forEach(([f, t], i) => nada(x, t, [[f, .8, i > 2 ? .34 : .13], [f * 2, .25, .08], [f * 3, .1, .04]])); nada(x, .32, [[659, .4, .3], [784, .4, .3]]); return rapi(x, .5); },
  klaksonTuktuk: () => { const x = kosong(.42); for (let i = 0; i < x.length; i++) { const t = i / LAJU, e = t < .12 ? naik(t, .006) * naik(.12 - t, .01) : t > .17 && t < .38 ? naik(t - .17, .006) * naik(.38 - t, .02) : 0; if (e > 0) for (const [f, k] of [[587, 1], [740, .7]]) for (let h = 1; h < 6; h++) x[i] += Math.sin(TAU * f * h * t) / h ** .9 * e * k; } saring(x, 'pita', 1500, .5); return rapi(x, .5); },
  burung1: b => kicau(b + 121, [[3900, 5200, .06], [4900, 3700, .07], [4200, 5500, .05]], .075), burung2: b => kicau(b + 131, [[3100, 3350, .05], [3350, 3050, .05], [3100, 3350, .05], [3350, 3050, .05]], .055), burung3: b => kicau(b + 141, [[4700, 3300, .13], [3600, 4500, .1]], .15),
};
function kicau(benih, isi, jarak) { const a = acakBerbenih(benih), n = 1 + Math.floor(a() * 2), x = kosong(n * isi.length * jarak + .25); for (let r = 0; r < n; r++) isi.forEach(([f0, f1, d], i) => { const m = Math.round((r * isi.length + i) * jarak * LAJU), v = a.antara(.96, 1.05); let p = 0; for (let j = 0; j < d * LAJU; j++) { const u = j / (d * LAJU); p += TAU * (f0 + (f1 - f0) * u) * v / LAJU; x[m + j] += Math.sin(p) * Math.sin(u * Math.PI) ** 1.2; } }); return rapi(x, .5); }

// ---------- bunyi yang diulang terus ----------
// Mesin: ledakan di silinder berulang f kali per detik, ditambah desis. Cepat-lambatnya diatur saat diputar
const mesin = (benih, f, silinder, kasar, terang) => () => { const n = LAJU * 1, x = new Float32Array(n), a = acakBerbenih(benih), k = Array.from({ length: silinder }, () => a.antara(.7, 1.15)), jarak = LAJU / f; for (let m = 0, i = 0; i < n; i = Math.round(++m * jarak)) { const g = k[m % silinder]; for (let j = 0; j < jarak * 2.2; j++) { const t = j / LAJU, q = (i + j) % n; x[q] += g * (Math.sin(TAU * f * 1.9 * t) * luruh(t, .012) + kasar * (a() * 2 - 1) * luruh(t, .006)); } } const d = saring(desis(n, a), 'pita', 750, .5); for (let i = 0; i < n; i++) x[i] += d[i] * .1; let y = new Float32Array(n * 2); y.set(x); y.set(x, n); y = saring(y, 'rendah', terang, .8).slice(n); return ulangLangsung(y, .8); }; // disaring dua putaran supaya sambungannya pas
function ulangLangsung(y, puncak) { let p = 1e-6, r = 0; for (const v of y) r += v; r /= y.length; for (let i = 0; i < y.length; i++) { y[i] -= r; p = Math.max(p, Math.abs(y[i])); } for (let i = 0; i < y.length; i++) y[i] *= puncak / p; return y; }
export const TERUS = {
  mesin: mesin(201, 40, 4, .25, 900), mesinDisel: mesin(202, 30, 4, .7, 1300), mesinTuktuk: mesin(203, 24, 1, .5, 1900),
  // dengung lalu lintas jauh
  kota: () => { const n = 9, a = acakBerbenih(211), x = saring(saring(desis(n * LAJU, a), 'rendah', 190, .6), 'tinggi', 38), y = saring(desis(n * LAJU, a), 'pita', 620, .5); for (let i = 0; i < x.length; i++) { const t = i / LAJU; x[i] = x[i] * 2.4 * (.75 + .25 * Math.sin(TAU * .13 * t + 1) * Math.sin(TAU * .31 * t)) + y[i] * .12 * (.6 + .4 * Math.sin(TAU * .21 * t)); } return ulang(x, 1.2, .8); },
  // jangkrik di malam hari
  malam: () => { const n = 6 * LAJU, x = new Float32Array(n); for (const [f, laju, ketuk, k, geser] of [[4150, 2, 3, 1, 0], [4620, 1.5, 4, .6, .21], [3780, 2.5, 2, .4, .4]]) for (let i = 0; i < n; i++) { const t = i / LAJU, u = ((t + geser) * laju) % 1, s = u * 13 / ketuk * ketuk, m = s < ketuk ? Math.sin((s % 1) * Math.PI) ** 2 : 0; x[i] += Math.sin(TAU * f * t) * m * k; } return ulangLangsung(x, .5); },
  // gumam orang banyak: beberapa suara tiruan yang kata-katanya tidak jelas
  ramai: () => { const n = 7.2 * LAJU, x = new Float32Array(n), a = acakBerbenih(221); for (let v = 0; v < 11; v++) { const f0 = a.antara(105, 235), s = new Float32Array(n), laju = a.antara(3.2, 4.8); let p = 0, buka = 0, tuju = 0, sisa = 0, nadaKini = 1; for (let i = 0; i < n; i++) { if (--sisa < 0) { tuju = a.peluang(.74) ? a.antara(.4, 1) : 0; sisa = LAJU / laju * a.antara(.6, 1.4); nadaKini = a.antara(.9, 1.14); } buka += (tuju - buka) * .0016; p += f0 * nadaKini / LAJU; p -= Math.floor(p); s[i] = (1 - 2 * p) * buka; } const m = a.antara(.85, 1.2), s2 = s.slice(); saring(s, 'pita', 520 * m, 2.2); saring(s2, 'pita', 1350 * m, 3); for (let i = 0; i < n; i++) x[i] += s[i] + s2[i] * .45; } return ulang(saring(x, 'rendah', 2200, .6), 1.2, .7); },
  // roda sepeda: ketukan gir halus dan gesekan ban
  roda: () => { const n = LAJU, a = acakBerbenih(231), x = saring(desis(n, a), 'pita', 1500, .4); for (let i = 0; i < n; i++) x[i] *= .22; for (let i = 0; i < 16; i++) { const t0 = i / 16 * n; for (let j = 0; j < 240; j++) { const t = j / LAJU; x[Math.floor(t0 + j) % n] += (Math.sin(TAU * 3400 * t) + .5 * (a() * 2 - 1)) * luruh(t, .0016) * .8; } } return ulangLangsung(x, .5); },
  // kipas angin di ruang kelas
  kipas: () => { const n = 4 * LAJU, a = acakBerbenih(241), x = saring(desis(Math.round(5 * LAJU), a), 'rendah', 420, .6); for (let i = 0; i < x.length; i++) { const t = i / LAJU; x[i] = x[i] * (.7 + .3 * Math.sin(TAU * 2.5 * t)) + .05 * Math.sin(TAU * 98 * t); } return ulang(x.slice(0, n + LAJU), 1, .6); },
};
