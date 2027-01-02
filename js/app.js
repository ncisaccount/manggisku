const $ = s => document.querySelector(s);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const rp = n => 'Rp ' + Math.round(n || 0).toLocaleString('id-ID');
const simpanan = k => { try { return JSON.parse(sessionStorage.getItem(k)); } catch { return null; } };
let token = simpanan('t'), D = simpanan('d'), hal = '', sibuk = false;
const JUDUL = { stok: 'Stok', harga: 'Harga Harian', pasok: 'Pasokan & Sortir', jual: 'Penjualan', user: 'Pengguna', dash: 'Dashboard', kas: 'Kas & Modal', lap: 'Laporan', status: 'Pesanan', konten: 'Isi Toko', tagihan: 'Utang & Piutang', portal: 'Pasokan Saya' };
const AKSI = { 'Baru': [['Menunggu Bayar', 'Terima'], ['Batal', 'Batal']], 'Menunggu Bayar': [['Diproses', 'Sudah dibayar'], ['Batal', 'Batal']], 'Diproses': [['Selesai', 'Selesai']] };
const teksStruk = p => ['MANGGISKU', p.id, new Date(p.waktu).toLocaleString('id-ID'), p.pelanggan, '--------------------------------',
  ...p.item.map(i => `${i.nama}\n ${i.berat} kg x ${rp(i.harga)} = ${rp(i.berat * i.harga)}`), '--------------------------------',
  'Ongkir ' + rp(p.ongkir), ...(p.paket ? ['Paket: ' + p.paket] : []), 'TOTAL ' + rp(+p.total + +p.ongkir), 'Status: ' + p.status, 'Terima kasih'].join('\n');
function struk(id) { $('#struk').textContent = teksStruk(D.pesanan.find(p => p.id === id)); print(); }
const tgl = w => new Date(w).toLocaleDateString('sv-SE');
let dari = tgl(Date.now()).slice(0, 8) + '01', sampai = tgl(Date.now());
const jumlah = (a, k) => a.reduce((s, x) => s + Number(x[k]), 0);
const periode = a => a.filter(x => tgl(x.waktu) >= dari && tgl(x.waktu) <= sampai);
const saring = () => `<div class="card grid noprint"><label>Dari<input type="date" id="dari" value="${dari}"></label><label>Sampai<input type="date" id="sampai" value="${sampai}"></label></div>`;
function ringkas() {
  const J = periode(D.keu.jual), K = periode(D.keu.kas);
  const omzet = jumlah(J, 'total'), hpp = jumlah(J, 'hpp'), susut = jumlah(periode(D.keu.susut), 'nilai_hpp');
  const beban = jumlah(K.filter(x => x.kategori === 'Beban'), 'nominal'), ongkir = jumlah(J, 'ongkir');
  return [['Omzet', omzet], ['HPP', hpp], ['Laba kotor', omzet - hpp], ['Pendapatan ongkir', ongkir], ['Beban operasional', beban], ['Kerugian susut', susut], ['Laba bersih', omzet - hpp + ongkir - beban - susut]];
}
const saldo = () => D.keu.kas.reduce((s, x) => s + (x.arah === 'masuk' ? 1 : -1) * x.nominal, 0);
const barisKas = () => periode(D.keu.kas).map(x => [tgl(x.waktu), x.kategori, x.akun, x.arah === 'masuk' ? x.nominal : 0, x.arah === 'keluar' ? x.nominal : 0]);
const KEPALA = ['Tanggal', 'Kategori', 'Akun', 'Masuk', 'Keluar'];
function unduh() {
  const sel = v => { v = String(v); if (typeof v === 'string' && /^[=+@]/.test(v)) v = "'" + v; return '"' + v.replace(/"/g, '""') + '"'; };
  const rows = [['Periode', dari, sampai], ...ringkas().map(r => [r[0], Math.round(r[1])]), [], KEPALA, ...barisKas()];
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob(['\ufeff' + rows.map(r => r.map(sel).join(';')).join('\r\n')], { type: 'text/csv' }));
  a.download = `laporan-${dari}-${sampai}.csv`; a.click();
}

function toast(m, err) {
  const t = $('#toast'); t.textContent = m; t.style.background = err ? '#DC2626' : '#3F7D16';
  clearTimeout(toast.w); toast.w = setTimeout(() => t.textContent = '', 3500);
}
function simpan(d) { D = d; try { sessionStorage.setItem('t', JSON.stringify(token)); sessionStorage.setItem('d', JSON.stringify(d)); } catch {} }
function keluar() { sessionStorage.clear(); token = D = null; render(); }
async function api(action, payload = {}) {
  const r = await (await fetch(GAS_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify({ action, token, payload }) })).json();
  if (!r.ok) { if (r.error === 'SESI_HABIS') keluar(); throw new Error(r.error); }
  return r;
}
const input = (n, l, type = 'number', extra = '') => `<label>${l}<input name="${n}" type="${type}" step="any" ${type === 'number' ? 'min="0"' : ''} ${extra}></label>`;
const tabel = (h, rows) => `<div class="card"><table><tr>${h.map(x => `<th>${x}</th>`).join('')}</tr>${rows.map(r =>
  `<tr>${r.map(x => `<td>${esc(x)}</td>`).join('')}</tr>`).join('') || '<tr><td>Belum ada data.</td></tr>'}</table></div>`;
