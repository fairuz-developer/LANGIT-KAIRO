// Titik mulai: menyiapkan semua bagian lalu menjalankan putaran permainan.
import './inti/tambalan.js';
import * as T from 'three';
import { Grafis, tebakMutu } from './inti/grafis.js';
import { Masukan } from './inti/masukan.js';
import { seragam } from './inti/bahan.js';
import { bedaSudut, dekati } from './inti/mat.js';
import { buatDunia } from './dunia/dunia.js';
import { HENTIAN, MULAI, TEMPAT, diZebra, namaWilayah, permukaan } from './dunia/peta.js';
import { Pemain } from './player/player.js';
import { buatTubuh } from './player/tubuh.js';
import { GerakTubuh } from './player/gerakTubuh.js';
import { Kamera } from './kamera/kamera.js';
import { Waktu } from './waktu/waktu.js';
import { Jalur } from './npc/jalur.js';
import { KumpulanWarga } from './npc/warga.js';
import { TampilWarga } from './npc/tampilWarga.js';
import { LaluLintas } from './kendaraan/lalulintas.js';
import { TampilKendaraan } from './kendaraan/tampilKendaraan.js';
import { Angkutan, ONGKOS, TROTOAR_Z, hentianBerikut, naTujuan, ongkosTaksi, sisiJalan } from './kendaraan/angkutan.js';
import { HARGA_SEPEDA, HARGA_SEWA, PARKIR, Sepeda } from './kendaraan/sepeda.js';
import { TampilSepeda, kemudi } from './kendaraan/modelSepeda.js';
import { Interaksi } from './interaksi/interaksi.js';
import { mulaiBicara } from './dialog/dialog.js';
import { Pengantar } from './quest/pengantar.js';
import { Kehidupan } from './hidup/kehidupan.js';
import { tulisLE } from './ekonomi/dompet.js';
import { beli, pakai as pakaiBarang, tokoBuka } from './toko/toko.js';
import { BATAS_TEPAT, JAM_SELESAI, PINTU_BUKA, nomorMateri, predikat } from './kuliah/akademik.js';
import { MATA_KULIAH } from './kuliah/mataKuliah.js';
import { KURSI_PEMAIN, KURSI_TEMAN, RUANG, RuangKelas, TEMPAT_DOSEN } from './kuliah/ruangKelas.js';
import { jalankanKelas } from './kuliah/sesiKelas.js';
import { Suara } from './audio/suara.js';
import { bisaMemutar, keluarPenuh, layarSentuh, mendatarkan, tegak } from './inti/mendatar.js';
import { sebabGagal } from './inti/periksa.js';
import { Petualangan, TEMPAT_KALAH } from './urusan/petualangan.js';
import { jalankanPerkara } from './urusan/adegan.js';
import { JURUSAN, KEKUATAN } from './kemajuan/kemajuan.js';
import { SETELAN, kenakan } from './kemajuan/setelan.js';
import { JENIS_URUSAN } from './urusan/urusan.js';
import { UI } from './ui/ui.js';
import { muat, rapikan, simpan } from './save/simpan.js';
import { LATAR } from './player/rupa.js';

const kanvas = document.getElementById('layar'), ui = new UI(document.getElementById('ui'));
let data = muat();

