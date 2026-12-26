// Penggambar dan tingkat mutu. Ketajaman turun sendiri kalau perangkat kewalahan.
import * as T from 'three';
import { seragam } from './bahan.js';
import { lukisCorak } from './corak.js';

// segar = bayangan dihitung ulang tiap berapa gambar (di mutu Rendah, bayangan gedung cukup sesekali)
export const MUTU = {
  rendah: { nama: 'Rendah', titik: 1, bayangan: 1024, jangkau: 34, segar: 12, jarakKecil: 50, pandang: 210, rinci: 0, orang: 9, daun: 360 },
  sedang: { nama: 'Sedang', titik: 1.4, bayangan: 1536, jangkau: 42, segar: 2, jarakKecil: 75, pandang: 300, rinci: 1, orang: 16, daun: 1200 },
  tinggi: { nama: 'Tinggi', titik: 2, bayangan: 2048, jangkau: 56, segar: 1, jarakKecil: 120, pandang: 400, rinci: 1, orang: 26, daun: 2400 },
};
export function tebakMutu() { const kecil = (navigator.deviceMemory || 8) <= 3 || (navigator.hardwareConcurrency || 8) <= 3; return matchMedia('(pointer: coarse)').matches ? (kecil ? 'rendah' : 'sedang') : kecil ? 'sedang' : 'tinggi'; }

export class Grafis {
  constructor(kanvas) {
    const r = this.r = new T.WebGLRenderer({ canvas: kanvas, antialias: true, powerPreference: 'high-performance' }); r.toneMapping = T.ACESFilmicToneMapping; r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap; r.shadowMap.autoUpdate = false; this.adegan = new T.Scene(); this.skala = 1; this.rata = 16; this.hitung = 0; this.nomor = 0; this.nama = 'sedang';
    seragam.petaCorak.value = lukisCorak(r); kanvas.addEventListener('webglcontextlost', e => { e.preventDefault(); this.saatHilang?.(); });
  }
  get mutu() { return MUTU[this.nama]; }
  atur(nama, langit) { this.langit = langit; this.nama = MUTU[nama] ? nama : 'sedang'; const m = this.mutu; this.skala = 1; langit.aturBayangan(m.bayangan, m.jangkau); seragam.rinci.value = m.rinci; seragam.kabutJauh.value = m.pandang; this.r.shadowMap.needsUpdate = true; this.ukur(); }
  ukur() { const w = innerWidth, h = innerHeight; this.layar = w / Math.max(1, h); this.r.setPixelRatio(Math.min(devicePixelRatio || 1, this.mutu.titik) * this.skala); this.r.setSize(w, h, false); }
  // info.render.frame dinaikkan sendiri: tanpa ini, pada gambar yang tidak memperbarui bayangan, tulang tokoh ikut tidak diperbarui (gerakannya patah-patah)
  gambar(kamera) { this.r.info.render.frame++; if (this.nomor++ % this.mutu.segar === 0) this.r.shadowMap.needsUpdate = true; this.r.toneMappingExposure = this.langit?.pajanan ?? 1; this.r.render(this.adegan, kamera); }
  // Dipanggil tiap gambar: dt nyata dalam detik
  pantau(dt) { if (dt > .25) return; this.rata += (dt * 1000 - this.rata) * .04; if (++this.hitung < 90) return; this.hitung = 0; const s = this.skala; if (this.rata > 24 && s > .55) this.skala = Math.max(.55, s - .12); else if (this.rata < 14.5 && s < 1) this.skala = Math.min(1, s + .06); if (s !== this.skala) this.ukur(); }
}
