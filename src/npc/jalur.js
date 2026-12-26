// Pencari jalan untuk warga (dan, dengan roda = true, untuk tuktuk: lewat aspal dan menjauh dari tepi). Kota dibagi petak 1 meter; trotoar dan penyeberangan paling disukai.
import { BATAS, dalam, diJalan, diZebra, JALAN, KAMPUS, SETAPAK, TAMAN } from '../dunia/peta.js';

const LEBAR = BATAS.x1 - BATAS.x0, TINGGI = BATAS.z1 - BATAS.z0, TETANGGA = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.414], [1, -1, 1.414], [-1, 1, 1.414], [-1, -1, 1.414]];
const diDalam = (j, x, z) => (j.arah === 'h' ? Math.abs(z - j.p) < j.w / 2 && x > j.a && x < j.b : Math.abs(x - j.p) < j.w / 2 && z > j.a && z < j.b);
const petakX = x => Math.floor(x - BATAS.x0), petakZ = z => Math.floor(z - BATAS.z0);

export class Jalur {
  constructor(padat, roda = false) {
    const n = LEBAR * TINGGI, p = { x: 0, z: 0 }; this.biaya = new Uint8Array(n); this.sekat = new Uint8Array(n); const R = this.R = roda ? .95 : .38, sesak = this.sesak = (x, z) => { p.x = x; p.z = z; padat.dorong(p, R, .5, 1.7); return Math.hypot(p.x - x, p.z - z) > .07; };
    for (let j = 0; j < TINGGI; j++) for (let i = 0; i < LEBAR; i++) {
      const x = BATAS.x0 + i + .5, z = BATAS.z0 + j + .5; p.x = x; p.z = z; padat.dorong(p, roda ? .95 : .42, .5, 1.7); if (Math.hypot(p.x - x, p.z - z) > .06) continue; // 0 = tertutup
      const setapak = SETAPAK.some(q => dalam(q, x, z)); this.biaya[j * LEBAR + i] = roda ? (!diJalan(x, z) ? 22 : diJalan(x - 1.6, z) && diJalan(x + 1.6, z) && diJalan(x, z - 1.6) && diJalan(x, z + 1.6) ? 2 : 5) : diJalan(x, z) ? (diZebra(x, z) ? 2 : 14) : (dalam(KAMPUS, x, z) || dalam(TAMAN, x, z)) && !setapak ? 5 : 2;
    }
    // sekat = benda kecil (tong sampah, tiang) yang berdiri di antara dua petak: bit 1 ke kanan, 2 ke bawah, 4 ke kanan bawah, 8 ke kiri bawah
    for (let j = 0; j < TINGGI - 1; j++) for (let i = 1; i < LEBAR - 1; i++) { const k = j * LEBAR + i; if (!this.biaya[k]) continue; const x = BATAS.x0 + i + .5, z = BATAS.z0 + j + .5; if (this.biaya[k + 1] && sesak(x + .5, z)) this.sekat[k] |= 1; if (this.biaya[k + LEBAR] && sesak(x, z + .5)) this.sekat[k] |= 2; if (this.biaya[k + LEBAR + 1] && sesak(x + .5, z + .5)) this.sekat[k] |= 4; if (this.biaya[k + LEBAR - 1] && sesak(x - .5, z + .5)) this.sekat[k] |= 8; }
    const asal = this.biaya.slice(); // agak menjauh dari dinding
    for (let j = 1; j < TINGGI - 1; j++) for (let i = 1; i < LEBAR - 1; i++) { const k = j * LEBAR + i; if (asal[k] && (!asal[k - 1] || !asal[k + 1] || !asal[k - LEBAR] || !asal[k + LEBAR])) this.biaya[k] = asal[k] + 2; }
    if (roda) { // lajur kanan: +1 atau -1 = arah yang benar di petak itu, 0 = bebas (persimpangan)
      this.lajurX = new Int8Array(n); this.lajurZ = new Int8Array(n); for (let j = 0; j < TINGGI; j++) for (let i = 0; i < LEBAR; i++) { const x = BATAS.x0 + i + .5, z = BATAS.z0 + j + .5, di = JALAN.filter(q => diDalam(q, x, z)); if (di.length !== 1) continue; const q = di[0]; if (q.arah === 'h') this.lajurX[j * LEBAR + i] = Math.sign(z - q.p); else this.lajurZ[j * LEBAR + i] = -Math.sign(x - q.p); }
    }
    this.g = new Float32Array(n); this.dari = new Int32Array(n); this.cap = new Uint32Array(n); this.tutup = new Uint32Array(n); this.giliran = 0;
  }
  // Melawan arah tiga kali lebih mahal
  #lawan(k, dx, dz) { return this.lajurX && (this.lajurX[k] * dx < -.3 || this.lajurZ[k] * dz < -.3) ? 3 : 1; }
  #tersekat(k, di, dj) { const s = this.sekat; return dj === 0 ? s[di > 0 ? k : k - 1] & 1 : di === 0 ? s[dj > 0 ? k : k - LEBAR] & 2 : di === dj ? s[di > 0 ? k : k - LEBAR - 1] & 4 : s[dj > 0 ? k : k - LEBAR + 1] & 8; }
  // Apakah badan bisa lewat lurus dari a ke b tanpa menyentuh apa pun
  #lapang([x, z], [u, v]) { const n = Math.ceil(Math.hypot(u - x, v - z) / .25); for (let t = 1; t < n; t++) if (this.sesak(x + (u - x) * t / n, z + (v - z) * t / n)) return false; return true; }
  bebas(i, j) { return i >= 0 && j >= 0 && i < LEBAR && j < TINGGI ? this.biaya[j * LEBAR + i] : 0; }
  #terdekat(x, z) { const a = petakX(x), b = petakZ(z); for (let r = 0; r < 9; r++) { let baik = -1, jarak = 1e9; for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (Math.max(Math.abs(i), Math.abs(j)) === r && this.bebas(a + i, b + j)) { const d = Math.hypot(BATAS.x0 + a + i + .5 - x, BATAS.z0 + b + j + .5 - z); if (d < jarak) { jarak = d; baik = (b + j) * LEBAR + a + i; } } if (baik >= 0) return baik; } return -1; }

