// Badan dan pakaian: kaki, sepatu, baju, lengan, tangan, leher, dan ransel.
import { halus, TAU } from '../inti/mat.js';
import { campurWarna, gelap, terang } from './jahit.js';

const tepiKain = w => (((w >> 16) & 255) > 170 ? terang(w, .11) : terang(w, .035)); // kerah dan lis sedikit lebih terang
const D = [['dada', 1]], H = [['pinggul', 1]], DH = [['dada', 1], ['pinggul', 1]];
const persegi = n => s => (Math.abs(Math.cos(s)) ** n + Math.abs(Math.sin(s)) ** n) ** (-1 / n), PADAT = persegi(2.35); // penampang badan: sedikit persegi, bukan tabung
const bagi = (d, k) => s => { const x = Math.sin(s), t = 1 - Math.abs(x) * .5; return [['pinggul', d], ['pahaKi', k * (Math.max(0, x) + t * .5)], ['pahaKa', k * (Math.max(0, -x) + t * .5)]]; };
const bagiBawah = (d, k, m) => s => { const x = Math.sin(s), ki = Math.max(0, x) + .3, ka = Math.max(0, -x) + .3; return [['pinggul', d], ['pahaKi', k * ki], ['pahaKa', k * ka], x > 0 ? ['lututKi', m * ki] : ['lututKa', m * ka]]; };
const lipit = (n, k) => s => 1 + k * Math.sin(s * n) + k * .45 * Math.sin(s * (n * 2 + 1) + 1);

export function kaki(j, { P, L, jubah, bawah, sepatu }) {
  const n = j.rinci ? 16 : 9;
  for (const [s, x] of [['Ki', 1], ['Ka', -1]]) {
    const a = 'paha' + s, b = 'lutut' + s, c = 'kaki' + s, e = jubah ? .72 : P ? .96 : 1, q = (p, r, w, bb, o = {}) => ({ p: [x * p[0], p[1], p[2]], r, w, b: bb, ...o });
    j.kain('celana', () => j.pipa([q([.062, .99, 0], [.068 * L * e, .088 * L * e], bawah, [['pinggul', 1], [a, 1]]), q([.08, .88, 0], [.081 * L * e, .094 * L * e], bawah, [[a, 1]]), q([.088, .74, .003], [.074 * L * e, .083 * L * e], bawah, [[a, 1]]), q([.091, .6, .008], [.061 * e, .068 * e], bawah, [[a, 5], [b, 1]]), q([.092, .53, .011], [.056 * e, .062 * e], bawah, [[a, 2], [b, 1]]), q([.092, .48, .01], [.055 * e, .061 * e], bawah, [[a, 1], [b, 2]]), q([.093, .38, 0], [.056 * e, .063 * e], bawah, [[b, 1]]), q([.093, .25, -.01], [.05 * e, .056 * e], bawah, [[b, 1]]), q([.093, .15, -.013], [.0475 * e, .054 * e], bawah, [[b, 1]]), q([.093, .115, -.011], [.052 * e, .058 * e], bawah, [[b, 3], [c, 1]]), q([.093, .093, -.012], [.049 * e, .056 * e], gelap(bawah, .82), [[b, 2], [c, 1]])], n));
    // sepatu: cincin dari tumit ke ujung kaki
    const kulitSepatu = sepatu, putih = P ? 0xefe9de : terang(sepatu, .3), kp = P ? .9 : 1, S = (z, w, h, y0, warna) => ({ p: [x * (.094 + Math.max(0, z) * .05), y0 + h / 2, z * kp], r: [w * kp, h / 2], w: warna, b: [[c, 1]], g: persegi(3.6) });
    j.pipa([S(-.08, .024, .05, .012, kulitSepatu), S(-.073, .0345, .078, .012, kulitSepatu), S(-.05, .0385, .095, .014, kulitSepatu), S(-.012, .04, .1, .016, kulitSepatu), S(.024, .0405, .097, .016, kulitSepatu), S(.052, .042, .083, .016, kulitSepatu), S(.082, .0445, .068, .016, kulitSepatu), S(.108, .0452, .0585, .016, kulitSepatu), ...(j.rinci ? [S(.1084, .0452, .0585, .016, gelap(sepatu, .62)), S(.1106, .0453, .0578, .016, gelap(sepatu, .62)), S(.111, .0453, .0576, .016, kulitSepatu)] : []), S(.138, .0425, .05, .016, kulitSepatu), S(.158, .0345, .042, .017, kulitSepatu), S(.17, .02, .03, .02, kulitSepatu)], j.rinci ? 14 : 8, { acuan: [0, 1, 0] });
    j.pipa([S(-.0885, .024, .03, 0, putih), S(-.08, .0365, .032, 0, putih), S(-.04, .0425, .031, 0, putih), S(.03, .044, .029, 0, putih), S(.09, .0485, .029, 0, putih), S(.137, .0458, .03, 0, putih), S(.163, .037, .031, .001, putih), S(.177, .021, .028, .003, putih)], j.rinci ? 14 : 8, { acuan: [0, 1, 0] });
    if (!j.rinci) continue; j.garis = 0; const sx = z => x * (.094 + Math.max(0, z) * .05), g = gelap(sepatu, .62); if (!P) { for (let i = 0; i < 5; i++) { const z = .05 + i * .0125, y = [.103, .0955, .0885, .083, .078][i]; j.pipa([-1, -.4, .4, 1].map(k => ({ p: [sx(z) + k * .0165, y - Math.abs(k) * .004, (z + (i % 2 ? k : -k) * .003)], r: [.0022, .0024], w: gelap(sepatu, .8), b: [[c, 1]] })), 5, { acuan: [0, 1, 0] }); } }
    j.garis = 1;
  }
}

