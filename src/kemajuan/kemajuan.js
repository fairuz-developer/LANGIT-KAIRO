// Kemajuan pemain: pengalaman (EXP), level, nyawa, suasana hati, jurusan, kekuatan, target harian, dan lencana.
// Tidak menggambar apa pun, jadi bisa diuji tanpa browser.
const jepit = (v, a, b) => Math.min(b, Math.max(a, v)), utuh = (v, a, b, asal) => (Number.isFinite(v) ? Math.round(jepit(v, a, b)) : asal);

export const SUASANA = [
  { batas: 70, nama: 'Ceria', lari: 1.04, pukul: 1.05, pulih: 1.15 },
  { batas: 40, nama: 'Tenang', lari: 1, pukul: 1, pulih: 1 },
  { batas: 18, nama: 'Lesu', lari: .95, pukul: .92, pulih: .85 },
  { batas: -1, nama: 'Mumet', lari: .9, pukul: .85, pulih: .7 },
];
export const JURUSAN = {
  ushuluddin: { nama: 'Ushuluddin', ket: 'EXP dari membantu warga bertambah 20%', arab: 'أصول الدين' },
  syariah: { nama: 'Syariah dan Qanun', ket: 'Satu jawaban yang keliru dicoret di setiap perkara', arab: 'الشريعة والقانون' },
  lughah: { nama: 'Bahasa Arab', ket: 'Belanja di semua toko lebih murah 10%', arab: 'اللغة العربية' },
  dirasat: { nama: 'Dirasat Islamiyah', ket: 'Suasana hati turun lebih lambat dan tenaga pulih 15% lebih cepat', arab: 'الدراسات الإسلامية' },
};
export const KEKUATAN = {
  napas: { nama: 'Napas panjang', ket: 'Lari lebih irit tenaga', perTingkat: '−15% tenaga', buka: 1 },
  kepal: { nama: 'Kepalan mantap', ket: 'Pukulan lebih keras', perTingkat: '+18% pukulan', buka: 1 },
  tahan: { nama: 'Badan tangguh', ket: 'Nyawa bertambah', perTingkat: '+15 nyawa', buka: 2 },
  lesat: { nama: 'Lesatan gesit', ket: 'Jeda melesat lebih singkat', perTingkat: '−20% jeda', buka: 2 },
  sandal: { nama: 'Sandal jitu', ket: 'Lemparan sandal lebih sakit dan lebih cepat siap', perTingkat: '+30% lemparan', buka: 3 },
  hentak: { nama: 'Hentakan', ket: 'Hentakan kaki lebih luas dan lebih kuat', perTingkat: '+1 meter', buka: 4 },
};
export const MAKS_TINGKAT = 3;
export const TARGET = {
  warga: { nama: 'Bantu warga', perlu: 2, exp: 40 },
  naskah: { nama: 'Temukan lembar naskah', perlu: 3, exp: 35 },
  jalan: { nama: 'Jalan kaki 800 m', perlu: 800, exp: 25, satuan: 'm' },
};
export const LENCANA = {
  penolong: { nama: 'Tangan Ringan', ket: 'Membantu 10 warga', cek: k => k.jumlah.warga >= 10 },
  penengah: { nama: 'Penengah', ket: 'Menyelesaikan 6 perkara', cek: k => k.jumlah.perkara >= 6 },
  penjaga: { nama: 'Penjaga Gang', ket: 'Mengalahkan 10 haromi', cek: k => k.jumlah.haromi >= 10 },
  karkur: { nama: 'Gang Aman', ket: 'Mengalahkan Karkur', cek: k => k.jumlah.bos >= 1 },
  naskah: { nama: 'Pembaca Jejak', ket: 'Menemukan semua lembar naskah', cek: k => k.naskah.length >= 12 },
  sopir: { nama: 'Usta Tuktuk', ket: 'Mengantar 5 penumpang', cek: k => k.jumlah.antar >= 5 },
  langkah: { nama: 'Kaki Kairo', ket: 'Berjalan 10 kilometer', cek: k => k.jumlah.meter >= 10000 },
  rajin: { nama: 'Rajin', ket: 'Menuntaskan semua target harian tiga kali', cek: k => k.jumlah.target >= 3 },
};
const JUMLAH = ['warga', 'perkara', 'haromi', 'bos', 'antar', 'meter', 'target', 'laga'];
export const butuhExp = level => 80 + 45 * (level - 1);

export class Kemajuan {
  constructor(m, hari = 1) {
    const a = rapikanKemajuan(m); Object.assign(this, a); if (!a.harian) this.harian = this.#baru(hari); this.nyawa = Math.min(this.nyawa, this.maksNyawa); this.kabarSuasana = this.suasana.nama;
  }
  // Kalau lembar naskah yang tersisa kurang dari target, targetnya ikut menyusut
  #baru(hari) { const sisa = 12 - this.naskah.length; return { hari, warga: 0, naskah: Math.max(0, TARGET.naskah.perlu - sisa), jalan: 0, beres: sisa ? [] : ['naskah'] }; }
  get maksNyawa() { return 100 + (this.level - 1) * 4 + this.tingkat('tahan') * 15; }
  get suasana() { return SUASANA.find(s => this.mood >= s.batas); }
  get perlu() { return butuhExp(this.level); }
  tingkat(id) { return this.kekuatan[id] || 0; }

