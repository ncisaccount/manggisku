const el = id => document.getElementById(id);
const aman = v => String(v).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
let produk = [];
let waToko = typeof WA_TOKO !== 'undefined' && !WA_TOKO.includes('x') ? WA_TOKO : '';
function tampil(data) {
  if (!data || !data.produk) throw new Error('Backend belum diperbarui (deploy New version).');
  const k = data.konten || {};
  document.querySelectorAll('[data-k]').forEach(n => { if (k[n.dataset.k]) n.textContent = k[n.dataset.k]; });
  el('promo').hidden = !k.promo;
  if (/^https:\/\//.test(k.foto_hero || '')) el('foto').src = k.foto_hero;
  waToko = k.wa || waToko;
  const list = data.produk;
  el('zona').innerHTML = '<option value="">Ambil sendiri</option>' + data.zona.map(z => `<option value="${aman(z.id)}">${aman(z.nama)} (Rp ${Number(z.biaya).toLocaleString('id-ID')})</option>`).join('');
  produk = list;
  const terbaru = list.map(p => p.diperbarui).filter(Boolean).sort().pop();
  el('waktu').textContent = terbaru ? 'Harga diperbarui ' + new Date(terbaru).toLocaleString('id-ID') : 'Harga belum tersedia.';
  el('produk').innerHTML = list.map(p => `<div class="card"><span class="label">${!p.harga ? 'Segera hadir' : p.tersedia ? 'Tersedia' : 'Habis'}</span><h3>${aman(p.nama)}</h3>
    <p class="harga">${p.harga ? 'Rp ' + p.harga.toLocaleString('id-ID') + ' /kg' : 'Hubungi kami'}</p>
    <label>Jumlah (kg)<input type="number" min="0" step="0.5" data-id="${aman(p.id)}" ${p.tersedia && p.harga ? '' : 'disabled'}></label></div>`).join('');
  el('pesan').disabled = !list.some(p => p.tersedia && p.harga);
}
const panggil = (action, payload) => fetch(GAS_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action, payload }) })
  .then(r => r.json()).then(r => { if (!r.ok) throw new Error(r.error); return r.data; });
let rid = crypto.randomUUID();
el('pesan').onclick = async () => {
  const item = Object.fromEntries([...document.querySelectorAll('[data-id]')].filter(i => +i.value > 0).map(i => [i.dataset.id, +i.value]));
  el('pesan').disabled = true; el('hasil').textContent = 'Mengirim…';
  try {
    const r = await panggil('order', { rid, item, zona: el('zona').value, nama: el('nama').value, wa: el('wa').value, alamat: el('alamat').value });
    rid = crypto.randomUUID();
    el('hasil').textContent = `Pesanan ${r.id} tercatat, total Rp ${r.total.toLocaleString('id-ID')}. Tunggu konfirmasi stok dan info pembayaran dari toko. `;
    document.querySelectorAll('[data-id]').forEach(i => i.value = '');
    if (waToko) {
      const l = document.createElement('a');
      l.href = 'https://wa.me/' + waToko + '?text=' + encodeURIComponent('Halo, saya sudah membuat pesanan ' + r.id);
      l.textContent = 'Konfirmasi via WhatsApp';
      el('hasil').append(l);
    }
  } catch (x) { el('hasil').textContent = x.message; }
  el('pesan').disabled = false;
};
panggil('publik').then(tampil)
  .catch(x => el('waktu').textContent = 'Harga gagal dimuat: ' + x.message);
