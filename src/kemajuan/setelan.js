// Setelan baju di Lemari. Dibeli dengan uang di dalam game. ubah = bagian penampilan yang diganti sementara.
export const SETELAN = {
  asli: { nama: 'Pakaian awal', harga: 0, ket: 'Yang kamu pilih saat membuat tokoh.' },
  jalabiya: { jk: 'L', nama: 'Jalabiya krem', harga: 180, ket: 'Ringan dan sejuk untuk siang yang panas.', ubah: { jubah: true, kain: 0xe6dcc2, peci: true, kopiah: true, tas: false } },
  jalabiyabiru: { jk: 'L', nama: 'Jalabiya nila', harga: 210, ket: 'Warna yang sering dipakai para pedagang tua.', ubah: { jubah: true, kain: 0x3f5674, peci: true, kopiah: true, tas: false } },
  kokohijau: { jk: 'L', nama: 'Koko hijau', harga: 140, ket: 'Untuk hari Jumat dan acara kumpul.', ubah: { baju: 1, warnaBaju: 5, warnaBawah: 1, peci: true, tas: false } },
  batikbiru: { jk: 'L', nama: 'Batik biru', harga: 160, ket: 'Kiriman perajin dari kampung halaman.', ubah: { baju: 4, warnaBaju: 2, warnaBawah: 1, peci: true } },
  jaketmalam: { jk: 'L', nama: 'Jaket musim dingin', harga: 230, ket: 'Malam bulan Januari di Kairo ternyata dingin.', ubah: { baju: 2, warnaBaju: 3, warnaBawah: 0, peci: false } },
  gamismarun: { jk: 'P', nama: 'Gamis marun', harga: 180, ket: 'Jatuh kainnya bagus, enak untuk berjalan.', ubah: { baju: 1, warnaBaju: 3, warnaRambut: 8, tas: false } },
  gamisnila: { jk: 'P', nama: 'Gamis nila', harga: 190, ket: 'Warna malam di tepi sungai.', ubah: { baju: 1, warnaBaju: 2, warnaRambut: 0, tas: false } },
  batiktunik: { jk: 'P', nama: 'Tunik batik', harga: 160, ket: 'Kiriman perajin dari kampung halaman.', ubah: { baju: 3, warnaBaju: 9, warnaRambut: 4, warnaBawah: 1 } },
  kardigan: { jk: 'P', nama: 'Kardigan hangat', harga: 230, ket: 'Malam bulan Januari di Kairo ternyata dingin.', ubah: { baju: 2, warnaBaju: 6, warnaRambut: 8, warnaBawah: 0 } },
  abaya: { jk: 'P', nama: 'Abaya hitam', harga: 210, ket: 'Sederhana dan pantas untuk segala acara.', ubah: { baju: 1, warnaBaju: 7, warnaRambut: 7, tas: false } },
};
export const setelanUntuk = jk => Object.keys(SETELAN).filter(id => !SETELAN[id].jk || SETELAN[id].jk === jk);
export const kenakan = (rupa, id) => { const s = Object.hasOwn(SETELAN, id) ? SETELAN[id] : null; return s?.ubah && s.jk === rupa.jk ? { ...rupa, ...s.ubah } : rupa; };
