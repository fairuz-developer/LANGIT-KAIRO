// Titik mulai: menyiapkan semua bagian lalu menjalankan putaran permainan.
import * as T from 'three';
import { Grafis, tebakMutu } from './inti/grafis.js';
import { Masukan } from './inti/masukan.js';
import { seragam } from './inti/bahan.js';
import { bedaSudut, dekati } from './inti/mat.js';
import { buatDunia } from './dunia/dunia.js';
import { MULAI, TEMPAT, namaWilayah } from './dunia/peta.js';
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
import { Interaksi } from './interaksi/interaksi.js';
import { mulaiBicara } from './dialog/dialog.js';
import { SAPAAN } from './dialog/percakapan.js';
import { Pengantar } from './quest/pengantar.js';
import { Kehidupan } from './hidup/kehidupan.js';
import { tulisLE } from './ekonomi/dompet.js';
import { beli, pakai as pakaiBarang, tokoBuka } from './toko/toko.js';
import { predikat } from './kuliah/akademik.js';
import { UI } from './ui/ui.js';
import { muat, rapikan, simpan } from './save/simpan.js';

const kanvas = document.getElementById('layar'), ui = new UI(document.getElementById('ui'));
let data = muat();

async function mulai() {
  ui.terapkan(data.atur); await Promise.allSettled(['700 20px Cairo', '400 20px Lalezar'].flatMap(f => [document.fonts.load(f, 'A'), document.fonts.load(f, 'ع')])); // huruf papan toko
  const grafis = new Grafis(kanvas), adegan = grafis.adegan, dunia = buatDunia(adegan), { langit, padat, bangku } = dunia;
  const waktu = new Waktu(), pemain = new Pemain(padat), kamera = new Kamera(padat), masukan = new Masukan(kanvas, ui.$('sentuh')), jalur = new Jalur(padat), warga = new KumpulanWarga(jalur, padat), tampilWarga = new TampilWarga(adegan, warga, padat), lalu = new LaluLintas(), tampilLalu = new TampilKendaraan(adegan, lalu.mobil), interaksi = new Interaksi(warga, bangku);
  const game = { grafis, dunia, waktu, pemain, kamera, masukan, warga, lalu, interaksi, ui, keadaan: 'judul', manual: false, get data() { return data; }, get kehidupan() { return kehidupan; } }; ui.aturPeta(dunia.gedung);
  let tokoh = null, mutu = data.atur.mutu || tebakMutu(), pengantar = new Pengantar(), kenal = {}, lawan = null, baruBicara = false, fokus = 'badan', putarTokoh = 0, detikSimpan = 0, detikPeta = 0, detikHidup = 0, jamLalu = 0, ingatKuliah = 0, wilayah = '', kehidupan = null;

  // bayangan bulat di bawah kaki, selalu ada supaya tempat mendarat jelas
  const bayang = new T.Mesh(new T.CircleGeometry(.34, 20).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: 0x1c2430, transparent: true, opacity: .17, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); adegan.add(bayang);

  const pakai = rupa => { if (tokoh) { adegan.remove(tokoh.akar); tokoh.buang(); } tokoh = buatTubuh(rupa); tokoh.gerak = new GerakTubuh(tokoh); adegan.add(tokoh.akar); game.tokoh = tokoh; };
  const terapkan = () => { ui.terapkan(data.atur); seragam.tebal.value = data.atur.garis; };
  const aturMutu = n => { mutu = n; grafis.atur(n, langit); }; game.aturMutu = aturMutu;
  const catat = () => { if (data.main) Object.assign(data.main, { hari: waktu.hari, jam: waktu.jam, x: pemain.x, z: pemain.z, arah: pemain.arah, kenal, tugas: [...pengantar.selesai], ...kehidupan?.data() }); return simpan(data); }; game.catat = catat;

  // ---------- perpindahan layar ----------
  const keJudul = () => { if (!['judul', 'buat'].includes(game.keadaan) && kehidupan) catat(); game.keadaan = 'judul'; masukan.hidup(false); pemain.duduk = null; waktu.jalan = false; waktu.jam = 16.3; warga.tempatkan(16.3); pemain.taruh(-20, 150); ui.layarJudul(data, { lanjut: () => main(false), baru: buat, atur: () => ui.menu(data, mutu, { ubah, dariJudul: true, lanjut: () => {} }) }); };
  const buat = () => { game.keadaan = 'buat'; pemain.taruh(-44.4, 61.2); pemain.arah = 0; putarTokoh = 0; waktu.jam = 9; warga.tempatkan(9); ui.layarBuat({ rupa: data.rupa, nama: data.nama, latar: data.latar }, { ubah: pakai, fokus: f => { fokus = f; }, batal: keJudul, selesai: diri => { data = rapikan({ ...data, ...diri, main: { hari: 1, jam: 8 } }); main(true); } }); };
  const main = baru => {
    const m = data.main; pakai(data.rupa); kenal = m.kenal; pengantar = new Pengantar(m.tugas); waktu.hari = m.hari; waktu.jam = m.jam; waktu.jalan = true; kehidupan = new Kehidupan(m, data.latar); kehidupan.waktu = waktu; jamLalu = waktu.total; ingatKuliah = 0; warga.tempatkan(m.jam); if (m.x === null || m.z === null) { pemain.taruh(MULAI.x, MULAI.z); pemain.arah = MULAI.arah; } else { const p = { x: m.x, z: m.z }; padat.dorong(p, .34, .5, 1.7); pemain.taruh(p.x, p.z); pemain.arah = m.arah; }
    kamera.belakang(pemain); game.keadaan = 'main'; tampilTugas(); ui.mainkan(masukan.sentuh); masukan.hidup(true); kanvas.focus(); masukan.kunci(); catat(); if (baru) ui.pesan(`Selamat datang di Kairo, ${data.nama}.`, 4200);
  };
  const kembaliMain = () => { game.keadaan = 'main'; ui.sembunyikan(false); masukan.hidup(true); kanvas.focus(); masukan.kunci(); };
  const berhenti = k => { game.keadaan = k; masukan.hidup(false); ui.ajakan(null); };
  const ubah = (k, v) => { data.atur[k] = v; simpan(data); if (k === 'mutu') aturMutu(v); else terapkan(); };
  // Melompati waktu: rasa kenyang ikut turun, dan kuliah yang terlewat dicatat
  const lompatKe = j => { waktu.lompat(j); const lapar = kehidupan.kebutuhan.tunggu(waktu.total - jamLalu); jamLalu = waktu.total; warga.tempatkan(waktu.jam); berkala(); if (lapar) ui.pesan(lapar); };
  const jeda = tab => { if (game.keadaan !== 'main') return; berhenti('jeda'); catat(); ui.menu(data, mutu, { lanjut: kembaliMain, ubah, keJudul, hidup: kehidupan, tab: tab || ui.tabTerakhir, pakai: id => pakaiBarang(id, kehidupan), waktu: j => { lompatKe(j); ui.pesan(`${waktu.namaHari}, pukul ${waktu.tulisan}`); } }); };
  const bukaPeta = () => { if (game.keadaan !== 'main') return; berhenti('peta'); ui.bukaPeta(pemain, sasaran(), kembaliMain); };
  // Penunjuk di peta: tugas yang sedang berjalan, atau gedung kuliah kalau hari ini ada kelas
  const sasaran = () => { const t = pengantar.sasaran(warga); if (t) return t; const b = kehidupan.akademik.berikut(waktu.hari, waktu.jam); return b?.hari === waktu.hari ? TEMPAT.kelas : null; };
  const tampilTugas = () => { const t = pengantar.kini; if (t) return ui.tugas(t, ...pengantar.hitung(t.bab)); const a = kehidupan.akademik, b = a.berikut(waktu.hari, waktu.jam); ui.tugas(b && { bab: 'Kuliah berikutnya', judul: b.nama, petunjuk: `${b.judul}, ${a.tulisHari(b, waktu.hari)} pukul 10.00.` }); };
  // Hal-hal yang cukup diperiksa dua kali per detik
  const berkala = () => {
    const { dompet, akademik } = kehidupan, kirim = dompet.periksaKiriman(waktu.hari, waktu.jam); if (kirim) ui.pesan(`${kirim.dari} masuk: ${tulisLE(kirim.jumlah)}`, 5000);
    const lewat = akademik.periksaAbsen(waktu.hari, waktu.jam); if (lewat.length) ui.pesan(lewat.length === 1 ? `Kamu melewatkan kuliah ${lewat[0].nama}.` : `Kamu melewatkan ${lewat.length} pertemuan kuliah.`, 5000);
    for (const n of akademik.tutupSemester(waktu.hari)) ui.pesan(n.lulus ? `${n.nama} lulus dengan nilai ${n.nilai}, ${predikat(n.nilai)}!` : `Nilai ${n.nama}: ${n.nilai}. Belum lulus, kuliahnya diulang mulai Sabtu.`, 7000);
    const b = akademik.berikut(waktu.hari, waktu.jam); if (b?.hari === waktu.hari && waktu.jam >= 9 && waktu.jam < 10.9 && ingatKuliah !== waktu.hari) { ingatKuliah = waktu.hari; ui.pesan(`${b.jenis === 'materi' ? 'Kuliah' : b.judul} ${b.nama} pukul 10.00 di Gedung Kuliah.`, 6000); } tampilTugas();
  };
  Object.assign(game, { keJudul, buat, main, jeda, bukaPeta });

  // ---------- interaksi ----------
  const berdiri = () => { const d = pemain.duduk; if (!d) return; pemain.duduk = null; waktu.cepat = 1; pemain.taruh(d.x + Math.sin(d.putar) * .8, d.z + Math.cos(d.putar) * .8); };
  const lakukan = a => {
    if (a.jenis === 'bangku') { pemain.duduk = { x: a.x, z: a.z, putar: a.putar }; waktu.cepat = 14; return; } if (a.jenis === 'papan') { if (a.papan.jejak) kehidupan.jejak.add(a.papan.jejak); berhenti('baca'); ui.baca(a.papan, kembaliMain); return; } const o = a.orang;
    if (o.lalu) { const d = SAPAAN[o.rupa.jubah || o.rupa.baju === 1 && o.rupa.jk === 'P' ? 'jubah' : 'pelajar']; o.bicara = true; o.sikap = 'bicara'; setTimeout(() => { o.bicara = false; o.sikap = 'diam'; }, 3200); ui.pesan(`“${d[Math.floor(Math.random() * d.length)]}”`); return; }
    lawan = o; baruBicara = true; o.bicara = true; o.sikapLama = o.sikap; berhenti('bicara'); ui.sembunyikan(true); const jauh = Math.hypot(o.x - pemain.x, o.z - pemain.z); if (jauh < 1.15 && o.sikap !== 'duduk') { const p = { x: o.x + (pemain.x - o.x) / jauh * 1.15, z: o.z + (pemain.z - o.z) / jauh * 1.15 }; padat.dorong(p, .34, .5, 1.7); pemain.x = p.x; pemain.z = p.z; } pemain.vx = pemain.vz = 0;
    const usai = () => { ui.selesaiBicara(); o.bicara = false; o.sikap = o.sikapLama; lawan = null; kamera.siap = false; }, tutup = () => { usai(); kembaliMain(); catat(); };
    mulaiBicara(ui, o, { nama: data.nama, latar: data.latar, bagian: waktu.bagian, hari: waktu.hari, tambahan: tawaran(o, usai) }, kenal, tutup);
  }; game.lakukan = lakukan;
  // Pilihan tambahan saat berbicara: belanja kalau tokonya buka, dan bantuan Bu Laras kalau uang benar-benar habis
  const tawaran = (o, usai) => {
    const t = tokoBuka(o), { dompet, kebutuhan } = kehidupan, pilihan = []; if (!t) return pilihan; pilihan.push([t.ajakan, () => { usai(); bukaToko(t, o); }]);
    if (o.id === 'laras' && dompet.uang < 30 && kebutuhan.kenyang < 40 && kehidupan.traktir !== waktu.hari) pilihan.push(['Uang saya habis, Bu…', () => { kehidupan.traktir = waktu.hari; kebutuhan.makan(45); kehidupan.jejak.add('makan'); ui.bicara({ nama: o.nama, peran: o.peran, isi: 'Sudah, duduk dulu. Makan yang ada, tidak usah dipikirkan bayarnya. Besok Ibu masakkan lagi kalau perlu.', lanjut: () => { usai(); kembaliMain(); catat(); } }); }]); return pilihan;
  };
  const bukaToko = (t, o) => { const sapa = { laras: 'Mau makan apa hari ini?', karim: 'Porsi kecil atau besar?', samir: 'Silakan pilih.', nadia: 'Buku kuliah ada di rak depan.', zaid: 'Semua baru datang tadi pagi!' }[o.id]; berhenti('toko'); ui.sembunyikan(true); ui.toko({ ...t, sapaan: sapa }, kehidupan, id => { const h = beli(id, { ...kehidupan, hari: waktu.hari, toko: t.nama }); if (h.makan) kehidupan.jejak.add('makan'); return h; }, () => { kembaliMain(); catat(); }); };

  // ---------- tombol ----------
  masukan.saatJeda = () => jeda(); ui.$('jeda').onclick = () => jeda(); ui.$('dompet').onclick = () => jeda('uang'); ui.$('bukaPeta').onclick = bukaPeta;
  addEventListener('keydown', e => { if (game.keadaan === 'bicara') { if (ui.tombolBicara(e.code)) e.preventDefault(); return; } if (ui.panelTerbuka) { if (e.code === 'Escape' || (e.code === 'KeyM' && game.keadaan === 'peta') || (e.code === 'KeyE' && game.keadaan === 'baca')) { e.preventDefault(); ui.tutupPanel(); } return; } if (e.code === 'Escape' && game.keadaan === 'main') jeda(); });
  masukan.saatGanti = s => { if (game.keadaan === 'main') ui.aturSentuh(s); };
  masukan.gambarStik = s => { const e = ui.$('stik'); e.hidden = s.id === null; e.style.left = s.x + 'px'; e.style.top = s.y + 'px'; e.firstChild.style.transform = `translate(${s.ax * 44}px, ${s.ay * 44}px)`; };
  const tekan = (id, turun, naik) => { const b = ui.$(id); b.addEventListener('touchstart', e => { e.preventDefault(); e.stopPropagation(); turun(); }, { passive: false }); b.addEventListener('touchend', e => { e.preventDefault(); naik?.(); }); b.addEventListener('touchcancel', () => naik?.()); };
  tekan('tLompat', () => { masukan.baru.add('lompat'); masukan.tahan.add('lompat'); }, () => masukan.tahan.delete('lompat')); tekan('tAksi', () => masukan.baru.add('aksi')); tekan('tLari', () => { masukan.lariSentuh = !masukan.lariSentuh; ui.$('tLari').classList.toggle('nyala', masukan.lariSentuh); ui.$('tLari').setAttribute('aria-pressed', masukan.lariSentuh); });
  let geser = null; kanvas.addEventListener('pointerdown', e => { if (game.keadaan === 'buat') geser = e.clientX; }); addEventListener('pointermove', e => { if (geser !== null) { putarTokoh += (e.clientX - geser) * .012; geser = e.clientX; } }); addEventListener('pointerup', () => { geser = null; }); addEventListener('pointercancel', () => { geser = null; });
  document.addEventListener('visibilitychange', () => { if (document.hidden && data.main && game.keadaan !== 'judul' && game.keadaan !== 'buat') catat(); });

  // ---------- satu langkah permainan ----------
  const gerakPemain = dt => {
    const p = .0024 * data.atur.peka; if (masukan.geserX || masukan.geserY) kamera.putar(masukan.geserX * p, masukan.geserY * p * (data.atur.balikY ? -1 : 1)); if (masukan.cubit !== 1) kamera.zoom(masukan.cubit); if (masukan.baru.has('belakang')) kamera.yaw += bedaSudut(kamera.yaw, pemain.arah + Math.PI);
    const niat = game.niat?.() || masukan.niat(kamera.yaw), aksi = masukan.baru.has('aksi') || game.aksi, peta = masukan.baru.has('peta'), tas = masukan.baru.has('tas'); game.aksi = false; masukan.selesai();
    if (pemain.duduk) { const d = pemain.duduk; pemain.x = dekati(pemain.x, d.x + Math.sin(d.putar) * .06, 9, dt); pemain.z = dekati(pemain.z, d.z + Math.cos(d.putar) * .06, 9, dt); pemain.arah += bedaSudut(pemain.arah, d.putar) * (1 - Math.exp(-9 * dt)); pemain.vx = pemain.vz = 0; ui.ajakan({ tombol: 'Berdiri', label: 'berdiri' }); if (aksi || Math.hypot(niat.x, niat.z) > .3 || niat.lompat) berdiri(); }
    else {
      pemain.perbarui(dt, niat); const q = { x: pemain.x, z: pemain.z }; if (pemain.y < 1.3) lalu.dorong(q, .34); warga.dorong(q, .3); if (q.x !== pemain.x || q.z !== pemain.z) { padat.dorong(q, .34, pemain.y + .38, pemain.y + 1.7); pemain.x = q.x; pemain.z = q.z; }
      const a = interaksi.perbarui(pemain, kenal); ui.ajakan(a); if (aksi && a) lakukan(a);
    } if (peta) bukaPeta(); else if (tas) jeda('tas');
  };
  game.langkah = dt => {
    if (!(dt > 0)) return; // dua gambar pada waktu yang sama: tidak ada yang perlu dihitung
    const s = game.keadaan, m = s === 'main', hidup = !['jeda', 'peta', 'baca', 'toko'].includes(s), k = kamera.kamera, layar = grafis.layar;
    if (m) gerakPemain(dt); if (m && game.keadaan !== 'main') { /* baru saja membuka percakapan atau panel */ }
    if (hidup) { waktu.perbarui(s === 'bicara' ? dt * .25 : dt); warga.perbarui(dt, waktu.jam, pemain); lalu.perbarui(dt, s === 'main' || s === 'bicara' ? [pemain, ...warga.isi.filter(o => !o.dalam && Math.abs(o.z) < 12)] : warga.isi.filter(o => !o.dalam && Math.abs(o.z) < 12)); }
    if (m) { // rasa kenyang turun mengikuti jam permainan
      const lapar = kehidupan.kebutuhan[pemain.duduk ? 'tunggu' : 'jalan'](waktu.total - jamLalu); if (lapar) ui.pesan(lapar); pemain.batasTenaga = kehidupan.kebutuhan.batasTenaga; if ((detikHidup += dt) > .5) { detikHidup = 0; berkala(); } } if (kehidupan) jamLalu = waktu.total;
    if (s === 'bicara' && lawan) { pemain.arah += bedaSudut(pemain.arah, Math.atan2(lawan.x - pemain.x, lawan.z - pemain.z)) * (1 - Math.exp(-9 * dt)); if (lawan.sikapLama !== 'duduk') lawan.sikap = 'bicara'; kamera.bicara(dt, pemain, lawan, layar, baruBicara); baruBicara = false; }
    else if (s === 'judul') { const t = seragam.waktu.value; k.position.set(-33.4 + Math.sin(t * .07) * 1.2, 3.1, 55 + Math.sin(t * .05) * 1.4); k.lookAt(-30.5 + Math.sin(t * .06) * 1.5, layar < 1 ? 7.5 : 5.2, 0); kamera.sudut(layar); }
    else if (s === 'buat') { const tegak = layar < 1, w = fokus === 'wajah', j = (w ? 1.02 : 3.5) * (tegak ? (w ? 1.25 : 1.35) : 1), g = tegak ? 0 : j * .36, y = (w ? 1.585 : .98) * tokoh.skala; game.j = dekati(game.j ?? j, j, 7, dt); game.y = dekati(game.y ?? y, y, 7, dt); k.position.set(pemain.x - g * (game.j / j), game.y + .12, pemain.z + game.j); k.lookAt(pemain.x - g * (game.j / j), game.y - (tegak ? game.j * .27 : 0), pemain.z); kamera.sudut(layar); pemain.arah = putarTokoh; }
    else if (hidup) kamera.perbarui(dt, pemain, { ikut: masukan.sentuh && data.atur.kameraIkut && !pemain.duduk, layar });
    if (m) {
      const w = namaWilayah(pemain.x, pemain.z); if (w !== wilayah) { wilayah = w; ui.teks('wilayah', w); } ui.teks('jam', waktu.tulisan); ui.teks('hari', `${waktu.namaHari}, hari ke-${waktu.hari} · ${waktu.bagian}`); ui.tenaga(pemain.tenaga, pemain.lelah); ui.dompet(kehidupan.dompet.uang, kehidupan.kebutuhan.kenyang); if (pemain.diBatas) ui.pesan('Wilayah ini dibuka di pembaruan berikutnya.');
      if ((detikPeta -= dt) < 0) { detikPeta = .1; ui.peta.kecil(ui.$('petaKecil'), pemain, sasaran(), warga.isi.filter(o => !o.dalam && kenal[o.id])); } if ((detikSimpan += dt) > 15) { detikSimpan = 0; catat(); }
      const beres = pengantar.periksa({ kenal, wilayah, duduk: !!pemain.duduk, jejak: kehidupan.jejak, punyaCatatan: kehidupan.tas.punya('catatan') }); if (beres) { tampilTugas(); ui.pesan(pengantar.kini ? `Selesai: ${beres.judul}` : 'Kamu sudah bisa hidup mandiri di sini. Sekarang jelajahi sesukamu!', 4200); catat(); }
    }
    if (hidup) tokoh.gerak.perbarui(dt, { laju: pemain.duduk ? 0 : pemain.laju, diTanah: pemain.diTanah, vy: pemain.vy, vyLalu: pemain.vyLalu, belok: pemain.belok, sikap: pemain.duduk ? 'duduk' : null, tenang: s === 'buat' });
    tokoh.akar.position.set(pemain.x, pemain.y, pemain.z); tokoh.akar.rotation.y = pemain.arah; tokoh.akar.visible = s !== 'judul' && !(m && kamera.nyata < .95); const lantai = padat.lantai(pemain.x, pemain.z, pemain.y, .1); bayang.position.set(pemain.x, lantai + .03, pemain.z); bayang.scale.setScalar(Math.max(.35, 1 - (pemain.y - lantai) * .16)); bayang.visible = tokoh.akar.visible;
    k.updateMatrixWorld(); tampilWarga.perbarui(hidup ? dt : 0, k, grafis.mutu, s === 'buat' ? pemain : null); tampilLalu.perbarui(k, grafis.mutu); dunia.perbarui(hidup ? dt : 0, waktu.jam, s === 'judul' ? { x: -32, z: 30 } : pemain, k, grafis.mutu);
  };
  game.gambar = () => grafis.r.render(adegan, kamera.kamera);

  addEventListener('resize', () => grafis.ukur()); grafis.saatHilang = () => ui.gagal('Gambar terputus', 'Perangkat menghentikan tampilan 3D. Muat ulang halaman ini untuk melanjutkan.');
  pakai(data.rupa); aturMutu(mutu); terapkan(); keJudul(); game.langkah(.016); game.gambar(); ui.$('muat').hidden = true; if (new URLSearchParams(location.search).has('uji')) window.game = game;
  let lama = performance.now(); grafis.r.setAnimationLoop(w => { const dt = Math.max(0, (w - lama) / 1000); lama = w; if (game.manual) return; game.langkah(Math.min(dt, .1)); game.gambar(); grafis.pantau(dt); });
}

mulai().catch(e => { console.error(e); ui.gagal('Game belum bisa dibuka', 'Browser ini perlu WebGL 2. Coba perbarui browser, atau buka dengan Chrome, Edge, Firefox, atau Safari terbaru.'); });
