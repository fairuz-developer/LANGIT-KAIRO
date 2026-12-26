// Penggambar dan tingkat mutu. Ketajaman turun sendiri kalau perangkat kewalahan.
import * as T from 'three';
import { seragam } from './bahan.js';
import { lukisCorak } from './corak.js';

// piksel = jumlah titik terbanyak yang digambar, supaya layar Retina MacBook tidak kewalahan
// segar = bayangan dihitung ulang tiap berapa gambar (di mutu Rendah, bayangan gedung cukup sesekali)
export const MUTU = {
  rendah: { nama: 'Rendah', titik: 1, piksel: 1.3e6, bayangan: 1024, jangkau: 34, segar: 12, jarakKecil: 50, pandang: 210, rinci: 0, orang: 9, daun: 360 },
  sedang: { nama: 'Sedang', titik: 1.4, piksel: 2.2e6, bayangan: 1536, jangkau: 42, segar: 2, jarakKecil: 75, pandang: 300, rinci: 1, orang: 16, daun: 1200 },
  tinggi: { nama: 'Tinggi', titik: 2, piksel: 3.7e6, bayangan: 2048, jangkau: 56, segar: 1, jarakKecil: 120, pandang: 400, rinci: 1, orang: 26, daun: 2400 },
};
// kartu = nama kartu grafis. MacBook lama memakai Intel dan prosesornya hanya dua inti (terbaca empat)
export function tebakMutu(kartu = '', { memori = navigator.deviceMemory || 8, inti = navigator.hardwareConcurrency || 8, sentuh = matchMedia('(pointer: coarse)').matches } = {}) {
  if (/swiftshader|llvmpipe|software|basic render/i.test(kartu)) return 'rendah'; const kecil = memori <= 3 || inti <= 3; if (sentuh) return kecil ? 'rendah' : 'sedang';
  return /intel/i.test(kartu) ? (inti <= 4 || memori <= 4 ? 'rendah' : 'sedang') : kecil || inti <= 4 ? 'sedang' : 'tinggi';
}
// Meminta kanvas 3D dari pengaturan terbaik sampai paling sederhana; sebagian Mac lama hanya menerima yang sederhana
function mintaGL(kanvas) { const dasar = { alpha: true, depth: true, stencil: false, premultipliedAlpha: true, preserveDrawingBuffer: false }; for (const a of [{ ...dasar, antialias: true, powerPreference: 'high-performance' }, { ...dasar, antialias: true }, { ...dasar, antialias: false }, undefined]) { const g = kanvas.getContext('webgl2', a); if (g) return g; } throw new Error('WebGL 2 tidak tersedia'); }

export class Grafis {
  constructor(kanvas) {
    const r = this.r = new T.WebGLRenderer({ canvas: kanvas, context: mintaGL(kanvas) }); { const g = r.getContext(), e = g.getExtension('WEBGL_debug_renderer_info'); this.kartu = String(g.getParameter(e ? e.UNMASKED_RENDERER_WEBGL : g.RENDERER) || ''); } this.lambat = 0; this.lama = 0; this.penuh = 0; r.toneMapping = T.ACESFilmicToneMapping; r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap; r.shadowMap.autoUpdate = false; this.adegan = new T.Scene(); this.skala = 1; this.rata = 16; this.nomor = 0; this.nama = 'sedang';
    seragam.petaCorak.value = lukisCorak(r); kanvas.addEventListener('webglcontextlost', e => { e.preventDefault(); this.saatHilang?.(); });
  }
  get mutu() { return MUTU[this.nama]; }
  atur(nama, langit) { this.langit = langit; this.nama = MUTU[nama] ? nama : 'sedang'; const m = this.mutu; this.skala = 1; langit.aturBayangan(m.bayangan, m.jangkau); seragam.rinci.value = m.rinci; seragam.kabutJauh.value = m.pandang; this.r.shadowMap.needsUpdate = true; this.ukur(); }
  ukur() { const w = innerWidth, h = innerHeight; this.layar = w / Math.max(1, h); this.w = w; this.h = h; this.r.setPixelRatio(Math.min(devicePixelRatio || 1, this.mutu.titik, Math.sqrt(this.mutu.piksel / Math.max(1, w * h))) * this.skala); this.r.setSize(w, h, false); }
  // info.render.frame dinaikkan sendiri: tanpa ini, pada gambar yang tidak memperbarui bayangan, tulang tokoh ikut tidak diperbarui (gerakannya patah-patah)
  gambar(kamera) { this.r.info.render.frame++; if (this.nomor++ % this.mutu.segar === 0) this.r.shadowMap.needsUpdate = true; this.r.toneMappingExposure = this.langit?.pajanan ?? 1; this.r.render(this.adegan, kamera); }
  // Dipanggil tiap gambar: dt nyata dalam detik
  pantau(dt) {
    if (innerWidth !== this.w || innerHeight !== this.h) this.ukur(); // sebagian HP terlambat memberi tahu saat layarnya diputar
    if (dt > .25) { if (++this.lambat < 4) return; dt = .25; } else this.lambat = 0; // satu jeda panjang = pindah tab; beberapa berturut-turut = perangkat memang kewalahan
    this.rata += (dt * 1000 - this.rata) * (dt > .06 ? .15 : .04); if ((this.lama += dt) < 1.5) return; this.lama = 0; const s = this.skala;
    if (this.rata > 24 && s > .55) this.skala = Math.max(.55, s - (this.rata > 50 ? .24 : .12)); else if (this.rata < 14.5 && s < 1) this.skala = Math.min(1, s + .06); if (s !== this.skala) this.ukur();
    this.penuh = this.rata > 30 && s <= .55 ? this.penuh + 1 : 0; if (this.penuh >= 2) { this.penuh = 0; this.saatBerat?.(); } // sudah paling buram tapi masih berat: turunkan mutunya
  }
}
