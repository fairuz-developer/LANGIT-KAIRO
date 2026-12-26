# Cairo Life

*A Thousand Stories in a Foreign Land.* Game simulasi kehidupan mahasiswa Indonesia di Mesir, dunia terbuka 3D bergaya anime semi-realistis. Dimainkan di browser HP maupun komputer.

## Menjalankan

Perlu [Node.js](https://nodejs.org) versi 22 ke atas.

```bash
npm install     # sekali saja, mengunduh Three.js dan Vite
npm run dev     # lalu buka http://localhost:5173
npm run uji     # tes otomatis
npm run build   # hasil siap unggah di folder dist/
```

Untuk mencoba di HP: sambungkan HP ke Wi-Fi yang sama, lalu buka alamat "Network" yang muncul setelah `npm run dev`.

## Kendali

| | Komputer | HP |
|---|---|---|
| Jalan | W A S D atau panah | geser di sisi kiri layar |
| Kamera | geser tetikus | geser di sisi kanan layar |
| Lari, lompat | Shift, Spasi | tombol Lari, Lompat |
| Bicara, duduk, baca | E | tombol yang muncul |
| Peta, jeda | M, Esc | ketuk peta, tombol jeda |

## Isi folder `src`

| Folder | Isinya |
|---|---|
| `inti` | alat dasar: bahan gambar, pencetak bentuk, mutu grafis, tombol dan sentuhan |
| `dunia` | kota Nasr City, bangunan, papan nama, langit, peta, dan batas tabrakan |
| `player` | gerak pemain, serta pembuat tokoh: `muka` (ciri wajah), `lukis` (gambar wajah dan kain), `kepala`, `pakaian`, `tubuh`, `gerakTubuh` |
| `npc` | daftar warga, jadwal, jalur jalan, dan cara menampilkannya |
| `kendaraan` | bentuk mobil dan lalu lintas |
| `kamera` | kamera di belakang tokoh dan kamera percakapan |
| `interaksi`, `dialog` | ajakan "Tekan E", percakapan, dan pilihan jawaban |
| `waktu` | jam, hari, dan bagian hari |
| `quest` | tugas pengantar hari pertama |
| `ui` | menu, pembuat tokoh, peta, dan pengaturan |
| `save` | penyimpanan di browser |

## Menambah warga

Tambahkan satu baris di `src/npc/daftar.js` dan percakapannya di `src/dialog/percakapan.js`. Angka `wajah`, `mata`, `alis`, `hidung`, `mulut` memilih bentuk muka, sedangkan `sidik` memberi perbedaan kecil yang unik. `npm run uji` akan gagal kalau ada dua warga yang terlalu mirip.

## Rencana

- [x] Fase 2, purwarupa inti: gerak, kamera, interaksi, kota, warga, waktu
- [ ] Fase 3, simulasi hidup: kebutuhan, uang, belanja, kuliah, kerja
- [ ] Fase 4, dunia dan sosial: wilayah lain, angkutan, pertemanan
- [ ] Fase 5, isi: cerita utama enam bab dan acara
- [ ] Fase 6, perapian dan rilis

Belum ada: suara, naik kendaraan, uang, dan belanja.

## Lisensi aset

Semua model, gambar wajah, dan corak dibuat langsung oleh kode di repo ini. Lisensi huruf ada di folder huruf masing-masing.