const form = (id, isi, tombol) => `<form class="card" data-a="${id}"><div class="grid">${isi}</div><button>${tombol}</button></form>`;
const nama = p => esc(p.nama);

const HAL = {
  konten: () => form('konten', [['judul','Judul utama'],['subjudul','Kalimat pendukung'],['foto_hero','Alamat foto utama (https://…)'],['promo','Teks promo (kosong = disembunyikan)'],['tentang','Tentang kami'],['alamat','Alamat'],['jam','Jam buka'],['kontak','Nomor kontak'],['wa','WhatsApp toko (628…)'],['rekening','Info pembayaran (bank, nomor, atas nama)'],['qris','Alamat gambar QRIS (https://…, opsional)'],['batas_jam','Batas bayar (jam, 0 = mati, kosong = 3)']]
    .map(([k, l]) => input(k, l, 'text', `value="${esc(D.konten[k])}"`)).join(''), 'Simpan Isi Toko'),
  portal: () => tabel(['Tanggal', 'Kg', 'Harga/kg', 'Belum dibayar'], D.portal.map(p => [tgl(p.waktu), p.berat, rp(p.harga), p.sisa ? rp(p.sisa) : 'Lunas'])),
  tagihan: () => tabel(['Jenis', 'Pihak', 'Tanggal', 'Sisa'], D.tagihan.map(t => [t.jenis, t.pihak, tgl(t.waktu), rp(t.sisa)]))
    + (D.tagihan.length ? form('cicil', '<label>Tagihan<select name="id">' + D.tagihan.map(t => `<option value="${esc(t.id)}">${esc(t.jenis)} · ${esc(t.pihak)} · ${rp(t.sisa)}</option>`).join('')
      + '</select></label>' + input('nominal', 'Nominal', 'number', 'required') + '<label>Akun<select name="akun"><option>Tunai</option><option>Transfer</option></select></label>', 'Catat Pembayaran') : ''),
  status: () => D.pesanan.map(p => `<div class="card"><b>${esc(p.id)}</b> · ${esc(p.status)}<br>${esc(p.pelanggan)}<br>${p.paket ? '🎁 ' + esc(p.paket) + '<br>' : ''}${p.item.map(i => esc(i.nama) + ' ' + i.berat + ' kg').join(', ')} · <b>${rp(+p.total + +p.ongkir)}</b><p>${
    (AKSI[p.status] || []).filter(a => a[0] !== 'Diproses' || ['Owner', 'Keuangan'].includes(D.user.role)).map(a => `<button data-id="${esc(p.id)}" data-ke="${a[0]}">${a[1]}</button> `).join('')
  }<button data-id="${esc(p.id)}" data-x="struk">Struk</button> <button data-id="${esc(p.id)}" data-x="faktur">Invoice</button> <button data-id="${esc(p.id)}" data-x="tautan">Kirim Tautan Bayar</button>${p.bukti ? ` <button data-id="${esc(p.id)}" data-x="bukti">Lihat Bukti</button>` : ''} <button data-id="${esc(p.id)}" data-x="wa">Kirim WA</button></p></div>`).join('') || '<div class="card">Belum ada pesanan.</div>',
  dash: () => {
    const hari = {};
    periode(D.keu.jual).forEach(x => hari[tgl(x.waktu)] = (hari[tgl(x.waktu)] || 0) + x.total);
    const maks = Math.max(1, ...Object.values(hari));
    return saring() + `<div class="grid">${[...ringkas(), ['Saldo kas (semua waktu)', saldo()]].map(r => `<div class="card">${r[0]}<h1>${rp(r[1])}</h1></div>`).join('')}</div>
      <div class="card"><b>Omzet harian</b>${Object.keys(hari).sort().slice(-14).map(h =>
        `<div>${h} · ${rp(hari[h])}<div class="bar" style="width:${hari[h] / maks * 100}%"></div></div>`).join('') || '<p>Belum ada penjualan.</p>'}</div>`;
  },
  kas: () => form('kas', '<label>Jenis<select name="jenis"><option>Beban</option><option>Modal Setor</option><option>Modal Tarik</option></select></label>'
      + '<label>Akun<select name="akun"><option>Tunai</option><option>Transfer</option></select></label>'
      + input('nominal', 'Nominal', 'number', 'required') + input('ket', 'Keterangan', 'text', 'required'), 'Catat'),
  lap: () => saring() + tabel(['Laba rugi', 'Nilai'], ringkas().map(r => [r[0], rp(r[1])])) + tabel(KEPALA, barisKas())
      + '<p class="noprint"><button data-x="csv">Unduh Excel (CSV)</button> <button data-x="pdf">Cetak / PDF</button></p>',
  stok: () => (D.menu.includes('susut') ? form('susut', '<label>Grade<select name="produk">' + D.produk.map(p => `<option value="${esc(p.id)}">${nama(p)}</option>`).join('')
      + '</select></label>' + input('kg', 'Susut / busuk (kg)', 'number', 'required') + input('alasan', 'Alasan', 'text', 'required'), 'Catat Susut') : '') + tabel(['Grade', 'Harga/kg', 'Stok (kg)'], D.produk.map(p => [p.nama, rp(p.harga_jual), +(D.stok[p.id] || 0).toFixed(2)])),
  harga: () => form('zona', input('nama', 'Zona kirim (nama sama = ubah biaya)', 'text', 'required') + input('biaya', 'Ongkir', 'number', 'required'), 'Simpan Zona')
    + tabel(['Zona', 'Ongkir'], D.zona.map(z => [z.nama, rp(z.biaya)])) + form('harga', D.produk.map(p => input(p.id, nama(p) + ' (kemarin/terakhir ' + rp(p.harga_jual) + ')', 'number', `value="${+p.harga_jual || ''}" required`)).join(''), 'Simpan Semua Harga'),
  pasok: () => form('pasok', input('supplier', 'Supplier / Petani', 'text', 'required') + input('berat', 'Berat timbang (kg)', 'number', 'required')
      + input('harga', 'Harga beli/kg', 'number', 'required') + input('ongkos', 'Ongkos') + input('dibayar', 'Dibayar sekarang (kosong = lunas)')
      + '<label>Akun supplier (opsional)<select name="akun_supplier"><option value="">-</option>' + D.supplier.map(s => `<option value="${esc(s.id)}">${esc(s.nama)}</option>`).join('') + '</select></label>'
      + D.produk.map(p => input(p.id, nama(p) + ' (kg)')).join('') + input('susut', 'Susut (kg)') + input('rusak', 'Rusak (kg)'), 'Setujui & Masukkan Stok')
    + tabel(['Waktu', 'Supplier', 'Kg'], D.pasokan.map(x => [new Date(x.waktu).toLocaleString('id-ID'), x.supplier, x.berat_kg])),
  jual: () => form('jual', input('pelanggan', 'Pelanggan', 'text') + D.produk.map(p => input(p.id, `${nama(p)} (kg) · ${rp(p.harga_jual)} · stok ${+(D.stok[p.id] || 0).toFixed(2)}`)).join('')
      + (D.paket || []).filter(p => p.aktif !== 'tidak').map(p => input(p.id, `${esc(p.nama)} (paket) · ${rp(p.harga)}`)).join('')
      + '<label>Metode<select name="metode"><option>Tunai</option><option>Transfer</option>' + (D.user.role === 'Owner' ? '<option>Tempo</option>' : '') + '</select></label>', 'Bayar & Selesaikan')
    + tabel(['Nota', 'Pelanggan', 'Total'], D.pesanan.map(x => [x.id, x.pelanggan, rp(x.total)])),
  user: () => form('user', input('nama', 'Nama', 'text', 'required') + input('wa', 'No. WhatsApp', 'tel', 'required')
      + input('sandi', 'Sandi (min. 8)', 'password', 'required minlength="8"')
      + '<label>Peran<select name="role">' + ['Admin', 'Gudang', 'Keuangan', 'Penjualan', 'Supplier'].map(r => `<option>${r}</option>`).join('') + '</select></label>', 'Tambah Pengguna')
};

