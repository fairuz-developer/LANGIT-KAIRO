// Ciri-ciri wajah: tiap orang punya kombinasi angka sendiri, jadi tidak ada wajah yang sama.
import { jepit } from '../inti/mat.js';

// Semua ukuran dalam meter, dihitung dari ujung dagu (h = tinggi di atas dagu).
const BENTUK = [
  { rahang: 1, dagu: 1, panjang: 0, pipi: 1 }, // oval
  { rahang: 1.09, dagu: 1.5, panjang: -.007, pipi: 1.05 }, // bulat
  { rahang: 1.1, dagu: 1.35, panjang: .003, pipi: 1 }, // tegas
  { rahang: .96, dagu: 1, panjang: .009, pipi: .97 }, // lonjong
  { rahang: .9, dagu: .75, panjang: .001, pipi: 1.02 }, // hati
];
const MATA = [
  { ex: .0206, ey: .0078, miring: .22, lipat: .0036, sayu: 0 }, // tajam
  { ex: .0206, ey: .0096, miring: .1, lipat: .0042, sayu: .1 }, // almon
  { ex: .0202, ey: .0084, miring: -.16, lipat: .005, sayu: .5 }, // sayu
  { ex: .0194, ey: .0112, miring: .02, lipat: .0036, sayu: 0 }, // bulat
  { ex: .0202, ey: .0066, miring: .14, lipat: .0022, sayu: .1 }, // sipit
];
const ALIS = [
  { tebal: .0052, sudut: .34, lengkung: .14, dekat: -.0005 }, // tegas
  { tebal: .0046, sudut: .06, lengkung: .06, dekat: 0 }, // lurus
  { tebal: .004, sudut: .1, lengkung: .42, dekat: .002 }, // melengkung
  { tebal: .003, sudut: .14, lengkung: .26, dekat: .002 }, // tipis
  { tebal: .0064, sudut: .2, lengkung: .14, dekat: -.002 }, // lebat
];
const HIDUNG = [
  { lebar: .92, maju: 1.1, panjang: 0, bengkok: 0 }, // mancung
  { lebar: .88, maju: .8, panjang: .004, bengkok: 0 }, // kecil
  { lebar: 1.28, maju: .86, panjang: .001, bengkok: 0 }, // lebar
  { lebar: 1.05, maju: 1.22, panjang: -.003, bengkok: 1 }, // melengkung
  { lebar: 1.12, maju: .95, panjang: .001, bengkok: -.4 }, // bulat
];
const MULUT = [
  { lebar: .0165, tebal: .75, senyum: 0 }, // tipis
  { lebar: .0172, tebal: 1, senyum: .3 }, // sedang
  { lebar: .0176, tebal: 1.5, senyum: .25 }, // penuh
  { lebar: .0202, tebal: 1, senyum: .55 }, // lebar
  { lebar: .0145, tebal: 1.2, senyum: .15 }, // kecil
];
export const WARNA_IRIS = [0x4a2f22, 0x6d4527, 0x8a6a35, 0x545c66, 0x55704f, 0x241a1a];
export const PILIHAN_MUKA = {
  wajah: ['Oval', 'Bulat', 'Tegas', 'Lonjong', 'Hati'],
  mata: ['Tajam', 'Almon', 'Sayu', 'Bulat', 'Sipit'],
  alis: ['Tegas', 'Lurus', 'Lengkung', 'Tipis', 'Lebat'],
  hidung: ['Mancung', 'Kecil', 'Lebar', 'Bengkok', 'Bulat'],
  mulut: ['Tipis', 'Sedang', 'Penuh', 'Lebar', 'Kecil'],
};
export const NAMA_IRIS = ['Cokelat tua', 'Cokelat', 'Madu', 'Abu-abu', 'Hijau', 'Hitam'];

// Angka acak yang selalu sama untuk sidik yang sama
export function acakTetap(sidik) { let a = (sidik * 2654435761) >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

// Menggabungkan pilihan dengan sedikit variasi khas dari "sidik" (seperti sidik jari).
export function susunMuka(r) {
  const P = r.jk === 'P', b = BENTUK[r.wajah] || BENTUK[0], m = MATA[r.mata ?? 0], a = ALIS[r.alis ?? 0], h = HIDUNG[r.hidung ?? 0], u = MULUT[r.mulut ?? 0], acak = acakTetap(r.sidik || 1), v = r.sidik ? k => (acak() * 2 - 1) * k : () => 0, tua = r.tua ? 1 : 0;
  return {
    P, tua, rahang: b.rahang * (P ? .93 : 1) * (1 + v(.035)), dagu: b.dagu * (P ? .8 : 1) * (1 + v(.15)), panjang: b.panjang - (P ? .005 : 0) + v(.003), pipi: b.pipi * (1 + v(.018)) * ((r.badan === 2) ? 1.03 : 1),
    ex: m.ex * (P ? 1.06 : 1) * (1 + v(.05)), ey: m.ey * (P ? 1.26 : 1) * (1 + v(.07)) * (tua ? .86 : 1), miring: m.miring + v(.07) - tua * .08, lipat: m.lipat + v(.0006), sayu: jepit(m.sayu + tua * .3, 0, 1), jarak: .0372 + v(.0014), tinggiMata: .099 + v(.0016),
    alisTebal: a.tebal * (P ? .8 : 1) * (1 + v(.1)), alisSudut: a.sudut * (P ? .1 : 1) - (P ? .05 : 0) + v(.05), alisLengkung: a.lengkung * (P ? .62 : 1) + (P ? .06 : 0) + v(.05), alisDekat: a.dekat + (P ? .001 : 0), alisTinggi: (P ? .0168 : .0142) + v(.001),
    hidungLebar: h.lebar * (P ? .86 : 1) * (1 + v(.06)), hidungMaju: h.maju * (P ? .86 : 1) * (1 + v(.06)), hidungBawah: .0605 + h.panjang + v(.0015), bengkok: h.bengkok,
    mulutLebar: u.lebar * (P ? .92 : 1) * (1 + v(.06)), bibir: u.tebal * (P ? 1.35 : 1) * (1 + v(.08)), senyum: r.senyum ?? u.senyum + v(.15), tinggiMulut: .0385 + v(.0015),
    lalat: r.sidik && acak() < .3 ? [(acak() - .5) * .08, .03 + acak() * .05] : null, bintik: r.sidik && r.kulit < 2 && acak() < .2,
  };
}
