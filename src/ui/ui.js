// Semua tampilan di atas dunia 3D: judul, info saat bermain, percakapan, peta, dan menu.
import './gaya.css';
import { LATAR } from '../player/rupa.js';
import { WARGA } from '../npc/daftar.js';
import { buatTokoh } from './buatTokoh.js';
import { Peta } from './peta.js';
import { aman, halamanKuliah, halamanTas, halamanUang } from './halaman.js';
import { tulisLE } from '../ekonomi/dompet.js';
import { BARANG } from '../toko/barang.js';

const IKON = {
  jeda: '<path d="M8.5 5v14M15.5 5v14"/>', lompat: '<path d="M12 19V6M6 11.5L12 5.5l6 6"/>', lari: '<path d="M5 6l6 6-6 6M12.500 6l6 6-6 6"/>', cek: '<path d="M5 12.500l4.500 4.500L19 7"/>', tutup: '<path d="M6 6l12 12M18 6L6 18"/>', tenaga: '<path d="M13 3L6 13.500h5L10.500 21 18 10h-5.500z"/>',
  uang: '<rect x="3" y="6.500" width="18" height="11" rx="2"/><circle cx="12" cy="12" r="2.300"/>', makan: '<path d="M4 11.500h16a8 8 0 0 1-16 0zM9 8c0-1.500 1.500-1.500 1.500-3M13.500 8c0-1.500 1.500-1.500 1.500-3"/>', bel: '<path d="M6 17V11a6 6 0 0 1 12 0v6M4 17h16M10.500 20h3"/>', turun: '<path d="M5 6h9v12H5zM11 12h9M16.500 8.500L20 12l-3.500 3.500"/>',
};
export const ikon = n => `<svg viewBox="0 0 24 24" aria-hidden="true">${IKON[n]}</svg>`;

export class UI {
  constructor(akar) {
    akar.innerHTML = `
      <div id="hud" hidden>
        <section id="tugas" aria-live="polite"></section>
        <div id="pojok"><button id="jeda" class="bulat" aria-label="Jeda dan pengaturan">${ikon('jeda')}</button><button id="bukaPeta" aria-label="Buka peta"><canvas id="petaKecil" width="264" height="264"></canvas></button><p id="tempat"><b id="jam"></b><span id="hari"></span><span id="wilayah"></span></p><button id="dompet" aria-label="Buka tas dan uang"><span>${ikon('uang')}<b id="uang"></b></span><span id="kenyang" role="meter" aria-label="Rasa kenyang" aria-valuemin="0" aria-valuemax="100">${ikon('makan')}<i><u></u></i></span></button></div>
        <p id="ajakan" hidden><kbd>E</kbd><span></span></p>
        <div id="tenaga" role="meter" aria-label="Tenaga lari" aria-valuemin="0" aria-valuemax="100"><i>${ikon('tenaga')}</i><div><u></u></div></div>
      </div>
      <div id="sentuh" hidden><div id="stik" hidden><i></i></div><button id="tAksi" class="lonjong" hidden></button><button id="tLari" class="bulat" aria-pressed="false">${ikon('lari')}<span>Lari</span></button><button id="tLompat" class="bulat besar">${ikon('lompat')}<span>Lompat</span></button></div>
      <div id="pesan" role="status" aria-live="polite"></div>
      <section id="bicara" hidden aria-live="polite"></section>
      <main id="judul" hidden></main><div id="buat" hidden></div><div id="panel" hidden></div>
      <div id="gelap" hidden><p></p></div>
      <div id="muat"><b>Cairo Life</b><span>Menyiapkan kota…</span></div>`;
    this.$ = id => akar.querySelector('#' + id); this.akar = akar; this.tulisan = {}; this.sentuh = false;
  }
  aturPeta(gedung) { this.peta = new Peta(gedung); }
  teks(id, isi) { if (this.tulisan[id] !== isi) { this.tulisan[id] = isi; this.$(id).textContent = isi; } }
  terapkan(atur) { const g = document.documentElement; g.style.setProperty('--teks', atur.teks); g.classList.toggle('kontras', atur.kontras); }

