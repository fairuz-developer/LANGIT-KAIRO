// Semua hal tentang kehidupan pemain dikumpulkan di sini: uang, tas, rasa kenyang, kuliah, dan jejak kegiatan.
import { Dompet, rapikanDompet } from '../ekonomi/dompet.js';
import { Kebutuhan } from '../kebutuhan/kebutuhan.js';
import { Tas, rapikanTas } from '../inventory/tas.js';
import { Akademik, rapikanKuliah } from '../kuliah/akademik.js';
import { Kemajuan, rapikanKemajuan } from '../kemajuan/kemajuan.js';

export const JEJAK = ['makan', 'belanja', 'jadwal', 'mikrobus', 'kelas', 'sepeda', 'taksi']; // hal yang pernah dilakukan, dipakai oleh tugas

export class Kehidupan {
  constructor(m, latar) { this.dompet = new Dompet(m.dompet, latar, m.hari, m.jam); this.kebutuhan = new Kebutuhan(m.kenyang); this.tas = new Tas(m.tas); this.akademik = new Akademik(m.kuliah, m.hari); this.jejak = new Set(m.jejak); this.traktir = m.traktir ?? 0; this.sepeda = m.sepeda ?? null; this.maju = new Kemajuan(m.kemajuan, m.hari); }
  // Mahasiswa Bahasa Arab pandai menawar: semua belanja lebih murah
  get potong() { return this.maju.jurusan === 'lughah' ? .1 : 0; }
  data() { return { dompet: this.dompet.data(), kenyang: Math.round(this.kebutuhan.kenyang * 10) / 10, tas: this.tas.isi, kuliah: this.akademik.data(), jejak: [...this.jejak], traktir: this.traktir, sepeda: this.sepeda, kemajuan: this.maju.data() }; }
}

const bilangan = (v, lo, hi) => Number.isFinite(v) && v >= lo && v <= hi;
export function rapikanKehidupan(m) {
  const s = m.sepeda; return { kemajuan: rapikanKemajuan(m.kemajuan), dompet: rapikanDompet(m.dompet), kenyang: bilangan(m.kenyang, 0, 100) ? m.kenyang : undefined, tas: rapikanTas(m.tas), kuliah: rapikanKuliah(m.kuliah), jejak: Array.isArray(m.jejak) ? JEJAK.filter(j => m.jejak.includes(j)) : [], traktir: Number.isInteger(m.traktir) ? m.traktir : 0,
    sepeda: s && typeof s === 'object' && (s.milik === true || Number.isInteger(s.sewa)) && bilangan(s.x, -158, 158) && bilangan(s.z, -128, 134) ? { milik: s.milik === true, sewa: Number.isInteger(s.sewa) ? s.sewa : 0, x: s.x, z: s.z, arah: bilangan(s.arah, -100, 100) ? s.arah : 0 } : null };
}