// profil badan: [tinggi, setengah lebar, setengah tebal]
const PRIA = [[.99, .149, .112], [1.07, .1365, .103], [1.17, .146, .107], [1.265, .163, .115], [1.345, .171, .1155], [1.395, .158, .103], [1.432, .12, .084], [1.462, .082, .068], [1.484, .06, .058]];
const WANITA = [[.99, .15, .114], [1.07, .1215, .095], [1.17, .13, .1], [1.265, .144, .113], [1.345, .15, .109], [1.395, .14, .095], [1.432, .11, .08], [1.462, .076, .064], [1.484, .055, .054]];

export function badan(j, r, { P, L, warna, kulit, n }) {
  const T = P ? WANITA : PRIA, z = .5 + L * .5, c = (y, rx, rz, w, b, x = {}) => ({ p: [0, y, x.z || 0], r: [rx * L, rz * z], w, b, g: PADAT, ...x }), tulang = y => (y < 1 ? H : y < 1.1 ? DH : D), atas = w => { const q = T.map(([y, a, b]) => c(y, a, b, w, tulang(y))); if (!P && !r.jubah && r.baju === 0) { const n = q.length - 1; q[n] = { ...q[n], w: kulit }; q.splice(n, 0, { ...q[n - 1], w: kulit }); } return q; }, depan = (y, t = .002) => { let i = 0; while (i < T.length - 2 && y > T[i + 1][0]) i++; const k = Math.min(1, Math.max(0, (y - T[i][0]) / (T[i + 1][0] - T[i][0]))); return (T[i][2] + (T[i + 1][2] - T[i][2]) * k) * z + t; };
  const jubah = r.jubah || (P && r.baju === 1);
  if (jubah) { // gamis perempuan atau jalabiya
    const t = r.jubah ? .115 : .095, g = lipit(7, .04); j.kain('jubah', () => j.pipa([c(t, .232, .205, gelap(warna, .8), bagiBawah(.08, .35, .65), { g }), c(t + .028, .231, .204, gelap(warna, .8), bagiBawah(.08, .35, .65), { g }), c(t + .028, .231, .204, warna, bagiBawah(.08, .35, .65), { g }), c(.36, .205, .182, warna, bagiBawah(.1, .62, .34), { g }), c(.62, .18, .153, warna, bagi(.16, .84), { g: lipit(7, .022) }), c(.85, .168, .138, warna, bagi(.4, .6), { g: lipit(5, .01) }), ...atas(warna)], n));
    if (P) sabuk(j, c, T, terang(warna, .4)); else { j.pipa([c(1.478, .067, .064, terang(warna, .16), D, { g: undefined }), c(1.512, .058, .058, terang(warna, .16), D, { g: undefined })], n - 6); kancing(j, depan, [1.42, 1.37, 1.32], 0x8a7a62); belahan(j, T, depan, 1.28, 1.475, .014, gelap(warna, .88)); }
  } else if (P) { // tunik atau kardigan panjang
    const y = r.baju === 0 ? .56 : .76, sempit = r.baju === 2 ? .9 : 1, w = r.baju === 2 ? (r.dalam ?? 0xeee8de) : warna, g = lipit(8, .028); j.kain('jubah', () => j.pipa([c(y, .19 * sempit, .163 * sempit, gelap(w, .8), bagi(.2, .8), { g }), c(y + .022, .189 * sempit, .162 * sempit, gelap(w, .8), bagi(.2, .8), { g }), c(y + .022, .189 * sempit, .162 * sempit, w, bagi(.2, .8), { g }), c(.86, .17 * (sempit + .05 * (sempit < 1)), .137 * (sempit + .05 * (sempit < 1)), w, bagi(.45, .55), { g: lipit(5, .012) }), ...atas(w)], n, { sampai: [0, .86] }));
    if (r.baju === 0) sabuk(j, c, T, gelap(warna, .66)); else jaket(j, T, warna, .46, bagi(.25, .75), .5, L, z);
  } else { // kemeja, koko, jaket, kaus
    const gaya = r.baju, w = gaya === 2 ? (r.dalam ?? 0xe9e6e2) : warna, y = [.875, .77, .9, .895][gaya], ekor = gaya === 0 ? s => -.026 * Math.cos(s * 2) : undefined; j.kain(gaya === 0 || gaya === 1 ? 'kemeja' : 'kaus', () => j.pipa([c(y, .168, .127, gelap(w, .82), bagi(.55, .45), { y: ekor }), c(y + .012, .168, .1265, w, bagi(.55, .45), { y: ekor }), c(.94, .158, .119, w, bagi(.8, .2)), ...atas(w)], n));
    if (gaya === 0) kemeja(j, T, w, kulit, depan, z); else if (gaya === 1) { j.pipa([c(1.474, .068, .066, gelap(w, .92), D, { g: undefined }), c(1.513, .059, .06, gelap(w, .92), D, { g: undefined })], n - 6); belahan(j, T, depan, 1.2, 1.474, .017, gelap(w, .86)); kancing(j, depan, [1.44, 1.385, 1.33, 1.275], 0xe9dfc6); }
    else if (gaya === 2) jaket(j, T, warna, .5, bagi(.6, .4), .855, L, z); else j.pipa([c(1.463, .084, .071, gelap(w, .8), D, { g: undefined }), c(1.484, .071, .065, gelap(w, .8), D, { g: undefined })], n - 4, { tutupAkhir: false, tutupAwal: false });
  }
}
function sabuk(j, c, T, w) { const g = PADAT; j.pipa([c(1.052, T[1][1] * 1.075, T[1][2] * 1.09, w, DH, { g }), c(1.084, T[1][1] * 1.075, T[1][2] * 1.09, w, DH, { g })], j.rinci ? 28 : 14, { tutupAwal: false, tutupAkhir: false }); }
function belahan(j, T, depan, y0, y1, l, w) { const ys = [y0, .94, ...T.map(q => q[0]).filter(y => y > y0 + .01 && y < y1 - .01), y1].filter((y, i, a) => i === 0 || y > a[i - 1]); j.lembar(ys.map(y => { return [-1, 1].map(a => [[a * l, y, depan(y, .0035)], y < 1.1 ? H : D]); }), w); }
function kancing(j, depan, ys, w) { if (!j.rinci) return; j.garis = 0; for (const y of ys) j.bola([0, y, depan(y, .005)], [.0058, .0058, .003], w, y < 1.1 ? H : D, { sisi: 7, tinggi: 5 }); j.garis = 1; }

