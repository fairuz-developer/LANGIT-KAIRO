// Kebutuhan sehari-hari. Untuk sekarang baru rasa kenyang (0 sampai 100).
// Lapar tidak membuat tokoh celaka, hanya cepat lelah saat berlari.
const TURUN = 3.6, TURUN_TUNGGU = 1.8, DASAR_TUNGGU = 12; // per jam di dalam game

export class Kebutuhan {
  constructor(kenyang) { this.kenyang = Number.isFinite(kenyang) ? kenyang : 80; this.kabar = this.tingkat; }
  get tingkat() { const k = this.kenyang; return k >= 70 ? 3 : k >= 40 ? 2 : k >= 20 ? 1 : 0; }
  get nama() { return ['Lapar', 'Mulai lapar', 'Cukup', 'Kenyang'][this.tingkat]; }
  get batasTenaga() { return this.tingkat === 0 ? 45 : 100; }

  // Mengembalikan pesan kalau keadaannya baru saja memburuk
  jalan(jam) { this.kenyang = Math.max(0, this.kenyang - TURUN * jam); return this.#kabari(); }
  tunggu(jam) { if (this.kenyang > DASAR_TUNGGU) this.kenyang = Math.max(DASAR_TUNGGU, this.kenyang - TURUN_TUNGGU * jam); return this.#kabari(); }
  makan(n) { this.kenyang = Math.min(100, this.kenyang + n); this.kabar = this.tingkat; }
  #kabari() { const t = this.tingkat, lama = this.kabar; this.kabar = t; return t < lama && t < 2 ? ['Kamu lapar dan cepat lelah. Cari makan dulu.', 'Kamu mulai lapar.'][t] : null; }
}
