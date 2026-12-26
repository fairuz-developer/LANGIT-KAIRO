// Pikiran warga: mengikuti jadwal, berjalan ke tujuan, menyapa pemain, dan pulang malam hari.
// Tidak menggambar apa pun, jadi bisa diuji tanpa browser.
import { acakBerbenih, bedaSudut, dekati } from '../inti/mat.js';
import { rapikanRupa, rupaAcak } from '../player/rupa.js';
import { RUMAH, SINGGAH, TITIK, WARGA } from './daftar.js';

const saatIni = (jadwal, jam) => { let k = jadwal.length - 1; while (k > 0 && jadwal[k][0] > jam) k--; return k; };

class Orang {
  constructor(data, laju) { Object.assign(this, data); this.x = this.z = this.y = 0; this.arah = 0; this.arahDiam = 0; this.laju = 0; this.vx = this.vz = 0; this.belok = 0; this.lajuJalan = laju; this.titik = null; this.sikap = 'diam'; this.sikapTuju = 'diam'; this.dalam = false; this.tuju = null; this.bicara = false; this.tunggu = 0; this.macet = 0; this.slot = -1; }
  taruh(x, z, arah = 0) { this.x = x; this.z = z; this.arah = this.arahDiam = arah; this.titik = null; this.laju = 0; }
}

export class KumpulanWarga {
  constructor(jalur, padat, jumlahLalu = 12) {
    this.jalur = jalur; this.padat = padat; this.acak = acakBerbenih(2024); const A = this.acak; this.antre = [];
    this.isi = WARGA.map((w, i) => new Orang({ ...w, rupa: { ...rapikanRupa(w.rupa), ...w.rupa } }, 1.75 + (i % 4) * .08));
    for (let i = 0; i < jumlahLalu; i++) { const lokal = i % 3 === 0, jk = i % 2 ? 'P' : 'L', r = rupaAcak(A, jk); if (lokal) Object.assign(r, jk === 'L' ? { jubah: true, kain: A.pilih([0xd8d2c4, 0x8a97a0, 0x6d7f6a, 0xb9a98a]), kumis: true, peci: A.peluang(.5), kopiah: true, tas: false, tua: true } : { baju: 1, rambut: 2, warnaBaju: A.pilih([7, 2, 9]), warnaRambut: A.pilih([7, 0, 9]), tas: false }); this.isi.push(new Orang({ id: 'lalu' + i, lalu: true, rupa: r, rumah: RUMAH[i % RUMAH.length], bangun: 5.5 + A() * 2.5, tidur: 20.5 + A() * 3 }, A.antara(1.5, 2))); }
  }
  cari(id) { return this.isi.find(o => o.id === id); }

  // Langsung menempatkan semua orang sesuai jam, tanpa berjalan (saat mulai atau melompati waktu).
  tempatkan(jam) { this.antre.length = 0; for (const o of this.isi) { o.bicara = false; if (o.lalu) { const s = this.acak.pilih(SINGGAH); o.dalam = jam < o.bangun || jam > o.tidur; o.taruh(s[0] + this.acak.antara(-1, 1), s[1], s[2]); o.sikap = 'diam'; o.tunggu = this.acak.antara(0, 8); o.pulang = o.dalam; } else { o.slot = saatIni(o.jadwal, jam); const [, t, sikap] = o.jadwal[o.slot], p = TITIK[t]; o.taruh(...p); o.dalam = sikap === 'pulang'; o.sikap = o.dalam ? 'diam' : sikap; } } }

  #pergi(o, x, z, arah, sikap) { o.tuju = [x, z, arah, sikap]; if (!this.antre.includes(o)) this.antre.push(o); }

  // Kegiatan orang ini sekarang, untuk ditampilkan atau diuji
  tujuanKini(o, jam) { return o.lalu ? null : o.jadwal[saatIni(o.jadwal, jam)]; }

