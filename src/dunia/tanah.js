// Bentuk tanah: rata di kota, menanjak di Bukit Benteng, bergelombang di gurun.
import { BUKIT, DUNIA, KOTA, NAIK, OASIS } from './peta.js';
import { campur, dekatGaris, derau, halus, jepit } from '../inti/mat.js';

export const LANGKAH = 2, SISI = 200, X0 = DUNIA.x - 200, Z0 = DUNIA.z - 200;

function rumus(x, z) {
  // 1. gundukan pasir, hilang di dekat kota
  const luar = Math.max(KOTA.x0 - x, x - KOTA.x1, KOTA.z0 - z, z - KOTA.z1);
  let h = (derau(x * .035, z * .035) * 3.4 + derau(x * .11, z * .11) * .7 - 1.2) * halus(0, 26, luar);
  // 2. kolam oasis
  const o = Math.hypot(x - OASIS.x, z - OASIS.z);
  h = campur(h, -1.3 + halus(OASIS.r * .5, OASIS.r + 3, o) * 1.6, 1 - halus(OASIS.r + 2, OASIS.r + 12, o));
  // 3. bukit
  const d = Math.hypot((x - BUKIT.x) / BUKIT.lebar, z - BUKIT.z), n = halus(BUKIT.r0, BUKIT.r0 + 10, d) * (derau(x * .09, z * .09) - .5) * 5;
  const b = 1 - halus(BUKIT.r0, BUKIT.r1, d + n);
  h = campur(h, BUKIT.h, b);
  // 4. jalan naik diratakan mengikuti tingginya
  for (const j of NAIK) { const p = dekatGaris(j.titik, x, z); h = campur(p.tinggi, h, halus(j.lebar / 2 + .6, j.lebar / 2 + 5.5, p.jarak)); }
  // 5. tepi dunia naik sedikit supaya cakrawala tidak kosong
  return h + halus(DUNIA.r + 4, DUNIA.r + 30, Math.hypot(x - DUNIA.x, z - DUNIA.z)) * 9;
}

const N = SISI + 1, data = new Float32Array(N * N);
for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) data[j * N + i] = rumus(X0 + i * LANGKAH, Z0 + j * LANGKAH);

export const tinggiKisi = (i, j) => data[jepit(j, 0, SISI) * N + jepit(i, 0, SISI)];

// Tinggi tanah di titik mana pun, persis sama dengan segitiga yang digambar.
export function tinggiTanah(x, z) {
  const fx = jepit((x - X0) / LANGKAH, 0, SISI - .001), fz = jepit((z - Z0) / LANGKAH, 0, SISI - .001);
  const i = Math.floor(fx), j = Math.floor(fz), u = fx - i, v = fz - j, k = j * N + i;
  const a = data[k], b = data[k + 1], c = data[k + N], d = data[k + N + 1];
  return u + v < 1 ? a + (b - a) * u + (c - a) * v : d + (c - d) * (1 - u) + (b - d) * (1 - v);
}

// Kemiringan tanah: arah turun dan nilai 1 (rata) sampai 0 (tegak).
export function lerengTanah(x, z) {
  const e = .7, dx = (tinggiTanah(x + e, z) - tinggiTanah(x - e, z)) / (2 * e), dz = (tinggiTanah(x, z + e) - tinggiTanah(x, z - e)) / (2 * e);
  const p = Math.hypot(dx, dz) || 1e-6;
  return { rata: 1 / Math.hypot(1, dx, dz), turunX: -dx / p, turunZ: -dz / p };
}