  // ---------- layar judul dan pembuat tokoh ----------
  layarJudul(data, { lanjut, baru, atur }) {
    const e = this.$('judul'); for (const n of ['hud', 'sentuh', 'buat']) this.$(n).hidden = true; e.hidden = false;
    e.innerHTML = `<div><h1>Cairo Life</h1><p>A Thousand Stories in a Foreign Land</p></div><div class="tombol">${data.main ? `<button class="utama" id="jLanjut">Lanjutkan<small>${aman(data.nama)}, hari ke-${data.main.hari}</small></button>` : ''}<button class="${data.main ? 'kedua' : 'utama'}" id="jBaru">Mulai baru</button><button class="kedua" id="jAtur">Pengaturan</button></div>`;
    this.$('jBaru').onclick = () => { if (data.main && !this.$('jBaru').dataset.yakin) { this.$('jBaru').dataset.yakin = 1; this.$('jBaru').innerHTML = 'Ya, mulai baru<small>Simpanan lama akan diganti</small>'; return; } e.hidden = true; baru(); }; if (data.main) this.$('jLanjut').onclick = () => { e.hidden = true; lanjut(); }; this.$('jAtur').onclick = atur; (this.$('jLanjut') || this.$('jBaru')).focus({ focusVisible: false });
  }
  layarBuat(data, aksi) { const e = this.$('buat'); e.hidden = false; const tutup = f => v => { e.hidden = true; e.innerHTML = ''; f(v); }; buatTokoh(e, data, { ...aksi, selesai: tutup(aksi.selesai), batal: tutup(aksi.batal) }); }

  // ---------- saat bermain ----------
  mainkan(sentuh) { this.$('hud').hidden = false; this.aturSentuh(sentuh); }
  aturSentuh(ya) { this.sentuh = ya; this.$('sentuh').hidden = !ya || this.$('hud').hidden; this.tulisan.ajakan = null; }
  sembunyikan(ya) { this.$('hud').hidden = ya; this.$('sentuh').hidden = ya || !this.sentuh; }
  tugas(t, n, semua) { const k = t ? [t.judul, t.petunjuk, n].join() : ''; if (this.tulisan.tugas === k) return; this.tulisan.tugas = k; const e = this.$('tugas'); e.hidden = !t; if (t) e.innerHTML = `<h2>${aman(t.bab)} ${semua ? `<span>${n}/${semua}</span>` : ''}</h2><p><b>${aman(t.judul)}</b>${aman(t.petunjuk)}</p>`; }
  ajakan(a) { // muncul hanya kalau ada yang bisa dilakukan
    const k = a ? a.tombol + a.label : ''; if (this.tulisan.ajakan === k) return; this.tulisan.ajakan = k; const e = this.$('ajakan'), b = this.$('tAksi'); e.hidden = !a || this.sentuh; b.hidden = !a || !this.sentuh; if (a) { e.lastElementChild.textContent = `Tekan E untuk ${a.label}`; b.textContent = a.tombol; }
  }
  tenaga(nilai, lelah) { const e = this.$('tenaga'), v = Math.round(nilai); if (this.tulisan.t === v + lelah) return; this.tulisan.t = v + lelah; e.classList.toggle('ada', v < 100); e.classList.toggle('lelah', lelah); e.setAttribute('aria-valuenow', v); e.querySelector('u').style.transform = `scaleX(${v / 100})`; }
  dompet(uang, kenyang) { this.teks('uang', tulisLE(uang)); const v = Math.round(kenyang); if (this.tulisan.k === v) return; this.tulisan.k = v; const e = this.$('kenyang'); e.setAttribute('aria-valuenow', v); e.classList.toggle('kurang', v < 20); e.querySelector('u').style.width = v + '%'; }
  pesan(isi, lama = 3400) { const w = this.$('pesan'); if ([...w.children].some(p => p.textContent === isi)) return; const p = document.createElement('p'); p.textContent = isi; while (w.children.length > 1) w.firstChild.remove(); w.append(p); setTimeout(() => p.classList.add('pergi'), lama); setTimeout(() => p.remove(), lama + 400); }

  bersihkanPesan() { this.$('pesan').innerHTML = ''; }
  tombolGerak(ya) { this.$('tLari').hidden = this.$('tLompat').hidden = !ya; }
  tombolLompat(bel) { if (this.tulisan.bel === bel) return; this.tulisan.bel = bel; this.$('tLompat').innerHTML = ikon(bel ? 'bel' : 'lompat') + `<span>${bel ? 'Bel' : 'Lompat'}</span>`; }

  // Layar menghitam sebentar untuk berpindah tempat. saatGelap() dijalankan ketika layar sudah hitam.
  async gelap(teks, saatGelap) { const e = this.$('gelap'), tidur = d => new Promise(r => setTimeout(r, d)); e.firstChild.textContent = teks; e.hidden = false; await tidur(30); e.classList.add('hitam'); await tidur(420); saatGelap(); await tidur(teks ? 800 : 160); e.classList.remove('hitam'); await tidur(380); e.hidden = true; }

