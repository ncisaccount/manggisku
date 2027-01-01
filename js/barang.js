// CRUD jenis barang dan grade
JUDUL.barang = 'Jenis & Grade'; IKON.barang = '🗂'; SUB.barang = 'Kelola jenis barang dan grade yang dijual';
URUT.splice(1, 0, 'barang');
const tbl = (op, id, label) => `<button data-b="${op}" data-id="${esc(id)}">${label}</button> `;
HAL.barang = () => form('barang', '<input type="hidden" name="op" value="jenis">' + input('nama', 'Jenis barang baru', 'text', 'required maxlength="30"'), 'Tambah Jenis')
  + `<div class="card"><h2>Jenis Barang</h2><table>${D.jenis.map(j => `<tr><td>${esc(j.nama)}</td><td>${tbl('jenis', j.id, 'Ubah')}${tbl('hapusJenis', j.id, 'Hapus')}</td></tr>`).join('')}</table></div>`
  + form('barang', '<input type="hidden" name="op" value="grade"><label>Jenis<select name="jenis_id">' + D.jenis.map(j => `<option value="${esc(j.id)}">${esc(j.nama)}</option>`).join('')
    + '</select></label>' + input('grade', 'Nama grade', 'text', 'required maxlength="30"') + input('foto', 'Alamat foto (opsional)', 'text', 'placeholder="https://…"'), 'Tambah Grade')
  + `<div class="card"><h2>Grade</h2><table><tr><th>Barang</th><th>Harga/kg</th><th>Status</th><th>Aksi</th></tr>${D.semua.map(p =>
    `<tr><td>${esc(p.nama)}</td><td>${rp(p.harga_jual)}</td><td>${p.aktif === 'tidak' ? 'Nonaktif' : 'Aktif'}</td><td>${tbl('grade', p.id, 'Ubah')}${tbl('aktif', p.id, p.aktif === 'tidak' ? 'Aktifkan' : 'Nonaktifkan')}${tbl('hapus', p.id, 'Hapus')}</td></tr>`).join('')}</table></div>`;
document.addEventListener('click', async e => {
  const { b: op, id } = e.target.dataset;
  if (!op || sibuk) return;
  const v = { op, id, rid: crypto.randomUUID() };
  if (op === 'jenis') { v.nama = prompt('Nama jenis:', D.jenis.find(x => x.id === id).nama); if (v.nama === null) return; }
  else if (op === 'grade') {
    const p = D.semua.find(x => x.id === id);
    v.grade = prompt('Nama grade:', p.grade); if (v.grade === null) return;
    v.foto = prompt('Alamat foto (https://…, boleh kosong):', p.foto || ''); if (v.foto === null) return;
  } else if (!confirm(`${e.target.textContent} barang ini?`)) return;
  sibuk = true; e.target.disabled = true;
  try { simpan((await api('barang', v)).data); toast('Tersimpan'); } catch (x) { toast(x.message, true); }
  sibuk = false; render();
});
render();