function kemeja(j, T, w, kulit, depan, z) { // kerah terbuka, lis kancing, dan sedikit dada terlihat
  belahan(j, T, depan, .9, 1.378, .0135, tepiKain(w)); kancing(j, depan, [.955, 1.03, 1.105, 1.18, 1.255, 1.33], terang(w, .55));
  const bayang = campurWarna(kulit, 0x5a2630, .5); j.lembar([[1.375, .001], [1.405, .015], [1.44, .031], [1.474, .046]].map(([y, l], k) => [-1, -.6, 0, .6, 1].map(a => [[a * l, y, depan(Math.min(y, 1.44), .0065) - Math.max(0, y - 1.44) * .55 - Math.abs(a) * l * .22], D])), (v, u) => (Math.abs(u - .5) > .38 ? bayang : v < .2 ? campurWarna(kulit, bayang, .4) : kulit));
  // kerah: a = sudut dari depan; ujung kerah runcing menghadap ke bawah
  const tepi = tepiKain(w); for (const x of [1, -1]) { const t = [.36, .62, .95, 1.4, 1.9, 2.5, Math.PI], baris = [t.map(a => [[x * Math.sin(a) * .0655, 1.476 + .034 * halus(.4, 2.2, a), Math.cos(a) * .0665 + .001], D]), t.map(a => [[x * Math.sin(a) * .0685, 1.481 + .036 * halus(.4, 2.2, a), Math.cos(a) * .0695 + .002], D]), t.map((a, i) => [[x * (Math.sin(a) * .096 + [.026, .013, .002, 0, 0, 0, 0][i]), 1.448 - [.046, .024, .004, 0, 0, 0, 0][i] + .024 * halus(1, 2.4, a), Math.cos(a) * .084 + [.024, .026, .014, .002, 0, 0, 0][i]], D])]; j.lembar(baris, tepi, x > 0); j.lembar(baris.slice(1).map(b => b.map(([p, q]) => [[p[0] * .97, p[1] - .001, p[2] * .97], q])), gelap(w, .6), x < 0); }
}

