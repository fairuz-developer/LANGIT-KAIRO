// Penggambar dan tingkat mutu. Ketajaman turun sendiri kalau perangkat kewalahan.
import * as T from 'three';
import { seragam } from './bahan.js';

export const MUTU = {
  rendah: { nama: 'Rendah', titik: 1, bayangan: 0, jangkau: 0, jarakGaris: 45, jarakKecil: 42, pandang: 200, rinci: 0, orang: 9 },
  sedang: { nama: 'Sedang', titik: 1.5, bayangan: 1024, jangkau: 38, jarakGaris: 80, jarakKecil: 75, pandang: 320, rinci: 1, orang: 16 },
  tinggi: { nama: 'Tinggi', titik: 2, bayangan: 2048, jangkau: 58, jarakGaris: 150, jarakKecil: 130, pandang: 440, rinci: 1, orang: 26 },
};
export function tebakMutu() { const kecil = (navigator.deviceMemory || 8) <= 3 || (navigator.hardwareConcurrency || 8) <= 3; return matchMedia('(pointer: coarse)').matches ? (kecil ? 'rendah' : 'sedang') : kecil ? 'sedang' : 'tinggi'; }

export class Grafis {
  constructor(kanvas) {
    this.r = new T.WebGLRenderer({ canvas: kanvas, antialias: true, powerPreference: 'high-performance' }); this.r.toneMapping = T.NoToneMapping; this.r.shadowMap.type = T.PCFSoftShadowMap; this.adegan = new T.Scene(); this.skala = 1; this.rata = 16; this.hitung = 0; this.nama = 'sedang';
    kanvas.addEventListener('webglcontextlost', e => { e.preventDefault(); this.saatHilang?.(); });
  }
  get mutu() { return MUTU[this.nama]; }
  atur(nama, langit) { this.nama = MUTU[nama] ? nama : 'sedang'; const m = this.mutu; this.skala = 1; this.r.shadowMap.enabled = m.bayangan > 0; langit.aturBayangan(m.bayangan, m.jangkau); seragam.rinci.value = m.rinci; const f = this.adegan.fog; f.near = m.pandang * .22; f.far = m.pandang; this.adegan.traverse(o => { if (o.material) for (const b of [].concat(o.material)) b.needsUpdate = true; }); this.ukur(); }
  ukur() { const w = innerWidth, h = innerHeight; this.layar = w / Math.max(1, h); this.r.setPixelRatio(Math.min(devicePixelRatio || 1, this.mutu.titik) * this.skala); this.r.setSize(w, h, false); }
  // Dipanggil tiap gambar: dt nyata dalam detik
  pantau(dt) { if (dt > .25) return; this.rata += (dt * 1000 - this.rata) * .04; if (++this.hitung < 90) return; this.hitung = 0; const s = this.skala; if (this.rata > 24 && s > .55) this.skala = Math.max(.55, s - .12); else if (this.rata < 14.5 && s < 1) this.skala = Math.min(1, s + .06); if (s !== this.skala) this.ukur(); }
}
