# Cairo Life

*A Thousand Stories in a Foreign Land.* Game simulasi kehidupan mahasiswa Indonesia di Mesir, dunia terbuka 3D bergaya semi-realistis dengan cahaya hangat dan kota tua Darrasah. Dimainkan di browser HP maupun komputer.

## Menjalankan

Perlu [Node.js](https://nodejs.org) versi 22 ke atas.

```bash
npm install     # sekali saja, mengunduh Three.js dan Vite
npm run dev     # lalu buka http://localhost:5173
npm run uji     # tes otomatis
npm run build   # hasil siap unggah di folder dist/
```

Untuk mencoba di HP: sambungkan HP ke Wi-Fi yang sama, lalu buka alamat "Network" yang muncul setelah `npm run dev`.

Di HP, layar otomatis penuh dan mendatar saat permainan dimulai (bisa dimatikan di Pengaturan). iPhone tidak menyediakan perintah untuk memutar layar, jadi pemain diminta memutar HP-nya sendiri.

Perangkat yang didukung: browser dengan WebGL 2, yaitu Safari 15 ke atas, Chrome, Edge, Firefox, dan Samsung Internet. Mutu grafis awal dipilih menurut kartu grafis (`src/inti/grafis.js`). Kalau game gagal dibuka, layar menampilkan sebabnya dan kode singkat dari `src/inti/periksa.js`.

## Kendali

| | Komputer | HP |
|---|---|---|
| Jalan | W A S D atau panah | geser di sisi kiri layar |
| Kamera | geser tetikus | geser di sisi kanan layar |
| Lari, lompat | Shift, Spasi | geser stik sampai tepi, tombol Lompat |
| Pukul, melesat | J atau klik kiri, Q | tombol merah, tombol panah |
| Lempar sandal, hentakan | F, R | tombol sandal, tombol petir |
| Tuktuk: memacu, klakson, radio | Shift, Spasi, F | tombol merah, klakson, not musik |
| Ponsel | P | tombol ponsel di kanan atas |
| Bicara, duduk, baca, naik, turun | E | tombol yang muncul |
| Tas | I | tombol tas di kanan atas |
| Bel sepeda | Spasi saat bersepeda | tombol Bel |
| Peta, jeda | M, Esc | ketuk peta, tombol jeda |

## Isi folder `src`

| Folder | Isinya |
|---|---|
| `inti` | alat dasar: `corak` (batu, bata, aspal), `bahan` (cara benda terkena cahaya), `cetak` (pencetak bentuk), `grafis` (mutu), tombol dan sentuhan |
| `dunia` | kota Nasr City, `kotaTua` (Darrasah), `perabot` jalan, daun gugur, `teduh` (bayangan lembut), `penanda` (tiang cahaya, panah kuning, peti), langit, peta, dan batas tabrakan |
| `player` | gerak pemain, serta pembuat tokoh: `muka` (ciri wajah), `lukis` (gambar wajah dan kain), `kepala`, `pakaian`, `tubuh`, `gerakTubuh` |
| `npc` | daftar warga, jadwal, jalur jalan, dan cara menampilkannya |
| `kendaraan` | bentuk mobil, lalu lintas, mikrobus dan taksi yang bisa dinaiki, sepeda, serta `tuktuk` yang bisa disetir |
| `urusan` | urusan warga: `perkara` yang ditengahi, `urusan` (yang muncul tiap bagian hari), dan `petualangan` yang menyatukan urusan, laga, dan tuktuk |
| `laga` | melawan haromi: aturan pukulan dan cara menampilkannya |
| `kemajuan` | level, EXP, kekuatan, jurusan, lencana, pakaian, dan lembar buku harian |
| `ekonomi` | dompet: uang masuk, uang keluar, dan catatannya |
| `kebutuhan` | rasa kenyang |
| `toko`, `inventory` | daftar barang dan harga, cara membeli, dan isi tas |
| `kuliah` | mata kuliah, jadwal, soal, nilai, dan ruang kelas |
| `hidup` | menyatukan uang, tas, kenyang, dan kuliah supaya bisa disimpan bersama |
| `audio` | `racikan` menghitung bunyinya, `radio` tiga lagu untuk tuktuk, `suara` memutarnya menurut jarak dan arah |
| `kamera` | kamera di belakang tokoh dan kamera percakapan |
| `interaksi`, `dialog` | ajakan "Tekan E", percakapan, dan pilihan jawaban |
| `waktu` | jam, hari, dan bagian hari |
| `quest` | tugas pengantar hari pertama |
| `ui` | menu, pembuat tokoh, peta, `ponsel`, dan `lapis` (label dan balon kata yang melayang di atas dunia) |
| `save` | penyimpanan di browser |

## Menambah warga

Tambahkan satu baris di `src/npc/daftar.js` dan percakapannya di `src/dialog/percakapan.js`. Angka `wajah`, `mata`, `alis`, `hidung`, `mulut` memilih bentuk muka, sedangkan `sidik` memberi perbedaan kecil yang unik. `npm run uji` akan gagal kalau ada dua warga yang terlalu mirip.

## Rencana

- [x] Fase 2, purwarupa inti: gerak, kamera, interaksi, kota, warga, waktu
- [ ] Fase 3, simulasi hidup: rasa kenyang, uang, belanja, dan kuliah sudah ada; kerja dan tempat tinggal belum
- [ ] Fase 4, dunia dan sosial: mikrobus, taksi, sepeda, tuktuk, urusan warga, haromi, dan wilayah Darrasah sudah ada; metro, wilayah lain, dan pertemanan belum
- [ ] Fase 5, isi: cerita utama enam bab dan acara
- [ ] Fase 6, perapian dan rilis

Belum ada: tawar-menawar, kirim hadiah ke rumah, kerja paruh waktu, isi kamar, dan metro.

## Lisensi aset

Semua model, gambar wajah, corak, dan suara dibuat langsung oleh kode di repo ini. Lisensi huruf ada di folder huruf masing-masing.