  perbarui(dt, jam, pemain) {
    if (!(dt > 0)) return;
    // hanya satu pencarian jalan per gambar, supaya tidak tersendat
    const a = this.antre.shift(); if (a) { const [x, z, arah, sikap] = a.tuju, j = this.jalur.cari(a.x, a.z, x, z); if (j) { if (j.length < 2) j.push(null); j[j.length - 1] = [x, z]; a.titik = j; a.ke = 1; a.arahTuju = arah; a.sikapTuju = sikap; a.sikap = 'diam'; a.dalam = false; a.macet = 0; } else { a.taruh(x, z, arah); a.sikap = sikap === 'pulang' ? 'diam' : sikap; a.dalam = sikap === 'pulang'; } }
    for (const o of this.isi) {
      if (o.ikut) continue; if (o.bicara) { o.laju = dekati(o.laju, 0, 9, dt); this.#hadap(o, Math.atan2(pemain.x - o.x, pemain.z - o.z), dt); continue; }
      if (o.lalu) { const malam = jam < o.bangun || jam > o.tidur; if (malam && !o.pulang) { o.pulang = true; this.#pergi(o, ...o.rumah, 0, 'pulang'); } else if (!malam && o.pulang && o.dalam) { o.pulang = false; o.taruh(...o.rumah); o.tunggu = 0; } if (!o.pulang && !o.titik && !this.antre.includes(o) && (o.tunggu -= dt) < 0) { const s = this.acak.pilih(SINGGAH); o.tunggu = this.acak.antara(6, 26); if (Math.hypot(s[0] - o.x, s[1] - o.z) > 12) this.#pergi(o, s[0] + this.acak.antara(-.8, .8), s[1] + this.acak.antara(-.4, .4), s[2], 'diam'); } }
      else { const s = saatIni(o.jadwal, jam); if (s !== o.slot) { o.slot = s; const [, t, sikap] = o.jadwal[s]; this.#pergi(o, ...TITIK[t], sikap); } }
      if (o.titik) this.#jalan(o, dt, pemain); else { o.laju = dekati(o.laju, 0, 9, dt); const d = Math.hypot(pemain.x - o.x, pemain.z - o.z); this.#hadap(o, d < 2.2 && o.sikap !== 'duduk' && !o.dalam ? Math.atan2(pemain.x - o.x, pemain.z - o.z) : o.arahDiam, dt, 5); }
    }
  }
  #hadap(o, arah, dt, cepat = 8) { if (o.sikap === 'duduk') { o.belok = 0; return; } const p = bedaSudut(o.arah, arah) * (1 - Math.exp(-cepat * dt)); o.arah += p; o.belok = p / dt; }

  #jalan(o, dt, pemain) {
    let [tx, tz] = o.titik[o.ke], dx = tx - o.x, dz = tz - o.z, d = Math.hypot(dx, dz); const akhir = o.ke === o.titik.length - 1;
    if (d < (akhir ? .16 : .5)) { if (akhir) { o.x = tx; o.z = tz; o.titik = null; o.arahDiam = o.arahTuju; if (o.sikapTuju === 'pulang') { o.dalam = true; o.sikap = 'diam'; } else o.sikap = o.sikapTuju; if (o.sikap === 'duduk') { o.arah = o.arahTuju; } o.laju = 0; return; } o.ke++; [tx, tz] = o.titik[o.ke]; dx = tx - o.x; dz = tz - o.z; d = Math.hypot(dx, dz); }
    let ux = dx / (d || 1), uz = dz / (d || 1), pelan = 1; // menghindari orang lain dan pemain
    const hindar = (q, r) => { const ax = q.x - o.x, az = q.z - o.z, s = Math.hypot(ax, az); if (s > r || s < 1e-4) return; const depan = (ax * ux + az * uz) / s; if (depan < -.2) return; const k = (1 - s / r) * .9; ux += (-ax / s * .4 - uz * Math.sign(ax * uz - az * ux || 1) * -.9) * k; uz += (-az / s * .4 + ux * Math.sign(ax * uz - az * ux || 1) * -.9) * k; if (s < .8 && depan > .5) pelan = Math.min(pelan, .35); };
    hindar(pemain, 1.7); for (const q of this.isi) if (q !== o && !q.dalam) hindar(q, 1.2);
    const l = Math.hypot(ux, uz) || 1, laju = Math.min(o.lajuJalan * pelan, akhir ? Math.max(.6, d * 2.5) : 9); o.laju = dekati(o.laju, laju, 6, dt); const lx = o.x, lz = o.z, p = { x: o.x + ux / l * o.laju * dt, z: o.z + uz / l * o.laju * dt }; if (!(akhir && d < 1.2)) this.padat.dorong(p, .26, .6, 1.6); o.x = p.x; o.z = p.z;
    this.#hadap(o, Math.atan2(ux, uz), dt, 9); // kalau tersangkut lama, langsung ke titik berikutnya
    if (Math.hypot(o.x - lx, o.z - lz) < o.lajuJalan * dt * .15) { o.macet += dt; if (o.macet > 4) { o.macet = 0; o.x = tx; o.z = tz; } } else o.macet = Math.max(0, o.macet - dt * .5);
  }

  // Mendorong pemain keluar dari badan orang
  dorong(p, r) { for (const o of this.isi) { if (o.dalam || o.ikut) continue; const dx = p.x - o.x, dz = p.z - o.z, d = Math.hypot(dx, dz), m = r + .24; if (d < m) { const k = d > 1e-4 ? m / d : 0; p.x = o.x + (k ? dx * k : m); p.z = o.z + dz * k; } } }
}
