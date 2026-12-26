// Semua barang yang bisa dibeli. Harga dalam LE.
// kenyang = seberapa mengenyangkan; ditempat = langsung dimakan; satu = cukup punya satu
export const BARANG = {
  soto: { nama: 'Soto ayam', harga: 70, kenyang: 55, ditempat: true, jenis: 'makan', ket: 'Kuah kuning hangat dengan nasi' },
  nasigoreng: { nama: 'Nasi goreng', harga: 65, kenyang: 50, ditempat: true, jenis: 'makan', ket: 'Telur mata sapi di atasnya' },
  mirebus: { nama: 'Mi rebus telur', harga: 45, kenyang: 38, ditempat: true, jenis: 'makan', ket: 'Penyelamat akhir pekan' },
  tempe: { nama: 'Tempe goreng', harga: 30, kenyang: 22, ditempat: true, jenis: 'makan', ket: 'Tempe buatan sendiri, tiga potong' },
  teh: { nama: 'Teh manis', harga: 15, kenyang: 6, ditempat: true, jenis: 'makan', ket: 'Segelas besar', minum: true },
  kusharikecil: { nama: 'Kushari kecil', harga: 35, kenyang: 38, ditempat: true, jenis: 'makan', ket: 'Nasi, makaroni, lentil, saus tomat' },
  kusharibesar: { nama: 'Kushari besar', harga: 55, kenyang: 62, ditempat: true, jenis: 'makan', ket: 'Porsi dua orang, bawang gorengnya banyak' },
  jeruk: { nama: 'Air jeruk', harga: 20, kenyang: 8, ditempat: true, jenis: 'makan', ket: 'Diperas saat dipesan', minum: true },
  roti: { nama: 'Roti baladi', harga: 5, kenyang: 14, jenis: 'belanja', ket: 'Roti gandum bundar, murah dan mengenyangkan' },
  telur: { nama: 'Telur rebus', harga: 10, kenyang: 12, jenis: 'belanja', ket: 'Sudah direbus, tinggal dikupas' },
  biskuit: { nama: 'Biskuit', harga: 15, kenyang: 16, jenis: 'belanja', ket: 'Enak dicelup ke teh' },
  kurma: { nama: 'Kurma', harga: 35, kenyang: 26, jenis: 'belanja', ket: 'Sekotak kecil' },
  air: { nama: 'Air mineral', harga: 8, kenyang: 3, jenis: 'belanja', ket: 'Botol kecil', minum: true },
  susu: { nama: 'Susu kotak', harga: 22, kenyang: 14, jenis: 'belanja', ket: 'Rasa cokelat', minum: true },
  pisang: { nama: 'Pisang', harga: 8, kenyang: 12, jenis: 'belanja', ket: 'Sebuah, matang di pohon' },
  mangga: { nama: 'Mangga', harga: 18, kenyang: 18, jenis: 'belanja', ket: 'Mangga Mesir yang harum' },
  tomat: { nama: 'Tomat', harga: 5, kenyang: 6, jenis: 'belanja', ket: 'Segar, bisa langsung dimakan' },
  catatan: { nama: 'Buku catatan', harga: 35, jenis: 'buku', satu: true, ket: 'Pelajaran yang kamu ikuti tersimpan dan bisa dibaca lagi' },
  bukuarab: { nama: 'Buku Bahasa Arab', harga: 110, jenis: 'buku', satu: true, ket: 'Mencoret satu jawaban salah saat kuliah Bahasa Arab' },
  bukusejarah: { nama: 'Buku Sejarah Peradaban', harga: 130, jenis: 'buku', satu: true, ket: 'Mencoret satu jawaban salah saat kuliah Sejarah' },
};

// Toko dijaga warga. Buka selama penjaganya berdiri di tempatnya.
export const TOKO = {
  laras: { nama: 'Warung Nusantara', titik: 'warung', ajakan: 'Mau pesan makan, Bu.', isi: ['soto', 'nasigoreng', 'mirebus', 'tempe', 'teh'], buka: '06.30 sampai 22.00' },
  karim: { nama: 'Kushari El-Hara', titik: 'kushari', ajakan: 'Pesan kushari, dong.', isi: ['kusharikecil', 'kusharibesar', 'jeruk'], buka: '09.00 sampai 16.00, lalu 18.00 sampai 23.00' },
  samir: { nama: 'Baqala An-Nur', titik: 'baqala', ajakan: 'Saya mau belanja, Hajj.', isi: ['roti', 'telur', 'biskuit', 'kurma', 'air', 'susu', 'catatan'], buka: '08.00 sampai 23.00' },
  zaid: { nama: 'Sayur dan Buah', titik: 'lapaksayur', ajakan: 'Mau beli buah, Paman.', isi: ['pisang', 'mangga', 'tomat'], buka: '07.00 sampai 20.00' },
  nadia: { nama: 'Toko Buku Al-Fikr', titik: 'kasirbuku', ajakan: 'Saya cari buku kuliah.', isi: ['bukuarab', 'bukusejarah', 'catatan'], buka: '09.00 sampai 21.00' },
};
