// Sepeda kota dengan keranjang rotan. Bagian yang bergerak dipisah: roda, setang, dan pedal. Depan menghadap +z.
import * as T from 'three';
import { bahanGaris, bahanKota } from '../inti/bahan.js';
import { BENTUK, Cetak, Kuas } from '../inti/cetak.js';
import { RODA } from './sepeda.js';

export const POROS = { depan: .58, belakang: -.53, pedal: [.29, -.06], engkol: .165, setang: .38 };
const RANGKA = 0x3f7f78, HITAM = 0x26252c, KROM = 0xb9bcc2, KULIT = 0x7a4d31, ROTAN = 0xb98d57, T0 = { garis: false, kecil: false }, B = { kecil: false };

function buatRoda() {
  const c = new Cetak(), k = new Kuas(c), cincin = (r, t, w, op) => c.tambah(new T.TorusGeometry(r, t, 6, 28).rotateY(Math.PI / 2), new T.Matrix4(), w, { kecil: false, ...op }); cincin(RODA - .02, .02, HITAM); cincin(RODA - .045, .011, KROM, { garis: false });
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; k.batang([(i % 2 ? .02 : -.02), 0, 0], [0, Math.cos(a) * (RODA - .05), Math.sin(a) * (RODA - .05)], .0035, 0xd5d7da, T0); } k.bentuk(BENTUK.tabung(8, 1), 0, 0, 0, .026, .09, .026, KROM, { ...T0, rz: Math.PI / 2 }); return c;
}
function buatRangka() {
  const k = new Kuas(new Cetak()), [py, pz] = POROS.pedal, b = (a, c, r, w = RANGKA, op = B) => k.batang(a, c, r, w, { sisi: 7, ...op });
  b([0, py, pz], [0, .8, -.23], .019); b([0, .78, -.225], [0, .9, -.265], .013, KROM, T0); b([0, py, pz], [0, .66, .42], .021); b([0, .5, -.13], [0, .76, .39], .018); b([0, .64, .425], [0, .86, .37], .024); // rangka rendah supaya mudah dinaiki
  for (const q of [-1, 1]) { b([q * .05, RODA, POROS.belakang], [q * .02, py, pz], .011); b([q * .05, RODA, POROS.belakang], [q * .02, .74, -.21], .01); b([q * .05, RODA, POROS.belakang], [q * .07, .74, -.62], .007, HITAM, T0); }
  k.bentuk(BENTUK.bola(12), 0, .915, -.33, .095, .04, .1, KULIT, B); k.bentuk(BENTUK.bola(10), 0, .915, -.21, .045, .033, .13, KULIT, B); // sadel
  for (const x of [-.07, 0, .07]) k.kotak(x, .74, -.6, .014, .014, .44, HITAM, T0); for (const z of [-.8, -.62, -.42]) k.kotak(0, .735, z, .16, .012, .014, HITAM, T0); // boncengan
  for (let i = 0; i < 9; i++) { const a = -.5 + i * .27, r = RODA + .035; k.bentuk(BENTUK.kotak(), 0, RODA + Math.cos(a) * r, POROS.belakang - Math.sin(a) * r, .055, .008, .1, RANGKA, { ...T0, rx: -a }); } k.kotak(0, .47, -.89, .05, .07, .03, 0xb5332a, { ...T0, nyala: 1.4 });
  k.kotak(.045, .31, -.3, .012, .05, .5, HITAM, T0); return k.cetak; // penutup rantai
}
function buatStandar() { const k = new Kuas(new Cetak()); k.batang([-.03, .3, -.1], [-.16, .02, -.2], .009, KROM, { sisi: 7, ...T0 }); return k.cetak; }
function buatSetang() { // titik nol = poros kemudi
  const k = new Kuas(new Cetak()), z0 = POROS.setang, b = (a, c, r, w, op = B) => k.batang([a[0], a[1], a[2] - z0], [c[0], c[1], c[2] - z0], r, w, { sisi: 7, ...op });
  b([0, .66, .42], [0, .72, .405], .03, RANGKA, T0); for (const q of [-1, 1]) { b([q * .05, .7, .41], [q * .052, RODA, POROS.depan], .012, RANGKA); b([0, 1.03, .325], [q * .2, 1.07, .31], .012, KROM); b([q * .2, 1.07, .31], [q * .275, 1.05, .22], .012, KROM); b([q * .275, 1.05, .23], [q * .285, 1.04, .11], .018, KULIT); }
  b([0, .84, .375], [0, 1.03, .325], .014, KROM, T0); k.bentuk(BENTUK.bola(10), .12, 1.09, .3 - z0, .032, .026, .032, KROM, T0); k.bentuk(BENTUK.tabung(12, .7), 0, .77, .5 - z0, .045, .07, .045, KROM, { ...T0, rx: Math.PI / 2 }); k.bentuk(BENTUK.tabung(12, 1), 0, .77, .54 - z0, .042, .012, .042, 0xfff3cf, { ...T0, rx: Math.PI / 2, nyala: 1.8 });
  k.kotak(0, .84, .56 - z0, .32, .02, .24, ROTAN, T0); for (const y of [.88, .95, 1.03]) for (const [x, z, w, d] of [[0, .445, .35, .014], [0, .69, .37, .014], [-.17, .565, .014, .25], [.17, .565, .014, .25]]) k.kotak(x, y, z - z0, w, y > 1 ? .025 : .035, d, ROTAN, y > 1 ? B : T0); for (const x of [-.165, -.055, .055, .165]) for (const z of [.445, .69]) k.kotak(x, .84, z - z0, .014, .2, .014, 0x94693c, T0);
  for (let i = 0; i < 6; i++) { const a = -.75 + i * .27, r = RODA + .035; k.bentuk(BENTUK.kotak(), 0, RODA + Math.cos(a) * r, POROS.depan - z0 - Math.sin(a) * r, .055, .008, .1, RANGKA, { ...T0, rx: -a }); } return k.cetak;
}
function buatEngkol() { const k = new Kuas(new Cetak()), r = POROS.engkol; k.bentuk(BENTUK.tabung(16, 1), .055, 0, 0, .085, .012, .085, KROM, { ...T0, rz: Math.PI / 2 }); for (const q of [-1, 1]) k.kotak(q * .075, q > 0 ? -r : 0, 0, .016, r, .024, KROM, T0); return k.cetak; }
function buatPedal() { const k = new Kuas(new Cetak()); k.kotak(0, -.012, 0, .085, .024, .075, HITAM, T0); return k.cetak; }

