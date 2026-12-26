// Pilihan penampilan tokoh. Dipakai layar buat tokoh dan juga untuk semua NPC.
export const KULIT = [0xf6d2b4, 0xedbd97, 0xdca27a, 0xc48860, 0xa56c48, 0x7f5036];
export const WARNA_RAMBUT = [0x241c22, 0x43291f, 0x6b4128, 0x8d5a34, 0x9a9a9e];
export const WARNA_KAIN = [0xf2ede2, 0x2f6f73, 0x33508a, 0x8f3b45, 0xd9a441, 0x5b7a4a, 0x6b4d86, 0x30323c, 0xd98f9c, 0x8a5c3d];
export const WARNA_BAWAH = [0x2f3a57, 0x34343c, 0x6b5a47, 0x8d8676, 0x4a5a3c, 0x5a3340];
export const NAMA_WARNA = {
  kulit: ['Sangat terang', 'Terang', 'Kuning langsat', 'Sawo matang', 'Cokelat', 'Gelap'],
  rambut: ['Hitam', 'Cokelat tua', 'Cokelat', 'Cokelat muda', 'Abu-abu'],
  kain: ['Krem', 'Toska', 'Biru', 'Marun', 'Kuning', 'Hijau', 'Ungu', 'Hitam', 'Merah muda', 'Cokelat'],
  bawah: ['Biru tua', 'Hitam', 'Cokelat', 'Krem', 'Hijau tua', 'Marun'],
};
export const PILIHAN = {
  wajah: ['Oval', 'Bulat', 'Tegas'],
  badan: ['Ramping', 'Sedang', 'Berisi'],
  tinggi: ['Pendek', 'Sedang', 'Tinggi'],
  rambutL: ['Rapi', 'Poni', 'Ikal', 'Cepak'],
  rambutP: ['Segi empat', 'Pasmina', 'Bergo'],
  bajuL: ['Kemeja', 'Koko', 'Jaket', 'Kaus'],
  bajuP: ['Tunik', 'Gamis', 'Kardigan'],
};
export const LATAR = [
  { id: 'hemat', nama: 'Dana terbatas', isi: 'Uang saku pas-pasan, tetapi terbiasa hidup hemat.', uang: 1500 },
  { id: 'beasiswa', nama: 'Penerima beasiswa', isi: 'Biaya kuliah ditanggung. Nilai harus dijaga.', uang: 3000 },
  { id: 'keluarga', nama: 'Didukung keluarga', isi: 'Kiriman rutin dari rumah, dengan harapan yang besar.', uang: 6000 },
  { id: 'dagang', nama: 'Pernah berdagang', isi: 'Terbiasa jual beli dan menawar sejak SMA.', uang: 2500 },
  { id: 'organisasi', nama: 'Aktif berorganisasi', isi: 'Mudah akrab dan terbiasa mengurus acara.', uang: 2000 },
];
export const RUPA_AWAL = {
  L: { jk: 'L', wajah: 0, kulit: 2, badan: 1, tinggi: 1, rambut: 0, warnaRambut: 0, baju: 0, warnaBaju: 1, warnaBawah: 1, kacamata: false, peci: false, tas: true },
  P: { jk: 'P', wajah: 0, kulit: 1, badan: 0, tinggi: 0, rambut: 0, warnaRambut: 8, baju: 0, warnaBaju: 2, warnaBawah: 0, kacamata: false, peci: false, tas: true },
};
const bulat = (v, n, asal) => (Number.isInteger(v) && v >= 0 && v < n ? v : asal);
// Memeriksa data simpanan supaya nilai yang rusak tidak membuat game macet.
export function rapikanRupa(r) {
  const jk = r?.jk === 'P' ? 'P' : 'L', a = RUPA_AWAL[jk]; if (!r || typeof r !== 'object') return { ...a };
  return { jk, wajah: bulat(r.wajah, 3, a.wajah), kulit: bulat(r.kulit, KULIT.length, a.kulit), badan: bulat(r.badan, 3, a.badan), tinggi: bulat(r.tinggi, 3, a.tinggi), rambut: bulat(r.rambut, PILIHAN['rambut' + jk].length, a.rambut), warnaRambut: bulat(r.warnaRambut, jk === 'L' ? WARNA_RAMBUT.length : WARNA_KAIN.length, a.warnaRambut), baju: bulat(r.baju, PILIHAN['baju' + jk].length, a.baju), warnaBaju: bulat(r.warnaBaju, WARNA_KAIN.length, a.warnaBaju), warnaBawah: bulat(r.warnaBawah, WARNA_BAWAH.length, a.warnaBawah), kacamata: r.kacamata === true, peci: jk === 'L' && r.peci === true, tas: r.tas !== false };
}
export function rupaAcak(acak, jk = acak() < .5 ? 'L' : 'P') { const n = k => Math.floor(acak() * k); return { jk, wajah: n(3), kulit: n(5), badan: n(3), tinggi: n(3), rambut: n(PILIHAN['rambut' + jk].length), warnaRambut: jk === 'L' ? n(4) : n(WARNA_KAIN.length), baju: n(PILIHAN['baju' + jk].length), warnaBaju: n(WARNA_KAIN.length), warnaBawah: n(WARNA_BAWAH.length), kacamata: acak() < .25, peci: jk === 'L' && acak() < .25, tas: acak() < .6 }; }
