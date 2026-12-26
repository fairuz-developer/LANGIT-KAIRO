// Isi kuliah semester pertama. Tiap pelajaran: judul, penjelasan dosen, ringkasan untuk buku catatan, tulisan di papan, dan soal.
// Soal pilihan: { tanya, benar, salah: [..], jelas }
// Soal susun kata: { tanya, susun: [kata dalam urutan benar], atau: [urutan lain yang juga benar], pengecoh: [..], jelas }
export const MATA_KULIAH = {
  arab: {
    nama: 'Bahasa Arab', dosen: 'mariam', hari: [2, 5], buku: 'bukuarab', // hari ke- dalam pekan: 1 = Sabtu
    pelajaran: [
      { judul: 'Berkenalan', papan: ['مَا اسْمُكَ؟   مَا اسْمُكِ؟', 'اِسْمِي ...', 'أَنَا مِنْ ...'], isi: ['Kita mulai dari hal yang paling sering kalian dengar di sini: orang menanyakan nama.', 'Kepada laki-laki: مَا اسْمُكَ؟ Kepada perempuan: مَا اسْمُكِ؟ Bedanya hanya di bunyi paling akhir.', 'Jawabnya: اِسْمِي, lalu nama kalian. Setelah itu biasanya ditanya asal. أَنَا مِنْ artinya saya dari.'],
        ringkas: 'مَا اسْمُكَ؟ (kepada laki-laki) dan مَا اسْمُكِ؟ (kepada perempuan) = siapa namamu. اِسْمِي = nama saya. أَنَا مِنْ = saya dari.',
        soal: [
          { tanya: 'Apa arti اِسْمِي ?', benar: 'Nama saya', salah: ['Rumah saya', 'Teman saya'], jelas: 'Bunyi “i” di akhir berarti milik saya.' },
          { tanya: 'Kamu ingin bertanya nama kepada seorang perempuan. Mana yang tepat?', benar: 'مَا اسْمُكِ؟', salah: ['مَا اسْمُكَ؟', 'مِنْ أَيْنَ أَنْتَ؟'], jelas: 'Untuk perempuan, akhirnya berbunyi “ki”.' },
          { tanya: 'Susun: “Saya dari Indonesia.”', susun: ['أَنَا', 'مِنْ', 'إِنْدُونِيسِيَا'], pengecoh: ['هُوَ'], jelas: 'أَنَا berarti saya, هُوَ berarti dia.' },
        ] },
      { judul: 'Ini dan itu', papan: ['هٰذَا كِتَابٌ', 'هٰذِهِ سَيَّارَةٌ'], isi: ['Dalam bahasa Arab, setiap benda punya jenis: mudzakkar atau muannats.', 'Untuk menunjuk benda mudzakkar pakai هٰذَا , misalnya هٰذَا كِتَابٌ , ini buku.', 'Untuk muannats pakai هٰذِهِ , misalnya هٰذِهِ سَيَّارَةٌ , ini mobil. Tanda yang paling mudah: huruf ة di akhir kata.'],
        ringkas: 'هٰذَا = ini, untuk benda mudzakkar. هٰذِهِ = ini, untuk benda muannats. Kata yang berakhir ة umumnya muannats.',
        soal: [
          { tanya: 'Lengkapi: ........ سَيَّارَةٌ', benar: 'هٰذِهِ', salah: ['هٰذَا', 'هُوَ'], jelas: 'سَيَّارَة berakhir dengan ة , jadi muannats.' },
          { tanya: 'Apa arti هٰذَا كِتَابٌ ?', benar: 'Ini buku', salah: ['Ini mobil', 'Itu sekolah'], jelas: 'كِتَاب berarti buku.' },
          { tanya: 'Huruf apa yang biasanya menandai kata muannats?', benar: 'ة di akhir kata', salah: ['م di awal kata', 'ك di akhir kata'], jelas: 'Namanya ta marbutah.' },
        ] },
      { judul: 'Bertanya harga', papan: ['بِكَمْ هٰذَا؟', 'رَخِيصٌ   غَالٍ', 'خَمْسَة ٥   عَشَرَة ١٠'], isi: ['Hari ini kita belanja, tapi hanya di papan tulis.', 'بِكَمْ هٰذَا؟ artinya berapa harga ini. Kalian akan memakainya setiap hari.', 'رَخِيصٌ artinya murah, غَالٍ artinya mahal. Lima itu خَمْسَة , sepuluh itu عَشَرَة .'],
        ringkas: 'بِكَمْ هٰذَا؟ = berapa harga ini. رَخِيصٌ = murah, غَالٍ = mahal. خَمْسَة = lima, عَشَرَة = sepuluh.',
        soal: [
          { tanya: 'Penjual menjawab: عَشَرَة . Berapa harganya?', benar: 'Sepuluh', salah: ['Lima', 'Dua puluh'], jelas: 'خَمْسَة itu lima, عَشَرَة itu sepuluh.' },
          { tanya: 'Apa lawan kata غَالٍ ?', benar: 'رَخِيصٌ', salah: ['جَدِيدٌ', 'كَبِيرٌ'], jelas: 'Mahal lawannya murah.' },
          { tanya: 'Susun: “Berapa harga buku ini?”', susun: ['بِكَمْ', 'هٰذَا', 'الْكِتَابُ'], pengecoh: ['أَيْنَ'], jelas: 'أَيْنَ dipakai untuk bertanya di mana.' },
        ] },
      { judul: 'Bertanya arah', papan: ['أَيْنَ الْمَكْتَبَةُ؟', 'يَسَار   أَمَامَ   يَمِين'], isi: ['Kalau tersesat, mulailah dengan أَيْنَ , di mana. Contohnya: أَيْنَ الْمَكْتَبَةُ؟ Di mana perpustakaan?', 'Jawabannya akan berisi يَمِين , kanan, atau يَسَار , kiri.', 'Kadang juga أَمَامَ , di depan. Dengarkan satu kata itu saja, kalian sudah tahu harus ke mana.'],
        ringkas: 'أَيْنَ = di mana. يَمِين = kanan. يَسَار = kiri. أَمَامَ = di depan. الْمَكْتَبَة = perpustakaan.',
        soal: [
          { tanya: 'Seseorang menunjuk dan berkata: يَسَار . Kamu belok ke mana?', benar: 'Kiri', salah: ['Kanan', 'Lurus terus'], jelas: 'Kanan itu يَمِين .' },
          { tanya: 'Apa arti أَيْنَ الْمَكْتَبَةُ؟', benar: 'Di mana perpustakaan?', salah: ['Berapa harga buku ini?', 'Kapan perpustakaan buka?'], jelas: 'أَيْنَ selalu menanyakan tempat.' },
          { tanya: 'Susun: “Masjid itu di depan universitas.”', susun: ['الْمَسْجِدُ', 'أَمَامَ', 'الْجَامِعَةِ'], atau: [['أَمَامَ', 'الْجَامِعَةِ', 'الْمَسْجِدُ']], pengecoh: ['يَمِين'], jelas: 'أَمَامَ diletakkan tepat sebelum tempat yang jadi patokan.' },
        ] },
      { judul: 'Saya sedang apa', papan: ['أَذْهَبُ   أَدْرُسُ   أَكْتُبُ', 'أَذْهَبُ إِلَى الْمَسْجِدِ'], isi: ['Sekarang kata kerja. Untuk “saya”, kata kerjanya diawali huruf alif berhamzah: أ .', 'أَذْهَبُ , saya pergi. أَدْرُسُ , saya belajar. أَكْتُبُ , saya menulis.', 'Tujuannya disambung dengan إِلَى , ke. أَذْهَبُ إِلَى الْمَسْجِدِ , saya pergi ke masjid.'],
        ringkas: 'Awalan أ = saya. أَذْهَبُ = saya pergi, أَدْرُسُ = saya belajar, أَكْتُبُ = saya menulis. إِلَى = ke.',
        soal: [
          { tanya: 'Apa arti أَدْرُسُ ?', benar: 'Saya belajar', salah: ['Saya makan', 'Dia menulis'], jelas: 'Awalan أ menandakan “saya”.' },
          { tanya: 'Kata mana yang berarti “ke”?', benar: 'إِلَى', salah: ['مِنْ', 'فِي'], jelas: 'مِنْ itu dari, فِي itu di dalam.' },
          { tanya: 'Susun: “Saya pergi ke universitas.”', susun: ['أَذْهَبُ', 'إِلَى', 'الْجَامِعَةِ'], atau: [['إِلَى', 'الْجَامِعَةِ', 'أَذْهَبُ']], pengecoh: ['مِنْ'], jelas: 'Kata kerja, lalu “ke”, lalu tujuannya.' },
        ] },
      { judul: 'Kemarin, hari ini, besok', papan: ['أَمْسِ   الْيَوْمَ   غَدًا', 'ذَهَبْتُ   سَأَذْهَبُ'], isi: ['Pelajaran terakhir: waktu. أَمْسِ kemarin, الْيَوْمَ hari ini, غَدًا besok.', 'Yang sudah lewat, kata kerjanya berubah: ذَهَبْتُ , saya sudah pergi.', 'Yang akan datang cukup ditambah س di depan: سَأَذْهَبُ , saya akan pergi. Mudah, kan?'],
        ringkas: 'أَمْسِ = kemarin, الْيَوْمَ = hari ini, غَدًا = besok. ذَهَبْتُ = saya sudah pergi. Awalan س = akan: سَأَذْهَبُ = saya akan pergi.',
        soal: [
          { tanya: 'Kata mana yang cocok dengan ذَهَبْتُ , saya sudah pergi?', benar: 'أَمْسِ', salah: ['غَدًا', 'بَعْدَ غَدٍ'], jelas: 'Sudah pergi berarti kemarin, bukan besok.' },
          { tanya: 'Apa gunanya س di awal سَأَذْهَبُ ?', benar: 'Menandakan akan terjadi', salah: ['Menandakan sudah terjadi', 'Menandakan pertanyaan'], jelas: 'سَأَذْهَبُ berarti saya akan pergi.' },
          { tanya: 'Susun: “Besok saya akan pergi ke pasar.”', susun: ['غَدًا', 'سَأَذْهَبُ', 'إِلَى', 'السُّوقِ'], atau: [['سَأَذْهَبُ', 'إِلَى', 'السُّوقِ', 'غَدًا'], ['سَأَذْهَبُ', 'غَدًا', 'إِلَى', 'السُّوقِ']], pengecoh: ['أَمْسِ'], jelas: 'غَدًا boleh di depan atau di belakang.' },
        ] },
    ],
  },
  sejarah: {
    nama: 'Sejarah Peradaban', dosen: 'khalid', hari: [3, 6], buku: 'bukusejarah',
    pelajaran: [
      { judul: 'Sebelum bernama Kairo', papan: ['641  Fustat', 'Amr bin Ash'], isi: ['Kota yang kalian injak ini tumbuh bertahap. Yang pertama bukan bernama Kairo.', 'Sekitar tahun 641 Masehi, Amr bin Ash mendirikan Fustat, ibu kota Islam pertama di Mesir.', 'Di sana berdiri masjid yang memakai namanya, Masjid Amr bin Ash, masjid pertama di negeri ini.'],
        ringkas: 'Fustat didirikan Amr bin Ash sekitar 641 M, ibu kota Islam pertama di Mesir. Masjid pertama di Mesir: Masjid Amr bin Ash.',
        soal: [
          { tanya: 'Apa ibu kota Islam pertama di Mesir?', benar: 'Fustat', salah: ['Iskandariah', 'Luxor'], jelas: 'Fustat sekarang menjadi bagian dari Kairo lama.' },
          { tanya: 'Siapa pendirinya?', benar: 'Amr bin Ash', salah: ['Jauhar as-Siqilli', 'Shalahuddin al-Ayyubi'], jelas: 'Dua nama lainnya datang berabad-abad kemudian.' },
          { tanya: 'Kira-kira kapan kota itu didirikan?', benar: 'Tahun 641', salah: ['Tahun 969', 'Tahun 1176'], jelas: 'Abad ketujuh, tidak lama setelah pasukan Muslim masuk Mesir.' },
        ] },
      { judul: 'Al-Qahirah', papan: ['969  القاهرة', 'Jauhar as-Siqilli, Khalifah al-Mu’izz'], isi: ['Tiga abad kemudian, tahun 969, datang Dinasti Fatimiyah dari barat.', 'Panglimanya, Jauhar as-Siqilli, membangun kota baru di utara Fustat untuk Khalifah al-Mu’izz.', 'Kota itu dinamai al-Qahirah, yang berjaya. Dari nama itulah muncul kata Kairo.'],
        ringkas: 'Kairo (al-Qahirah, “yang berjaya”) dibangun tahun 969 oleh Jauhar as-Siqilli, panglima Dinasti Fatimiyah, untuk Khalifah al-Mu’izz.',
        soal: [
          { tanya: 'Dinasti apa yang mendirikan Kairo?', benar: 'Fatimiyah', salah: ['Abbasiyah', 'Mamluk'], jelas: 'Fatimiyah datang dari Afrika Utara bagian barat.' },
          { tanya: 'Apa arti al-Qahirah?', benar: 'Yang berjaya', salah: ['Yang bercahaya', 'Yang tersembunyi'], jelas: 'Sering juga diterjemahkan “Sang Penakluk”.' },
          { tanya: 'Siapa yang memimpin pembangunannya?', benar: 'Jauhar as-Siqilli', salah: ['Amr bin Ash', 'Ibnu Sina'], jelas: 'Ia panglima Khalifah al-Mu’izz.' },
        ] },
      { judul: 'Lahirnya Al-Azhar', papan: ['970  mulai dibangun', '972  dibuka'], isi: ['Setahun setelah kota berdiri, pembangunan sebuah masjid besar dimulai: Al-Azhar.', 'Masjid itu dibuka pada tahun 972. Beberapa tahun kemudian mulai diadakan pelajaran di dalamnya.', 'Namanya sering dikaitkan dengan Fatimah az-Zahra. Dari lingkaran belajar kecil itu, tumbuh tempat kalian duduk sekarang.'],
        ringkas: 'Al-Azhar mulai dibangun 970 dan dibuka 972. Awalnya masjid, lalu jadi tempat belajar. Namanya sering dikaitkan dengan Fatimah az-Zahra.',
        soal: [
          { tanya: 'Pada mulanya, Al-Azhar adalah …', benar: 'sebuah masjid', salah: ['sebuah istana', 'sebuah benteng'], jelas: 'Pelajaran mulai diadakan beberapa tahun setelah dibuka.' },
          { tanya: 'Tahun berapa Al-Azhar dibuka?', benar: '972', salah: ['641', '1382'], jelas: 'Tiga tahun setelah Kairo berdiri.' },
          { tanya: 'Nama Al-Azhar sering dikaitkan dengan siapa?', benar: 'Fatimah az-Zahra', salah: ['Khalifah al-Ma’mun', 'Khadijah binti Khuwailid'], jelas: 'Az-Zahra dan Al-Azhar berasal dari akar kata yang sama.' },
        ] },
      { judul: 'Rumah Kebijaksanaan', papan: ['بيت الحكمة', 'Baghdad, Khalifah al-Ma’mun'], isi: ['Kita pindah sebentar ke Baghdad, pada masa Dinasti Abbasiyah.', 'Di sana ada Baitul Hikmah, Rumah Kebijaksanaan, yang terkenal pada masa Khalifah al-Ma’mun.', 'Para penerjemah mengalihkan karya Yunani, Persia, dan India ke bahasa Arab. Ilmu tumbuh karena mau belajar dari siapa saja.'],
        ringkas: 'Baitul Hikmah ada di Baghdad, terkenal pada masa Khalifah al-Ma’mun (Abbasiyah). Di sana karya Yunani, Persia, dan India diterjemahkan ke bahasa Arab.',
        soal: [
          { tanya: 'Di kota mana Baitul Hikmah berada?', benar: 'Baghdad', salah: ['Kairo', 'Damaskus'], jelas: 'Baghdad saat itu ibu kota Abbasiyah.' },
          { tanya: 'Apa pekerjaan yang paling terkenal di sana?', benar: 'Menerjemahkan buku ilmu', salah: ['Mencetak uang', 'Melatih tentara'], jelas: 'Karya dari banyak bangsa dialihkan ke bahasa Arab.' },
          { tanya: 'Khalifah yang terkenal mendukungnya adalah …', benar: 'al-Ma’mun', salah: ['al-Mu’izz', 'Sultan Hasan'], jelas: 'Al-Ma’mun memerintah pada awal abad kesembilan.' },
        ] },
      { judul: 'Tiga ilmuwan', papan: ['Al-Khawarizmi: aljabar', 'Ibnu al-Haytham: cahaya', 'Ibnu Sina: kedokteran'], isi: ['Al-Khawarizmi menulis tentang al-jabr. Dari situ dunia mengenal aljabar, dan dari namanya lahir kata algoritma.', 'Ibnu al-Haytham, yang lama tinggal di Kairo, meneliti cahaya dan penglihatan dalam Kitab al-Manazhir.', 'Ibnu Sina menulis al-Qanun fi ath-Thibb, buku kedokteran yang dipakai berabad-abad.'],
        ringkas: 'Al-Khawarizmi: aljabar, dan asal kata algoritma. Ibnu al-Haytham: ilmu cahaya, lama tinggal di Kairo. Ibnu Sina: buku kedokteran al-Qanun.',
        soal: [
          { tanya: 'Kata “algoritma” berasal dari nama siapa?', benar: 'Al-Khawarizmi', salah: ['Ibnu Sina', 'Ibnu al-Haytham'], jelas: 'Namanya dilatinkan menjadi Algoritmi.' },
          { tanya: 'Siapa yang meneliti cahaya dan lama tinggal di Kairo?', benar: 'Ibnu al-Haytham', salah: ['Al-Khawarizmi', 'Hunain bin Ishaq'], jelas: 'Bukunya berjudul Kitab al-Manazhir.' },
          { tanya: 'Al-Qanun fi ath-Thibb adalah buku tentang …', benar: 'kedokteran', salah: ['bintang', 'hukum dagang'], jelas: 'Ditulis Ibnu Sina dan dipakai berabad-abad.' },
        ] },
      { judul: 'Benteng dan pasar', papan: ['1176  Benteng Kairo', '1382  Khan el-Khalili'], isi: ['Shalahuddin al-Ayyubi mengakhiri Dinasti Fatimiyah pada 1171, lalu mulai membangun Benteng Kairo pada 1176.', 'Setelah itu datang Dinasti Mamluk. Pada masa mereka berdiri Masjid Sultan Hasan yang megah.', 'Dan pada 1382 berdiri Khan el-Khalili, tempat singgah pedagang yang sekarang jadi pasar paling terkenal di kota ini.'],
        ringkas: 'Shalahuddin mulai membangun Benteng Kairo pada 1176. Masa Mamluk: Masjid Sultan Hasan, dan Khan el-Khalili pada 1382.',
        soal: [
          { tanya: 'Siapa yang mulai membangun Benteng Kairo?', benar: 'Shalahuddin al-Ayyubi', salah: ['Khalifah al-Mu’izz', 'Amr bin Ash'], jelas: 'Pembangunannya dimulai pada 1176.' },
          { tanya: 'Khan el-Khalili berdiri pada masa dinasti apa?', benar: 'Mamluk', salah: ['Fatimiyah', 'Abbasiyah'], jelas: 'Tahun 1382, awalnya tempat singgah pedagang.' },
          { tanya: 'Mana yang lebih dulu ada?', benar: 'Al-Azhar', salah: ['Benteng Kairo', 'Khan el-Khalili'], jelas: 'Al-Azhar 972, Benteng 1176, Khan el-Khalili 1382.' },
        ] },
    ],
  },
};