  // Daftar titik dari (x0, z0) ke (x1, z1), atau null kalau tidak ada jalan.
  cari(x0, z0, x1, z1) {
    const awal = this.#terdekat(x0, z0), akhir = this.#terdekat(x1, z1); if (awal < 0 || akhir < 0) return null; const { g, dari, cap, tutup, biaya } = this, c = ++this.giliran, ax = akhir % LEBAR, az = Math.floor(akhir / LEBAR), taksir = k => { const dx = Math.abs(k % LEBAR - ax), dz = Math.abs(Math.floor(k / LEBAR) - az); return (Math.max(dx, dz) + .414 * Math.min(dx, dz)) * 2; };
    const isi = [], nilai = [], tambah = (k, f) => { let i = isi.length; isi.push(k); nilai.push(f); while (i) { const p = (i - 1) >> 1; if (nilai[p] <= f) break; isi[i] = isi[p]; nilai[i] = nilai[p]; i = p; } isi[i] = k; nilai[i] = f; }, ambil = () => { const h = isi[0], k = isi.pop(), f = nilai.pop(), n = isi.length; if (n) { let i = 0; for (;;) { let a = 2 * i + 1; if (a >= n) break; if (a + 1 < n && nilai[a + 1] < nilai[a]) a++; if (nilai[a] >= f) break; isi[i] = isi[a]; nilai[i] = nilai[a]; i = a; } isi[i] = k; nilai[i] = f; } return h; };
    g[awal] = 0; dari[awal] = -1; cap[awal] = c; tambah(awal, taksir(awal)); let dapat = false;
    while (isi.length) { const k = ambil(); if (tutup[k] === c) continue; tutup[k] = c; if (k === akhir) { dapat = true; break; } const i = k % LEBAR, j = (k - i) / LEBAR; for (const [di, dj, p] of TETANGGA) { const b = this.bebas(i + di, j + dj); if (!b || (di && dj && (!this.bebas(i + di, j) || !this.bebas(i, j + dj))) || this.#tersekat(k, di, dj)) continue; const m = k + di + dj * LEBAR, q = g[k] + b * p * this.#lawan(m, di, dj); if (tutup[m] !== c && (cap[m] !== c || q < g[m])) { cap[m] = c; g[m] = q; dari[m] = k; tambah(m, q + taksir(m)); } } }
    if (!dapat) return null; const jejak = []; for (let k = akhir; k >= 0; k = dari[k]) jejak.push(k); jejak.reverse();
    // diluruskan selama garis lurusnya tidak lebih "mahal" daripada jejak aslinya
    const titik = k => [BATAS.x0 + k % LEBAR + .5, BATAS.z0 + Math.floor(k / LEBAR) + .5], ongkos = (a, b) => { const [x, z] = titik(a), [u, v] = titik(b), l = Math.hypot(u - x, v - z), n = Math.ceil(l * 2.5); let s = 0; for (let t = 0; t <= n; t++) { const a = petakX(x + (u - x) * t / n), b = petakZ(z + (v - z) * t / n), q = this.bebas(a, b); if (!q) return Infinity; s += q * this.#lawan(b * LEBAR + a, (u - x) / l, (v - z) / l); } return s / (n + 1) * l; };
    const hasil = [titik(jejak[0])]; let i = 0; while (i < jejak.length - 1) { let j = Math.min(jejak.length - 1, i + 40); while (j > i + 1 && (ongkos(jejak[i], jejak[j]) > (g[jejak[j]] - g[jejak[i]]) * 1.02 + .3 || !this.#lapang(titik(jejak[i]), titik(jejak[j])))) j--; hasil.push(titik(jejak[j])); i = j; } return hasil;
  }
}
