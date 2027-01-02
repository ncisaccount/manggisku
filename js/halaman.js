// Tampilan Katalog & Detail serta Keranjang & Checkout
let pilih = '', saringan = '', jumlahKg = 1;
const halaman = () => ['#katalog', '#keranjang'].includes(location.hash) ? location.hash.slice(1) : 'beranda';
const langkah = (attr, v, paket) => `<span class="stepper"><button ${attr} data-n="${paket ? -1 : -0.5}" aria-label="Kurangi">−</button><b>${v} ${paket ? 'paket' : 'kg'}</b><button ${attr} data-n="${paket ? 1 : 0.5}" aria-label="Tambah">+</button></span>`;
const dasarKartu = kartu;
kartu = function () {
  dasarKartu();
  if (halaman() !== 'katalog') return;
  el('saring').innerHTML = ['', ...produk.map(p => p.id)].map(id => `<button data-s="${aman(id)}" class="${id === saringan ? 'on' : ''}">${id ? aman(produk.find(p => p.id === id).nama.replace('Manggis ', '')) : 'Semua'}</button>`).join('');
  [...el('produk').querySelectorAll('[data-add]')].forEach(b => {
    b.closest('.card').hidden = saringan !== '' && b.dataset.add !== saringan;
    b.dataset.lihat = b.dataset.add; delete b.dataset.add; b.disabled = false; b.textContent = 'Lihat Detail';
  });
  detail();
};
function detail() {
  const p = produk.find(x => x.id === pilih) || produk[0];
  if (!p) return;
  pilih = p.id;
  const bisa = p.tersedia && p.harga;
  el('detail').innerHTML = `${gambar(p)}<div><span class="label">${bisa ? 'Siap kirim' : 'Belum tersedia'}</span><h2>${aman(p.nama)}</h2>
    <p class="harga">${p.harga ? rp(p.harga) + (p.paket ? ' <small>/paket</small>' : ' <small>/kg</small>') : 'Hubungi kami'}</p><p>${p.paket ? 'Isi: ' + aman(p.isi) + '.' : 'Satuan jual kilogram.'} Stok bergilir (FIFO). Antar per zona atau ambil sendiri.</p>
    ${bisa ? `<p>${langkah('data-q', jumlahKg, p.paket)} <button data-beli>🛒 Tambah ke Keranjang</button> <a class="tombol garis" href="#keranjang">Lanjut Checkout</a></p>` : ''}</div>`;
}
keranjang = function () {
  const isi = produk.filter(p => troli[p.id] > 0);
  el('isi').innerHTML = isi.map(p => `<div class="baris">${gambar(p)}<div><b>${aman(p.nama)}</b><br><small>${rp(p.harga)} / ${p.paket ? 'paket' : 'kg'}</small></div>${langkah(`data-t="${aman(p.id)}"`, troli[p.id], p.paket)}<b>${rp(p.harga * troli[p.id])}</b></div>`).join('')
    || '<p>Keranjang masih kosong. <a href="#katalog">Lihat katalog</a></p>';
  hitung();
};
const dasarHitung = hitung;
hitung = function () {
  dasarHitung();
  const sub = produk.reduce((s, p) => s + Math.round(p.harga * (troli[p.id] || 0)), 0), ongkir = +(el('zona').selectedOptions[0]?.dataset.biaya || 0);
  el('sub').textContent = rp(sub); el('ongkir').textContent = rp(ongkir); el('total').textContent = rp(sub ? sub + ongkir : 0);
};
el('cari').oninput = () => kartu();
el('zona').onchange = () => hitung();
document.addEventListener('click', e => {
  const d = e.target.dataset;
  if (d.lihat) { pilih = d.lihat; jumlahKg = 1; detail(); el('detail').scrollIntoView(); }
  if (d.s !== undefined) { saringan = d.s; if (d.s) pilih = d.s; kartu(); }
  if (d.q !== undefined) { jumlahKg = Math.min(100, Math.max(0.5, jumlahKg + +d.n)); detail(); }
  if (d.beli !== undefined) { troli[pilih] = Math.min(produk.find(p => p.id === pilih).paket ? 20 : 100, (troli[pilih] || 0) + jumlahKg); keranjang(); e.target.textContent = '✔ Ditambahkan'; }
  if (d.t) { troli[d.t] = Math.min(produk.find(p => p.id === d.t).paket ? 20 : 100, Math.max(0, troli[d.t] + +d.n)); keranjang(); }
});
function arahkan() {
  document.body.dataset.v = halaman();
  if (produk.length) kartu();
  const tuju = location.hash.length > 1 && document.querySelector(location.hash);
  tuju ? tuju.scrollIntoView() : scrollTo(0, 0);
}
addEventListener('hashchange', arahkan);
arahkan();
try {
  const saya = JSON.parse(localStorage.getItem('profil'));
  if (saya) { el('nama').value = saya.nama; el('wa').value = saya.wa; el('alamat').value = saya.alamat; }
} catch {}
