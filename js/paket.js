// Paket dan hampers
JUDUL.paket = 'Paket & Hampers'; IKON.paket = '🎁'; SUB.paket = 'Gabungan grade dengan harga khusus';
URUT.splice(URUT.indexOf('barang') + 1, 0, 'paket');
HAL.paket = () => form('paket', input('nama', 'Nama paket (nama sama = ubah)', 'text', 'required maxlength="40"') + input('harga', 'Harga paket', 'number', 'required')
  + input('harga_coret', 'Harga normal dicoret (opsional)') + input('foto', 'Alamat foto (https://…)', 'text')
  + D.produk.map(p => input('kg_' + p.id, 'Isi: ' + nama(p) + ' (kg)')).join(''), 'Simpan Paket')
  + D.paket.map(x => `<div class="card"><b>${esc(x.nama)}</b> · ${rp(x.harga)} · ${x.aktif === 'tidak' ? 'Nonaktif' : 'Aktif'}<p>${JSON.parse(x.isi).map(i => esc((D.semua.find(p => p.id === i.id) || {}).nama) + ' ' + i.kg + ' kg').join(' + ')}</p>
    <button data-pk="aktif" data-id="${esc(x.id)}">${x.aktif === 'tidak' ? 'Aktifkan' : 'Nonaktifkan'}</button> <button data-pk="hapus" data-id="${esc(x.id)}">Hapus</button></div>`).join('');
document.addEventListener('click', async e => {
  const { pk: op, id } = e.target.dataset;
  if (!op || sibuk || (op === 'hapus' && !confirm('Hapus paket ini?'))) return;
  sibuk = true; e.target.disabled = true;
  try { simpan((await api('paket', { op, id, rid: crypto.randomUUID() })).data); toast('Tersimpan'); } catch (x) { toast(x.message, true); }
  sibuk = false; render();
});