function render() {
  if (!D) {
    $('#app').innerHTML = `<form class="card login" data-a="login"><h1>MANGGISKU</h1><div class="grid">${input('wa', 'No. WhatsApp / username', 'text', 'required')}${input('sandi', 'Sandi', 'password', 'required')}</div><button>Masuk</button></form>`;
    return;
  }
  const menu = [...(D.user.role === 'Supplier' ? [] : ['stok']), ...D.menu.filter(m => HAL[m])];
  if (!menu.includes(hal)) hal = menu[0];
  $('#app').innerHTML = `<nav><b>MANGGISKU<br><small>${esc(D.user.nama)}</small></b>${menu.map(m =>
    `<button data-h="${m}" class="${m === hal ? 'on' : ''}">${JUDUL[m]}</button>`).join('')}<button data-h="keluar">Keluar</button></nav>
    <main><h1>${JUDUL[hal]}</h1>${HAL[hal]()}</main>`;
}

document.addEventListener('click', e => {
  const h = e.target.dataset.h, x = e.target.dataset.x;
  if (x === 'csv') unduh(); if (x === 'pdf') { $('#struk').textContent = ''; print(); }
  const { id, ke } = e.target.dataset;
  if (x === 'struk') struk(id);
  if (x === 'wa') { const p = D.pesanan.find(p => p.id === id), no = (String(p.pelanggan).match(/\((\d+)\)/) || [])[1] || '';
    open('https://wa.me/' + no.replace(/^0/, '62') + '?text=' + encodeURIComponent(teksStruk(p))); }
  if (ke && !sibuk && confirm(`Ubah ${id}: ${e.target.textContent}?`)) {
    sibuk = true; e.target.disabled = true;
    api('status', { id, ke, rid: id + ke }).then(r => { simpan(r.data); toast('Tersimpan'); }).catch(x => toast(x.message, true)).finally(() => { sibuk = false; render(); });
  }
  if (h === 'keluar') keluar(); else if (h) { hal = h; render(); } // pindah menu tanpa memanggil server
});
document.addEventListener('change', e => {
  if (e.target.id === 'dari') { dari = e.target.value; render(); }
  if (e.target.id === 'sampai') { sampai = e.target.value; render(); }
});
document.addEventListener('submit', async e => {
  e.preventDefault();
  if (sibuk) return;
  const f = e.target, a = f.dataset.a, v = Object.fromEntries(new FormData(f));
  const grade = Object.fromEntries(D ? D.produk.map(p => [p.id, v[p.id] || 0]) : []);
  if (a === 'harga') {
    v.harga = grade;
    if (D.produk.some(p => +p.harga_jual && Math.abs(v[p.id] / p.harga_jual - 1) > .3) && !confirm('Ada harga berubah lebih dari 30%. Lanjutkan?')) return;
  }
  if (a === 'pasok') v.grade = grade;
  if (a === 'jual') v.item = Object.assign(grade, Object.fromEntries((D.paket || []).map(p => [p.id, v[p.id] || 0])));
  // rid tetap sama bila dikirim ulang, supaya tidak tercatat ganda
  if (a !== 'login') v.rid = f.dataset.rid ||= crypto.randomUUID();
  const b = f.querySelector('button'), teks = b.textContent;
  sibuk = true; b.disabled = true; b.textContent = 'Memproses…';
  try {
    const r = await api(a, v);
    if (r.token) token = r.token;
    simpan(r.data); render(); if (a !== 'login') toast('Tersimpan');
  } catch (x) { toast(x.message, true); b.disabled = false; b.textContent = teks; }
  sibuk = false;
});

