// Peta kecil di pojok layar dan peta besar. Keduanya memakai satu gambar kota yang sama.
import { BATAS, JALAN, KAMPUS, KOTA_TUA, SETAPAK, TAMAN, TEMPAT } from '../dunia/peta.js';

const S = 3, LEBAR = BATAS.x1 - BATAS.x0, TINGGI = BATAS.z1 - BATAS.z0; // 3 titik gambar per meter
export const PIN = ['rumah', 'warung', 'baqala', 'buku', 'halte', 'gerbang', 'fakultas', 'perpus', 'kelas', 'taman', 'masjid', 'lapangan', 'darrasah', 'maidan', 'masjidtua', 'kios', 'tembok'];
const WARNA = { biru: '#3f8ef0', merah: '#e2483a', hijau: '#3fb56a', ungu: '#a266ee', emas: '#ffb52e' };
const UMUM = [[60, -91, 46, 16], [15, -58, 14, 28], [107, -56, 14, 32], [-23, -44, 22, 21]];

export class Peta {
  constructor(gedung) {
    const k = this.gambar = document.createElement('canvas'); k.width = LEBAR * S; k.height = TINGGI * S; const g = k.getContext('2d'); g.scale(S, S); g.translate(-BATAS.x0, -BATAS.z0);
    const kotak = ([a, b, c, d], w) => { g.fillStyle = w; g.fillRect(a, b, c - a, d - b); }; kotak([BATAS.x0, BATAS.z0, BATAS.x1, BATAS.z1], '#d9c7a0'); kotak(KOTA_TUA, '#cdb48a'); kotak(TAMAN, '#93b07a'); kotak(KAMPUS, '#9fb886'); for (const s of SETAPAK) kotak(s, '#eadcb8');
    for (const j of JALAN) j.arah === 'h' ? kotak([j.a, j.p - j.w / 2, j.b, j.p + j.w / 2], '#6f7177') : kotak([j.p - j.w / 2, j.a, j.p + j.w / 2, j.b], '#6f7177'); g.setLineDash([3, 3]); g.strokeStyle = '#f0c14a'; g.lineWidth = .7; g.beginPath(); g.moveTo(BATAS.x0, 0); g.lineTo(BATAS.x1, 0); g.stroke(); g.setLineDash([]);
    kotak([-70, -64, -53.5, -36], '#c9b67c'); for (const [x, z, w, d] of gedung) { g.fillStyle = '#a5774f'; g.fillRect(x - w / 2, z - d / 2, w, d); } for (const [x, z, w, d] of UMUM) { g.fillStyle = '#2f7a66'; g.fillRect(x - w / 2, z - d / 2, w, d); }
  }
  #x(x) { return (x - BATAS.x0) * S; }
  #z(z) { return (z - BATAS.z0) * S; }

  // Peta kecil: utara selalu di atas. tanda = [{ x, z, warna }]
  kecil(kanvas, p, { sasaran, rute, orang = [], tanda = [] }) {
    const n = kanvas.width, g = kanvas.getContext('2d'), R = 56, m = n / (R * 2), X = x => n / 2 + (x - p.x) * m, Z = z => n / 2 + (z - p.z) * m; g.save(); g.fillStyle = '#c9b78f'; g.fillRect(0, 0, n, n); g.drawImage(this.gambar, this.#x(p.x - R), this.#z(p.z - R), R * 2 * S, R * 2 * S, 0, 0, n, n);
    if (rute?.length > 1) { g.beginPath(); rute.forEach(([x, z], i) => (i ? g.lineTo(X(x), Z(z)) : g.moveTo(X(x), Z(z)))); g.lineJoin = g.lineCap = 'round'; g.strokeStyle = '#5a3a08'; g.lineWidth = n * .046; g.stroke(); g.strokeStyle = '#ffc531'; g.lineWidth = n * .028; g.stroke(); }
    for (const o of orang) { g.beginPath(); g.arc(X(o.x), Z(o.z), n * .02, 0, 7); g.fillStyle = '#fff'; g.fill(); g.lineWidth = n * .012; g.strokeStyle = '#1b2a22'; g.stroke(); }
    const tepi = (x, z, maks) => { let dx = (x - p.x) * m, dy = (z - p.z) * m; const d = Math.hypot(dx, dy); if (d > maks) { dx *= maks / d; dy *= maks / d; } return [n / 2 + dx, n / 2 + dy]; }; for (const t of tanda) { if (Math.hypot(t.x - p.x, t.z - p.z) > R * 2.4) continue; const [x, y] = tepi(t.x, t.z, n * .41), r = n * .046; g.beginPath(); g.roundRect(x - r, y - r, r * 2, r * 2, r * .5); g.fillStyle = WARNA[t.warna] || WARNA.emas; g.fill(); g.lineWidth = n * .014; g.strokeStyle = '#fff'; g.stroke(); }
    if (sasaran) tandai(g, ...tepi(sasaran.x, sasaran.z, n * .41), n * .046); panah(g, n / 2, n / 2, p.arah, n * .075); g.restore();
  }
  besar(kanvas, p, sasaran, rute) { kanvas.width = this.gambar.width; kanvas.height = this.gambar.height; const g = kanvas.getContext('2d'); g.drawImage(this.gambar, 0, 0); if (rute?.length > 1) { g.beginPath(); rute.forEach(([x, z], i) => (i ? g.lineTo(this.#x(x), this.#z(z)) : g.moveTo(this.#x(x), this.#z(z)))); g.lineJoin = g.lineCap = 'round'; g.strokeStyle = '#5a3a08'; g.lineWidth = 12; g.stroke(); g.strokeStyle = '#ffc531'; g.lineWidth = 7; g.stroke(); } if (sasaran) tandai(g, this.#x(sasaran.x), this.#z(sasaran.z), 14); panah(g, this.#x(p.x), this.#z(p.z), p.arah, 22); }
  persen(x, z) { return [(x - BATAS.x0) / LEBAR * 100, (z - BATAS.z0) / TINGGI * 100]; }
  letak(u, v) { return [BATAS.x0 + u * LEBAR, BATAS.z0 + v * TINGGI]; }
  daftar() { return PIN.map((id, i) => ({ no: i + 1, nama: TEMPAT[id].nama, x: TEMPAT[id].x, z: TEMPAT[id].z, kiri: (TEMPAT[id].x - BATAS.x0) / LEBAR * 100, atas: (TEMPAT[id].z - BATAS.z0) / TINGGI * 100 })); }
}
function panah(g, x, y, arah, r) { g.save(); g.translate(x, y); g.rotate(Math.PI - arah); g.beginPath(); g.moveTo(0, -r); g.lineTo(r * .72, r * .8); g.lineTo(0, r * .42); g.lineTo(-r * .72, r * .8); g.closePath(); g.fillStyle = '#fff'; g.strokeStyle = '#1b2a22'; g.lineWidth = r * .34; g.lineJoin = 'round'; g.stroke(); g.fill(); g.restore(); }
function tandai(g, x, y, r) { g.save(); g.translate(x, y); g.rotate(Math.PI / 4); g.fillStyle = '#ffc531'; g.strokeStyle = '#3a2406'; g.lineWidth = r * .4; g.beginPath(); g.rect(-r, -r, r * 2, r * 2); g.stroke(); g.fill(); g.restore(); }
