// Jam dan kalender. Satu jam di dalam game berjalan sekitar 45 detik.
export const HARI = ['Sabtu', 'Ahad', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat']; // pekan di Mesir dimulai hari Sabtu
export const DETIK_PER_JAM = 45;

export class Waktu {
  constructor(hari = 1, jam = 8) { this.hari = hari; this.jam = jam; this.cepat = 1; this.jalan = false; }
  get namaHari() { return HARI[(this.hari - 1) % 7]; }
  get total() { return this.hari * 24 + this.jam; }
  get bagian() { const j = this.jam; return j < 4.5 ? 'Malam' : j < 11 ? 'Pagi' : j < 15 ? 'Siang' : j < 18.3 ? 'Sore' : 'Malam'; }
  get tulisan() { const m = Math.floor(this.jam * 60 / 5) * 5; return `${String(Math.floor(m / 60)).padStart(2, '0')}.${String(m % 60).padStart(2, '0')}`; }
  perbarui(dt) { if (this.jalan) this.maju(dt / DETIK_PER_JAM * this.cepat); }
  maju(jam) { this.jam += jam; while (this.jam >= 24) { this.jam -= 24; this.hari++; } }
  // Lompat ke jam tertentu. Kalau sudah lewat, berarti besok.
  lompat(jam) { if (jam <= this.jam) this.hari++; this.jam = jam; }
}
