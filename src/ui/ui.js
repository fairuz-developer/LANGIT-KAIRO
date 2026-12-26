// Semua tampilan di atas layar 3D: layar awal, info saat bermain, dan pengaturan.
import './gaya.css';
import { bersihkanNama } from '../save/simpan.js';

const aman = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const IKON = {
  jeda: '<path d="M8 5v14M16 5v14"/>', lompat: '<path d="M12 20V6M5 12l7-7 7 7"/>', lari: '<path d="M4 6l7 6-7 6M12 6l7 6-7 6"/>', cek: '<path d="M4 12l6 6L20 6"/>', tutup: '<path d="M6 6l12 12M18 6L6 18"/>', tenaga: '<path d="M13 2L5 14h6l-1 8 9-13h-6z"/>',
};
export const ikon = n => `<svg viewBox="0 0 24 24" aria-hidden="true">${IKON[n]}</svg>`;

export class UI {
  constructor(akar) {
    akar.innerHTML = `
      <div id="hud" hidden>
        <div id="tempat"><b id="wilayah"></b><span id="jam"></span></div>
        <section id="latihan" aria-label="Latihan gerak"></section>
        <button id="jeda" class="bulat" aria-label="Jeda dan pengaturan">${ikon('jeda')}</button>
        <div id="tenaga" role="meter" aria-label="Tenaga" aria-valuemin="0" aria-valuemax="100"><i>${ikon('tenaga')}</i><div><u></u></div></div>
        <p id="petunjuk"></p>
      </div>
      <div id="sentuh" hidden><div id="stik" hidden><i></i></div><button id="tLari" class="bulat">${ikon('lari')}<span>Lari</span></button><button id="tLompat" class="bulat besar">${ikon('lompat')}<span>Lompat</span></button></div>
      <div id="pesan" role="status" aria-live="polite"></div>
      <main id="awal" hidden></main>
      <div id="panel" hidden></div>
      <div id="muat"><b>Langit Kairo</b><span>Menuangkan tinta…</span></div>`;
    this.$ = id => akar.querySelector('#' + id); this.akar = akar; this.tulisan = {};
  }
  teks(id, isi) { if (this.tulisan[id] !== isi) { this.tulisan[id] = isi; this.$(id).textContent = isi; } }
  terapkan(atur) { const g = document.documentElement; g.style.setProperty('--teks', atur.teks); g.classList.toggle('kontras', atur.kontras); }

  // Layar awal: pilih tokoh dan ketik nama
  layarAwal(data, { pilih, mulai }) {
    const e = this.$('awal'); let jenis = data.jenis || 'ikhwan'; e.hidden = false; this.$('hud').hidden = this.$('sentuh').hidden = true;
    e.innerHTML = `<h1>Langit<br>Kairo</h1><form id="diri" autocomplete="off">
      <fieldset><legend>Pilih tokohmu</legend><div class="dua">${[['ikhwan', 'Ikhwan'], ['akhwat', 'Akhwat']].map(([k, n]) => `<label><input type="radio" name="jenis" value="${k}" ${k === jenis ? 'checked' : ''}><span>${n}</span></label>`).join('')}</div></fieldset>
      <label class="isian">Namamu<input id="nama" type="text" maxlength="14" value="${aman(data.nama || 'Fairuz')}" enterkeyhint="go" spellcheck="false"></label>
      <p id="salah" role="alert"></p><button class="utama">Masuk ke Kota Lama</button></form>`;
    const f = this.$('diri'), n = this.$('nama'); f.addEventListener('change', () => { jenis = f.elements.jenis.value; pilih(jenis); }); n.addEventListener('input', () => { this.$('salah').textContent = ''; });
    f.addEventListener('submit', ev => { ev.preventDefault(); const nama = bersihkanNama(n.value); if (!nama) { this.$('salah').textContent = 'Isi namamu dulu, minimal satu huruf.'; n.focus(); return; } n.blur(); e.hidden = true; mulai({ nama, jenis }); });
  }

