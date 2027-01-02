// Persetujuan testimoni
JUDUL.ulasan = 'Testimoni'; IKON.ulasan = '⭐'; SUB.ulasan = 'Setujui ulasan sebelum tampil di halaman toko';
URUT.splice(URUT.indexOf('konten'), 0, 'ulasan');
HAL.ulasan = () => D.ulasan.map(t => `<div class="card"><b>${esc(t.nama)}</b> · ${'★'.repeat(+t.rating)} · ${esc(t.status)}<br><small>${esc(t.pesanan_id)}</small><p>${esc(t.isi)}</p>
  ${t.status !== 'tampil' ? `<button data-u="tampil" data-id="${esc(t.id)}">Tampilkan</button> ` : ''}${t.status !== 'disembunyikan' ? `<button data-u="disembunyikan" data-id="${esc(t.id)}">Sembunyikan</button>` : ''}</div>`).join('') || '<div class="card">Belum ada testimoni.</div>';
document.addEventListener('click', async e => {
  const { u: status, id } = e.target.dataset;
  if (!status || sibuk) return;
  sibuk = true; e.target.disabled = true;
  try { simpan((await api('ulasan', { id, status, rid: crypto.randomUUID() })).data); toast('Tersimpan'); } catch (x) { toast(x.message, true); }
  sibuk = false; render();
});