function jaket(j, T, warna, buka, bobot, y0, L, z) { // jaket atau kardigan yang terbuka di depan
  const n = j.rinci ? 24 : 12, W = T === WANITA ? .012 : .013, profil = [[y0, y0 < .6 ? .205 : .186, y0 < .6 ? .178 : .148, bobot], [.84, .181, .148, bobot], ...T.map(([y, a, b]) => [y, a + W, b + W, y < 1 ? H : y < 1.1 ? DH : D])].filter((q, i) => i === 0 || q[0] > y0 + .03);
  const baris = (b0, b1, m, k, d = 0) => profil.map(([y, rx, rz, b]) => Array.from({ length: m + 1 }, (_, i) => { const s = b0 + (b1 - b0) * i / m, g = PADAT(s); return [[Math.sin(s) * rx * L * k * g, y + d, Math.cos(s) * rz * z * k * g], typeof b === 'function' ? b(s) : b]; }));
  j.kain('kemeja', () => { j.lembar(baris(buka, TAU - buka, n, 1), warna); }); j.lembar(baris(buka, TAU - buka, n, .982), gelap(warna, .5), true); for (const [a, b] of [[buka - .04, buka + .1], [TAU - buka - .1, TAU - buka + .04]]) j.lembar(baris(a, b, 2, 1.012), gelap(warna, .8));
  j.pipa([1.462, 1.482, 1.5].map((y, k) => ({ p: [0, y, -.004], r: [.098 - k * .013, .083 - k * .008], w: gelap(warna, .84), b: D, g: s => 1 - .16 * Math.max(0, Math.cos(s)) })), n, { tutupAwal: false, tutupAkhir: false });
}

