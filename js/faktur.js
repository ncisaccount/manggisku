// Invoice A4; simpan sebagai PDF lewat dialog cetak
document.addEventListener('click', e => {
  if (e.target.dataset.x !== 'faktur') return;
  const p = D.pesanan.find(x => x.id === e.target.dataset.id), k = D.konten;
  const url = new URL(`cek.html?id=${encodeURIComponent(p.id)}&k=${encodeURIComponent(p.kode)}`, location.href).href;
  $('#struk').textContent = '';
  $('#faktur').innerHTML = `<h1>MANGGISKU</h1><p>${esc(k.alamat)}<br>${esc(k.kontak)}</p><h2>INVOICE ${esc(p.id)}</h2>
    <p>Tanggal: ${new Date(p.waktu).toLocaleDateString('id-ID')}<br>Kepada: ${esc(p.pelanggan)}<br>Status: <b>${esc(p.bayar)}</b></p>
    <table><tr><th>Produk</th><th>Berat</th><th>Harga/kg</th><th>Jumlah</th></tr>${p.item.map(i =>
      `<tr><td>${esc(i.nama)}</td><td>${i.berat} kg</td><td>${rp(i.harga)}</td><td>${rp(i.berat * i.harga)}</td></tr>`).join('')}
    <tr><td colspan="3">Ongkir</td><td>${rp(p.ongkir)}</td></tr><tr><th colspan="3">Total</th><th>${rp(+p.total + +p.ongkir)}</th></tr></table>
    ${p.bayar === 'BELUM LUNAS' && k.rekening ? `<p>Pembayaran: ${esc(k.rekening)}</p>` : ''}${p.paket ? `<p>Termasuk paket: ${esc(p.paket)} (harga per kg menyesuaikan harga paket)</p>` : ''}<div id="qr"></div><small>Pindai QR untuk memeriksa keaslian invoice.</small>`;
  if (window.QRCode) new QRCode($('#qr'), { text: url, width: 110, height: 110 });
  else $('#qr').textContent = url;
  document.body.classList.add('faktur');
  setTimeout(() => print(), 300);
});
addEventListener('afterprint', () => document.body.classList.remove('faktur'));
