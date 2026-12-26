// Peta kecil di pojok layar dan peta besar. Keduanya memakai satu gambar kota yang sama.
import { BATAS, JALAN, KAMPUS, SETAPAK, TAMAN, TEMPAT } from '../dunia/peta.js';

const S = 3, LEBAR = BATAS.x1 - BATAS.x0, TINGGI = BATAS.z1 - BATAS.z0; // 3 titik gambar per meter
export const PIN = ['rumah', 'warung', 'baqala', 'buku', 'halte', 'gerbang', 'fakultas', 'perpus', 'kelas', 'taman', 'masjid', 'lapangan'];
const UMUM = [[60, -91, 46, 16], [15, -58, 14, 28], [107, -56, 14, 32], [-23, -44, 22, 21]];

export class Peta {
  constructor(gedung) {
    const k = this.gambar = document.createElement('canvas'); k.width = LEBAR * S; k.height = TINGGI * S; const g = k.getContext('2d'); g.scale(S, S); g.translate(-BATAS.x0, -BATAS.z0);
    const kotak = ([a, b, c, d], w) => { g.fillStyle = w; g.fillRect(a, b, c - a, d - b); }; kotak([BATAS.x0, BATAS.z0, BATAS.x1, BATAS.z1], '#e4d3ae'); kotak(TAMAN, '#a9c27e'); kotak(KAMPUS, '#b5ca86'); for (const s of SETAPAK) kotak(s, '#f1e6c8');
    for (const j of JALAN) j.arah === 'h' ? kotak([j.a, j.p - j.w / 2, j.b, j.p + j.w / 2], '#8d8f92') : kotak([j.p - j.w / 2, j.a, j.p + j.w / 2, j.b], '#8d8f92'); g.setLineDash([3, 3]); g.strokeStyle = '#fff'; g.lineWidth = .7; g.beginPath(); g.moveTo(BATAS.x0, 0); g.lineTo(BATAS.x1, 0); g.stroke(); g.setLineDash([]);
    kotak([-70, -64, -53.5, -36], '#c9b67c'); for (const [x, z, w, d] of gedung) { g.fillStyle = '#c99f74'; g.fillRect(x - w / 2, z - d / 2, w, d); } for (const [x, z, w, d] of UMUM) { g.fillStyle = '#2f7a66'; g.fillRect(x - w / 2, z - d / 2, w, d); }
  }
  #x(x) { return (x - BATAS.x0) * S; }
  #z(z) { return (z - BATAS.z0) * S; }

  kecil(kanvas, p, sasaran, orang) { // selalu menghadap utara, supaya mudah dicocokkan dengan peta besar
    const n = kanvas.width, g = kanvas.getContext('2d'), R = 62, m = n / (R * 2); g.save(); g.fillStyle = '#d9c8a2'; g.fillRect(0, 0, n, n); g.drawImage(this.gambar, this.#x(p.x - R), this.#z(p.z - R), R * 2 * S, R * 2 * S, 0, 0, n, n);
    for (const o of orang) { const x = n / 2 + (o.x - p.x) * m, y = n / 2 + (o.z - p.z) * m; g.beginPath(); g.arc(x, y, n * .022, 0, 7); g.fillStyle = '#fff'; g.fill(); g.lineWidth = n * .012; g.strokeStyle = '#14302f'; g.stroke(); }
    if (sasaran) { let dx = (sasaran.x - p.x) * m, dy = (sasaran.z - p.z) * m; const d = Math.hypot(dx, dy), maks = n * .42; if (d > maks) { dx *= maks / d; dy *= maks / d; } tanda(g, n / 2 + dx, n / 2 + dy, n * .05); } panah(g, n / 2, n / 2, p.arah, n * .075); g.restore();
  }
  besar(kanvas, p, sasaran) { kanvas.width = this.gambar.width; kanvas.height = this.gambar.height; const g = kanvas.getContext('2d'); g.drawImage(this.gambar, 0, 0); if (sasaran) tanda(g, this.#x(sasaran.x), this.#z(sasaran.z), 15); panah(g, this.#x(p.x), this.#z(p.z), p.arah, 22); }
  daftar() { return PIN.map((id, i) => ({ no: i + 1, nama: TEMPAT[id].nama, kiri: (TEMPAT[id].x - BATAS.x0) / LEBAR * 100, atas: (TEMPAT[id].z - BATAS.z0) / TINGGI * 100 })); }
}
function panah(g, x, y, arah, r) { g.save(); g.translate(x, y); g.rotate(Math.PI - arah); g.beginPath(); g.moveTo(0, -r); g.lineTo(r * .72, r * .8); g.lineTo(0, r * .42); g.lineTo(-r * .72, r * .8); g.closePath(); g.fillStyle = '#0e7c78'; g.strokeStyle = '#fff'; g.lineWidth = r * .24; g.lineJoin = 'round'; g.stroke(); g.fill(); g.restore(); }
function tanda(g, x, y, r) { g.save(); g.translate(x, y); g.rotate(Math.PI / 4); g.fillStyle = '#f0a93b'; g.strokeStyle = '#14302f'; g.lineWidth = r * .4; g.beginPath(); g.rect(-r, -r, r * 2, r * 2); g.stroke(); g.fill(); g.restore(); }
