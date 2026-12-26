// Pemain: jalan, lari, lompat, tenaga, dan tabrakan. Tidak bergantung pada gambar, jadi bisa diuji sendiri.
import { bedaSudut, dekati, jepit } from '../inti/mat.js';
import { DUNIA, MULAI } from '../dunia/peta.js';
import { lerengTanah, tinggiTanah } from '../dunia/tanah.js';

export const ATUR = { jalan: 3.4, lari: 7.2, lompat: 7.6, gravitasi: 20, jariJari: .34, tinggi: 1.7, langkah: .38, tenaga: 100 };

export class Pemain {
  constructor(tabrakan) {
    this.tabrakan = tabrakan; this.x = MULAI.x; this.z = MULAI.z; this.y = 0; this.vx = this.vy = this.vz = 0; this.arah = MULAI.arah; this.belok = 0;
    this.diTanah = true; this.tenaga = ATUR.tenaga; this.lelah = false; this.berlari = false; this.sejakTanah = 0; this.mintaLompat = 9; this.vyLalu = 0; this.terkunci = 0; this.jumlahLompat = 0; this.taruh(this.x, this.z);
  }
  get laju() { return Math.hypot(this.vx, this.vz); }
  taruh(x, z, y = 99) { this.x = x; this.z = z; this.y = this.tabrakan.lantai(x, z, y === 99 ? tinggiTanah(x, z) : y); this.vx = this.vy = this.vz = 0; this.diTanah = true; }

  // niat: { x, z } arah di dunia (panjang 0..1), lari, lompat (baru ditekan), tahan (tombol lompat masih ditekan)
  perbarui(dt, niat) { if (niat.lompat) this.mintaLompat = 0; for (let sisa = Math.min(dt, .1); sisa > 1e-5;) { const d = Math.min(sisa, 1 / 60); this.#langkah(d, niat); sisa -= d; } }

  #langkah(dt, niat) {
    const A = ATUR, kuat = Math.min(1, Math.hypot(niat.x, niat.z)), gerak = kuat > .08;
    // tenaga
    this.berlari = niat.lari && gerak && !this.lelah; if (this.berlari && this.diTanah) { this.tenaga -= 9 * dt; if (this.tenaga <= 0) { this.tenaga = 0; this.lelah = true; } } else if (!this.berlari) { this.tenaga = Math.min(A.tenaga, this.tenaga + 24 * dt); if (this.tenaga > 30) this.lelah = false; }
    // kecepatan mendatar
    const maks = (this.berlari ? A.lari : A.jalan) * kuat, tx = gerak ? niat.x / kuat * maks : 0, tz = gerak ? niat.z / kuat * maks : 0, cepat = this.diTanah ? (gerak ? 11 : 14) : 3.2; this.vx = dekati(this.vx, tx, cepat, dt); this.vz = dekati(this.vz, tz, cepat, dt);
    if (gerak) { const d = bedaSudut(this.arah, Math.atan2(niat.x, niat.z)), p = d * (1 - Math.exp(-(this.diTanah ? 13 : 6) * dt)); this.arah += p; this.belok = dekati(this.belok, p / dt, 10, dt); } else this.belok = dekati(this.belok, 0, 10, dt);
    // lereng terlalu curam: merosot
    const L = this.y - tinggiTanah(this.x, this.z) < .06 ? lerengTanah(this.x, this.z) : null, curam = L && L.rata < .69;
    if (curam && this.diTanah) { const g = (.69 - L.rata) * 60 + 9; this.vx += L.turunX * g * dt * 2.4; this.vz += L.turunZ * g * dt * 2.4; const naik = -(this.vx * L.turunX + this.vz * L.turunZ); if (naik > 0) { this.vx += L.turunX * naik; this.vz += L.turunZ * naik; } }
    // lompat: masih boleh sesaat setelah meninggalkan tepi, dan tombol yang ditekan sedikit terlalu awal tetap dihitung
    this.sejakTanah = this.diTanah ? 0 : this.sejakTanah + dt; this.mintaLompat += dt;
    if (this.mintaLompat < .14 && this.sejakTanah < .12 && !curam) { this.vy = A.lompat; this.diTanah = false; this.sejakTanah = 9; this.mintaLompat = 9; this.jumlahLompat++; }
    if (!this.diTanah) { const g = this.vy > 0 && !niat.tahan ? A.gravitasi * 1.9 : this.vy < 0 ? A.gravitasi * 1.25 : A.gravitasi; this.vy = Math.max(-32, this.vy - g * dt); }
    // pindah mendatar, lalu didorong keluar dari dinding
    const p = { x: this.x + this.vx * dt, z: this.z + this.vz * dt }, bawah = this.y + A.langkah, kena = this.tabrakan.dorong(p, A.jariJari, bawah, this.y + A.tinggi);
    const bx = p.x - DUNIA.x, bz = p.z - DUNIA.z, b = Math.hypot(bx, bz); this.diBatas = b > DUNIA.r - 1; if (b > DUNIA.r) { p.x = DUNIA.x + bx / b * DUNIA.r; p.z = DUNIA.z + bz / b * DUNIA.r; }
    if (kena || b > DUNIA.r) { this.vx = (p.x - this.x) / dt; this.vz = (p.z - this.z) / dt; const l = this.laju, m = Math.max(maks, 1); if (l > A.lari * 1.3) { this.vx *= m / l; this.vz *= m / l; } } this.x = p.x; this.z = p.z;
    // pindah tegak
    if (this.vy > 0) { const a = this.tabrakan.atap(this.x, this.z, this.y + A.tinggi); if (this.y + A.tinggi + this.vy * dt > a) { this.vy = 0; } }
    const lantai = this.tabrakan.lantai(this.x, this.z, this.y, this.diTanah ? A.langkah : .12), y = this.y + this.vy * dt; this.vyLalu = this.vy;
    if (this.diTanah) { if (this.y - lantai < .45) { this.y = lantai > this.y ? Math.min(lantai, this.y + 7 * dt) : Math.max(lantai, this.y - 9 * dt); this.vy = 0; } else { this.diTanah = false; } }
    else if (y <= lantai && this.vy <= 0) { this.y = lantai; this.diTanah = true; this.vy = 0; } else this.y = Math.max(y, tinggiTanah(this.x, this.z));
  }
}
