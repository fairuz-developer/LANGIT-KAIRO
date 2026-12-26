// Tugas pengantar: mengenal lingkungan, lalu belajar hidup sehari-hari.
// Tugas yang ditampilkan selalu yang memang bisa dikerjakan saat itu. Kalau orangnya sedang di rumah atau tokonya tutup, tugas lain didahulukan.
import { TEMPAT } from '../dunia/peta.js';
import { tokoBuka } from '../toko/toko.js';

const SATU = 'Hari pertama', DUA = 'Pekan pertama', PERCEPAT = 'Mau lebih cepat? Buka menu Kuliah, lalu pilih “Tunggu sampai”.';
export const TUGAS = [
  { id: 'sapa', bab: SATU, judul: 'Temui Am Mahmoud, penjaga Imarah 14', petunjuk: 'Biasanya berdiri di depan pintu gedungmu.', orang: 'mahmoud' },
  { id: 'warung', bab: SATU, judul: 'Kenalan dengan Bu Laras di Warung Nusantara', petunjuk: 'Belok ke Jalan Hayy Asyir. Papan namanya merah.', orang: 'laras' },
  { id: 'kampus', bab: SATU, judul: 'Seberangi jalan besar dan masuk ke kampus', petunjuk: 'Lewat zebra di depan gerbang, lalu masuk ke halamannya.', x: 60, z: -21 },
  { id: 'duduk', bab: SATU, judul: 'Duduk di bangku mana saja', petunjuk: 'Waktu berjalan lebih cepat saat duduk.' },
  { id: 'kenal', bab: SATU, judul: 'Kenali lima orang', petunjuk: 'Ajak bicara orang yang ditandai. Pejalan kaki yang hanya disapa tidak dihitung.' },
  { id: 'jadwal', bab: DUA, judul: 'Baca jadwal kuliah', petunjuk: 'Papannya ada di depan gedung Fakultas.', x: 52, z: -69.4 },
  { id: 'mikrobus', bab: DUA, judul: 'Naik mikrobus', petunjuk: 'Panggil di depan gerbang kampus atau di halte, lalu naik. Ongkosnya 8 LE.', x: 47, z: -11.3 },
  { id: 'makan', bab: DUA, judul: 'Pesan makanan', petunjuk: 'Bicara dengan Bu Laras di warung atau Karim di kedai kushari.', toko: ['laras', 'karim'] },
  { id: 'belanja', bab: DUA, judul: 'Beli buku catatan', petunjuk: 'Dijual di Baqala An-Nur dan Toko Buku Al-Fikr. Harganya 35 LE.', toko: ['samir', 'nadia'] },
  { id: 'kelas', bab: DUA, judul: 'Ikuti kuliah pertamamu', petunjuk: 'Pukul 10.00 di Gedung Kuliah. Harinya ada di menu Kuliah.', x: TEMPAT.kelas.x, z: TEMPAT.kelas.z },
];
const pukul = j => `${String(Math.floor(j)).padStart(2, '0')}.${String(Math.round(j % 1 * 60)).padStart(2, '0')}`, jarak = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
// Jam berikutnya orang ini memenuhi syarat menurut jadwalnya (keluar rumah, atau menjaga toko)
export function jamBerikut(orang, jam, cocok = s => s !== 'pulang') { const j = orang.jadwal; let i = 0; while (i + 1 < j.length && j[i + 1][0] <= jam) i++; for (let n = 1; n <= j.length; n++) { const [mulai, , sikap] = j[(i + n) % j.length]; if (cocok(sikap)) return mulai; } return null; }