export function lengan(j, r, { P, L, warna, kulit }) {
  const jubah = r.jubah || (P && r.baju === 1), pendek = !P && !r.jubah && r.baju === 3, gulung = !P && !r.jubah && r.baju === 0, n = j.rinci ? 14 : 8, lebar = jubah || P ? 1 : 0, tebal = !P && r.baju === 2 ? .004 : 0, X = P ? .9 : 1;
  for (const [s, x] of [['Ki', 1], ['Ka', -1]]) {
    const a = 'lengan' + s, b = 'siku' + s, t = 'tangan' + s, S = x * X, AD = [['dada', 2], [a, 1]], q = (p, l, d, w, bb) => ({ p: [S * p[0], p[1], p[2]], r: [l, d], w, b: bb }), k = P ? .87 : 1;
    const bahu = [q([.085, 1.404, -.006], .034 * L * k, .046 * k, warna, D), q([.122, 1.398, -.007], .0435 * L * k, .053 * k, warna, D), q([.15, 1.386, -.008], .0495 * L * k + tebal, .0565 * k + tebal, warna, AD), q([.172, 1.364, -.0085], .0515 * L * k + tebal, .057 * k + tebal, warna, [['dada', 1], [a, 2]]), q([.186, 1.332, -.0095], .0508 * L * k + tebal, .0555 * k + tebal, warna, [['dada', 1], [a, 6]]), q([.197, 1.285, -.012], .0478 * L * k + tebal, .052 * k + tebal, warna, [[a, 1]])], op = { acuan: [0, 0, 1] };
    const kulitLengan = [q([.209, 1.24, -.013], .037 * k, .0395 * k, kulit, [[a, 1]]), q([.219, 1.18, -.015], .034 * k, .036 * k, kulit, [[a, 2], [b, 1]]), q([.2225, 1.145, -.0145], .0335 * k, .036 * k, kulit, [[a, 1], [b, 2]]), q([.231, 1.085, -.008], .0335 * k, .0345 * k, kulit, [[b, 1]]), q([.244, 1, .004], .0265 * k, .0285 * k, kulit, [[b, 1]]), q([.2545, .935, .0115], .0205 * k, .025 * k, kulit, [[b, 2], [t, 1]]), q([.2575, .905, .0145], .0195 * k, .026 * k, kulit, [[t, 1]])];
    if (pendek) { j.kain('kaus', () => j.pipa([...bahu, q([.2065, 1.235, -.0125], .05 * L, .053, warna, [[a, 1]]), q([.2075, 1.228, -.0125], .0485 * L, .0515, gelap(warna, .74), [[a, 1]])], n, op)); j.pipa(kulitLengan, n, op); }
    else if (gulung) { j.kain('lengan', () => j.pipa([...bahu, q([.2135, 1.215, -.0145], .0455 * L, .0475, warna, [[a, 4], [b, 1]]), q([.2205, 1.155, -.0145], .0445 * L, .0465, warna, [[a, 1], [b, 1]]), q([.2275, 1.108, -.0105], .0425 * L, .0445, warna, [[b, 1]])], n, op)); const m = tepiKain(warna); for (const [y0, y1, e] of [[1.12, 1.092, 0], [1.1, 1.068, .002]]) j.pipa([q([.2255 + (1.12 - y0) * .15, y0, -.0115], .0425 + e, .0445 + e, m, [[b, 1]]), q([.227 + (1.12 - y0) * .15, (y0 + y1) / 2, -.0095], .0462 + e, .0482 + e, m, [[b, 1]]), q([.2295 + (1.12 - y0) * .15, y1, -.007], .043 + e, .045 + e, gelap(m, .8), [[b, 1]])], n, op); j.pipa(kulitLengan.slice(3), n, op); }
    else { const u = lebar * .011, m = q([.2525, .945, .0105], .0335 * k + u * 1.6, .0365 * k + u * 1.6, warna, [[b, 1]]); j.kain('lengan', () => j.pipa([...bahu, q([.2135, 1.215, -.0145], .0435 * L * k + tebal, .046 * k + tebal, warna, [[a, 4], [b, 1]]), q([.2205, 1.155, -.0145], .0425 * k + tebal, .045 * k + tebal, warna, [[a, 1], [b, 1]]), q([.233, 1.07, -.006], .0405 * k + tebal + u * .6, .0425 * k + tebal + u * .6, warna, [[b, 1]]), m, { ...m, w: gelap(warna, .8) }, q([.2555, .92, .013], .033 * k + u * 1.6, .036 * k + u * 1.6, gelap(warna, .8), [[b, 1]])], n, op)); j.pipa(kulitLengan.slice(4), n, op); }
    tangan(j, S, t, kulit, P ? .88 : 1);
  }
}