async function mulai() {
  ui.terapkan(data.atur); await Promise.race([Promise.allSettled(['700 20px Cairo', '400 20px Lalezar'].flatMap(f => [document.fonts.load(f, 'A'), document.fonts.load(f, 'ع')])), new Promise(r => setTimeout(r, 3000))]); // huruf papan toko; kalau internetnya lambat, game tetap dibuka
  const grafis = new Grafis(kanvas), adegan = grafis.adegan, dunia = buatDunia(adegan), { langit, padat, bangku } = dunia;
  const waktu = new Waktu(), pemain = new Pemain(padat), kamera = new Kamera(padat), masukan = new Masukan(kanvas, ui.$('sentuh')), jalur = new Jalur(padat), warga = new KumpulanWarga(jalur, padat), tampilWarga = new TampilWarga(adegan, warga, padat), lalu = new LaluLintas(), tampilLalu = new TampilKendaraan(adegan, lalu.mobil), angkutan = new Angkutan(lalu), tampilSepeda = new TampilSepeda(adegan), interaksi = new Interaksi(warga, bangku), ruang = new RuangKelas(adegan);
  const game = { grafis, dunia, waktu, pemain, kamera, masukan, warga, lalu, angkutan, interaksi, ui, keadaan: 'judul', manual: false, get data() { return data; }, get kehidupan() { return kehidupan; } }; ui.aturPeta(dunia.gedung);
  let tokoh = null, mutu = data.atur.mutu || tebakMutu(grafis.kartu), pengantar = new Pengantar(), kenal = {}, lawan = null, baruBicara = false, fokus = 'badan', putarTokoh = 0, detikSimpan = 0, detikPeta = 0, detikHidup = 0, jamLalu = 0, ingatKuliah = 0, wilayah = '', kehidupan = null, tempatPulang = null, dosen = null, kendara = null, naik = null, diam = 0, hitungLompat = 0, diUdara = 0; // kendara = sepeda yang sedang dinaiki, naik = perjalanan mikrobus atau taksi

  // bayangan bulat di bawah kaki, selalu ada supaya tempat mendarat jelas
  const bayang = new T.Mesh(new T.CircleGeometry(.34, 20).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: 0x1c2430, transparent: true, opacity: .17, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); adegan.add(bayang);

  const pakai = rupa => { if (tokoh) { adegan.remove(tokoh.akar); tokoh.buang(); } tokoh = buatTubuh(rupa); tokoh.gerak = new GerakTubuh(tokoh); tokoh.gerak.langkahKaki = lari => { if (game.keadaan !== 'main' || petualangan.setir) return; petualangan.jejakKaki(lari); bunyi('langkah' + permukaan(pemain.x, pemain.z), { keras: .3 + .3 * lari, laju: .94 + Math.random() * .12 }); }; adegan.add(tokoh.akar); tokoh.akar.rotation.order = 'YXZ'; game.tokoh = tokoh; };
  const suara = game.suara = new Suara(), terapkan = () => { ui.terapkan(data.atur); suara.atur(data.atur); };
  const aturMutu = n => { mutu = n; grafis.atur(n, langit); }; game.aturMutu = aturMutu;
  const bunyi = (nama, op) => suara.bunyi(nama, op); ui.akar.addEventListener('click', e => { const b = e.target.closest('button'); if (b && !b.dataset.beli && !b.dataset.pakai) bunyi('klik', { keras: .5 }); }); ui.saatKetuk = () => bunyi('kapur', { keras: .5 });
  tampilWarga.saatLangkah = o => { if (Math.hypot(o.x - pemain.x, o.z - pemain.z) < 9) bunyi('langkah' + permukaan(o.x, o.z), { x: o.x, z: o.z, keras: .28, laju: .92 + Math.random() * .16 }); };
  const petualangan = game.petualangan = new Petualangan({
    adegan, padat, jalur, pemain, kamera, warga, lalu, ui, waktu, masukan, bunyi, hidup: () => kehidupan, data: () => data, bersepeda: () => !!kendara,
    aksi: {
      catat: () => catat(), perkara: u => bukaPerkara(u), utama: () => { const t = tugasUtama(); return t && { ...t, nama: pengantar.kini ? 'Tugas' : 'Kuliah' }; },
      kalah: async hilang => { pemain.vx = pemain.vz = 0; await pindah('Warga menolongmu dan mengantarmu pulang', () => { pemain.taruh(TEMPAT_KALAH.x + 1.5, TEMPAT_KALAH.z + .4); pemain.arah = 0; waktu.maju(.5); warga.tempatkan(waktu.jam); kamera.belakang(pemain); }); kembaliMain(); catat(); ui.pesan(`${hilang ? `Haromi membawa kabur ${tulisLE(hilang)}. ` : ''}Istirahat dulu, lalu coba lagi.`, 5500); },
    },
  });
  // tempatPulang: tempat yang disimpan kalau pemain sedang di dalam kelas atau kendaraan
  const catat = () => { if (kendara) Object.assign(kehidupan.sepeda, { x: kendara.x, z: kendara.z, arah: Math.atan2(Math.sin(kendara.arah), Math.cos(kendara.arah)) }); const { x, z, arah } = tempatPulang || pemain; if (data.main) Object.assign(data.main, { hari: waktu.hari, jam: waktu.jam, x, z, arah, kenal, tugas: [...pengantar.selesai], ...kehidupan?.data() }); return simpan(data); }; game.catat = catat;

  // ---------- perpindahan layar ----------
  const keJudul = () => { if (!['judul', 'buat'].includes(game.keadaan) && kehidupan) { catat(); if (layarSentuh()) keluarPenuh(); } game.keadaan = 'judul'; masukan.hidup(false); pemain.duduk = null; if (kendara) kendara = game.kendara = null; petualangan.reset(); petualangan.maju = null; ui.lapis.bersih(); ui.bos(null); angkutan.lepas(); waktu.jalan = false; waktu.jam = 16.3; warga.tempatkan(16.3); pemain.taruh(-20, 150); ui.layarJudul(data, { lanjut: () => main(false), baru: buat, atur: () => ui.menu(data, mutu, { ubah, dariJudul: true, lanjut: () => {} }) }); };
  const buat = () => { game.keadaan = 'buat'; pemain.taruh(-44.4, 61.2); pemain.arah = 0; putarTokoh = 0; waktu.jam = 9; warga.tempatkan(9); ui.layarBuat({ rupa: data.rupa, nama: data.nama, latar: data.latar }, { ubah: pakai, fokus: f => { fokus = f; }, batal: keJudul, selesai: diri => { data = rapikan({ ...data, ...diri, main: { hari: 1, jam: 8 } }); main(true); } }); };
  const main = baru => {
    const m = data.main; pakai(kenakan(data.rupa, m.kemajuan?.pakaian)); kenal = m.kenal; pengantar = new Pengantar(m.tugas); waktu.hari = m.hari; waktu.jam = m.jam; waktu.jalan = true; kehidupan = new Kehidupan(m, data.latar); kehidupan.waktu = waktu; jamLalu = waktu.total; ingatKuliah = 0; warga.tempatkan(m.jam); if (m.x === null || m.z === null) { pemain.taruh(MULAI.x, MULAI.z); pemain.arah = MULAI.arah; } else { const p = { x: m.x, z: m.z }; padat.dorong(p, .34, .5, 1.7); pemain.taruh(p.x, p.z); pemain.arah = m.arah; }
    if (data.atur.mendatar) mendatarkan(); saatMasuk = performance.now(); petualangan.mulai(); kamera.jauh = 5.4; kamera.belakang(pemain); game.keadaan = 'main'; tampilTugas(); ui.mainkan(masukan.sentuh); masukan.hidup(true); kanvas.focus(); masukan.kunci(); catat(); if (baru) ui.pesan(`Selamat datang di Kairo, ${data.nama}.`, 4200);
  };
  // Di HP yang masih tegak, permainan menunggu sampai layarnya mendatar
  let saatMasuk = 0, tungguPutar = false; const cekPutar = () => { const s = game.keadaan, ya = data.atur.mendatar && !['judul', 'buat'].includes(s) && performance.now() - saatMasuk > 1500 && tegak() && layarSentuh(); if (ya !== tungguPutar) { tungguPutar = ya; masukan.lepas(); ui.mintaPutar(ya, bisaMemutar()); } return ya; };
  ui.$('putarkan').onclick = async () => { saatMasuk = performance.now(); if (!await mendatarkan()) saatMasuk = 0; }; ui.$('tegakSaja').onclick = () => { ubah('mendatar', false); ui.pesan('Bisa dinyalakan lagi di menu Jeda, bagian Pengaturan.', 4500); };
  const kembaliMain = () => { game.keadaan = 'main'; ui.sembunyikan(false); masukan.hidup(true); kanvas.focus(); masukan.kunci(); };
  const berhenti = k => { game.keadaan = k; masukan.hidup(false); ui.ajakan(null); };
  const ubah = (k, v) => { data.atur[k] = v; simpan(data); if (k === 'mutu') aturMutu(v); else terapkan(); if (k === 'mendatar') { if (v) { saatMasuk = performance.now(); mendatarkan(); } else keluarPenuh(); } };
  // Melompati waktu: rasa kenyang ikut turun, dan kuliah yang terlewat dicatat
  const lompatKe = j => { waktu.lompat(j); const lapar = kehidupan.kebutuhan.tunggu(waktu.total - jamLalu); jamLalu = waktu.total; warga.tempatkan(waktu.jam); berkala(); if (lapar) ui.pesan(lapar); };
  const jeda = tab => { if (game.keadaan !== 'main') return; berhenti('jeda'); catat(); ui.menu(data, mutu, { lanjut: kembaliMain, ubah, keJudul, hidup: kehidupan, tab: tab || ui.tabTerakhir, pakai: id => { const h = pakaiBarang(id, kehidupan); if (h.ok) petualangan.makan(); if (h.ok) bunyi(h.minum ? 'minum' : 'makan'); return h; }, waktu: j => { lompatKe(j); ui.pesan(`${waktu.namaHari}, pukul ${waktu.tulisan}`); } }); };
  const bukaPeta = () => { if (game.keadaan !== 'main') return; berhenti('peta'); ui.bukaPeta(pemain, { sasaran: petualangan.sasaran(), rute: petualangan.rute, tujuan: petualangan.tujuan, tanda: petualangan.urusan.isi.map(u => ({ x: u.x, z: u.z, id: u.id, judul: u.judul, ...JENIS_URUSAN[u.jenis] })), saatPilih: (x, z) => petualangan.aturTujuan(x, z), saatLacak: id => { if (petualangan.lacak !== id) petualangan.aturLacak(id); } }, kembaliMain); };
  // ---------- ponsel ----------
  const isiPonsel = () => ({ maju: kehidupan.maju, data, latar: LATAR.find(l => l.id === data.latar), uang: kehidupan.dompet.uang, urusan: petualangan.urusan.isi, lacak: petualangan.lacak, tugas: pengantar.kini, jarak: u => Math.hypot(u.x - pemain.x, u.z - pemain.z) });
  const aksiPonsel = {
    buka: id => { game.keadaan = 'main'; if (id === 'peta') return bukaPeta(); if (['tas', 'uang', 'kuliah', 'kenalan', 'atur'].includes(id)) return jeda(id); if (id === 'lemari' && (petualangan.setir || kendara || pemain.duduk || !pemain.diTanah)) { kembaliMain(); ui.pesan('Turun atau berdiri dulu sebelum berganti pakaian.'); return; } ponsel(id); },
    lacak: id => { petualangan.aturLacak(id); }, naik: id => { if (kehidupan.maju.naikkan(id)) { bunyi('benar', { keras: .7 }); return `${KEKUATAN[id].nama} naik tingkat.`; } }, jurusan: id => (kehidupan.maju.pilihJurusan(id, waktu.hari) ? (bunyi('benar', { keras: .7 }), `Sekarang kamu di jurusan ${JURUSAN[id].nama}.`) : 'Hari ini sudah pindah sekali. Coba lagi besok.'),
    setelan: id => { const s = SETELAN[id], k = kehidupan.maju; if (id !== 'asli' && !k.setelan.includes(id)) { if (!kehidupan.dompet.bayar(s.harga, s.nama, 'belanja', waktu.hari)) return 'Uangmu belum cukup.'; k.setelan.push(id); bunyi('koin'); } else bunyi('kresek'); k.pakaian = id; pakai(kenakan(data.rupa, id)); return `${s.nama} dipakai.`; },
  };
  const ponsel = halaman => { if (game.keadaan !== 'main' || petualangan.tegang) return; berhenti(halaman === 'lemari' ? 'lemari' : 'ponsel'); if (halaman === 'lemari') ui.sembunyikan(true); ui.ponsel(halaman, isiPonsel, aksiPonsel, () => { kembaliMain(); catat(); }); };
  // Penunjuk di peta: tugas yang sedang berjalan, atau gedung kuliah kalau hari ini ada kelas
  const tugasUtama = () => { const t = pengantar.sasaran(); if (t || pengantar.kini) return t; const b = kehidupan.akademik.berikut(waktu.hari, waktu.jam); return b?.hari === waktu.hari ? TEMPAT.kelas : null; };
  const tampilTugas = () => { const tunda = pengantar.susun({ warga, waktu, pemain, kenal, bangku, akademik: kehidupan.akademik }); if (tunda) ui.pesan(tunda, 5000); let t = pengantar.kini; if (!t) { const a = kehidupan.akademik, b = a.berikut(waktu.hari, waktu.jam); t = b && { judul: b.nama, petunjuk: `${b.judul}, ${a.tulisHari(b, waktu.hari)} pukul 10.00.` }; } ui.tugas(t, petualangan.daftarTarget(), petualangan.sela()); };
  // Hal-hal yang cukup diperiksa dua kali per detik
  const berkala = () => {
    const { dompet, akademik } = kehidupan, kirim = dompet.periksaKiriman(waktu.hari, waktu.jam); if (kirim) bunyi('koin'); if (kirim) ui.pesan(`${kirim.dari} masuk: ${tulisLE(kirim.jumlah)}`, 5000);
    const lewat = akademik.periksaAbsen(waktu.hari, waktu.jam); if (lewat.length) { petualangan.suasana(-6 * lewat.length); ui.pesan(lewat.length === 1 ? `Kamu melewatkan kuliah ${lewat[0].nama}.` : `Kamu melewatkan ${lewat.length} pertemuan kuliah.`, 5000); }
    for (const n of akademik.tutupSemester(waktu.hari)) ui.pesan(n.lulus ? `${n.nama} lulus dengan nilai ${n.nilai}, ${predikat(n.nilai)}!` : `Nilai ${n.nama}: ${n.nilai}. Belum lulus, kuliahnya diulang mulai Sabtu.`, 7000);
    const b = akademik.berikut(waktu.hari, waktu.jam); if (b?.hari === waktu.hari && waktu.jam >= 9 && waktu.jam < 10.9 && ingatKuliah !== waktu.hari) { ingatKuliah = waktu.hari; ui.pesan(`${b.jenis === 'materi' ? 'Kuliah' : b.judul} ${b.nama} pukul 10.00 di Gedung Kuliah.`, 6000); } tampilTugas();
  };
  Object.assign(game, { keJudul, buat, main, jeda, bukaPeta, ponsel });

  // ---------- interaksi ----------
  const berdiri = () => { const d = pemain.duduk; if (!d) return; pemain.duduk = null; waktu.cepat = 1; pemain.taruh(d.x + Math.sin(d.putar) * .8, d.z + Math.cos(d.putar) * .8); };
  const lakukan = a => {
    if (a.lakukan) { a.lakukan(); return; } if (a.jenis === 'bangku') { pemain.duduk = { x: a.x, z: a.z, putar: a.putar }; waktu.cepat = 14; return; } if (a.jenis === 'panggil') { panggil(a.moda, a.x, a.arah); return; } if (a.jenis === 'naik') { tawarNaik(); return; } if (a.jenis === 'sepeda') { naikSepeda(); return; } if (a.jenis === 'kelas') { masukKelas(a.sesi); return; } if (a.jenis === 'pintu') { lihatPintu(); return; } if (a.jenis === 'papan') { if (a.papan.jejak) kehidupan.jejak.add(a.papan.jejak); berhenti('baca'); bunyi('kertas'); ui.baca(a.papan, kembaliMain); return; } const o = a.orang;
    if (o.lalu) { o.bicara = true; o.sikap = 'bicara'; setTimeout(() => { o.bicara = false; o.sikap = 'diam'; }, 3200); ui.lapis.ucap(o, ...petualangan.celoteh(o)); if (Math.random() < .5) petualangan.suasana(.6); return; }
    lawan = o; baruBicara = true; o.bicara = true; o.sikapLama = o.sikap; berhenti('bicara'); ui.sembunyikan(true); const jauh = Math.hypot(o.x - pemain.x, o.z - pemain.z); if (jauh < 1.15 && o.sikap !== 'duduk') { const p = { x: o.x + (pemain.x - o.x) / jauh * 1.15, z: o.z + (pemain.z - o.z) / jauh * 1.15 }; padat.dorong(p, .34, .5, 1.7); pemain.x = p.x; pemain.z = p.z; } pemain.vx = pemain.vz = 0;
    const usai = () => { ui.selesaiBicara(); o.bicara = false; o.sikap = o.sikapLama; lawan = null; kamera.siap = false; petualangan.suasana(2.5); }, tutup = () => { usai(); kembaliMain(); catat(); };
    mulaiBicara(ui, o, { nama: data.nama, latar: data.latar, bagian: waktu.bagian, hari: waktu.hari, tambahan: tawaran(o, usai) }, kenal, tutup);
  }; game.lakukan = lakukan;
  // Pilihan tambahan saat berbicara: belanja kalau tokonya buka, dan bantuan Bu Laras kalau uang benar-benar habis
  const tawaran = (o, usai) => {
    if (o.id === 'mahmoud') return tawaranSepeda(o, usai); const t = tokoBuka(o), { dompet, kebutuhan } = kehidupan, pilihan = []; if (!t) return pilihan; pilihan.push([t.ajakan, () => { usai(); bukaToko(t, o); }]);
    if (o.id === 'laras' && dompet.uang < 30 && kebutuhan.kenyang < 40 && kehidupan.traktir !== waktu.hari) pilihan.push(['Uang saya habis, Bu…', () => { kehidupan.traktir = waktu.hari; kebutuhan.makan(45); kehidupan.jejak.add('makan'); ui.bicara({ nama: o.nama, peran: o.peran, isi: 'Sudah, duduk dulu. Makan yang ada, tidak usah dipikirkan bayarnya. Besok Ibu masakkan lagi kalau perlu.', lanjut: () => { usai(); kembaliMain(); catat(); } }); }]); return pilihan;
  };
  const bukaToko = (t, o) => { const sapa = { laras: 'Mau makan apa hari ini?', karim: 'Porsi kecil atau besar?', samir: 'Silakan pilih.', nadia: 'Buku kuliah ada di rak depan.', zaid: 'Semua baru datang tadi pagi!' }[o.id]; berhenti('toko'); ui.sembunyikan(true); ui.toko({ ...t, sapaan: sapa }, kehidupan, id => { const h = beli(id, { ...kehidupan, hari: waktu.hari, toko: t.nama, potong: kehidupan.potong }); if (h.makan) { kehidupan.jejak.add('makan'); petualangan.makan(); } if (h.ok) { bunyi('koin'); setTimeout(() => bunyi(h.minum ? 'minum' : h.makan ? 'makan' : ['bukuarab', 'bukusejarah', 'catatan'].includes(id) ? 'kertas' : 'kresek'), 260); } else bunyi('salah', { keras: .6 }); return h; }, () => { kembaliMain(); catat(); }); };

  // ---------- perkara warga ----------
  let mulaiPerkara = false, tengah = null; const bukaPerkara = u => {
    berhenti('perkara'); ui.sembunyikan(true); ui.bersihkanPesan(); mulaiPerkara = true; const orang = petualangan.pemeran.filter(o => o.u === u); tengah = { x: u.x, z: u.z, y: orang[0].y, arah: u.arah || 0 }; ui.kilas(u.judul, 'Perkara warga', '', 1300); bunyi('kertas'); pemain.vx = pemain.vz = 0;
    const tutup = () => { ui.lapis.diam(); kamera.siap = false; kembaliMain(); catat(); }, mulaiAdegan = () => jalankanPerkara({ ui, u, pemeran: orang, bunyi, coretSatu: kehidupan.maju.jurusan === 'syariah', pergi: tutup, selesai: nilai => { tutup(); petualangan.perkaraBeres(u, nilai); } }); if (game.manual) mulaiAdegan(); else setTimeout(() => { if (game.keadaan === 'perkara') mulaiAdegan(); }, 1300);
  };
  interaksi.sumber.push(() => petualangan.titik());

  // ---------- kuliah ----------
  const pindah = async (teks, saatGelap) => { berhenti('pindah'); ui.sembunyikan(true); ui.bersihkanPesan(); await ui.gelap(teks, saatGelap); };
  const pintuKelas = () => { const s = kehidupan.akademik.kini(waktu.hari, waktu.jam); return s ? { jenis: 'kelas', sesi: s, tombol: 'Masuk', label: `masuk kelas ${s.nama}` } : { jenis: 'pintu', tombol: 'Jadwal', label: 'melihat jadwal kelas' }; };
  const lihatPintu = () => { bunyi('kertas'); const a = kehidupan.akademik, b = a.berikut(waktu.hari, waktu.jam); ui.pesan(!b ? 'Kuliah semester ini sudah selesai.' : b.hari === waktu.hari && waktu.jam < PINTU_BUKA ? `Pintu dibuka pukul 09.30 untuk ${b.nama}.` : `Kelas berikutnya: ${b.nama}, ${a.tulisHari(b, waktu.hari)} pukul 10.00.`, 5000); };
  const masukKelas = async s => {
    const mk = MATA_KULIAH[s.id], materi = s.jenis === 'materi', p = materi ? mk.pelajaran[nomorMateri(s.i)] : null, guru = warga.cari(s.dosen); let duduk = null; tempatPulang = { x: TEMPAT.kelas.x, z: TEMPAT.kelas.z, arah: -Math.PI / 2 };
    const teman = [...['nisrina', 'rafi', 'salma', 'dimas'].map(id => warga.cari(id)), ...warga.isi.filter(o => o.lalu && !o.rupa.tua && !o.rupa.jubah)].slice(0, Math.min(KURSI_TEMAN.length - 1, grafis.mutu.orang - 2)); // sisakan tempat untuk dosen di mutu Rendah
    await pindah(`${s.nama}: ${s.judul}`, () => {
      ruang.tampil(true); ruang.tulis(materi ? p.judul : s.judul, materi ? p.papan : [s.nama, 'Kerjakan dengan jujur']); teman.forEach((o, i) => { const k = KURSI_TEMAN[i]; o.taruh(k.x, k.z, k.arah); o.y = 0; o.dalam = false; o.bicara = false; o.sikap = 'duduk'; });
      guru.taruh(TEMPAT_DOSEN.x, TEMPAT_DOSEN.z, TEMPAT_DOSEN.arah); guru.y = 0; guru.dalam = false; guru.sikap = 'diam'; dosen = guru; pemain.taruh(KURSI_PEMAIN.x, KURSI_PEMAIN.z); pemain.arah = KURSI_PEMAIN.arah; duduk = pemain.duduk = { x: KURSI_PEMAIN.x, z: KURSI_PEMAIN.z, putar: KURSI_PEMAIN.arah }; game.keadaan = 'kelas'; game.lamaKelas = 0; bunyi('lonceng');
    });
    const benar = await jalankanKelas({ ui, sesi: s, dosen: guru, pelajaran: p, terlambat: waktu.jam > BATAS_TEPAT, punyaBuku: kehidupan.tas.punya(s.buku), benih: waktu.hari, bunyi, sikap: b => { guru.sikap = b ? 'bicara' : 'diam'; } });
    kehidupan.akademik.catat(s.id, s.i, s.terlambat ? .5 : 1, benar); kehidupan.jejak.add('kelas'); petualangan.exp(20 + Math.round((benar || 0) * 30), { diam: true }); ui.selesaiBicara();
    await pindah('', () => { ruang.tampil(false); if (pemain.duduk === duduk) pemain.duduk = null; dosen = null; waktu.jam = JAM_SELESAI; kehidupan.kebutuhan.jalan(waktu.total - jamLalu); jamLalu = waktu.total; warga.tempatkan(waktu.jam); pemain.taruh(tempatPulang.x, tempatPulang.z); pemain.arah = tempatPulang.arah; tempatPulang = null; kamera.belakang(pemain); });
    kembaliMain(); catat(); ui.pesan(materi && kehidupan.tas.punya('catatan') ? 'Catatan pelajaran tersimpan di menu Kuliah.' : 'Kuliah selesai. Nilaimu ada di menu Kuliah.', 5000); berkala();
  };
  interaksi.titik.push({ x: 97.6, z: -56, r: 3.4, buat: pintuKelas });

  // ---------- mikrobus dan taksi ----------
  const pemberhentian = HENTIAN.flatMap(h => [1, -1].filter(a => hentianBerikut(h.x, a).length).map(a => ({ h, arah: a, x: h.x, z: sisiJalan(a) * TROTOAR_Z })));
  const panggil = (jenis, x, arah) => { if (!angkutan.panggil(jenis, x, arah)) return; bunyi('siul'); ui.pesan(jenis === 'taksi' ? 'Taksi melihatmu dan menepi.' : `Mikrobus ke arah ${naTujuan(arah)} sedang datang.`, 4200); };
  for (const p of pemberhentian) interaksi.titik.push({ x: p.x, z: p.z, r: 3.4, buat: () => (kendara || angkutan.mobil ? null : { jenis: 'panggil', moda: 'mikrobus', x: p.x, arah: p.arah, tombol: 'Panggil', label: `memanggil mikrobus ke arah ${naTujuan(p.arah)}` }) });
  interaksi.titik.push({ get x() { return pemain.x; }, get z() { return pemain.z; }, r: 1, berat: 1.6, buat: () => { const { x, z } = pemain, t = Math.abs(z); return kendara || angkutan.mobil || diam < .5 || t < 9.9 || t > 12.6 || Math.abs(x) > 140 || diZebra(x, z * .85) || pemberhentian.some(p => Math.abs(p.x - x) < 5 && p.z * z > 0) ? null : { jenis: 'panggil', moda: 'taksi', x, arah: z > 0 ? 1 : -1, tombol: 'Taksi', label: 'memanggil taksi' }; } });
  interaksi.titik.push({ get x() { return angkutan.mobil?.x ?? 999; }, get z() { return angkutan.mobil ? sisiJalan(angkutan.mobil.arah) * 10.6 : 999; }, r: 4.2, berat: -2, buat: () => (angkutan.siap && !kendara ? { jenis: 'naik', tombol: 'Naik', label: `naik ${angkutan.mobil.jenis}` } : null) });
  const tawarNaik = () => {
    const m = angkutan.mobil, taksi = m.jenis === 'taksi', uang = kehidupan.dompet.uang, sisi = sisiJalan(m.arah); angkutan.lama = -999; berhenti('bicara'); ui.sembunyikan(true); const tutup = () => { ui.selesaiBicara(); angkutan.lepas(); kembaliMain(); };
    const pilihan = taksi ? ['rumah', 'warung', 'buku', 'gerbang', 'masjid'].map(id => TEMPAT[id]).filter(t => Math.hypot(t.x - pemain.x, t.z - pemain.z) > 45).map(t => ({ nama: t.nama, ongkos: ongkosTaksi(Math.hypot(t.x - pemain.x, t.z - pemain.z)), pulang: { x: t.x, z: t.z, arah: t.arah } })) : hentianBerikut(m.x, m.arah).map(h => ({ nama: h.nama, x: h.x, ongkos: ONGKOS.mikrobus, pulang: { x: h.x, z: sisi * TROTOAR_Z, arah: m.arah * Math.PI / 2 } }));
    const cukup = pilihan.filter(p => p.ongkos <= uang), isi = !cukup.length ? 'Uangmu belum cukup untuk ongkosnya.' : taksi ? '“Assalamualaikum. Mau diantar ke mana?”' : `“Ayo naik! Arah ${naTujuan(m.arah)}, masih ada kursi. Turun di mana?”`;
    ui.bicara({ nama: taksi ? 'Sopir taksi' : 'Sopir mikrobus', peran: `Uangmu ${tulisLE(uang)}`, isi, pilihan: [...cukup.map(p => [`${p.nama} · ${tulisLE(p.ongkos)}`, () => { ui.selesaiBicara(); berangkat(p); }]), ['Tidak jadi', tutup]] });
  };
  const berangkat = p => {
    const m = angkutan.mobil, jenis = m.jenis; kehidupan.dompet.bayar(p.ongkos, `${jenis === 'taksi' ? 'Taksi' : 'Mikrobus'} ke ${p.nama}`, 'jalan', waktu.hari); kehidupan.jejak.add(jenis); tempatPulang = p.pulang; catat(); bunyi('koin'); bunyi('pintu'); naik = { ...p, jenis, lama: 0, jauh: kamera.jauh, usai: false }; angkutan.berangkat(p.x ?? m.arah * 400);
    game.keadaan = 'naik'; ui.sembunyikan(false); ui.ajakan(null); masukan.hidup(true); kanvas.focus(); masukan.kunci(); kamera.jauh = 9; kamera.siap = false; kamera.yaw = m.arah * Math.PI / 2 + Math.PI + sisiJalan(m.arah) * m.arah * .55; kamera.pitch = .17; ui.pesan(jenis === 'taksi' ? `Menuju ${p.nama}.` : 'Ongkos dioper dari penumpang ke penumpang sampai ke sopir.', 4500);
  };
  const turun = async lewati => { // lewati = langsung ke tujuan dengan layar gelap
    const n = naik; n.usai = true; const taruh = () => { const t = { x: tempatPulang.x, z: tempatPulang.z }; padat.dorong(t, .34, .5, 1.7); pemain.taruh(t.x, t.z); pemain.arah = tempatPulang.arah; tempatPulang = null; naik = null; kamera.jauh = n.jauh; kamera.belakang(pemain); angkutan.lepas(); };
    if (lewati) await pindah(`Menuju ${n.nama}`, () => { taruh(); waktu.jam = Math.min(23.9, waktu.jam + .08); }); else taruh(); bunyi('pintu'); kembaliMain(); catat(); ui.pesan(`Kamu turun di ${n.nama}.`);
  };
  const gerakNaik = dt => {
    const p = .0024 * data.atur.peka, m = angkutan.mobil, aksi = masukan.baru.has('aksi') || game.aksi; if (masukan.geserX || masukan.geserY) kamera.putar(masukan.geserX * p, masukan.geserY * p * (data.atur.balikY ? -1 : 1)); if (masukan.cubit !== 1) kamera.jauh = Math.min(13, Math.max(6, kamera.jauh * masukan.cubit)); game.aksi = false; masukan.selesai();
    if (m) { pemain.x = m.x; pemain.z = m.z; pemain.y = .75; pemain.arah = m.arah * Math.PI / 2; pemain.vx = m.arah * m.v; pemain.vz = 0; } naik.lama += dt; ui.ajakan(naik.lama > 2.5 ? { tombol: 'Lewati', label: 'langsung sampai' } : null); if ((aksi && naik.lama > .6) || naik.lama > (naik.jenis === 'taksi' ? 7 : 60)) turun(true);
  };

  // ---------- sepeda ----------
  const dekatSepeda = () => { const s = kehidupan?.sepeda; return s && !kendara ? s : null; };
  interaksi.titik.push({ get x() { return dekatSepeda()?.x ?? 999; }, get z() { return dekatSepeda()?.z ?? 999; }, r: 1.9, berat: -.2, buat: () => ({ jenis: 'sepeda', tombol: 'Naik', label: 'naik sepeda' }) });
  const naikSepeda = () => { const s = kehidupan.sepeda; kendara = new Sepeda(padat, s); game.kendara = kendara; pemain.x = s.x; pemain.z = s.z; pemain.arah = s.arah; kehidupan.jejak.add('sepeda'); bunyi('standar'); naikSepeda.lama = 0; if (!naikSepeda.sudah) { naikSepeda.sudah = true; ui.pesan(masukan.sentuh ? 'Geser stik untuk mengayuh. Tombol merah untuk mengayuh kencang.' : 'W untuk mengayuh, Shift untuk kencang, Spasi untuk bel.', 5000); } };
  const turunSepeda = () => {
    const s = kendara; Object.assign(kehidupan.sepeda, { x: s.x, z: s.z, arah: Math.atan2(Math.sin(s.arah), Math.cos(s.arah)) }); kendara = game.kendara = null; bunyi('standar'); const c = Math.cos(s.arah), n = Math.sin(s.arah); let baik = null; // turun ke sisi yang kosong
    for (const [ki, mj] of [[.75, 0], [-.75, 0], [0, -1.1], [0, 1.2]]) { const q = { x: s.x + c * ki + n * mj, z: s.z - n * ki + c * mj }, a = { ...q }; padat.dorong(a, .34, .5, 1.7); if (Math.hypot(a.x - q.x, a.z - q.z) < .1) { baik = a; break; } } const arah = s.arah; pemain.taruh(baik?.x ?? s.x, baik?.z ?? s.z, s.y + .1); pemain.arah = arah; catat();
  };
  const gerakSepeda = (dt, niat, aksi) => {
    const s = kendara, orang = warga.isi.filter(o => !o.dalam && Math.abs(o.x - s.x) + Math.abs(o.z - s.z) < 12), tadi = s.dekatOrang; s.perbarui(dt, niat, pemain, orang, lalu.mobil); const q = { x: s.x, z: s.z }; warga.dorong(q, .32); s.x = q.x; s.z = q.z; naikSepeda.lama += dt; if (niat.lompat || (s.dekatOrang && !tadi && s.v > 2)) bunyi('belSepeda');
    Object.assign(pemain, { x: s.x, z: s.z, y: s.y, arah: s.arah, vx: Math.sin(s.arah) * s.v, vz: Math.cos(s.arah) * s.v, vy: 0, vyLalu: 0, diTanah: true, belok: s.putar, berlari: s.v > 7, diBatas: Math.abs(s.x) > 156 || s.z < -126 || s.z > 132 }); ui.ajakan(masukan.sentuh || s.v < 1.5 || naikSepeda.lama < 5 ? { tombol: 'Turun', label: 'turun dari sepeda' } : null); if (aksi) turunSepeda();
  };
  // Am Mahmoud menyewakan dan menjual sepeda
  const tawaranSepeda = (o, usai) => {
    const s = kehidupan.sepeda, { dompet } = kehidupan, bilang = (isi, pilihan) => ui.bicara({ nama: o.nama, peran: o.peran, isi, ...(pilihan ? { pilihan } : { lanjut: () => { usai(); kembaliMain(); catat(); } }) }), taruh = d => { kehidupan.sepeda = { ...PARKIR, ...d }; };
    const ambil = (harga, untuk, d, isi) => () => { if (!dompet.bayar(harga, untuk, 'jalan', waktu.hari)) return bilang('Uangmu belum cukup. Tidak apa-apa, sepedanya tidak ke mana-mana.'); taruh(d); bunyi('koin'); bilang(isi); };
    if (!s) return [['Ada sepeda yang bisa dipakai?', () => bilang('Ada, sepeda lama anakku. Masih bagus, remnya baru kuganti. Mau disewa atau dibeli?', [[`Sewa hari ini · ${tulisLE(HARGA_SEWA)}`, ambil(HARGA_SEWA, 'Sewa sepeda sehari', { milik: false, sewa: waktu.hari }, 'Itu, di sebelah kanan pintu. Kembalikan malam ini, ya. Hati-hati di jalan besar!')], [`Beli · ${tulisLE(HARGA_SEPEDA)}`, ambil(HARGA_SEPEDA, 'Sepeda', { milik: true, sewa: 0 }, 'Mabruk! Sekarang sepeda itu milikmu. Parkir di mana saja, nanti kubantu jaga.')], ['Nanti saja, Am', () => bilang('Baik. Bilang saja kalau berubah pikiran.')]])]];
    const jauh = Math.hypot(s.x - PARKIR.x, s.z - PARKIR.z) > 40, p = []; if (jauh) p.push(['Bisa tolong ambilkan sepeda saya?', () => { Object.assign(s, PARKIR); bilang('Cucuku yang ambilkan. Itu, sudah ada di dekat pintu.'); }]); if (!s.milik) p.push([`Sepedanya saya beli saja · ${tulisLE(HARGA_SEPEDA)}`, () => { if (!dompet.bayar(HARGA_SEPEDA, 'Sepeda', 'jalan', waktu.hari)) return bilang('Uangmu belum cukup. Sewa saja dulu.'); s.milik = true; bunyi('koin'); bilang('Mabruk! Rawat baik-baik, ya.'); }]); return p;
  };

  // ---------- tombol ----------
  masukan.saatJeda = () => jeda(); ui.$('jeda').onclick = () => jeda(); ui.$('dompet').onclick = () => jeda('uang'); ui.$('bukaPeta').onclick = bukaPeta; ui.$('bukaTas').onclick = () => jeda('tas'); ui.$('ponsel').onclick = () => ponsel(); ui.$('muka').onclick = () => ponsel('profil');
  addEventListener('keydown', e => { if (['bicara', 'kelas', 'perkara'].includes(game.keadaan)) { if (ui.tombolBicara(e.code)) { e.preventDefault(); if (!e.code.startsWith('Arrow')) bunyi('klik', { keras: .5 }); } return; } if (ui.panelTerbuka) { if (e.code === 'Escape' || (e.code === 'KeyM' && game.keadaan === 'peta') || (e.code === 'KeyP' && game.keadaan === 'ponsel') || (e.code === 'KeyE' && game.keadaan === 'baca')) { e.preventDefault(); ui.tutupPanel(); } return; } if (e.code === 'Escape' && game.keadaan === 'main') jeda(); });
  masukan.saatGanti = s => { if (game.keadaan === 'main') ui.aturSentuh(s); };
  masukan.gambarStik = s => { const e = ui.$('stik'); const ada = s.id !== null; e.classList.toggle('pegang', ada); e.style.left = ada ? s.x + 'px' : ''; e.style.top = ada ? s.y + 'px' : ''; e.firstChild.style.transform = `translate(${s.ax * 44}px, ${s.ay * 44}px)`; };
  const tekan = (id, turun, naik) => { const b = ui.$(id); b.addEventListener('touchstart', e => { e.preventDefault(); e.stopPropagation(); turun(); }, { passive: false }); b.addEventListener('touchend', e => { e.preventDefault(); naik?.(); }); b.addEventListener('touchcancel', () => naik?.()); b.addEventListener('mousedown', e => { e.preventDefault(); turun(); addEventListener('mouseup', () => naik?.(), { once: true }); }); };
  tekan('tLompat', () => { masukan.baru.add('lompat'); masukan.tahan.add('lompat'); }, () => masukan.tahan.delete('lompat')); tekan('tAksi', () => masukan.baru.add('aksi')); for (const [id, n] of [['tPukul', 'pukul'], ['tSandal', 'sandal'], ['tHentak', 'hentak']]) tekan(id, () => masukan.baru.add(n)); tekan('tLesat', () => { masukan.baru.add('lesat'); masukan.lariSentuh = true; if (petualangan.setir || kendara) masukan.tahan.add('lari'); }, () => masukan.tahan.delete('lari'));
  let geser = null; kanvas.addEventListener('pointerdown', e => { if (game.keadaan === 'buat') geser = e.clientX; }); addEventListener('pointermove', e => { if (geser !== null) { putarTokoh += (e.clientX - geser) * .012; geser = e.clientX; } }); addEventListener('pointerup', () => { geser = null; }); addEventListener('pointercancel', () => { geser = null; });
  document.addEventListener('visibilitychange', () => { if (document.hidden && data.main && game.keadaan !== 'judul' && game.keadaan !== 'buat') catat(); });

  // ---------- satu langkah permainan ----------
  const gerakPemain = dt => {
    const p = .0024 * data.atur.peka; if (masukan.geserX || masukan.geserY) kamera.putar(masukan.geserX * p, masukan.geserY * p * (data.atur.balikY ? -1 : 1)); if (masukan.cubit !== 1) kamera.zoom(masukan.cubit); if (masukan.baru.has('belakang')) kamera.yaw += bedaSudut(kamera.yaw, pemain.arah + Math.PI);
    const niat = game.niat?.() || masukan.niat(kamera.yaw), aksi = masukan.baru.has('aksi') || game.aksi, peta = masukan.baru.has('peta'), tas = masukan.baru.has('tas'), hp = masukan.baru.has('ponsel'), jalan = !pemain.duduk && !kendara && !petualangan.setir; game.aksi = false; if (jalan) petualangan.tombol(niat); if (petualangan.setir) petualangan.gerakSetir(dt, niat, aksi); ui.mode(petualangan.setir ? 'tuktuk' : kendara ? 'sepeda' : 'jalan'); masukan.selesai(); if (!jalan && !pemain.duduk && !kendara) { if (peta) bukaPeta(); else if (tas) jeda('tas'); else if (hp) ponsel(); return; }
    if (pemain.duduk) { const d = pemain.duduk; pemain.x = dekati(pemain.x, d.x + Math.sin(d.putar) * .06, 9, dt); pemain.z = dekati(pemain.z, d.z + Math.cos(d.putar) * .06, 9, dt); pemain.arah += bedaSudut(pemain.arah, d.putar) * (1 - Math.exp(-9 * dt)); pemain.vx = pemain.vz = 0; ui.ajakan({ tombol: 'Berdiri', label: 'berdiri' }); if (aksi || Math.hypot(niat.x, niat.z) > .3 || niat.lompat) berdiri(); }
    else if (kendara) gerakSepeda(dt, niat, aksi);
    else {
      pemain.perbarui(dt, niat); diam = pemain.laju < .3 ? diam + dt : 0; if (pemain.jumlahLompat !== hitungLompat) { hitungLompat = pemain.jumlahLompat; bunyi('lompat'); } if (pemain.diTanah && diUdara < -4) bunyi('mendarat', { keras: Math.min(1, -diUdara / 11) }); diUdara = pemain.diTanah ? 0 : pemain.vy; const q = { x: pemain.x, z: pemain.z }; if (pemain.y < 1.3) lalu.dorong(q, .34); warga.dorong(q, .3); petualangan.dorong(q, .3); { const b = kehidupan.sepeda, e = b ? Math.hypot(q.x - b.x, q.z - b.z) : 9; if (e < .5 && e > 1e-4) { q.x = b.x + (q.x - b.x) / e * .5; q.z = b.z + (q.z - b.z) / e * .5; } } if (q.x !== pemain.x || q.z !== pemain.z) { padat.dorong(q, .34, pemain.y + .38, pemain.y + 1.7); pemain.x = q.x; pemain.z = q.z; }
      const a = petualangan.tegang ? null : interaksi.perbarui(pemain, kenal); ui.ajakan(a); if (aksi && a) lakukan(a);
    } if (peta) bukaPeta(); else if (tas) jeda('tas'); else if (hp) ponsel();
  };
  let papan = { right: 0, bottom: 0 }, kilasWilayah = -99; const kini = () => { const t = performance.now() / 1000, ya = t - kilasWilayah > 25; if (ya) kilasWilayah = t; return ya; }; // nama wilayah tidak muncul terlalu sering
  game.langkah = dt => {
    if (!(dt > 0) || cekPutar()) return; // dua gambar pada waktu yang sama: tidak ada yang perlu dihitung
    const s = game.keadaan, m = s === 'main', hidup = !['jeda', 'peta', 'baca', 'toko', 'pindah', 'ponsel', 'lemari'].includes(s), k = kamera.kamera, layar = grafis.layar;
    if (m) gerakPemain(dt); else if (s === 'naik') { ui.mode('naik'); gerakNaik(dt); } if (m && game.keadaan !== 'main') { /* baru saja membuka percakapan atau panel */ }
    if (s === 'kelas') ruang.perbarui(dt); else if (hidup) { waktu.perbarui(s === 'bicara' || s === 'perkara' ? dt * .25 : dt); warga.perbarui(dt, waktu.jam, pemain); lalu.perbarui(dt, [...(m || s === 'bicara' || s === 'perkara' ? [pemain] : []), ...warga.isi.filter(o => !o.dalam && Math.abs(o.z) < 12)]); const k = angkutan.perbarui(dt); if (k === 'siap') bunyi('klakson', { x: angkutan.mobil.x, z: angkutan.mobil.z, keras: .8 }); else if (k === 'pergi' && m) ui.pesan('Kendaraannya sudah pergi. Panggil lagi kalau perlu.'); else if (k === 'sampai' && naik && !naik.usai) turun(false); }
    if (m) { // rasa kenyang turun mengikuti jam permainan
      const lapar = kehidupan.kebutuhan[pemain.duduk ? 'tunggu' : 'jalan'](waktu.total - jamLalu); if (lapar) ui.pesan(lapar); pemain.batasTenaga = kehidupan.kebutuhan.batasTenaga; if ((detikHidup += dt) > .5) { detikHidup = 0; berkala(); const q = kehidupan.sepeda; if (q && !q.milik && q.sewa < waktu.hari && !kendara) { kehidupan.sepeda = null; ui.pesan('Masa sewa habis. Sepedanya sudah dikembalikan ke Am Mahmoud.', 5000); } } } if (kehidupan) jamLalu = waktu.total;
    if (s === 'bicara' && lawan) { pemain.arah += bedaSudut(pemain.arah, Math.atan2(lawan.x - pemain.x, lawan.z - pemain.z)) * (1 - Math.exp(-9 * dt)); if (lawan.sikapLama !== 'duduk') lawan.sikap = 'bicara'; kamera.bicara(dt, pemain, lawan, layar, baruBicara); baruBicara = false; }
    else if (s === 'perkara') { const d = Math.atan2(tengah.x - pemain.x, tengah.z - pemain.z); pemain.arah += bedaSudut(pemain.arah, d) * (1 - Math.exp(-9 * dt)); kamera.perkara(dt, tengah, tengah.arah, layar, mulaiPerkara); if (mulaiPerkara) { mulaiPerkara = false; const a = kamera.sisiPerkara, q = { x: tengah.x - Math.sin(a) * 1.5, z: tengah.z - Math.cos(a) * 1.5 }; padat.dorong(q, .34, .5, 1.7); if (Math.hypot(q.x - tengah.x, q.z - tengah.z) > 1) { pemain.x = q.x; pemain.z = q.z; } } }
    else if (s === 'lemari') { const a = kamera.lemari(pemain, layar); pemain.arah = a; }
    else if (s === 'kelas') { // dari belakang kelas pelan-pelan maju ke balik bahu pemain
      const t = game.lamaKelas = Math.min(1, (game.lamaKelas || 0) + dt / 3.2), u = 1 - (1 - t) ** 3, tegak = layar < 1, { x, z } = RUANG, v = (a, b) => a + (b - a) * u; k.position.set(x + v(1.6, tegak ? -.05 : .35), v(2.1, tegak ? 1.95 : 1.72), z + v(4.4, tegak ? 4.75 : 2.75)); k.lookAt(x + (tegak ? -.3 : .25), tegak ? .2 : .95, z - 4); kamera.sudut(layar); }
    else if (s === 'judul') { const t = seragam.waktu.value; k.position.set(-33.4 + Math.sin(t * .07) * 1.2, 3.1, 55 + Math.sin(t * .05) * 1.4); k.lookAt(-30.5 + Math.sin(t * .06) * 1.5, layar < 1 ? 7.5 : 5.2, 0); kamera.sudut(layar); }
    else if (s === 'buat') { const tegak = layar < 1, w = fokus === 'wajah', j = (w ? 1.02 : 3.5) * (tegak ? (w ? 1.25 : 1.35) : 1), g = tegak ? 0 : j * .36, y = (w ? 1.585 : .98) * tokoh.skala; game.j = dekati(game.j ?? j, j, 7, dt); game.y = dekati(game.y ?? y, y, 7, dt); k.position.set(pemain.x - g * (game.j / j), game.y + .12, pemain.z + game.j); k.lookAt(pemain.x - g * (game.j / j), game.y - (tegak ? game.j * .27 : 0), pemain.z); kamera.sudut(layar); pemain.arah = putarTokoh; }
    else if (hidup && s !== 'kelas') kamera.perbarui(dt, pemain, { ikut: ((masukan.sentuh && data.atur.kameraIkut) || kendara || petualangan.setir) && !naik && !pemain.duduk, layar, miring: petualangan.setir ? .3 : .2 });
    if (m || s === 'naik') {
      const w = namaWilayah(pemain.x, pemain.z); if (w !== wilayah) { wilayah = w; if (kini(w)) petualangan.kilas(w, '', '', 1500); } papan = ui.$('kiri').getBoundingClientRect(); ui.teks('jam', waktu.tulisan); ui.teks('hari', `${waktu.namaHari} ${waktu.bagian.toLowerCase()}`); ui.$('ponsel').classList.toggle('kabar', kehidupan.maju.poin > 0 || !kehidupan.maju.jurusan); ui.tenaga(pemain.tenaga, pemain.lelah); ui.dompet(kehidupan.dompet.uang, kehidupan.kebutuhan.kenyang); if (m && pemain.diBatas) ui.pesan('Wilayah ini dibuka di pembaruan berikutnya.');
      if ((detikPeta -= dt) < 0) { detikPeta = .1; tampilTugas(); ui.peta.kecil(ui.$('petaKecil'), pemain, { sasaran: petualangan.sasaran(), rute: petualangan.rute, orang: warga.isi.filter(o => !o.dalam && kenal[o.id]), tanda: petualangan.tanda || [] }); } if ((detikSimpan += dt) > 15) { detikSimpan = 0; catat(); }
      if (m && angkutan.mobil && Math.abs(pemain.x - angkutan.mobil.tuju) > 30) angkutan.lepas();
      const beres = pengantar.periksa({ kenal, wilayah, duduk: !!pemain.duduk, jejak: kehidupan.jejak, punyaCatatan: kehidupan.tas.punya('catatan') }); if (beres) { tampilTugas(); petualangan.exp(20, { diam: true }); bunyi('benar', { keras: .7 }); ui.pesan(pengantar.kini ? `Selesai: ${beres.judul}` : 'Kamu sudah bisa hidup mandiri di sini. Sekarang jelajahi sesukamu!', 4200); catat(); }
    }
    if (kehidupan && (m || s === 'naik' || s === 'perkara' || s === 'bicara')) petualangan.langkah(dt, s); const T = petualangan.setir; petualangan.tampilTuktuk.perbarui(k, grafis.mutu, seragam.waktu.value);
    if (hidup || s === 'lemari') tokoh.gerak.perbarui(dt, { laju: pemain.duduk || T || s === 'lemari' || s === 'perkara' ? 0 : pemain.laju, diTanah: pemain.diTanah, vy: pemain.vy, vyLalu: pemain.vyLalu, belok: pemain.belok, aksi: m && !kendara && !T ? petualangan.gaya : null, sikap: T ? 'setir' : kendara ? 'sepeda' : pemain.duduk ? 'duduk' : null, kayuh: kendara?.kayuh, kemudi: kendara ? kemudi(kendara) : 0, tenang: s === 'buat' });
    tokoh.akar.position.set(pemain.x, pemain.y, pemain.z); tokoh.akar.rotation.set(T ? T.angguk : 0, pemain.arah, T ? T.miring : kendara ? kendara.miring : 0); if (T) { tokoh.akar.position.x += Math.sin(T.arah) * .1; tokoh.akar.position.z += Math.cos(T.arah) * .1; tokoh.akar.position.y += .33; } tokoh.akar.visible = s !== 'judul' && !naik && !(m && kamera.nyata < .95); const lantai = padat.lantai(pemain.x, pemain.z, pemain.y, .1); bayang.position.set(pemain.x, lantai + .03, pemain.z); bayang.scale.setScalar(Math.max(.35, 1 - (pemain.y - lantai) * .16)); bayang.visible = tokoh.akar.visible && !kendara && !T; { const q = s === 'judul' || s === 'buat' ? null : kendara || kehidupan?.sepeda; tampilSepeda.perbarui(q, q ? (kendara ? kendara.y : padat.lantai(q.x, q.z, .4)) : 0, !!kendara); }
    k.updateMatrixWorld(); { const pr = layar < 1, r = ui.ukuran(); ui.$('lapis').hidden = !(m || s === 'bicara' || s === 'perkara'); ui.lapis.perbarui(dt, k, innerWidth, innerHeight, { atas: pr ? 13 * r : 4.5 * r, bawah: pr ? 19 * r : 9 * r, kiri: 1 * r, kanan: 1 * r, panel: s === 'perkara' && !pr ? ui.$('perkara').offsetWidth + 1.2 * r : 0, papanX: s === 'perkara' ? 0 : papan.right + 8, papanY: s === 'perkara' ? 0 : papan.bottom + 8 }); } suara.perbarui(dt, { setir: T, radio: petualangan.radio,  jam: waktu.jam, keadaan: s, kamera: k, pemain: s === 'judul' ? { x: -32, z: 50 } : pemain, mobil: lalu.mobil, kendara }); tampilWarga.perbarui(hidup ? dt : 0, k, grafis.mutu, s === 'buat' ? pemain : null); tampilLalu.perbarui(k, grafis.mutu); dunia.perbarui(hidup ? dt : 0, waktu.jam, s === 'judul' ? { x: -32, z: 30 } : pemain, k, grafis.mutu);
  };
  game.gambar = () => grafis.gambar(kamera.kamera);

  addEventListener('resize', () => { grafis.ukur(); ui.rem = null; }); grafis.saatBerat = () => { const t = { tinggi: 'sedang', sedang: 'rendah' }[mutu]; if (t && !data.atur.mutu) aturMutu(t); };
  // Kartu grafis bisa menghentikan gambar (kehabisan memori, laptop baru bangun, HP lama di latar). Permainan disimpan, mutu diturunkan, lalu dibuka lagi sendiri
  const ingat = v => { try { if (v !== undefined) sessionStorage.setItem('cairo-hilang', v); return +sessionStorage.getItem('cairo-hilang') || 0; } catch { return 9; } }; setTimeout(() => { if (ingat()) ingat(0); }, 90000);
  grafis.saatHilang = () => { if (kehidupan && !['judul', 'buat'].includes(game.keadaan)) catat(); const n = ingat(); if (n >= 2) return ui.gagal('Gambar terputus', 'Perangkat menghentikan tampilan 3D. Tutup tab lain yang berat, lalu muat ulang halaman ini. Permainanmu sudah disimpan.', `Kartu grafis: ${grafis.kartu.slice(0, 80)}`); ingat(n + 1); if (!document.hidden && mutu !== 'rendah') { data.atur.mutu = mutu === 'tinggi' ? 'sedang' : 'rendah'; simpan(data); } ui.gagal('Sebentar…', 'Gambar sempat terputus. Permainanmu sudah disimpan dan dibuka lagi dengan gambar yang lebih ringan.'); const ulang = () => setTimeout(() => location.reload(), 1600); if (document.hidden) document.addEventListener('visibilitychange', ulang, { once: true }); else ulang(); };
  pakai(data.rupa); aturMutu(mutu); terapkan(); keJudul(); game.langkah(.016); game.gambar(); ui.$('muat').hidden = true; window.cairoSiap = true; if (!window.cairoGagal) try { sessionStorage.removeItem('cairo-ulang'); } catch { /* penyimpanan diblokir */ } if (new URLSearchParams(location.search).has('uji')) window.game = game;
  let lama = performance.now(); grafis.r.setAnimationLoop(w => { const dt = Math.max(0, (w - lama) / 1000); lama = w; if (game.manual) return; game.langkah(Math.min(dt, .1)); grafis.pantau(dt); game.gambar(); }); // mutu diganti sebelum menggambar, supaya layar tidak berkedip gelap
}

mulai().catch(e => { console.error(e); window.cairoSiap = true; ui.gagal(...sebabGagal(e)); });