  // ---------- percakapan ----------
  bicara({ nama, peran, isi, pilihan, lanjut, tulisanLanjut = 'Lanjut', coret = -1 }) { // satu kalimat, lalu tombol lanjut atau daftar pilihan (coret = nomor pilihan yang dicoret buku)
    const e = this.$('bicara'); e.hidden = false; e.innerHTML = `<header><b>${aman(nama)}</b><span>${aman(peran)}</span></header><p>${aman(isi)}</p>${pilihan ? `<ol>${pilihan.map(([t, , sudah], i) => `<li><button data-i="${i}" class="${sudah ? 'sudah' : ''}" ${i === coret ? 'disabled' : ''}><kbd>${i + 1}</kbd><span dir="auto">${aman(t)}</span></button></li>`).join('')}</ol>` : `<button class="utama" id="bLanjut">${tulisanLanjut}</button>`}`;
    this.pilihan = pilihan ? pilihan.map((q, i) => (i === coret ? () => {} : q[1])) : [lanjut]; e.querySelectorAll('[data-i]').forEach(b => (b.onclick = () => this.pilihan[+b.dataset.i]())); if (!pilihan) this.$('bLanjut').onclick = lanjut; e.querySelector('button:not(:disabled)').focus({ focusVisible: false });
  }
  // Menyusun kata: ketuk kata satu per satu, ketuk lagi untuk mengembalikannya
  susun({ nama, peran, isi, kata, jawab }) {
    const e = this.$('bicara'), urut = []; e.hidden = false;
    const tampil = fokus => {
      const tombol = (i, k) => `<button data-kata="${i}" class="${k}">${aman(kata[i])}</button>`; e.innerHTML = `<header><b>${aman(nama)}</b><span>${aman(peran)}</span></header><p>${aman(isi)}</p><div class="susunan" dir="rtl" lang="ar">${urut.map(i => tombol(i, 'terpilih')).join('') || '<span>…</span>'}</div><div class="kata" dir="rtl" lang="ar">${kata.map((_, i) => tombol(i, urut.includes(i) ? 'dipakai' : '')).join('')}</div><button class="utama" id="bLanjut" ${urut.length > 1 ? '' : 'disabled'}>Jawab</button>`;
      const ketuk = i => { const n = urut.indexOf(i); n < 0 ? urut.push(i) : urut.splice(n, 1); this.saatKetuk?.(); tampil(i); }; this.pilihan = kata.map((_, i) => () => ketuk(i)); e.querySelectorAll('[data-kata]').forEach(b => (b.onclick = () => ketuk(+b.dataset.kata))); this.$('bLanjut').onclick = () => jawab(urut.map(i => kata[i])); e.querySelector(`.kata [data-kata="${fokus}"]`).focus({ focusVisible: false });
    }; tampil(0);
  }
  tombolBicara(kode) { if (this.$('bicara').hidden) return false; const n = /^(?:Digit|Numpad)([1-9])$/.exec(kode); if (n) { this.pilihan[n[1] - 1]?.(); return true; } if (kode === 'KeyE' && this.pilihan.length === 1) { this.pilihan[0](); return true; } if (kode === 'ArrowDown' || kode === 'ArrowUp') { const b = [...this.$('bicara').querySelectorAll('button:not(:disabled)')], i = b.indexOf(document.activeElement); b[(i + (kode === 'ArrowDown' ? 1 : -1) + b.length) % b.length].focus(); return true; } return false; }
  selesaiBicara() { this.$('bicara').hidden = true; this.$('bicara').innerHTML = ''; }

