// Hitungan kecil yang dipakai di mana-mana.
export const TAU = Math.PI * 2;
export const jepit = (n, a, b) => Math.min(b, Math.max(a, n));
export const campur = (a, b, t) => a + (b - a) * t;
export const halus = (a, b, x) => { const t = jepit((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

// Mendekati nilai tujuan dengan mulus; hasilnya sama di 30 maupun 120 gambar per detik.
export const dekati = (a, b, cepat, dt) => campur(a, b, 1 - Math.exp(-cepat * dt));

// Selisih dua sudut lewat jalan terpendek (-PI sampai PI).
export const bedaSudut = (dari, ke) => { let d = (ke - dari) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };

// Angka acak dengan benih: benih yang sama selalu memberi kota yang sama.
export function acakBerbenih(benih) {
  let a = benih >>> 0;
  const acak = () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  acak.antara = (x, y) => x + (y - x) * acak();
  acak.pilih = daftar => daftar[Math.floor(acak() * daftar.length)];
  acak.peluang = p => acak() < p;
  return acak;
}

// Derau halus 2D untuk gundukan pasir dan bercak warna.
const kisi = (x, z) => { const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return s - Math.floor(s); };
export function derau(x, z) {
  const i = Math.floor(x), j = Math.floor(z), u = halus(0, 1, x - i), v = halus(0, 1, z - j);
  return campur(campur(kisi(i, j), kisi(i + 1, j), u), campur(kisi(i, j + 1), kisi(i + 1, j + 1), u), v);
}

// Titik terdekat pada garis patah. Titik boleh punya angka ketiga (tinggi), ikut dihitung.
export function dekatGaris(titik, x, z) {
  let jarak = Infinity, tinggi = 0;
  for (let i = 0; i < titik.length - 1; i++) {
    const a = titik[i], b = titik[i + 1], dx = b[0] - a[0], dz = b[1] - a[1];
    const t = jepit(((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz), 0, 1);
    const d = Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t);
    if (d < jarak) { jarak = d; tinggi = campur(a[2] || 0, b[2] || 0, t); }
  }
  return { jarak, tinggi };
}
