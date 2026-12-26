// Mencari tahu kenapa game tidak bisa dibuka, lalu menjelaskannya dengan bahasa sederhana.
export function namaBrowser(ua = navigator.userAgent) {
  const m = /Edg\/(\d+)/.exec(ua) || /OPR\/(\d+)/.exec(ua) || /Firefox\/(\d+)/.exec(ua) || /SamsungBrowser\/(\d+)/.exec(ua) || /Chrome\/(\d+)/.exec(ua), nama = /Edg\//.test(ua) ? 'Edge' : /OPR\//.test(ua) ? 'Opera' : /Firefox\//.test(ua) ? 'Firefox' : /SamsungBrowser/.test(ua) ? 'Samsung Internet' : /Chrome\//.test(ua) ? 'Chrome' : null;
  if (nama) return { nama, versi: +m[1] }; const s = /Version\/(\d+(?:\.\d+)?).*Safari/.exec(ua); return s ? { nama: 'Safari', versi: +s[1] } : { nama: 'Browser', versi: 0 };
}
export const adaWebGL2 = () => { try { return !!document.createElement('canvas').getContext('webgl2'); } catch { return false; } };

// Mengembalikan [judul, penjelasan, kode]. Kode membantu mencari penyebab dari foto layar
export function sebabGagal(galat, { browser = namaBrowser(), gl = adaWebGL2(), mac = /Mac/.test(navigator.platform || navigator.userAgent) } = {}) {
  const kode = `${browser.nama} ${browser.versi || '?'}${mac ? ', Mac' : ''}, 3D ${gl ? 'ada' : 'tidak ada'}${galat ? `, ${String(galat.message || galat).slice(0, 90)}` : ''}`;
  if (!gl && browser.nama === 'Safari' && browser.versi < 15) return ['Safari ini terlalu lama', 'Buka game ini dengan Chrome atau Firefox terbaru. Bisa juga dengan memperbarui macOS, supaya Safari ikut diperbarui.', kode];
  if (!gl) return ['Tampilan 3D sedang mati', browser.nama === 'Safari' ? 'Coba buka dengan Chrome atau Firefox. Kalau Mode Penguncian (Lockdown Mode) menyala, matikan untuk situs ini.' : 'Buka Setelan browser, cari “akselerasi” (acceleration), nyalakan, lalu buka ulang browsernya. Kalau masih gagal, coba browser lain.', kode];
  return ['Game belum bisa dibuka', 'Muat ulang halaman ini. Kalau masih gagal, coba browser lain dan kirim foto layar ini ke pembuat game.', kode];
}
