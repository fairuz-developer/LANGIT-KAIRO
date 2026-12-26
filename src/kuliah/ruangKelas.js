// Ruang kelas: dibangun jauh di luar kota, lalu pemain dipindahkan ke sini saat kuliah.
import * as T from 'three';
import { CORAK as C, bahanGaris, bahanKota } from '../inti/bahan.js';
import { BENTUK, Cetak, Kuas } from '../inti/cetak.js';

export const RUANG = { x: 0, z: -420 }; // titik tengah ruangan
const T0 = { garis: false }, KAYU = 0x9a6b42, KAYU_TUA = 0x5d3d28, BESI = 0x3c4248, KREM = 0xeee3cb, HIJAU = 0x6d9384, [L, P, H] = [6, 5, 3.5]; // setengah lebar, setengah panjang, tinggi
export const BANGKU = [-3.9, -1.3, 1.3, 3.9].flatMap(x => [-.9, .9, 2.7].map(z => [x, z]));
const tempat = (x, z, arah) => ({ x: RUANG.x + x, z: RUANG.z + z, arah });
export const KURSI_PEMAIN = tempat(-.86, .9, Math.PI), TEMPAT_DOSEN = tempat(1.75, -3.35, -.32);
// Kursi teman sekelas. Baris belakang di tengah dikosongkan supaya tidak menghalangi kamera.
export const KURSI_TEMAN = [[-1.74, .9], [.88, -.9], [-1.72, -.9], [1.74, .9], [-3.5, -.9], [3.5, -.9], [-4.3, 2.7], [4.32, 2.7], [3.48, .9], [-4.3, .9]].map(([x, z]) => tempat(x, z, Math.PI));