  mainkan(sentuh) { this.$('hud').hidden = false; this.$('sentuh').hidden = !sentuh; }
  aturLatihan(latihan, sentuh) {
    const e = this.$('latihan'), d = latihan.daftar(sentuh), n = latihan.selesai.size; if (n === d.length) { e.hidden = true; return; } e.hidden = false; const kini = d.find(([k]) => !latihan.selesai.has(k))[0];
    e.innerHTML = `<h2>Latihan gerak <span>${n}/${d.length}</span></h2><ul>${d.map(([k, a, b]) => `<li class="${latihan.selesai.has(k) ? 'beres' : k === kini ? 'kini' : ''}"><i>${latihan.selesai.has(k) ? ikon('cek') : ''}</i><span>${a}${k === kini ? `<small>${b}</small>` : ''}</span></li>`).join('')}</ul>`;
  }
  tenaga(nilai, lelah) { const e = this.$('tenaga'), v = Math.round(nilai); if (this.tulisan.t === v + lelah) return; this.tulisan.t = v + lelah; e.classList.toggle('ada', v < 100); e.classList.toggle('lelah', lelah); e.setAttribute('aria-valuenow', v); e.querySelector('u').style.transform = `scaleX(${v / 100})`; }
  pesan(isi, lama = 3200) { const p = document.createElement('p'); p.textContent = isi; const w = this.$('pesan'); while (w.children.length > 1) w.firstChild.remove(); w.append(p); setTimeout(() => p.classList.add('pergi'), lama); setTimeout(() => p.remove(), lama + 400); }

  // Menu jeda dan pengaturan
  menu(data, mutuNama, { lanjut, ubah, waktu, keAwal }) {
    const e = this.$('panel'), a = data.atur, pilihan = (nama, isi, kini) => `<div class="pilih" role="radiogroup">${isi.map(([k, n]) => `<label><input type="radio" name="${nama}" value="${k}" ${String(k) === String(kini) ? 'checked' : ''}><span>${n}</span></label>`).join('')}</div>`;
    e.hidden = false; e.innerHTML = `<form class="kertas" role="dialog" aria-label="Jeda"><header><h2>Jeda</h2><button type="button" id="lanjut" class="utama">Lanjut main</button></header><div class="isi">
      <h3>Gambar</h3><div class="baris"><span>Mutu grafis<small>Turunkan kalau terasa berat</small></span>${pilihan('mutu', [['rendah', 'Rendah'], ['sedang', 'Sedang'], ['tinggi', 'Tinggi']], mutuNama)}</div>
      <div class="baris"><span>Garis tepi</span>${pilihan('garis', [[0, 'Tanpa'], [1, 'Tebal'], [1.5, 'Ekstra']], a.garis)}</div>
      <h3>Tampilan</h3><div class="baris"><span>Ukuran teks</span>${pilihan('teks', [[.9, 'Kecil'], [1, 'Biasa'], [1.2, 'Besar'], [1.4, 'Jumbo']], a.teks)}</div>
      <label class="baris"><span>Kontras tinggi<small>Teks putih di atas hitam pekat</small></span><input type="checkbox" name="kontras" ${a.kontras ? 'checked' : ''}></label>
      <h3>Kamera</h3><label class="baris"><span>Kepekaan</span><input type="range" name="peka" min="0.3" max="2.5" step="0.1" value="${a.peka}"></label>
      <label class="baris"><span>Balik arah atas-bawah</span><input type="checkbox" name="balikY" ${a.balikY ? 'checked' : ''}></label>
      <label class="baris"><span>Kamera ikut berputar<small>Di layar sentuh, kamera pelan-pelan kembali ke belakang tokoh</small></span><input type="checkbox" name="kameraIkut" ${a.kameraIkut ? 'checked' : ''}></label>
      <h3>Waktu di Kairo</h3><div class="baris"><span>Lompat ke</span><div class="pilih">${[['7', 'Pagi'], ['12', 'Siang'], ['17.3', 'Sore'], ['21', 'Malam']].map(([k, n]) => `<button type="button" data-jam="${k}"><span>${n}</span></button>`).join('')}</div></div>
      <footer><button type="button" id="layarPenuh">Layar penuh</button><button type="button" id="keAwal">Ganti tokoh atau nama</button></footer></div></form>`;
    const f = e.querySelector('form'), tutup = g => { e.hidden = true; e.innerHTML = ''; g(); }; f.addEventListener('submit', v => v.preventDefault());
    f.addEventListener('input', v => { const t = v.target, k = t.name; if (!k) return; ubah(k, t.type === 'checkbox' ? t.checked : k === 'mutu' ? t.value : +t.value); });
    this.$('lanjut').onclick = () => tutup(lanjut); this.$('keAwal').onclick = () => tutup(keAwal); this.$('layarPenuh').onclick = () => { const d = document; d.fullscreenElement ? d.exitFullscreen() : d.documentElement.requestFullscreen?.().catch(() => this.pesan('Browser ini tidak mengizinkan layar penuh.')); };
    e.querySelectorAll('[data-jam]').forEach(b => b.onclick = () => waktu(+b.dataset.jam)); this.$('lanjut').focus();
  }
  get menuTerbuka() { return !this.$('panel').hidden; }
  tutupMenu() { this.$('lanjut')?.click(); }
  gagal(judul, isi) { const m = this.$('muat'); m.hidden = false; m.innerHTML = `<b>${aman(judul)}</b><span>${aman(isi)}</span>`; }
}
