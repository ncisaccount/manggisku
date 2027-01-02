// CRUD slide hero
JUDUL.hero = 'Hero Slider'; IKON.hero = '🖼'; SUB.hero = 'Foto, teks, dan warna huruf di bagian atas halaman toko';
URUT.splice(URUT.indexOf('konten'), 0, 'hero');
let sunting = '';
HAL.hero = () => {
  const h = D.hero.find(x => x.id === sunting) || {};
  return `<div class="card" id="fh"><h2>${h.id ? 'Ubah Slide' : 'Tambah Slide'}</h2><div class="grid">
    <label>Foto ${h.id ? '(kosong = tetap)' : '(boleh pilih beberapa)'}<input type="file" id="h-foto" accept="image/*" ${h.id ? '' : 'multiple'}></label>
    <label>Judul<input id="h-judul" maxlength="80" value="${esc(h.judul)}"></label><label>Deskripsi<input id="h-sub" maxlength="200" value="${esc(h.subjudul)}"></label>
    <label>Warna judul<input type="color" id="h-wj" value="${esc(h.warna_judul || '#2F6412')}"></label><label>Warna deskripsi<input type="color" id="h-wt" value="${esc(h.warna_teks || '#1A1A1A')}"></label>
    <label>Urutan<input type="number" id="h-urut" min="0" value="${h.urutan ?? D.hero.length + 1}"></label></div>
    <button data-hr="simpan">Simpan</button>${h.id ? ' <button data-hr="tutup">Batal Ubah</button>' : ''}</div>`
    + D.hero.map(s => `<div class="card"><img src="${esc(s.foto)}" alt="" style="width:180px;max-width:100%;border-radius:8px">
      <h3 style="color:${esc(s.warna_judul)}">${esc(s.judul) || '(judul bawaan)'}</h3><p style="color:${esc(s.warna_teks)}">${esc(s.subjudul)}</p><small>Urutan ${s.urutan} · ${s.aktif === 'tidak' ? 'Nonaktif' : 'Aktif'}</small><br>
      <button data-hr="ubah" data-id="${esc(s.id)}">Ubah</button> <button data-hr="aktif" data-id="${esc(s.id)}">${s.aktif === 'tidak' ? 'Aktifkan' : 'Nonaktifkan'}</button> <button data-hr="hapus" data-id="${esc(s.id)}">Hapus</button></div>`).join('');
};
async function kecilkan(f) {
  const img = await createImageBitmap(f), s = Math.min(1, 1600 / Math.max(img.width, img.height)), c = document.createElement('canvas');
  c.width = img.width * s; c.height = img.height * s;
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
  return c.toDataURL('image/jpeg', 0.82).split(',')[1];
}
document.addEventListener('click', async e => {
  const { hr, id } = e.target.dataset;
  if (!hr || sibuk) return;
  if (hr === 'ubah' || hr === 'tutup') { sunting = hr === 'ubah' ? id : ''; render(); return scrollTo(0, 0); }
  if (hr === 'hapus' && !confirm('Hapus slide ini?')) return;
  const kirim = async v => simpan((await api('hero', { ...v, rid: crypto.randomUUID() })).data);
  sibuk = true; e.target.disabled = true;
  try {
    if (hr !== 'simpan') await kirim({ op: hr, id });
    else {
      const files = [...$('#h-foto').files], isi = { id: sunting, judul: $('#h-judul').value, subjudul: $('#h-sub').value, warna_judul: $('#h-wj').value, warna_teks: $('#h-wt').value, urutan: $('#h-urut').value };
      if (!sunting && !files.length) throw new Error('Pilih minimal satu foto.');
      e.target.textContent = 'Mengunggah…';
      if (!files.length) await kirim(isi);
      else for (const [n, f] of files.entries()) await kirim({ ...isi, urutan: +isi.urutan + n, data: await kecilkan(f) });
      sunting = '';
    }
    toast('Tersimpan'); sibuk = false; render();
  } catch (x) { toast(x.message, true); sibuk = false; e.target.disabled = false; e.target.textContent = hr === 'simpan' ? 'Simpan' : e.target.textContent; }
});