  // ---------- panel: bacaan, peta, dan menu ----------
  #panel(judul, isi, tutup, kelas = '', tombol = 'Tutup') { const e = this.$('panel'); e.hidden = false; e.innerHTML = `<div class="kertas ${kelas}" role="dialog" aria-label="${aman(judul)}"><header><h2>${aman(judul)}</h2><button type="button" id="tutupPanel" class="utama">${tombol}</button></header><div class="isi">${isi}</div></div>`; this.saatTutup = tutup; this.$('tutupPanel').onclick = () => this.tutupPanel(); this.$('tutupPanel').focus({ focusVisible: false }); return e; }
  tutupPanel() { const e = this.$('panel'); if (e.hidden) return; e.hidden = true; e.innerHTML = ''; const f = this.saatTutup; this.saatTutup = null; f?.(); }
  get panelTerbuka() { return !this.$('panel').hidden; }
  baca(b, tutup) { this.#panel(b.judul, `${b.harga ? `<table>${b.harga.map(([n, h]) => `<tr><td>${n}</td><td>${h} LE</td></tr>`).join('')}</table>` : ''}${b.isi.map(p => `<p>${aman(p)}</p>`).join('')}`, tutup, 'kecil'); }
  // Toko: daftar barang dengan harga di tombolnya. beli(id) mengembalikan { ok, pesan }
  toko(t, k, beli, tutup) {
    const tampil = (kabar = t.sapaan, fokus) => {
      const e = this.$('panel').querySelector('.isi'), lama = e.scrollTop; e.innerHTML = `<p class="saldo"><b>${tulisLE(k.dompet.uang)}</b><span class="kabar" role="status">${aman(kabar)}</span></p><ul class="barang">${t.isi.map(id => { const b = BARANG[id], n = k.tas.jumlah(id), punya = b.satu && n > 0; return `<li><span><b>${b.nama}${n && !b.satu ? `<em>di tas ${n}</em>` : ''}</b><small>${b.ket}${b.kenyang ? `. Kenyang +${b.kenyang}` : ''}</small></span><button type="button" class="utama" data-beli="${id}" aria-label="Beli ${b.nama}, ${b.harga} LE" ${punya || !k.dompet.cukup(b.harga) ? 'disabled' : ''}>${punya ? 'Punya' : tulisLE(b.harga)}</button></li>`; }).join('')}</ul>`;
      e.scrollTop = lama; e.querySelectorAll('[data-beli]').forEach(b => (b.onclick = () => tampil(beli(b.dataset.beli).pesan, b.dataset.beli))); if (fokus) (e.querySelector(`[data-beli="${fokus}"]:not(:disabled)`) || this.$('tutupPanel')).focus({ focusVisible: false });
    }; this.#panel(t.nama, '', tutup, 'toko', 'Selesai'); tampil();
  }
  bukaPeta(p, sasaran, tutup) { const d = this.peta.daftar(); this.#panel('Peta Nasr City', `<div class="petaBesar"><canvas></canvas>${d.map(t => `<i style="left:${t.kiri}%;top:${t.atas}%">${t.no}</i>`).join('')}</div><ol class="legenda">${d.map(t => `<li>${aman(t.nama)}</li>`).join('')}</ol>`, tutup, 'lebar'); this.peta.besar(this.$('panel').querySelector('canvas'), p, sasaran); }

  menu(data, mutuNama, { lanjut, ubah, waktu, keJudul, dariJudul, hidup, pakai, tab = 'tas' }) {
    const a = data.atur, pilihan = (nama, isi, kini) => `<div class="pilih" role="radiogroup">${isi.map(([k, n]) => `<label><input type="radio" name="${nama}" value="${k}" ${String(k) === String(kini) ? 'checked' : ''}><span>${n}</span></label>`).join('')}</div>`, kenal = data.main?.kenal || {}, teman = WARGA.filter(w => kenal[w.id]), l = LATAR.find(q => q.id === data.latar);
    const e = this.#panel(dariJudul ? 'Pengaturan' : 'Jeda', `${dariJudul ? '' : `<nav class="tab">${[['tas', 'Tas'], ['uang', 'Uang'], ['kuliah', 'Kuliah'], ['kenalan', 'Kenalan'], ['atur', 'Pengaturan']].map(([k, n]) => `<button type="button" data-tab="${k}">${n}</button>`).join('')}</nav><div data-isi="tas"></div><div data-isi="uang">${halamanUang(hidup)}</div><div data-isi="kuliah">${halamanKuliah(hidup)}</div>`}
      <form data-isi="atur"><h3>Gambar</h3><div class="baris"><span>Mutu grafis<small>Turunkan kalau terasa berat</small></span>${pilihan('mutu', [['rendah', 'Rendah'], ['sedang', 'Sedang'], ['tinggi', 'Tinggi']], mutuNama)}</div>
      <div class="baris"><span>Garis tepi</span>${pilihan('garis', [[0, 'Tanpa'], [1, 'Tipis'], [1.6, 'Tebal']], a.garis)}</div>
      <h3>Suara</h3><label class="baris"><span>Bunyi dan langkah</span><input type="range" name="suara" min="0" max="1" step="0.05" value="${a.suara}"></label>
      <label class="baris"><span>Suasana kota<small>Lalu lintas, burung, dan orang ramai</small></span><input type="range" name="suasana" min="0" max="1" step="0.05" value="${a.suasana}"></label>
      <label class="baris"><span>Matikan semua suara</span><input type="checkbox" name="bisu" ${a.bisu ? 'checked' : ''}></label>
      <h3>Tampilan</h3><div class="baris"><span>Ukuran teks</span>${pilihan('teks', [[.9, 'Kecil'], [1, 'Biasa'], [1.2, 'Besar'], [1.4, 'Jumbo']], a.teks)}</div>
      <label class="baris"><span>Kontras tinggi<small>Teks putih di atas hitam pekat</small></span><input type="checkbox" name="kontras" ${a.kontras ? 'checked' : ''}></label>
      <h3>Kamera</h3><label class="baris"><span>Kepekaan</span><input type="range" name="peka" min="0.3" max="2.5" step="0.1" value="${a.peka}"></label>
      <label class="baris"><span>Balik arah atas-bawah</span><input type="checkbox" name="balikY" ${a.balikY ? 'checked' : ''}></label>
      <label class="baris"><span>Kamera ikut berputar<small>Di layar sentuh, kamera pelan-pelan kembali ke belakang tokoh</small></span><input type="checkbox" name="kameraIkut" ${a.kameraIkut ? 'checked' : ''}></label>
      <div class="kaki"><button type="button" id="layarPenuh">Layar penuh</button>${dariJudul ? '' : '<button type="button" id="keJudul">Simpan dan keluar ke judul</button>'}</div></form>
      ${dariJudul ? '' : `<div data-isi="kenalan"><p class="diri"><b>${aman(data.nama)}</b>${aman(l.nama)}. ${aman(l.isi)}</p>${teman.length ? teman.map(w => `<article><h3>${aman(w.nama)}<span>${w.umur} tahun</span></h3><p>${aman(w.peran)}. ${aman(w.latar)}</p><p>Sifat: ${aman(w.sifat)}.</p><p>${aman(w.tujuan)}</p><small>Bertemu ${kenal[w.id].kali} kali, terakhir hari ke-${kenal[w.id].hari}</small></article>`).join('') : '<p>Kamu belum berkenalan dengan siapa pun. Dekati seseorang dan ajak bicara.</p>'}</div>`}`, lanjut, '', dariJudul ? 'Selesai' : 'Lanjut main');
    const f = e.querySelector('form'); f.addEventListener('submit', v => v.preventDefault()); f.addEventListener('input', v => { const t = v.target, k = t.name; if (k) ubah(k, t.type === 'checkbox' ? t.checked : k === 'mutu' ? t.value : +t.value); });
    if (!dariJudul) {
      const buka = n => { this.tabTerakhir = n; e.querySelectorAll('[data-tab]').forEach(q => (q.dataset.tab === n ? q.setAttribute('aria-current', 'page') : q.removeAttribute('aria-current'))); e.querySelectorAll('[data-isi]').forEach(q => (q.hidden = q.dataset.isi !== n)); e.querySelector('.isi').scrollTop = 0; e.querySelector(`[data-tab="${n}"]`).scrollIntoView({ block: 'nearest', inline: 'nearest' }); };
      const isiTas = kabar => { const t = e.querySelector('[data-isi=tas]'); t.innerHTML = halamanTas(hidup); if (kabar) t.querySelector('.kabar').textContent = kabar; t.querySelectorAll('[data-pakai]').forEach(b => (b.onclick = () => { isiTas(pakai(b.dataset.pakai).pesan); (e.querySelector(`[data-pakai="${b.dataset.pakai}"]`) || this.$('tutupPanel')).focus({ focusVisible: false }); })); };
      isiTas(); e.querySelectorAll('[data-tab]').forEach(b => (b.onclick = () => buka(b.dataset.tab))); buka(tab);
    } e.querySelectorAll('[data-jam]').forEach(b => (b.onclick = () => { waktu(+b.dataset.jam); this.tutupPanel(); }));
    if (!dariJudul) this.$('keJudul').onclick = () => { this.saatTutup = null; this.tutupPanel(); keJudul(); }; this.$('layarPenuh').onclick = () => { const d = document; d.fullscreenElement ? d.exitFullscreen() : d.documentElement.requestFullscreen?.().catch(() => this.pesan('Browser ini tidak mengizinkan layar penuh.')); };
  }
  gagal(judul, isi) { const m = this.$('muat'); m.hidden = false; m.innerHTML = `<b>${aman(judul)}</b><span>${aman(isi)}</span>`; }
}