function tangan(j, S, t, kulit, k) { // telapak menghadap paha, jari sedikit menekuk
  const b = [[t, 1]], x0 = S * .2585, y0 = .905, z0 = .0165; j.pipa([[0, 0, 0, .0165, .0235], [.0005, -.022, .001, .0165, .033], [.0005, -.052, .002, .0155, .039], [-.001, -.08, .002, .0125, .0375], [-.0025, -.092, .002, .0085, .034]].map(([dx, dy, dz, l, d]) => ({ p: [x0 + Math.sign(S) * dx, y0 + dy * k, z0 + dz], r: [l * k, d * k], w: kulit, b })), j.rinci ? 12 : 7, { acuan: [0, 0, 1] });
  const jari = [[.0275, .066, .0082], [.0095, .0745, .0086], [-.0085, .069, .0082], [-.0255, .054, .0072]]; if (!j.rinci) { j.pipa([[0, -.085, .031, .008], [-.004, -.125, .029, .0075], [-.012, -.158, .02, .005]].map(([dx, dy, d, l]) => ({ p: [x0 + Math.sign(S) * dx, y0 + dy * k, z0], r: [l * k, d * k], w: kulit, b })), 6, { acuan: [0, 0, 1] }); return; }
  for (const [dz, l, r] of jari) j.pipa([[0, 0, 1], [-.001, .3, 1.02], [-.004, .55, .93], [-.0085, .8, .86], [-.013, .95, .66], [-.0145, 1, .3]].map(([dx, u, q]) => ({ p: [x0 + Math.sign(S) * (dx - .001), y0 - (.084 + l * u) * k, z0 + .002 + dz * k * (1 + u * .06)], r: [r * q * k * .95, r * q * k], w: u > .9 ? terang(kulit, .1) : kulit, b })), 7, { acuan: [0, 0, 1] });
  j.pipa([[-.002, -.018, .022, 1.15], [-.006, -.042, .043, 1.1], [-.0095, -.066, .0535, .95], [-.012, -.085, .0575, .74], [-.013, -.094, .058, .3]].map(([dx, dy, dz, q]) => ({ p: [x0 + Math.sign(S) * dx, y0 + dy * k, z0 + dz * k], r: [.0098 * q * k, .0098 * q * k], w: kulit, b })), 8, { acuan: [0, 0, 1] });
}

export function leher(j, kulit, P) { const k = P ? .86 : 1, KD = [['dada', 1], ['kepala', 1]], K = [['kepala', 1]]; j.kain('leher', () => j.pipa([{ p: [0, 1.437, -.004], r: [.092, .07], w: kulit, b: D, g: PADAT }, { p: [0, 1.466, -.008], r: [.066 * k, .06 * k], w: kulit, b: D }, { p: [0, 1.492, -.012], r: [.0535 * k, .055 * k], w: kulit, b: [['dada', 3], ['kepala', 1]] }, { p: [0, 1.525, -.0145], r: [.0495 * k, .0535 * k], w: kulit, b: KD }, { p: [0, 1.558, -.015], r: [.0495 * k, .0555 * k], w: kulit, b: K }, { p: [0, 1.592, -.018], r: [.053 * k, .058 * k], w: kulit, b: K }], j.rinci ? 20 : 10)); }

export function ransel(j, w, P, L) { const z = -.112 * (.5 + L * .5), X = (P ? .9 : 1) * (.6 + L * .4); j.kotak([0, 1.255, z - .064], [.255, .35, .125], w, D, [.04, 0, 0], .16); j.kotak([0, 1.18, z - .134], [.195, .165, .045], gelap(w, .82), D, [.04, 0, 0], .16); j.kotak([0, 1.4, z - .068], [.243, .034, .12], gelap(w, .8), D, [.04, 0, 0], .1); if (j.rinci) { j.garis = 0; j.kotak([0, 1.268, z - .1585], [.17, .005, .004], 0xb9b2a4, D, [.04, 0, 0], 0); j.kotak([.06, 1.258, z - .161], [.006, .02, .004], 0xd8d2c4, D, [.04, 0, 0], 0); j.garis = 1; }
  for (const x of [1, -1]) j.pipa([[.09, 1.445, -.086], [.1, 1.474, -.03], [.102, 1.464, .038], [.106, 1.39, .1], [.112, 1.29, .122], [.126, 1.18, .108], [.146, 1.11, .058], [.15, 1.09, -.03], [.115, 1.09, -.1]].map(p => ({ p: [x * p[0] * X, p[1] + (P ? .004 : 0), p[2] * (.5 + L * .5)], r: [.0185, .006], w: gelap(w, .88), b: D })), 7, { acuan: [0, .25, 1] }); }
