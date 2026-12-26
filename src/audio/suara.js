// Pemutar suara: menyalakan suara setelah sentuhan pertama, mengatur keras-pelan, serta arah dan jarak sumbernya.
import { LAGU } from './radio.js';
import { dalam, KAMPUS, TAMAN } from '../dunia/peta.js';
import { halus, jepit } from '../inti/mat.js';
import { LAJU, SEKALI, TERUS } from './racikan.js';

const RAGAM = 3; // jumlah variasi tiap bunyi, supaya tidak terdengar kembar
const RAMAI = [[-25.5, 40], [-38.5, 28], [-26, 21], [0, 61], [57, -45], [94, -54], [8, 11]]; // tempat orang berkumpul: [x, z]
const MESIN = { sedan: ['mesin', .5], taksi: ['mesin', .5], mikrobus: ['mesinDisel', .75], tuktuk: ['mesinTuktuk', .7] }, SUARA_MOBIL = 4, JAUH_MOBIL = 48;

export class Suara {
  constructor() {
    this.ctx = null; this.olahan = new Map(); this.terus = {}; this.mobil = Array(SUARA_MOBIL).fill(null); this.nilai = { suara: .8, suasana: .7, bisu: false }; this.dengar = { x: 0, z: 0, kx: 1, kz: 0 }; this.kicau = 2; this.lewat = 14; this.nomor = 0;
    // browser hanya mengizinkan suara setelah pemain menyentuh sesuatu
    this.bangun = () => { if (!this.ctx) this.#mulai(); if (this.ctx && this.ctx.state !== 'running' && !document.hidden) this.ctx.resume().catch(() => {}); }; for (const n of ['pointerdown', 'pointerup', 'touchend', 'keydown']) addEventListener(n, this.bangun, { capture: true, passive: true });
    document.addEventListener('visibilitychange', () => { if (!this.ctx) return; if (document.hidden) this.ctx.suspend().catch(() => {}); else this.ctx.resume().catch(() => {}); });
  }

  #mulai() {
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return; try { this.ctx = new A({ latencyHint: 'interactive' }); } catch { return; } const c = this.ctx, g = () => c.createGain();
    this.induk = g(); this.rapat = c.createDynamicsCompressor(); this.rapat.threshold.value = -14; this.rapat.ratio.value = 5; this.induk.connect(this.rapat).connect(c.destination); this.efek = g(); this.latar = g(); this.efek.connect(this.induk); this.latar.connect(this.induk); this.atur(this.nilai, true);
    // suara latar disiapkan satu per satu supaya permainan tidak tersendat
    const antre = Object.keys(TERUS), berikut = () => { const n = antre.shift(); if (!n) return; this.#olah(n, 0); setTimeout(berikut, 60); }; setTimeout(berikut, 60);
  }
  atur(a, langsung) { this.nilai = { suara: a.suara, suasana: a.suasana, bisu: a.bisu }; if (!this.ctx) return; const t = this.ctx.currentTime, s = langsung ? .001 : .05; this.induk.gain.setTargetAtTime(a.bisu ? 0 : 1.9, t, s); this.efek.gain.setTargetAtTime(a.suara ** 1.6, t, s); this.latar.gain.setTargetAtTime(a.suasana ** 1.6, t, s); }

  #olah(nama, ragam) { const k = nama + ragam; let b = this.olahan.get(k); if (!b) { const x = (SEKALI[nama] || TERUS[nama] || LAGU[nama])(ragam); b = this.ctx.createBuffer(1, x.length, LAJU); b.copyToChannel(x, 0); this.olahan.set(k, b); } return b; }
  #arah(x, z) { const dx = x - this.dengar.x, dz = z - this.dengar.z, d = Math.hypot(dx, dz); return [d, jepit((dx * this.dengar.kx + dz * this.dengar.kz) / Math.max(d, 3), -1, 1) * .8]; }

  // Memainkan satu bunyi. x, z = tempatnya di dunia (kosong berarti di telinga pemain)
  bunyi(nama, { x, z, keras = 1, laju = 1, latar = false } = {}) {
    const c = this.ctx; if (!c || c.state !== 'running' || !SEKALI[nama]) return; let k = keras, pan = 0; if (x !== undefined) { const [d, p] = this.#arah(x, z); k *= 1 / (1 + (d / 7) ** 2); pan = p; if (k < .01) return; }
    const s = c.createBufferSource(), g = c.createGain(), p = c.createStereoPanner(); s.buffer = this.#olah(nama, this.nomor++ % RAGAM); s.playbackRate.value = laju; g.gain.value = k; p.pan.value = pan; s.connect(g).connect(p).connect(latar ? this.latar : this.efek); s.onended = () => p.disconnect(); s.start(); this.terakhir = nama;
  }
  // Suara yang terus berbunyi; dibuat saat pertama kali diperlukan
  #aliran(kunci, nama, latar) { let v = this.terus[kunci]; if (v?.nama === nama) return v; if (v) { v.s.stop(); v.p.disconnect(); } const c = this.ctx, s = c.createBufferSource(), g = c.createGain(), p = c.createStereoPanner(); s.buffer = this.#olah(nama, 0); s.loop = true; g.gain.value = 0; s.connect(g).connect(p).connect(latar ? this.latar : this.efek); s.start(0, Math.random() * s.buffer.duration); return this.terus[kunci] = { nama, s, g, p }; }
  #setel(kunci, nama, keras, pan = 0, laju = 1, latar = true) { if (keras < .002 && !this.terus[kunci]) return; if (!this.olahan.has(nama + 0)) return; const v = this.#aliran(kunci, nama, latar), t = this.ctx.currentTime; v.g.gain.setTargetAtTime(keras, t, .18); v.p.pan.setTargetAtTime(pan, t, .12); v.s.playbackRate.setTargetAtTime(laju, t, .15); }

  // s: { jam, keadaan, kamera, pemain, mobil, kendara, naik }
  perbarui(dt, s) {
    if (!this.ctx || this.ctx.state !== 'running') return; const e = s.kamera.matrixWorld.elements; this.dengar = { x: e[12], z: e[14], kx: e[0], kz: e[2] }; const { x, z } = s.pemain, luar = !['kelas', 'pindah'].includes(s.keadaan), redup = ['jeda', 'peta', 'baca', 'toko'].includes(s.keadaan) ? .45 : 1, siang = halus(5, 6.6, s.jam) * (1 - halus(18, 19.4, s.jam)), L = luar ? redup : 0;
    const hijau = dalam(KAMPUS, x, z) || dalam(TAMAN, x, z), dekatJalan = 1 / (1 + (Math.max(0, Math.abs(z) - 10) / 34) ** 2);
    this.#setel('kota', 'kota', L * (.16 + .34 * dekatJalan) * (.5 + .5 * siang)); this.#setel('malam', 'malam', L * (1 - siang) * (hijau ? .16 : .055)); this.#setel('kipas', 'kipas', s.keadaan === 'kelas' ? .3 : 0);
    let dekat = 99, tempat = RAMAI[0]; for (const t of RAMAI) { const d = Math.hypot(t[0] - x, t[1] - z); if (d < dekat) { dekat = d; tempat = t; } } this.#setel('ramai', 'ramai', s.keadaan === 'kelas' ? .025 : L * .3 * (1 - halus(5, 26, dekat)) * halus(6, 9, s.jam) * (1 - halus(21, 23, s.jam)), this.#arah(...tempat)[1] * halus(2, 9, dekat));
    // mesin kendaraan terdekat
    const urut = luar ? s.mobil.map(m => [this.#arah(m.x, m.z), m]).filter(q => q[0][0] < JAUH_MOBIL).sort((a, b) => a[0][0] - b[0][0]).slice(0, SUARA_MOBIL) : [], pakai = new Set(urut.map(q => q[1]));
    for (let i = 0; i < SUARA_MOBIL; i++) if (this.mobil[i] && !pakai.has(this.mobil[i])) this.mobil[i] = null; for (const [, m] of urut) if (!this.mobil.includes(m)) this.mobil[this.mobil.indexOf(null)] = m;
    for (let i = 0; i < SUARA_MOBIL; i++) { const m = this.mobil[i], k = 'mobil' + i; if (!m) { const v = this.terus[k]; if (v) v.g.gain.setTargetAtTime(0, this.ctx.currentTime, .15); continue; } const [d, pan] = this.#arah(m.x, m.z), [nama, keras] = MESIN[m.jenis]; this.#setel(k, nama, redup * keras * (.35 + .065 * m.v) * (1 - d / JAUH_MOBIL) / (1 + (d / 8) ** 2), pan, .62 + m.v * .062); }
    const T = s.setir, radio = T && s.radio && s.keadaan === 'main' ? 'radio-' + s.radio : null; if (radio && !this.olahan.has(radio + 0) && !this.siapRadio) { this.siapRadio = true; setTimeout(() => { this.#olah(radio, 0); this.siapRadio = false; }, 30); } this.#setel('radio', radio || this.terus.radio?.nama || 'radio-', radio ? .34 : 0, 0, 1, false); this.#setel('setir', 'mesinTuktuk', T && luar ? redup * (.2 + Math.abs(T.v) * .02) : 0, 0, .55 + Math.abs(T?.v || 0) * .075, false);
    const v = s.kendara?.v || 0; this.#setel('roda', 'roda', s.keadaan === 'main' ? jepit(v / 9, 0, 1) * .3 : 0, 0, .25 + v * .13, false);
    // burung di siang hari dan klakson sesekali dari kejauhan
    if (luar && redup === 1) { if ((this.kicau -= dt) < 0) { this.kicau = (hijau ? 1.1 : 4) * (.4 + Math.random() * 1.8); if (siang > .5 && Math.random() < .85) this.bunyi('burung' + (1 + Math.floor(Math.random() * 3)), { x: x + (Math.random() - .5) * 26, z: z + (Math.random() - .5) * 26, keras: hijau ? .55 : .25, laju: .9 + Math.random() * .22, latar: true }); }
      if ((this.lewat -= dt) < 0) { this.lewat = 13 + Math.random() * 26; this.bunyi('klakson', { x: x + (Math.random() - .5) * 60, z: 0, keras: .5 * (.3 + .7 * siang) * (Math.abs(z) < 40 ? 1 : .6), laju: .85 + Math.random() * .3, latar: true }); } }
  }
}