export class RuangKelas {
  constructor(adegan) {
    const c = new Cetak(), k = new Kuas(c, RUANG.x, 0, RUANG.z);
    // lantai, dinding dua warna, dan langit-langit
    k.kotak(0, -.2, 0, L * 2, .2, P * 2, 0xc9b795, { garis: false, corak: C.ubin });
    const dinding = (x, z, w, putar) => { const r = { ry: putar }; k.lembar(x, H / 2, z, w, H, KREM, r); const s = Math.sin(putar) * .012, q = Math.cos(putar) * .012; k.lembar(x + s, .6, z + q, w, 1.2, HIJAU, r); k.lembar(x + s * 2, 1.22, z + q * 2, w, .05, KAYU_TUA, r); k.lembar(x + s * 2, .07, z + q * 2, w, .14, KAYU_TUA, r); };
    dinding(0, -P, L * 2, 0); dinding(0, P, L * 2, Math.PI); dinding(-L, 0, P * 2, Math.PI / 2); dinding(L, 0, P * 2, -Math.PI / 2); 
    // papan tulis dengan bingkai kayu dan tempat kapur
    k.kotak(-1, 1.02, -P + .04, 5.1, 1.72, .07, KAYU); k.kotak(-1, .95, -P + .12, 4.9, .05, .16, KAYU_TUA); for (const [x, w] of [[-2.2, 0xffffff], [-2, 0xf2d98a], [.4, 0xffffff]]) k.kotak(x, 1, -P + .13, .11, .025, .025, w, T0); k.kotak(.9, 1, -P + .13, .2, .07, .09, 0x4a5a78, T0);
    // jendela di dinding barat: terang, dengan jeruji dan tirai
    for (const z of [-2.9, .1, 3.1]) { const r = { ry: Math.PI / 2 }; k.lembar(-L + .03, 2.05, z, 1.9, 1.7, KAYU_TUA, r); k.lembar(-L + .04, 2.05, z, 1.72, 1.52, 0xdcecf2, r); k.lembar(-L + .045, 1.5, z, 1.72, .42, 0xa9c090, r); for (const q of [-.86, 0, .86]) k.kotak(-L + .06, 1.29, z + q, .05, 1.52, .06, KAYU_TUA, T0); k.kotak(-L + .06, 2.02, z, .05, .05, 1.72, KAYU_TUA, T0); k.kotak(-L + .13, 1.24, z, .26, .05, 1.95, KAYU); for (const q of [-1, 1]) for (let i = 0; i < 3; i++) k.kotak(-L + .12, 1.2, z + q * (1 + i * .1), .07 + (i % 2) * .04, 1.85, .09, 0xc98f5c, T0); }
    // pintu, jam dinding, dan rak buku di dinding timur
    k.lembar(L - .03, 1.1, 3.3, 1.15, 2.25, KAYU_TUA, { ry: -Math.PI / 2 }); k.lembar(L - .04, 1.08, 3.3, .98, 2.1, 0x7c5636, { ry: -Math.PI / 2 }); k.bola(L - .07, 1.05, 2.95, .04, 0xc9a24a, T0);
    k.kotak(L - .19, 0, -1.6, .34, 1.9, 2.4, KAYU); for (let b = 0; b < 3; b++) { k.kotak(L - .38, .16 + b * .6, -1.6, .03, .5, 2.2, 0x4a3022, T0); for (let i = 0; i < 13; i++) k.kotak(L - .4, .16 + b * .6, -2.58 + i * .162, .06, .3 + ((i * 7 + b * 3) % 5) * .03, .12, [0x8a3b34, 0x34527a, 0x4b7352, 0xb68f4a, 0x5d4a6a][(i * 3 + b) % 5], T0); }
    k.bentuk(BENTUK.tabung(20, 1), 3.4, 2.85, -P + .05, .28, .07, .28, KAYU_TUA, { rx: Math.PI / 2 }); k.bentuk(BENTUK.tabung(20, 1), 3.4, 2.85, -P + .095, .23, .02, .23, 0xf7f3e8, { garis: false, rx: Math.PI / 2 }); k.kotak(3.35, 2.85, -P + .115, .018, .12, .01, 0x2a2730, T0); k.kotak(3.4, 2.84, -P + .115, .018, .18, .01, 0x2a2730, T0);
    // meja dosen
    k.kotak(3.9, .72, -3.5, 1.6, .06, .8, KAYU); k.kotak(3.9, .12, -3.16, 1.5, .6, .05, KAYU); for (const x of [3.2, 4.6]) k.kotak(x, 0, -3.5, .07, .72, .7, KAYU_TUA, T0); k.kotak(3.6, .78, -3.5, .3, .07, .4, 0x8a3b34, T0); k.kotak(3.6, .85, -3.48, .28, .05, .36, 0x34527a, T0); k.tabung(4.3, .78, -3.4, .045, .1, 0xf1ede2, { garis: false, sisi: 10 });
    // bangku panjang untuk dua orang, mejanya di depan
    for (const [x, z] of BANGKU) { k.kotak(x, .73, z - .68, 1.86, .045, .46, KAYU); k.kotak(x, .42, z - .47, 1.7, .03, .3, KAYU_TUA, T0); k.kotak(x, .28, z - .88, 1.78, .45, .03, KAYU, T0); k.kotak(x, .4, z + .03, 1.8, .05, .38, KAYU); k.kotak(x, .62, z + .24, 1.8, .3, .035, KAYU); for (const q of [-.84, .84]) { k.kotak(x + q, 0, z - .68, .05, .73, .4, BESI, T0); k.kotak(x + q, 0, z + .1, .05, .9, .06, BESI, T0); k.kotak(x + q, 0, z, .05, .4, .05, BESI, T0); } if ((Math.round(x * 3) + Math.round(z)) % 2) k.kotak(x + .35, .775, z - .7, .24, .03, .32, 0xf4f0e4, T0); else k.kotak(x - .4, .775, z - .68, .2, .04, .28, 0x3a6468, T0); }
    // kipas angin dan lampu
    this.kipas = []; for (const z of [-1.4, 2.4]) { k.batang([0, H, z], [0, H - .55, z], .02, BESI, T0); k.tabung(0, H - .68, z, .11, .13, 0xe9e4d8, { garis: false, sisi: 12 }); }
    for (const x of [-3, 3]) for (const z of [-2, 2]) k.kotak(x, H - .07, z, .16, .06, 1.3, 0xfffdf2, T0);
    const bahan = bahanKota(), [m, g] = c.jadi(bahan, bahanGaris()); this.isi = new T.Group(); m.receiveShadow = true; this.isi.add(m, g); if (m.userData.kecil) this.isi.add(m.userData.kecil);
    for (const z of [-1.4, 2.4]) { const b = new Cetak(), kb = new Kuas(b); for (let i = 0; i < 3; i++) kb.bentuk(BENTUK.kotak(), Math.cos(i * Math.PI * 2 / 3) * .55, 0, Math.sin(i * Math.PI * 2 / 3) * .55, .95, .015, .17, 0xd8cfb8, { garis: false, kecil: false, ry: -i * Math.PI * 2 / 3 }); const q = b.jadi(bahan)[0]; q.position.set(RUANG.x, H - .62, RUANG.z + z); this.kipas.push(q); this.isi.add(q); }
    const atap = new T.Mesh(new T.PlaneGeometry(L * 2, P * 2).rotateX(Math.PI / 2), new T.MeshBasicMaterial({ color: 0xddd3bd, fog: false })); atap.position.set(RUANG.x, H, RUANG.z); this.isi.add(atap);
    // tulisan kapur
    this.kanvas = document.createElement('canvas'); this.kanvas.width = 1536; this.kanvas.height = 512; this.gambar = new T.CanvasTexture(this.kanvas); this.gambar.colorSpace = T.SRGBColorSpace; this.gambar.anisotropy = 8;
    const papan = new T.Mesh(new T.PlaneGeometry(4.8, 1.6), new T.MeshLambertMaterial({ map: this.gambar })); papan.position.set(RUANG.x - 1, 1.88, RUANG.z - P + .085); papan.receiveShadow = true; this.isi.add(papan); this.isi.visible = false; adegan.add(this.isi);
  }

