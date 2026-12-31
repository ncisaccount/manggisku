// Tampilan staf mengikuti desain Stitch; logika tetap di app.js
const URUT = ['dash','harga','pasok','stok','status','jual','tagihan','kas','lap','konten','user','portal'];
const IKON = { dash:'▦', harga:'🏷', pasok:'📦', stok:'🧺', status:'🛍', jual:'🧾', tagihan:'📒', kas:'👛', lap:'📊', konten:'🏪', user:'👥', portal:'🌿' };
const SUB = { dash:'Omzet, laba, kas, dan stok per grade', harga:'Semua grade dalam satu layar, harga dikunci pada pesanan', pasok:'Timbang, sortir, dan masukkan stok',
  stok:'Stok per grade dan pencatatan susut', status:'Terima, konfirmasi bayar, dan selesaikan', jual:'Penjualan langsung di tempat', tagihan:'Sisa utang dan piutang',
  kas:'Beban dan modal usaha', lap:'Laba rugi dan arus kas', konten:'Teks dan foto halaman toko', user:'Akun staf dan supplier', portal:'Riwayat pasokan dan pembayaran' };
const kartuAngka = (l, n, k = '', w = '') => `<div class="card angka">${l}<strong class="${w}">${n}</strong><small>${k}</small></div>`;

HAL.dash = () => {
  const r = Object.fromEntries(ringkas()), hariIni = tgl(Date.now());
  const omzetHari = d => jumlah(D.keu.jual.filter(x => tgl(x.waktu) === d), 'total');
  const hari = [...Array(7)].map((_, i) => tgl(Date.now() - (6 - i) * 864e5)), maks = Math.max(1, ...hari.map(omzetHari));
  const total = D.produk.reduce((s, p) => s + (D.stok[p.id] || 0), 0);
  const tag = j => D.tagihan.filter(t => t.jenis === j);
  const tunggu = D.pesanan.filter(p => ['Baru','Menunggu Bayar'].includes(p.status)).length;
  return saring()
    + `<div class="kartu4">${kartuAngka('Omzet Hari Ini', rp(omzetHari(hariIni)), '', 'hijau')}${kartuAngka('Laba Bersih Periode', rp(r['Laba bersih']), r.Omzet ? 'Margin ' + (r['Laba bersih'] / r.Omzet * 100).toFixed(1) + '%' : '')}
    ${kartuAngka('Saldo Kas', rp(saldo()), 'Tunai + rekening')}${kartuAngka('Stok Gudang', +total.toFixed(2) + ' kg', D.produk.length + ' grade')}
    ${kartuAngka('Pesanan Menunggu', tunggu + ' pesanan')}${kartuAngka('Utang Supplier', rp(jumlah(tag('Utang'), 'sisa')), tag('Utang').length + ' tagihan', 'merah')}${kartuAngka('Piutang Tempo', rp(jumlah(tag('Piutang'), 'sisa')), tag('Piutang').length + ' tagihan', 'hijau')}</div>
    <div class="dua"><div class="card"><h2>Tren Penjualan (7 Hari)</h2><div class="grafik">${hari.map(h => `<div title="${rp(omzetHari(h))}"><i style="height:${omzetHari(h) / maks * 140}px"></i>${h.slice(8)}/${h.slice(5, 7)}</div>`).join('')}</div></div>
    <div class="card"><h2>Komposisi Stok</h2>${D.produk.map(p => { const kg = D.stok[p.id] || 0; return `<p>${nama(p)}<b class="kanan">${+kg.toFixed(2)} kg</b></p><div class="garis"><i style="width:${total ? kg / total * 100 : 0}%"></i></div>`; }).join('')}</div></div>`
    + tabel(['Komponen Laba Rugi', 'Nominal'], Object.entries(r).map(([k, v]) => [k, rp(v)]));
};

const formZona = () => form('zona', input('nama', 'Zona kirim (nama sama = ubah biaya)', 'text', 'required') + input('biaya', 'Ongkir', 'number', 'required'), 'Simpan Zona')
  + tabel(['Zona', 'Ongkir'], D.zona.map(z => [z.nama, rp(z.biaya)]));
HAL.harga = () => `<form class="card" data-a="harga"><h2>Pembaruan Harga Harian Semua Grade</h2><p>Perubahan di atas 30% meminta konfirmasi.</p>
  <table><tr><th>Grade</th><th>Harga Sekarang</th><th>Harga Baru (Rp/kg)</th><th>Selisih</th></tr>${D.produk.map(p =>
    `<tr><td>${nama(p)}</td><td>${rp(p.harga_jual)}</td><td><input name="${esc(p.id)}" type="number" min="1" required value="${+p.harga_jual || ''}" data-lama="${+p.harga_jual || 0}"></td><td>0%</td></tr>`).join('')}</table>
  <p class="kanan"><button>Simpan Semua Harga</button></p></form>` + formZona();
document.addEventListener('input', e => {
  const { lama } = e.target.dataset;
  if (lama === undefined) return;
  const s = +lama ? (e.target.value / lama - 1) * 100 : 0;
  e.target.closest('tr').lastElementChild.textContent = (s > 0 ? '+' : '') + s.toFixed(1) + '%';
});

const renderAsli = render;
render = function () {
  if (!D) return renderAsli();
  const boleh = [...(D.user.role === 'Supplier' ? [] : ['stok']), ...D.menu.filter(m => HAL[m])];
  const menu = URUT.filter(m => boleh.includes(m));
  if (!menu.includes(hal)) hal = menu[0];
  $('#app').innerHTML = `<nav><b class="merek">🌿 MANGGISKU<small>Panel Internal</small></b>${menu.map(m =>
    `<button data-h="${m}" class="${m === hal ? 'on' : ''}">${IKON[m]} ${JUDUL[m]}</button>`).join('')}
    <a href="index.html">🏬 Lihat Toko Online</a><div class="akun">${esc(D.user.nama)}<small>${esc(D.user.role)}</small></div><button data-h="keluar">⎋ Keluar</button></nav>
    <main><header class="judul"><h1>${JUDUL[hal]}</h1><p>${SUB[hal]}</p></header><div class="badan">${HAL[hal]()}</div></main>`;
};
hal = ''; render();
