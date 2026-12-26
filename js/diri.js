// Jati diri pemain: nama yang ia ketik sendiri dan tokoh pilihannya (L = ikhwan, P = akhwat). Hanya disimpan di peramban.
export const DIRI = { nama: '', jk: 'L' };
export const AKU = '{nama}'; // penanda pembicara di naskah
// hanya huruf (semua aksara), spasi, dan ' . - ; paling panjang 14 huruf
export const hurufSaja = s => String(s ?? '').replace(/[\u2018\u2019\u02bc`]/g, "'").replace(/[^\p{L}\p{M} '.-]/gu, '');
export const bersih = s => [...hurufSaja(s).normalize('NFC').replace(/\s+/g, ' ').replace(/^[ '.-]+/, '')].slice(0, 14).join('').trim();
// {nama} menjadi nama pemain, {a|b} menjadi a untuk ikhwan dan b untuk akhwat
export const ku = t => typeof t === 'string' && t.includes('{') ? t.replace(/\{([^{}|]*)\|([^{}|]*)\}/g, (_, a, b) => DIRI.jk === 'P' ? b : a).replaceAll('{nama}', DIRI.nama || (DIRI.jk === 'P' ? 'Ukhti' : 'Akhi')) : t;
