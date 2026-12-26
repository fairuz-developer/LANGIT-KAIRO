// Perintah yang belum dikenal browser lama, misalnya Safari sebelum 15.4 di MacBook lama. Harus dimuat paling awal.
const pasang = (tempat, nama, isi) => { if (!tempat[nama]) Object.defineProperty(tempat, nama, { value: isi, writable: true, configurable: true }); };
function at(i) { const n = Math.trunc(i) || 0; return this[n < 0 ? this.length + n : n]; }
for (const p of [Array.prototype, String.prototype, Object.getPrototypeOf(Int8Array.prototype)]) pasang(p, 'at', at);
pasang(Object, 'hasOwn', (o, k) => Object.prototype.hasOwnProperty.call(o, k));
