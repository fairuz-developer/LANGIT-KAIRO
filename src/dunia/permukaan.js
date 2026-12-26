// Gambar permukaan tanah: peta dilukis sekali di kanvas, lalu ditempel ke tanah.
import * as T from 'three';
import { ALUN, BUKIT, JALAN, NAIK, OASIS } from './peta.js';
import { LANGKAH, SISI, X0, Z0, tinggiKisi } from './tanah.js';
import { acakBerbenih, TAU } from '../inti/mat.js';

export function lukisPeta(ukuran = 1024) {
  const kanvas = document.createElement('canvas'); kanvas.width = kanvas.height = ukuran;
  const g = kanvas.getContext('2d'), acak = acakBerbenih(9), luas = SISI * LANGKAH; g.scale(ukuran / luas, ukuran / luas); g.translate(-X0, -Z0);
  g.fillStyle = '#fbdc9c'; g.fillRect(X0, Z0, luas, luas);
  const bercak = (n, warna, r0, r1, di) => { g.fillStyle = warna; for (let i = 0; i < n; i++) { const [x, z] = di ? di() : [X0 + acak() * luas, Z0 + acak() * luas]; g.beginPath(); g.ellipse(x, z, acak.antara(r0, r1), acak.antara(r0, r1) * .5, acak.antara(0, 3), 0, TAU); g.fill(); } };
  bercak(260, '#ffe8b4', 3, 11); bercak(200, '#f3c985', 2, 8);
  const lingkar = (x, z, r, w) => { g.fillStyle = w; g.beginPath(); g.arc(x, z, r, 0, TAU); g.fill(); };
  // bukit: batuan berlapis dan rumput kering
  for (const [r, w] of [[84, '#f5c17c'], [76, '#eba665'], [64, '#df8f58'], [53, '#eec083'], [46, '#f8dfaa']]) { g.fillStyle = w; g.beginPath(); for (let i = 0; i <= 60; i++) { const a = i / 60 * TAU, q = r + Math.sin(a * 7) * 1.6 + Math.sin(a * 13 + 2) * 1.1; g.lineTo(BUKIT.x + Math.cos(a) * q * BUKIT.lebar, BUKIT.z + Math.sin(a) * q); } g.fill(); }
  bercak(80, '#b4c45c', .8, 2.8, () => { const a = acak() * TAU, r = acak.antara(50, 84); return [Math.cos(a) * r * 1.1, BUKIT.z + Math.sin(a) * r]; });
  // ladang hijau di timur
  for (let i = 0; i < 26; i++) { const x = 92 + (i % 4) * 12 + acak.antara(-2, 2), z = -44 + Math.floor(i / 4) * 13 + acak.antara(-2, 2); g.save(); g.translate(x, z); g.rotate(.18); g.fillStyle = '#a5794c'; g.fillRect(-5.6, -5.8, 11.2, 11.6); for (let k = 0; k < 6; k++) { g.fillStyle = k % 2 ? '#7fbf58' : '#a4d162'; g.fillRect(-5.2, -5.3 + k * 1.8, 10.4, 1.5); } g.restore(); }
  // oasis
  lingkar(OASIS.x, OASIS.z, OASIS.r + 13, '#b9c065'); lingkar(OASIS.x, OASIS.z, OASIS.r + 8, '#86b85a'); lingkar(OASIS.x, OASIS.z, OASIS.r + 1.5, '#e9cf93');
  bercak(60, '#9cc75f', .7, 2.4, () => { const a = acak() * TAU, r = acak.antara(OASIS.r + 3, OASIS.r + 14); return [OASIS.x + Math.cos(a) * r, OASIS.z + Math.sin(a) * r]; });
  // lantai kota
  g.fillStyle = '#ecc68d'; g.beginPath(); for (const p of [[-13, 154], [-50, 150], [-79, 122], [-79, 40], [-44, 14], [0, 8], [46, 14], [82, 38], [78, 122], [48, 148], [2, 154]]) g.lineTo(...p); g.fill(); bercak(120, '#dfb478', .8, 3, () => [acak.antara(-76, 78), acak.antara(16, 148)]);
  // jalan dengan batu-batu
  const garis = (t, w, warna) => { g.strokeStyle = warna; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); t.forEach(p => g.lineTo(p[0], p[1])); g.stroke(); };
  const jalan = [...NAIK.map(j => [j.titik, j.lebar]), ...JALAN.slice(1).map(j => [j.titik, j.lebar]), [JALAN[0].titik, JALAN[0].lebar]];
  jalan.forEach(([t, w]) => garis(t, w + .9, '#b98656')); jalan.forEach(([t, w]) => garis(t, w, '#ffe9c0'));
  for (const [t, w] of jalan) for (let i = 0; i < t.length - 1; i++) { const [ax, az] = t[i], [bx, bz] = t[i + 1], p = Math.hypot(bx - ax, bz - az), n = p * w * .42; for (let k = 0; k < n; k++) { const u = acak(), v = (acak() - .5) * (w - .8), x = ax + (bx - ax) * u - (bz - az) / p * v, z = az + (bz - az) * u + (bx - ax) / p * v; g.fillStyle = acak.pilih(['#f2d29c', '#fff6dd', '#eac58c', '#f8dfae']); g.beginPath(); g.ellipse(x, z, acak.antara(.3, .62), acak.antara(.22, .4), acak() * 3, 0, TAU); g.fill(); } }
  // alun-alun: bintang delapan
  lingkar(ALUN.x, ALUN.z, ALUN.r + .5, '#b98656'); lingkar(ALUN.x, ALUN.z, ALUN.r, '#f6e2bb');
  const bintang = (x, z, r, r2, n, warna) => { g.fillStyle = warna; g.beginPath(); for (let i = 0; i < n * 2; i++) { const a = i / n * Math.PI, q = i % 2 ? r2 : r; g.lineTo(x + Math.cos(a) * q, z + Math.sin(a) * q); } g.fill(); };
  bintang(ALUN.x, ALUN.z, 15.5, 11, 16, '#e08a5e'); bintang(ALUN.x, ALUN.z, 14.3, 10, 16, '#f6e2bb'); bintang(ALUN.x, ALUN.z, 11.6, 7.4, 8, '#2aa59f'); bintang(ALUN.x, ALUN.z, 10, 6.4, 8, '#f6e2bb'); bintang(ALUN.x, ALUN.z, 7.8, 5.6, 8, '#e08a5e');
  // pelataran benteng
  const z = -96; g.fillStyle = '#c4905c'; g.fillRect(-24.5, z - 10.5, 61, 27); g.fillStyle = '#f4e0b8'; g.fillRect(-24, z - 10, 60, 26); for (let i = 0; i < 20; i++) for (let j = 0; j < 8; j++) if ((i + j) % 2) { g.fillStyle = (i + j) % 4 === 1 ? '#e9b98a' : '#eccf9b'; g.fillRect(-24 + i * 3, z - 10 + j * 3.25, 3, 3.25); }
  bintang(0, -84, 5, 3.4, 8, '#2aa59f'); bintang(0, -84, 3.9, 2.6, 8, '#f4e0b8');
  return kanvas;
}

