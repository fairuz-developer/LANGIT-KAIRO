// Isi percakapan. Tiap warga punya salam, perkenalan, dan beberapa topik.
// k = keadaan: { nama, latar, bagian, hari, kali (sudah berapa kali bertemu), pg (panggilan) }
const salam = k => ({ Pagi: 'Selamat pagi', Siang: 'Selamat siang', Sore: 'Selamat sore', Malam: 'Selamat malam' }[k.bagian]);

export const ISI = {
  rafi: {
    kenal: k => [`Eh, kamu mahasiswa baru yang tinggal di Imarah 14, kan? Aku Rafi, dari Bandung.`, `${k.nama}, ya? Kalau bingung soal apa pun di Hayy Asyir, tanya aku saja.`],
    salam: k => (k.bagian === 'Malam' ? `Belum istirahat, ${k.nama}? Jangan begadang terus, ya.` : `${salam(k)}, ${k.nama}! Sudah hafal jalan di sini?`),
    topik: [
      ['Di sini mulai dari mana dulu?', ['Kenali dulu tiga tempat: warung untuk makan, baqala untuk belanja, dan kampus di seberang jalan besar.', 'Sisanya nanti hafal sendiri. Aku dulu tersesat dua hari cuma mencari jalan pulang.']],
      ['Menyeberang jalannya ngeri, ya?', ['Awalnya iya! Lewat zebra di dekat halte atau depan gerbang kampus saja.', 'Tatap sopirnya, jalan dengan tenang, dan jangan berhenti mendadak di tengah.']],
      ['Kamu sendiri sibuk apa?', ['Kuliah tingkat tiga, sambil belajar desain. Aku ingin buka jasa desain sebelum lulus.', 'Kalau nanti kamu butuh teman bikin usaha kecil, kabari aku.']],
    ],
  },
  nisrina: {
    kenal: k => [`Wa’alaikumussalam. Aku Nisrina, tingkat dua. Kamu mahasiswa baru?`, `Salam kenal, ${k.nama}. Kalau perlu tempat belajar yang tenang, aku biasanya di perpustakaan.`],
    salam: k => `${salam(k)}, ${k.nama}. Bagaimana harimu?`,
    topik: [
      ['Perpustakaannya di mana?', ['Dari gerbang kampus lurus sampai pelataran, lalu belok ke barat. Gedungnya bertiang krem.', 'Paling sepi sebelum Zuhur. Setelah itu biasanya penuh.']],
      ['Cara belajar bahasa Arab yang cepat?', ['Tidak ada yang benar-benar cepat. Tapi setiap belanja di baqala, aku memaksa diri memakai bahasa Arab.', 'Salah sedikit tidak apa-apa. Hajj Samir selalu membetulkan dengan sabar.']],
      ['Setelah lulus mau ke mana?', ['Aku ingin lanjut kuliah dan meneliti hadis. Jalannya panjang, jadi aku cicil dari sekarang.']],
    ],
  },
  laras: {
    kenal: k => [`Lho, wajah baru! Sini, sini. Ibu Laras, yang punya Warung Nusantara.`, `${k.nama}? Nama bagus. Kamu kelihatan belum makan dari kemarin, Nak.`],
    salam: k => ({ Pagi: 'Pagi, Nak! Sarapan jangan dilewatkan, ya.', Siang: 'Siang-siang begini enaknya soto. Betul, kan?', Sore: 'Sore, Nak. Kuliahnya lancar?', Malam: 'Malam, Nak. Ibu tutup jam sepuluh, ya.' }[k.bagian]),
    topik: [
      ['Menu andalannya apa, Bu?', ['Soto ayam, nasi goreng, sama tempe goreng. Tempenya Ibu buat sendiri, lho!', 'Daftar lengkapnya ada di papan dekat pintu. Nanti kalau dapur sudah buka untukmu, tinggal pesan.']],
      ['Ibu sudah lama di Kairo?', ['Belasan tahun. Dulu ikut suami kuliah, lalu jatuh cinta sama kota ini.', 'Ramai, berdebu, tapi orangnya baik-baik. Kamu akan betah.']],
      ['Tips hemat untuk mahasiswa, Bu?', ['Masak bareng teman satu rumah. Belanja sayur pagi-pagi, jangan sore.', 'Dan catat semua pengeluaran. Uang kecil itu yang paling sering hilang tanpa pamit.']],
    ],
  },
  mahmoud: {
    kenal: k => [`Ahlan wa sahlan! Kamu penghuni baru, ya? Aku Mahmoud, penjaga Imarah 14. Panggil saja Am Mahmoud.`, `${k.nama}… baik, Am ingat. Am tidak pernah lupa nama penghuni.`],
    salam: k => ({ Pagi: `Sabah el-kheir, ${k.nama}! Pagi yang cerah.`, Siang: `Panas sekali hari ini, ${k.nama}. Minum yang banyak.`, Sore: `Masa’ el-kheir, ${k.nama}!`, Malam: `Sudah malam, ${k.nama}. Kunci pintumu baik-baik.` }[k.bagian]),
    topik: [
      ['Kamar saya sudah siap, Am?', ['Masih dibersihkan, sabar sedikit. Begitu siap, kuncinya Am serahkan langsung.', 'Sambil menunggu, kelilinglah dulu. Kenali tetangga dan toko di sekitar sini.']],
      ['Artinya “Am” apa?', ['Artinya paman. Di Mesir, orang memanggil begitu kepada yang lebih tua, supaya terasa dekat.', 'Kalau perempuan, panggil “Umm” lalu nama anaknya. Seperti Umm Karim di lantai tiga.']],
      ['Di mana masjid terdekat?', ['Masjid Ar-Rahmah, di taman seberang jalan besar. Kubahnya hijau, kelihatan dari jauh.', 'Syekh Yusuf mengajar di sana. Orangnya lembut sekali.']],
    ],
  },
  samir: {
    kenal: k => [`Itfaddal, silakan. Aku Hajj Samir. Toko ini sudah buka sejak ayahku masih muda.`, `${k.nama}, dari Indonesia? Banyak pelangganku dari sana. Sopan-sopan.`],
    salam: k => `Ahlan, ${k.nama}. Ada yang dicari?`,
    topik: [
      ['Barang apa yang paling laku?', ['Roti, telur, teh, dan mi instan. Yang terakhir itu khusus karena kalian.', 'Rak-rakku sedang ditata ulang. Kalau sudah rapi, kamu bisa mulai belanja.']],
      ['Boleh menawar di sini, Hajj?', ['Di baqala harganya pas. Menawar itu di pasar, dan harus sambil tersenyum.', 'Tanyakan dulu harganya, diam sebentar, baru bicara. Itu rahasianya.']],
      ['Siapa yang meneruskan toko ini nanti?', ['Cucuku, insya Allah. Sekarang dia masih lebih suka es krimnya daripada tokonya.']],
    ],
  },
  khalid: {
    kenal: k => [`Selamat datang. Saya Khalid Mansour, mengajar sejarah peradaban.`, `${k.nama}. Baik. Datanglah tepat waktu, dan bawalah pertanyaan, bukan hanya buku catatan.`],
    salam: k => `${salam(k)}, ${k.nama}. Ada yang ingin ditanyakan?`,
    topik: [
      ['Kapan kuliah dimulai, Doktor?', ['Jadwalnya masih disusun. Pengumumannya akan ditempel di papan depan fakultas.', 'Gunakan waktu ini untuk mengenal gedung-gedungnya. Terlambat karena tersesat bukan alasan.']],
      ['Bagaimana supaya lulus dengan baik?', ['Hadir, membaca, dan bertanya. Urutannya boleh dibalik, tapi jangan ada yang hilang.', 'Dan jangan menyontek. Nilai yang jujur, walaupun kecil, masih bisa diperbaiki.']],
      ['Apa yang Doktor sukai dari Kairo?', ['Di satu jalan, kamu bisa melihat seribu tahun berdiri berdampingan. Tidak banyak kota seperti itu.']],
    ],
  },
  yusuf: {
    kenal: k => [`Wa’alaikumussalam warahmatullah. Saya Yusuf. Senang melihat wajah baru.`, `Semoga Allah mudahkan urusanmu di sini, ${k.nama}. Pintu masjid selalu terbuka.`],
    salam: k => `Ahlan, ${k.nama}. Semoga harimu penuh keberkahan.`,
    topik: [
      ['Apakah ada kelas membaca Al-Qur’an?', ['Ada, setelah Asar sampai Magrib. Kami membaca pelan-pelan, satu per satu.', 'Tidak perlu malu kalau belum lancar. Semua orang di sini juga sedang belajar.']],
      ['Saya kadang rindu rumah, Syekh.', ['Itu tanda kamu punya rumah yang baik. Teleponlah keluargamu, jangan menunggu sampai rindunya berat.', 'Dan carilah teman yang menguatkan. Merantau lebih ringan kalau tidak sendirian.']],
      ['Boleh saya duduk di taman masjid?', ['Tentu. Bangkunya memang untuk siapa saja. Sore hari udaranya paling enak.']],
    ],
  },
  salma: {
    kenal: k => [`Hai! Kamu orang Indonesia, ya? Aku Salma. Aku sedang belajar bahasamu. Betul begitu bicaranya?`, `Salam kenal, ${k.nama}! Kalau aku salah kata, tolong dibetulkan, ya.`],
    salam: k => `Apa kabar, ${k.nama}? Lihat, aku sudah makin lancar!`,
    topik: [
      ['Bahasa Indonesiamu bagus!', ['Terima kasih! Yang paling susah itu bedanya “mungkin”, “nanti”, dan “insya Allah” kalau kalian yang bilang.']],
      ['Ajari aku satu kata Mesir, dong.', ['“Mafish mushkila.” Artinya tidak ada masalah. Itu berguna untuk segala keadaan.', 'Satu lagi: “ya‘ni”. Artinya kurang lebih “maksudnya”. Orang Kairo memakainya tiap lima kata.']],
      ['Kenapa tertarik ke Indonesia?', ['Teman-temanku selalu cerita soal Yogyakarta. Aku ingin melihatnya sendiri suatu hari nanti.']],
    ],
  },
  dimas: {
    kenal: k => [`Oi, anak baru! Aku Dimas, pengurus olahraga. Kamu bisa main bola, tidak?`, `Santai, ${k.nama}. Tidak bisa juga boleh ikut. Yang penting datang.`],
    salam: k => `Yo, ${k.nama}! Jangan kelamaan duduk, nanti kaku.`,
    topik: [
      ['Main bolanya di mana?', ['Di lapangan kecil sebelah taman, tiap sore. Lihat saja, gawangnya warna putih.']],
      ['Kegiatan pelajarnya ada apa saja?', ['Olahraga, seni, belajar bareng, sampai bakti sosial. Cari saja yang cocok.', 'Tapi ingat, kuliah tetap nomor satu. Aku pernah kebablasan, dan itu tidak enak.']],
      ['Apa rencana besarmu?', ['Turnamen antarnegara! Indonesia, Mesir, Nigeria, Thailand… semuanya. Tinggal cari sponsor saja, hehe.']],
    ],
  },
  aisyah: {
    kenal: k => [`Assalamu’alaikum. Aku Aisyah, relawan persatuan pelajar. Aku membantu mahasiswa baru.`, `${k.nama}, sudah aku catat. Simpan semua berkasmu dalam satu map, jangan tercecer.`],
    salam: k => `${salam(k)}, ${k.nama}. Ada urusan berkas?`,
    topik: [
      ['Berkas apa yang harus disiapkan?', ['Paspor, surat penerimaan, dan pasfoto. Buat salinannya minimal tiga.', 'Nanti kalau loket pendaftaran sudah buka, aku temani langkah-langkahnya.']],
      ['Fakultasnya sebelah mana?', ['Lurus dari gerbang ini, gedung besar berkubah hijau. Perpustakaan di barat, gedung kuliah di timur.', 'Ada denah di dekat gerbang kalau lupa.']],
      ['Capek tidak jadi relawan?', ['Capek, tapi dulu ada yang menolongku saat pertama datang. Sekarang giliranku.']],
    ],
  },
  umkarim: {
    kenal: k => [`Ya habibi, kamu tetangga baru kami! Aku Umm Karim, lantai tiga.`, `${k.nama}, kalau mencium bau masakan enak, itu pasti dari dapurku. Ketuk saja pintunya.`],
    salam: k => `Ahlan, ${k.nama}! Sudah makan?`,
    topik: [
      ['Umm Karim masak apa hari ini?', ['Mulukhiyah dan nasi. Kalau hari Jumat, mahsyi. Itu butuh setengah hari menggulungnya!']],
      ['Belanja sayur yang bagus di mana?', ['Di Sayur & Buah, sebelah timur. Datang pagi, pilih sendiri, dan jangan malu menawar.', 'Bilang saja Umm Karim yang menyuruh.']],
      ['Karim itu anak Umm?', ['Anak bungsuku. Dia menjaga kedai kushari. Rajin, tapi mulutnya tidak bisa diam. Persis ayahnya.']],
    ],
  },
  karim: {
    kenal: k => [`Selamat datang di Kushari El-Hara! Kushari terbaik di jalan ini. Ya, memang cuma ada satu.`, `Aku Karim. Kamu ${k.nama}, ya? Berita di gang ini menyebar cepat.`],
    salam: k => `Hei, ${k.nama}! Sausnya pedas atau tidak pedas? Bercanda, dapurnya belum buka.`,
    topik: [
      ['Kushari itu apa?', ['Nasi, makaroni, lentil, buncis arab, saus tomat, dan bawang goreng. Semuanya dalam satu mangkuk.', 'Kedengarannya aneh, rasanya juara. Nanti kamu coba sendiri.']],
      ['Kamu kerja sambil apa?', ['Sambil menabung. Suatu hari kedai ini jadi milikku, lalu aku buka satu lagi di dekat kampus.']],
      ['Sore biasanya ke mana?', ['Main bola di taman sama Dimas. Dia kira dia hebat. Jangan bilang-bilang.']],
    ],
  },
};

// Sapaan singkat orang yang lalu-lalang
export const SAPAAN = {
  jubah: ['Ahlan, ya walad. Semoga harimu berkah.', 'Dari Indonesia? Ahsan nas! Orang-orang terbaik.', 'Hati-hati menyeberang, Nak.', 'Alhamdulillah, hari ini tidak terlalu panas.'],
  pelajar: ['Eh, halo! Mahasiswa baru, ya? Semangat!', 'Maaf, aku buru-buru. Sampai nanti!', 'Coba ke Warung Nusantara, sotonya enak.', 'Aku juga masih suka tersesat, tenang saja.', 'Perpustakaan hari ini ramai sekali.', 'Sore nanti ada yang main bola di taman.'],
};