export class TampilSepeda {
  constructor(adegan) {
    const bahan = bahanKota(), garis = bahanGaris(.8), jadi = c => { const g = new T.Group(); for (const m of c.jadi(bahan, garis)) { g.add(m); if (m.material === bahan) m.castShadow = m.receiveShadow = true; } return g; }; this.akar = new T.Group(); this.akar.rotation.order = 'YXZ'; this.akar.visible = false; adegan.add(this.akar);
    this.setang = new T.Group(); this.setang.position.z = POROS.setang; this.setang.add(jadi(buatSetang())); this.depan = jadi(buatRoda()); this.depan.position.set(0, RODA, POROS.depan - POROS.setang); this.setang.add(this.depan); this.belakang = jadi(buatRoda()); this.belakang.position.set(0, RODA, POROS.belakang);
    this.engkol = jadi(buatEngkol()); this.engkol.position.set(0, ...POROS.pedal); this.pedal = [-1, 1].map(() => jadi(buatPedal())); this.standar = jadi(buatStandar()); this.akar.add(this.standar, jadi(buatRangka()), this.setang, this.belakang, this.engkol, ...this.pedal);
  }
  // s = sepeda yang dinaiki, atau tempat parkirnya { x, z, arah }
  perbarui(s, y, dinaiki) {
    this.akar.visible = !!s; if (!s) return; this.standar.visible = !dinaiki; this.akar.position.set(s.x, y, s.z); this.akar.rotation.set(0, s.arah, dinaiki ? s.miring : .11); this.setang.rotation.y = dinaiki ? kemudi(s) : .5; const r = dinaiki ? s.roda : 0, a = dinaiki ? s.kayuh : 2; this.depan.rotation.x = this.belakang.rotation.x = r; this.engkol.rotation.x = a;
    [-1, 1].forEach((q, i) => { const t = a + (q > 0 ? Math.PI : 0); this.pedal[i].position.set(q * .13, POROS.pedal[0] + Math.cos(t) * POROS.engkol, POROS.pedal[1] + Math.sin(t) * POROS.engkol); });
  }
}
export const kemudi = s => Math.max(-.6, Math.min(.6, s.putar * (.5 - Math.min(.36, s.v * .05))));