render(); // tampil langsung dari data sesi, lalu segarkan di latar
if (D) api('boot').then(r => {
  simpan(r.data);
  if (!document.activeElement.matches('input,select') && !sibuk) render();
}).catch(() => {});

document.addEventListener('click', async e => {
  const { x, id } = e.target.dataset;
  if (x === 'tautan') {
    const p = D.pesanan.find(p => p.id === id), no = (String(p.pelanggan).match(/\((\d+)\)/) || [])[1] || '';
    const url = new URL(`lacak.html?id=${encodeURIComponent(id)}&k=${encodeURIComponent(p.kode)}`, location.href).href;
    open('https://wa.me/' + no.replace(/^0/, '62') + '?text=' + encodeURIComponent(`Pesanan ${id}. Cek status dan unggah bukti transfer di sini: ${url}`));
  }
  if (x !== 'bukti') return;
  e.target.disabled = true;
  try {
    const d = document.createElement('dialog'), img = new Image();
    img.src = (await api('bukti', { id })).data; img.style.maxWidth = '80vw'; img.style.maxHeight = '80vh';
    const tutup = document.createElement('button'); tutup.textContent = 'Tutup'; tutup.onclick = () => d.remove();
    d.append(img, document.createElement('br'), tutup); document.body.append(d); d.showModal();
  } catch (err) { toast(err.message, true); }
  e.target.disabled = false;
});