  // Pengali yang dipakai saat bergerak dan berlaga
  get kaliLari() { return this.suasana.lari; }
  get kaliPukul() { return this.suasana.pukul * (1 + .18 * this.tingkat('kepal')) * (1 + (this.level - 1) * .03); }
  get kaliPulih() { return this.suasana.pulih * (this.jurusan === 'dirasat' ? 1.15 : 1); }
  get kaliTenaga() { return 1 - .15 * this.tingkat('napas'); }

  // Mengembalikan berapa level yang naik
  tambahExp(n) { this.exp += Math.round(n); let naik = 0; while (this.exp >= this.perlu) { this.exp -= this.perlu; this.level++; this.poin++; naik++; } if (naik) this.nyawa = this.maksNyawa; return naik; }
  ubahMood(n) { this.mood = jepit(this.mood + n, 0, 100); }
  // Dipanggil dengan lamanya waktu di dalam game (jam). Mengembalikan suasana baru kalau berubah memburuk
  jalanWaktu(jam, kenyang) {
    const turun = (kenyang < 20 ? 3.4 : kenyang < 40 ? 1.8 : 1) * (this.jurusan === 'dirasat' ? .7 : 1); this.mood = Math.max(Math.min(this.mood, 12), this.mood - turun * jam); this.nyawa = Math.min(this.maksNyawa, this.nyawa + 14 * jam);
    const k = this.suasana.nama, lama = this.kabarSuasana; this.kabarSuasana = k; const u = n => SUASANA.findIndex(s => s.nama === n); return u(k) > u(lama) && u(k) >= 2 ? this.suasana : null;
  }
  gantiHari(hari) { if (this.harian.hari !== hari) this.harian = this.#baru(hari); }
  // Menambah kemajuan target harian; mengembalikan daftar target yang baru tuntas
  catatTarget(id, n = 1) { const h = this.harian; h[id] = Math.min(TARGET[id].perlu, h[id] + n); if (h[id] < TARGET[id].perlu || h.beres.includes(id)) return null; h.beres.push(id); if (h.beres.length === Object.keys(TARGET).length) this.jumlah.target++; return TARGET[id]; }
  bisaNaik(id) { return this.poin > 0 && this.tingkat(id) < MAKS_TINGKAT && this.level >= KEKUATAN[id].buka; }
  naikkan(id) { if (!this.bisaNaik(id)) return false; this.poin--; this.kekuatan[id] = this.tingkat(id) + 1; if (id === 'tahan') this.nyawa += 15; return true; }
  pilihJurusan(id, hari) { if (!Object.hasOwn(JURUSAN, id) || id === this.jurusan || (this.jurusan && this.hariJurusan === hari)) return false; this.jurusan = id; this.hariJurusan = hari; return true; }
  // Lencana yang baru didapat
  periksaLencana() { const b = Object.keys(LENCANA).filter(id => !this.lencana.includes(id) && LENCANA[id].cek(this)); this.lencana.push(...b); return b; }
  data() { const { level, exp, poin, nyawa, mood, jurusan, hariJurusan, kekuatan, harian, lencana, jumlah, naskah, tamat, setelan, pakaian } = this; return { level, exp, poin, nyawa: Math.round(nyawa), mood: Math.round(mood * 10) / 10, jurusan, hariJurusan, kekuatan, harian: { ...harian, jalan: Math.round(harian.jalan) }, lencana, jumlah: { ...jumlah, meter: Math.round(jumlah.meter) }, naskah, tamat, beres: this.beres.slice(-30), setelan, pakaian }; }
}

export function rapikanKemajuan(m) {
  const a = m && typeof m === 'object' ? m : {}, k = {}, j = {}, h = a.harian, level = utuh(a.level, 1, 99, 1); for (const id in KEKUATAN) { const n = utuh(a.kekuatan?.[id], 0, MAKS_TINGKAT, 0); if (n) k[id] = n; } for (const id of JUMLAH) j[id] = utuh(a.jumlah?.[id], 0, 9999999, 0);
  const saringan = (d, boleh) => (Array.isArray(d) ? [...new Set(d.filter(boleh))] : []);
  return { level, exp: utuh(a.exp, 0, butuhExp(level) - 1, 0), poin: utuh(a.poin, 0, 99, 1), nyawa: utuh(a.nyawa, 1, 999, 100), mood: Number.isFinite(a.mood) ? jepit(a.mood, 0, 100) : 66, jurusan: Object.hasOwn(JURUSAN, a.jurusan ?? '') ? a.jurusan : null, hariJurusan: utuh(a.hariJurusan, 0, 99999, 0), kekuatan: k, lencana: saringan(a.lencana, id => Object.hasOwn(LENCANA, id)), jumlah: j,
    naskah: saringan(a.naskah, n => Number.isInteger(n) && n >= 0 && n < 12), tamat: saringan(a.tamat, s => typeof s === 'string' && s.length < 24), beres: saringan(a.beres, s => typeof s === 'string' && /^\d{1,5}-(Pagi|Siang|Sore|Malam)-[a-z0-9]{1,3}$/.test(s)).slice(-30), setelan: saringan(a.setelan, s => typeof s === 'string' && /^[a-z]{2,16}$/.test(s)), pakaian: typeof a.pakaian === 'string' && /^[a-z]{2,16}$/.test(a.pakaian) ? a.pakaian : 'asli',
    harian: h && Number.isInteger(h.hari) ? { hari: h.hari, warga: utuh(h.warga, 0, 2, 0), naskah: utuh(h.naskah, 0, 3, 0), jalan: utuh(h.jalan, 0, 800, 0), beres: saringan(h.beres, id => Object.hasOwn(TARGET, id)) } : null };
}