  // baris = tulisan di papan; yang mengandung huruf Arab ditulis dari kanan
  tulis(judul, baris) {
    const g = this.kanvas.getContext('2d'), w = 1536, h = 512; g.fillStyle = '#2f4f46'; g.fillRect(0, 0, w, h); for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(255,255,255,${.012 + (i % 5) * .004})`; g.beginPath(); g.ellipse((i * 397) % w, (i * 211) % h, 130 + (i * 53) % 160, 16 + (i * 17) % 26, (i % 7) * .12 - .3, 0, 7); g.fill(); } // bekas hapusan
    g.textBaseline = 'middle'; g.textAlign = 'center'; const muat = (t, huruf, besar) => { do g.font = `${huruf} ${besar}px Cairo, Arial`; while (g.measureText(t).width > w - 150 && (besar -= 3) > 24); };
    g.fillStyle = '#f3dc8e'; muat(judul, 700, 74); g.fillText(judul, w / 2, 78); g.strokeStyle = 'rgba(243,220,142,.75)'; g.lineWidth = 5; g.beginPath(); const t = Math.min(w - 160, g.measureText(judul).width + 60) / 2; g.moveTo(w / 2 - t, 132); g.quadraticCurveTo(w / 2, 122, w / 2 + t, 134); g.stroke();
    g.fillStyle = '#f4f1e6'; const jarak = 350 / baris.length; baris.forEach((b, i) => { const arab = /[\u0600-\u06ff]/.test(b); muat(b, 600, arab ? 84 : 66); g.direction = arab ? 'rtl' : 'ltr'; g.fillText(b, w / 2, 152 + jarak * (i + .5)); }); g.direction = 'ltr'; this.gambar.needsUpdate = true;
  }
  tampil(ya) { this.isi.visible = ya; }
  perbarui(dt) { for (const k of this.kipas) k.rotation.y += dt * 5; }
}