export class Pengantar {
  #pilih = null; #orang = null; #bangku = null;
  constructor(selesai = []) { this.selesai = new Set(selesai.filter(id => TUGAS.some(t => t.id === id))); }
  // Tugas yang sedang ditampilkan: { id, judul, petunjuk, x, z }. Tanpa x dan z berarti harus menunggu.
  get kini() { return this.#pilih || TUGAS.find(t => !this.selesai.has(t.id)) || null; }
  hitung(bab) { const b = TUGAS.filter(t => t.bab === bab); return [b.filter(t => this.selesai.has(t.id)).length, b.length]; }

  // Mengembalikan tugas yang baru saja selesai
  periksa({ kenal = {}, wilayah = '', duduk = false, jejak = new Set(), punyaCatatan = false }) {
    const n = Object.keys(kenal).length, beres = { sapa: kenal.mahmoud, warung: kenal.laras, kampus: wilayah === 'Kampus Al-Azhar', duduk, kenal: n >= 5, jadwal: jejak.has('jadwal'), mikrobus: jejak.has('mikrobus'), makan: jejak.has('makan'), belanja: punyaCatatan, kelas: jejak.has('kelas') }; let baru = null;
    for (const t of TUGAS) if (beres[t.id] && !this.selesai.has(t.id)) { this.selesai.add(t.id); baru = t; } if (baru) this.#pilih = null; return baru;
  }

  // Memilih tugas menurut keadaan kota saat ini. Mengembalikan kabar kalau tugas yang sedang dikerjakan terpaksa ditunda.
  susun(d) {
    // urutannya: kuliah yang sebentar lagi mulai, tugas yang sedang dikerjakan (supaya tidak berganti di tengah jalan), lalu sisanya
    const lama = this.#pilih, { jam, hari } = d.waktu, kuliah = this.hitung(SATU).every((n, _, a) => n === a[1]) && jam >= 9 && jam < 10.8 && d.akademik.berikut(hari, jam)?.hari === hari, nilai = t => (t.id === 'kelas' && kuliah ? 0 : t.id === lama?.id && lama.x !== undefined ? 1 : 2);
    const sisa = TUGAS.filter(t => !this.selesai.has(t.id)).sort((a, b) => nilai(a) - nilai(b)); let tunda = null, baru = null;
    for (const t of sisa) { const h = this.#tempat(t, d); if (h.x !== undefined) { baru = { ...t, ...h }; break; } tunda ??= { ...t, ...h }; }
    this.#pilih = baru || (tunda && { ...tunda, x: undefined, z: undefined, petunjuk: `${tunda.petunjuk} ${PERCEPAT}` });
    return lama && lama.x !== undefined && this.#pilih?.id !== lama.id && !this.selesai.has(lama.id) && tunda?.id === lama.id ? tunda.petunjuk : null;
  }
  #tempat(t, { warga, waktu, pemain, kenal, bangku, akademik }) {
    const jam = waktu.jam;
    if (t.orang) { const o = warga.cari(t.orang); return o.dalam ? { petunjuk: `${o.nama} sedang di rumah dan keluar lagi pukul ${pukul(jamBerikut(o, jam))}.` } : { x: o.x, z: o.z }; }
    if (t.toko) { const o = t.toko.map(id => warga.cari(id)), buka = o.filter(q => tokoBuka(q)).sort((a, b) => jarak(a, pemain) - jarak(b, pemain))[0]; if (buka) return { x: buka.x, z: buka.z }; const j = o.map(q => jamBerikut(q, jam, s => s === 'jaga')), n = Math.min(...j.map(v => (v > jam ? v : v + 24))); return { petunjuk: `Tokonya sedang tutup dan buka lagi pukul ${pukul(n % 24)}.` }; }
    if (t.id === 'duduk') { // bangku kosong terdekat; tidak berganti-ganti selama masih kosong
      const kosong = b => !warga.isi.some(o => !o.dalam && o.sikap === 'duduk' && Math.hypot(o.x - b.x, o.z - b.z) < .6), k = this.#bangku; if (!k || !kosong(k) || jarak(k, pemain) > 60) this.#bangku = bangku.map(([x, z]) => ({ x, z })).filter(kosong).sort((a, b) => jarak(a, pemain) - jarak(b, pemain))[0]; return { ...this.#bangku };
    }
    if (t.id === 'kenal') { // orang terdekat yang belum dikenal
      const n = Object.keys(kenal).length, baru = o => !o.lalu && !o.dalam && !kenal[o.id]; if (!this.#orang || !baru(this.#orang)) this.#orang = warga.isi.filter(baru).sort((a, b) => jarak(a, pemain) - jarak(b, pemain))[0] || null; const judul = `Kenali lima orang (${Math.min(n, 5)}/5)`, o = this.#orang; if (o) return { judul, x: o.x, z: o.z };
      return { judul, petunjuk: `Semua orang sedang di rumah. Mereka mulai keluar pukul ${pukul(Math.min(...warga.isi.filter(q => !q.lalu && !kenal[q.id]).map(q => { const j = jamBerikut(q, jam); return j > jam ? j : j + 24; })) % 24)}.` };
    }
    if (t.id === 'kelas') { const b = akademik.berikut(waktu.hari, jam); return !b ? { petunjuk: 'Belum ada kuliah lagi pekan ini.' } : b.hari === waktu.hari && jam >= 8 ? { x: t.x, z: t.z, petunjuk: `${b.nama}, hari ini pukul 10.00 di Gedung Kuliah. Pintu dibuka pukul 09.30.` } : { petunjuk: `${b.nama}, ${akademik.tulisHari(b, waktu.hari)} pukul 10.00 di Gedung Kuliah.` }; }
    return { x: t.x, z: t.z };
  }
  sasaran() { const t = this.kini; return t && t.x !== undefined ? { x: t.x, z: t.z } : null; }
}
