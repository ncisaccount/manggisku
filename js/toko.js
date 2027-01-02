const el = id => document.getElementById(id);
const aman = v => String(v).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const rp = n => 'Rp ' + Number(n).toLocaleString('id-ID');
let waToko = typeof WA_TOKO !== 'undefined' && !WA_TOKO.includes('x') ? WA_TOKO : '', produk = [], troli = {}, rekening = '';
const gambar = p => `<img src="${p.foto ? aman(p.foto) : 'foto/' + aman(p.id) + '.jpg'}" alt="${aman(p.nama)}" onerror="this.src='foto/hero.jpg'">`;
function tampil(data) {
  if (!data || !data.produk) throw new Error('Backend belum diperbarui (deploy New version).');
  const k = data.konten || {};
  document.querySelectorAll('[data-k]').forEach(n => { if (k[n.dataset.k]) n.textContent = k[n.dataset.k]; });
  el('promo').hidden = !k.promo;
  if (window.pasangHero) pasangHero(data.hero || []);
  const u = data.ulasan || [];
  el('testimoni').hidden = !u.length;
  el('daftarUlasan').innerHTML = u.map(t => `<div class="card"><span aria-label="${+t.rating} dari 5 bintang">${'★'.repeat(t.rating)}${'☆'.repeat(5 - t.rating)}</span><p>“${aman(t.isi)}”</p><b>${aman(t.nama)}</b></div>`).join('');
  el('opsiQris').hidden = !k.qris;
  if (/^https:\/\//.test(k.foto_hero || '')) el('foto').src = k.foto_hero;
  waToko = k.wa || waToko; rekening = k.rekening || '';
  if (waToko) { el('gabung').hidden = false; el('gabung').href = 'https://wa.me/' + waToko + '?text=' + encodeURIComponent('Saya ingin info harga manggis harian.'); }
  el('zona').innerHTML = '<option value="">Ambil sendiri</option>' + data.zona.map(z => `<option value="${aman(z.id)}" data-biaya="${+z.biaya}">${aman(z.nama)} (${rp(z.biaya)})</option>`).join('');
  produk = data.produk;
  const baru = produk.map(p => p.diperbarui).filter(Boolean).sort().pop();
  el('waktu').textContent = baru ? 'Harga harian diperbarui ' + new Date(baru).toLocaleString('id-ID') : 'Harga belum tersedia.';
  el('bulat').innerHTML = produk.map(p => `<a href="#katalog">${gambar(p)}${aman(p.nama.replace('Manggis ', ''))}</a>`).join('');
  kartu(); keranjang();
}
function kartu() {
  const q = el('cari').value.toLowerCase();
  el('produk').innerHTML = produk.filter(p => p.nama.toLowerCase().includes(q)).map(p => {
    const bisa = p.tersedia && p.harga;
    return `<div class="card"><span class="label">${!p.harga ? 'Segera hadir' : p.tersedia ? 'Tersedia' : 'Habis'}</span>${gambar(p)}<b>${aman(p.nama)}</b>
      <p class="harga">${p.harga ? rp(p.harga) + (p.paket ? ' <small>/paket</small>' : ' <small>/kg</small>') : 'Hubungi kami'}${p.coret ? ` <small><s>${rp(p.coret)}</s></small>` : ''}</p>${p.paket ? `<small>${aman(p.isi)}</small>` : ''}<button data-add="${aman(p.id)}" ${bisa ? '' : 'disabled'}>🛒 Keranjang</button></div>`;
  }).join('');
}
function keranjang() {
  const isi = produk.filter(p => p.id in troli);
  el('isi').innerHTML = isi.map(p => `<label>${aman(p.nama)} (kg)<input type="number" min="0" step="0.5" data-id="${aman(p.id)}" value="${+troli[p.id]}"></label>`).join('') || '<p>Keranjang masih kosong. Pilih grade di atas.</p>';
  hitung();
}
function hitung() {
  const n = Object.values(troli).filter(v => v > 0).length;
  el('jml').textContent = n; el('pesan').disabled = !n;
}
el('cari').oninput = kartu;
el('produk').onclick = e => {
  const id = e.target.dataset.add;
  if (!id) return;
  troli[id] = (troli[id] || 0) + 1; keranjang(); e.target.textContent = `✔ ${troli[id]} kg di keranjang`;
};
el('isi').oninput = e => { troli[e.target.dataset.id] = +e.target.value; hitung(); };
const panggil = (action, payload) => fetch(GAS_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action, payload }) })
  .then(r => r.json()).then(r => { if (!r.ok) throw new Error(r.error); return r.data; });
let rid = crypto.randomUUID();
el('pesan').onclick = async () => {
  const item = Object.fromEntries(Object.entries(troli).filter(x => x[1] > 0));
  el('pesan').disabled = true; el('hasil').textContent = 'Mengirim…';
  try {
    const r = await panggil('order', { rid, item, token: localStorage.getItem('pelanggan') || '', zona: el('zona').value, metode: document.querySelector('[name=metode]:checked').value, nama: el('nama').value, wa: el('wa').value, alamat: el('alamat').value });
    rid = crypto.randomUUID(); troli = {}; keranjang();
    const lacak = `lacak.html?id=${encodeURIComponent(r.id)}&k=${encodeURIComponent(r.kode)}`;
    el('hasil').textContent = `Pesanan ${r.id} tercatat, total ${rp(r.total)}. ${rekening ? 'Tunggu konfirmasi stok dari toko sebelum transfer.' : 'Tunggu konfirmasi dari toko.'} Simpan tautan lacak untuk melihat status dan mengunggah bukti. `;
    const tl = document.createElement('a');
    tl.className = 'tombol garis'; tl.href = lacak; tl.textContent = 'Lacak Pesanan';
    el('hasil').append(tl, ' ');
    if (waToko) {
      const a = document.createElement('a');
      a.className = 'tombol'; a.textContent = 'Konfirmasi via WhatsApp';
      a.href = 'https://wa.me/' + waToko + '?text=' + encodeURIComponent('Halo, saya sudah membuat pesanan ' + r.id);
      el('hasil').append(a);
    }
  } catch (x) { el('hasil').textContent = x.message; hitung(); }
};
let ajakan;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); ajakan = e; });
el('pasang').onclick = () => ajakan ? ajakan.prompt() : alert('Buka menu browser, lalu pilih "Tambahkan ke layar utama".');
panggil('publik').then(tampil).catch(x => el('waktu').textContent = 'Harga gagal dimuat: ' + x.message);
