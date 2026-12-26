# Langit Kairo

Gim dunia terbuka 3D di peramban tentang seorang mahasiswa Indonesia yang baru tiba di Al-Azhar, Kairo. Pemain mengetik namanya sendiri, memilih tokoh ikhwan atau akhwat, lalu semua orang di dalam cerita memanggilnya dengan nama itu.

![Menyetir di Jalan Al-Azhar saat matahari terbenam](docs/menyetir.webp)

## Menjalankan

Tidak ada proses build. Gim ini harus dibuka lewat server lokal, bukan dengan klik dua kali pada `index.html`:

```
python3 -m http.server 8080
```

Lalu buka <http://localhost:8080>. Butuh peramban dengan WebGL 2 (Chrome, Edge, Safari, atau Firefox terbaru).

## Isi

- Sebelas misi cerita dengan pilihan jawaban, dari hari pertama kuliah sampai membongkar sarang haromi (copet)
- Nama dan tokoh pilihan sendiri: ikhwan berpeci atau akhwat berjilbab. Bisa diganti di Jeda, Pengaturan
- Tiga kemampuan yang dipilih di awal dan dinaikkan lewat misi: Kaki Cepat, Otak Encer, Tangan Kuat
- Laga tangan kosong melawan haromi: pukul, tangkis, sergap, dan kunci. Haromi yang menyerah diserahkan ke polisi
- Delapan kawan yang bisa diajak mengobrol, minum teh, dan bersahabat. Sahabat memberi bantuan khusus
- Tujuh kejadian mendadak di jalan, misalnya copet, mobil mogok, turis tersesat, dan kakek yang ingin menyeberang
- Empat wilayah: Kota Tua (Masjid Al-Azhar, Midan Al-Hussein, Khan el-Khalili), Darrasah, Hayy Sabi', dan Hayy Asyir, dihubungkan jalan raya dan mikrobus
- Delapan jenis kendaraan, lalu lintas, pejalan kaki, radio, siang dan malam, hujan, dan angin khamsin
- Dua belas lembar manuskrip tersembunyi berisi catatan sejarah
- Pekerjaan berulang: mengantar pesanan warung dan tanya jawab dengan Syekh

Nama pemain dan kemajuan permainan hanya disimpan di peramban pemain, tidak dikirim ke mana pun.

## Kontrol

| Komputer | Fungsi |
| --- | --- |
| W A S D | Jalan, atau gas, rem, dan belok saat menyetir |
| Shift | Lari |
| Tetikus | Memutar kamera |
| E | Bicara, ambil, lanjutkan dialog |
| F | Naik atau turun kendaraan |
| Klik kiri atau J | Pukul saat laga |
| Spasi atau K | Tangkis saat laga, rem tangan saat menyetir |
| H, R | Klakson, ganti radio |
| M, Esc | Peta, jeda |

Di ponsel, geser sisi kiri layar untuk bergerak dan sisi kanan untuk memutar kamera. Tombol aksi muncul saat dibutuhkan.

Kualitas grafis dipilih otomatis dan bisa diubah di Jeda, Pengaturan.

## Susunan kode

| Berkas | Isi |
| --- | --- |
| `js/main.js` | Titik masuk, siklus bingkai, kualitas, simpanan |
| `js/city.js`, `js/sky.js`, `js/post.js` | Kota, langit dan cahaya, efek layar |
| `js/people.js`, `js/cars.js` | Karakter dan kerumunan, kendaraan dan lalu lintas |
| `js/player.js`, `js/input.js` | Pemain, kamera, kontrol |
| `js/diri.js` | Nama dan tokoh pemain, dan penggantian teks di naskah |
| `js/missions.js`, `js/cerita2.js`, `js/director.js` | Naskah misi, alat adegan dan tujuan |
| `js/aksi.js`, `js/silat.js`, `js/layar.js` | Laga, gerak badan, balon ucapan dan tanda di layar |
| `js/warga.js`, `js/acara.js` | Kawan dan obrolan, kejadian mendadak |
| `js/wilayah.js`, `js/efek.js` | Darrasah, Hayy Sabi', Hayy Asyir, cuaca |
| `js/world.js`, `js/nav.js`, `js/ui.js`, `js/audio.js` | Warga dan kegiatan, peta dan GPS, antarmuka, suara |
| `tools/aset` | Skrip pengubah aset karakter dan tekstur |
| `tools/uji` | Uji otomatis: bot yang memainkan misi |

Menambah misi cukup dengan menambah satu entri di `MISSIONS` pada `js/missions.js`. Di naskah, tulis `{nama}` untuk nama pemain dan `{ya ibni|ya binti}` untuk kata yang berbeda bagi ikhwan dan akhwat.

Contoh menjalankan uji (butuh Playwright): `M=0 Q=rendah node tools/uji/buka.mjs misi.mjs`. Tambahkan `SV='{"nama":"Siti","jk":"P"}'` untuk menguji tokoh akhwat.

## Lisensi pihak ketiga

- Karakter, hewan, dan gerakan: [Microsoft Rocketbox](https://github.com/microsoft/Microsoft-Rocketbox), lisensi MIT (`assets/chars/LICENSE.md`)
- [three.js](https://threejs.org), lisensi MIT (`vendor/three/LICENSE`)
- Huruf Lalezar dan Cairo, SIL Open Font License 1.1 (`assets/fonts`)

Kota, kendaraan, tekstur, musik, dan suara dibuat dengan kode di proyek ini. Tokoh dan toko di dalam cerita adalah rekaan.
