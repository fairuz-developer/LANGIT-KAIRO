// Pilihan penampilan tokoh. Dipakai layar buat tokoh dan juga untuk semua NPC.
import { NAMA_IRIS, PILIHAN_MUKA } from './muka.js';
export const KULIT = [0xf2d6c8, 0xe6c0aa, 0xd6a88c, 0xbd8c70, 0x9b6d55, 0x744f3f];
export const WARNA_RAMBUT = [0x1f1b21, 0x33231f, 0x51362a, 0x74502f, 0x8f8f95];
export const WARNA_KAIN = [0xeeedf2, 0x3a6468, 0x3d5478, 0x7c3a43, 0xc09a4e, 0x5f7355, 0x62507a, 0x2a2b33, 0xc98f98, 0x86634a];
export const WARNA_BAWAH = [0x2c3650, 0x26262d, 0x5c4e42, 0x8f8878, 0x46523e, 0x4e323c];
export const NAMA_WARNA = {
  kulit: ['Sangat terang', 'Terang', 'Kuning langsat', 'Sawo matang', 'Cokelat', 'Gelap'],
  rambut: ['Hitam', 'Cokelat tua', 'Cokelat', 'Cokelat muda', 'Abu-abu'],
  kain: ['Putih', 'Toska', 'Biru', 'Marun', 'Kuning', 'Hijau', 'Ungu', 'Hitam', 'Merah muda', 'Cokelat'],
  iris: NAMA_IRIS,
  bawah: ['Biru tua', 'Hitam', 'Cokelat', 'Krem', 'Hijau tua', 'Marun'],
};
export const PILIHAN = {
  ...PILIHAN_MUKA,
  badan: ['Ramping', 'Sedang', 'Berisi'],
  tinggi: ['Pendek', 'Sedang', 'Tinggi'],
  rambutL: ['Tekstur', 'Poni', 'Ikal', 'Cepak', 'Sisir samping'],
  rambutP: ['Segi empat', 'Pasmina', 'Bergo'],
  bajuL: ['Kemeja', 'Koko', 'Jaket', 'Kaus', 'Batik'],
  bajuP: ['Tunik', 'Gamis', 'Kardigan', 'Batik'],
};
export const LATAR = [
  { id: 'hemat', nama: 'Dana terbatas', isi: 'Uang saku pas-pasan, tetapi terbiasa hidup hemat.', uang: 1500 },
  { id: 'beasiswa', nama: 'Penerima beasiswa', isi: 'Biaya kuliah ditanggung. Nilai harus dijaga.', uang: 3000 },
  { id: 'keluarga', nama: 'Didukung keluarga', isi: 'Kiriman rutin dari rumah, dengan harapan yang besar.', uang: 6000 },
  { id: 'dagang', nama: 'Pernah berdagang', isi: 'Terbiasa jual beli dan menawar sejak SMA.', uang: 2500 },
  { id: 'organisasi', nama: 'Aktif berorganisasi', isi: 'Mudah akrab dan terbiasa mengurus acara.', uang: 2000 },
];
export const RUPA_AWAL = {
  L: { jk: 'L', wajah: 0, mata: 0, alis: 0, hidung: 0, mulut: 0, iris: 3, kulit: 1, badan: 1, tinggi: 1, rambut: 0, warnaRambut: 0, baju: 4, warnaBaju: 9, warnaBawah: 1, kacamata: false, peci: true, tas: true },
  P: { jk: 'P', wajah: 0, mata: 1, alis: 2, hidung: 1, mulut: 1, iris: 1, kulit: 0, badan: 0, tinggi: 0, rambut: 0, warnaRambut: 8, baju: 0, warnaBaju: 2, warnaBawah: 0, kacamata: false, peci: false, tas: true },
};
const bulat = (v, n, asal) => (Number.isInteger(v) && v >= 0 && v < n ? v : asal);
// Memeriksa data simpanan supaya nilai yang rusak tidak membuat game macet.
export function rapikanRupa(r) {
  const jk = r?.jk === 'P' ? 'P' : 'L', a = RUPA_AWAL[jk]; if (!r || typeof r !== 'object') return { ...a, sidik: 0 };
  return { jk, wajah: bulat(r.wajah, 5, a.wajah), mata: bulat(r.mata, 5, a.mata), alis: bulat(r.alis, 5, a.alis), hidung: bulat(r.hidung, 5, a.hidung), mulut: bulat(r.mulut, 5, a.mulut), iris: bulat(r.iris, NAMA_IRIS.length, a.iris), kulit: bulat(r.kulit, KULIT.length, a.kulit), badan: bulat(r.badan, 3, a.badan), tinggi: bulat(r.tinggi, 3, a.tinggi), rambut: bulat(r.rambut, PILIHAN['rambut' + jk].length, a.rambut), warnaRambut: bulat(r.warnaRambut, jk === 'L' ? WARNA_RAMBUT.length : WARNA_KAIN.length, a.warnaRambut), baju: bulat(r.baju, PILIHAN['baju' + jk].length, a.baju), warnaBaju: bulat(r.warnaBaju, WARNA_KAIN.length, a.warnaBaju), warnaBawah: bulat(r.warnaBawah, WARNA_BAWAH.length, a.warnaBawah), kacamata: r.kacamata === true, peci: jk === 'L' && r.peci === true, tas: r.tas !== false, sidik: bulat(r.sidik, 1000001, 0) };
}
export function rupaAcak(acak, jk = acak() < .5 ? 'L' : 'P') { const n = k => Math.floor(acak() * k); return { jk, wajah: n(5), mata: n(5), alis: n(5), hidung: n(5), mulut: n(5), iris: [0, 0, 1, 1, 5, 2, 3, 4][n(8)], kulit: n(5), badan: n(3), tinggi: n(3), rambut: n(PILIHAN['rambut' + jk].length), warnaRambut: jk === 'L' ? n(4) : n(WARNA_KAIN.length), baju: n(PILIHAN['baju' + jk].length), warnaBaju: n(WARNA_KAIN.length), warnaBawah: n(WARNA_BAWAH.length), kacamata: acak() < .25, peci: jk === 'L' && acak() < .18, tas: acak() < .6, sidik: 1 + Math.floor(acak() * 1e6), cukur: jk === 'L' && acak() < .4 ? .4 + acak() * .5 : 0 }; }