export function buatTanah(kanvas, bahan) {
  const grup = new T.Group(), P = 25, luas = SISI * LANGKAH, n = P + 1;
  const arah = (i, j) => { const a = tinggiKisi(i - 1, j) - tinggiKisi(i + 1, j), b = tinggiKisi(i, j - 1) - tinggiKisi(i, j + 1), c = 2 * LANGKAH, l = Math.hypot(a, b, c); return [a / l, c / l, b / l]; };
  const idx = []; for (let j = 0; j < P; j++) for (let i = 0; i < P; i++) { const a = j * n + i; idx.push(a, a + n, a + 1, a + 1, a + n, a + n + 1); }
  for (let bj = 0; bj < SISI; bj += P) for (let bi = 0; bi < SISI; bi += P) {
    const pos = [], nor = [], uv = []; for (let j = 0; j <= P; j++) for (let i = 0; i <= P; i++) { const x = X0 + (bi + i) * LANGKAH, z = Z0 + (bj + j) * LANGKAH; pos.push(x, tinggiKisi(bi + i, bj + j), z); nor.push(...arah(bi + i, bj + j)); uv.push((x - X0) / luas, 1 - (z - Z0) / luas); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setAttribute('nyala', new T.Float32BufferAttribute(new Float32Array(pos.length / 3), 1)); g.setIndex(idx);
    const m = new T.Mesh(g, bahan); m.receiveShadow = true; grup.add(m);
  }
  return grup;
}
