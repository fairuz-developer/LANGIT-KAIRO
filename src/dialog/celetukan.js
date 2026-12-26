// Ucapan pendek yang muncul di balon: sapaan orang lewat, ucapan pemain, dan teriakan haromi.
// Tiap ucapan: [Arab (dialek Mesir) atau '', Indonesia]. pr = pemain perempuan, karena bentuk kata Arabnya berbeda.
const nak = pr => (pr ? 'يا بنتي' : 'يا ابني');
export const LOKAL = (pr, bagian) => [
  [bagian === 'Pagi' ? 'صباح الفل' : 'مساء الخير', bagian === 'Pagi' ? 'Pagi yang harum!' : `Selamat ${bagian.toLowerCase()}`], [pr ? 'نورتي مصر' : 'نورت مصر', 'Mesir jadi terang karenamu'], [`على مهلك ${nak(pr)}`, 'Pelan-pelan saja, Nak'], ['كله تمام، الحمد لله', 'Semua baik, alhamdulillah'],
  ['ربنا يوفقك', 'Semoga Allah memudahkan urusanmu'], ['الجو حلو النهارده', 'Cuacanya enak hari ini'], [pr ? 'اتفضلي اشربي شاي' : 'اتفضل اشرب شاي', 'Mari, minum teh dulu'], ['الدنيا زحمة أوي', 'Ramai sekali, ya'], ['عيش بلدي طازة!', 'Roti baladi, masih hangat!'], ['ذاكر كويس', 'Belajar yang rajin'].map((s, i) => (i === 0 && pr ? 'ذاكري كويس' : s)),
];
export const PELAJAR = ['Mau ke kampus juga?', 'Semangat kuliahnya!', 'Kangen masakan rumah…', 'Eh, sandalmu bagus.', 'Tuktuk di sini seru, coba deh.', 'Jangan lupa bawa air minum.', 'Katanya ada perkara lagi di gang.', 'Hati-hati copet di tempat ramai.', 'Sore di alun-alun paling enak.', 'Aku baru hafal jalan ini kemarin.'].map(s => ['', s]);
export const TERPUKUL = pr => [[`عيب ${nak(pr)}!`, 'Tidak pantas begitu, Nak!'], ['', 'Hei, hati-hati tanganmu!'], [pr ? 'حاسبي!' : 'حاسب!', 'Awas!']];
export const MINGGIR = [['حاسب يا أسطى!', 'Awas, Bang!'], ['براحة شوية!', 'Pelan sedikit!'], ['', 'Eh, eh, tuktuk!']];
export const MUMET = [['تعبت…', 'aku capek…'], ['', 'kepalaku penuh…'], ['محتاج أرتاح', 'aku perlu istirahat']];
export const HAROMI = { tantang: pr => [[pr ? 'هاتي اللي معاكي!' : 'هات اللي معاك!', 'Serahkan bawaanmu!'], ['مالكش دعوة!', 'Bukan urusanmu!']], kalah: [['خلاص خلاص!', 'Ampun, ampun!'], ['يلا نجري!', 'Ayo kabur!'], ['سيبني أمشي!', 'Biarkan aku pergi!']], bos: pr => [pr ? 'إنتي مين؟' : 'إنت مين؟', 'Siapa kamu, berani masuk sini?'], bosKalah: ['حقك عليا… خلاص', 'Maafkan aku… sudah, cukup'] };
export const KORBAN = { teriak: ['حرامي! امسكوه!', 'Haromi! Tangkap mereka!'], terima: ['ربنا يحميك', 'Semoga Allah melindungimu'] };
export const PENUMPANG = { naik: ['يلا بينا يا أسطى', 'Ayo berangkat, Bang'], turun: ['تسلم إيدك', 'Terima kasih banyak'], ngebut: ['براحة يا أسطى!', 'Pelan-pelan, Bang!'] };
export const KIRIM = [['تسلم إيدك', 'Terima kasih banyak'], ['جيت في وقتك', 'Kamu datang tepat waktu']];
