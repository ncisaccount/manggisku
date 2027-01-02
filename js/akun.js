const el = i => document.getElementById(i);
const aman = v => String(v ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
let token = localStorage.getItem('pelanggan'), mode = 'masuk', data = null;
const isian = (n, l, t = 'text', x = '') => `<label>${l}<input name="${n}" type="${t}" ${x}></label>`;
function keluar() { localStorage.removeItem('pelanggan'); localStorage.removeItem('profil'); token = data = null; tampil(); }
async function api(action, payload = {}) {
  const r = await (await fetch(GAS_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action, payload: { ...payload, token } }) })).json();
  if (!r.ok) { if (r.error === 'SESI_HABIS') keluar(); throw new Error(r.error === 'SESI_HABIS' ? 'Sesi habis, silakan masuk lagi.' : r.error); }
  return r.data;
}
function pakai(d) { data = d; localStorage.setItem('profil', JSON.stringify(d.profil)); tampil(); }
const muat = () => api('akun').then(pakai).catch(x => { el('pesan').textContent = x.message; });
function tampil() {
  el('keluar').hidden = !token;
  if (!token) {
    el('app').innerHTML = `<form class="card masuk"><div class="tab"><button type="button" data-m="masuk" class="${mode === 'masuk' ? 'on' : ''}">Masuk</button><button type="button" data-m="daftar" class="${mode === 'daftar' ? 'on' : ''}">Daftar</button></div>
      ${mode === 'daftar' ? isian('nama', 'Nama lengkap', 'text', 'required maxlength="60"') : ''}${isian('wa', 'No. WhatsApp', 'tel', 'required autocomplete="username"')}
      ${isian('sandi', 'Kata sandi (min. 8)', 'password', 'required minlength="8"')}${mode === 'daftar' ? isian('alamat', 'Alamat pengiriman', 'text', 'maxlength="150"') : ''}<button>${mode === 'masuk' ? 'Masuk' : 'Buat Akun'}</button></form>`;
    return;
  }
  if (!data) return;
  const p = data.profil;
  el('app').innerHTML = `<div class="dua"><form class="card" data-p="1"><h2>${aman(p.nama)}</h2><p>${aman(p.wa)}</p>
    ${isian('nama', 'Nama lengkap', 'text', `required value="${aman(p.nama)}"`)}${isian('alamat', 'Alamat & zona pengiriman', 'text', `value="${aman(p.alamat)}"`)}<button>Simpan Perubahan Profil</button></form>
    <div><h2>Riwayat &amp; Lacak Pesanan</h2>${data.pesanan.map(o => {
      const q = `id=${encodeURIComponent(o.id)}&k=${encodeURIComponent(o.kode)}`, tunggu = o.status === 'Menunggu Bayar';
      return `<div class="card"><b>${aman(o.id)}</b> <small>${new Date(o.waktu).toLocaleString('id-ID')}</small>
        <span class="status ${tunggu ? 'tunggu' : ''}">${aman(o.status)}${tunggu && o.batas && !o.bukti ? ' · batas ' + new Date(o.batas).toLocaleTimeString('id-ID', { timeStyle: 'short' }) : ''}</span>
        <p><b>${o.item.map(aman).join(' + ')}</b><br>${aman(o.metode)}${o.bukti ? ' · bukti sudah dikirim' : ''}<br>Total <b>Rp ${o.total.toLocaleString('id-ID')}</b></p>
        <div class="aksi">${tunggu && o.metode !== 'Tunai' ? `<a class="utama" href="lacak.html?${q}">Unggah Bukti Bayar</a>` : `<a href="lacak.html?${q}">Lacak</a>`}<a href="cek.html?${q}">Invoice</a>${o.status === 'Selesai' ? `<a href="lacak.html?${q}">Beri Testimoni</a>` : ''}
        ${['Baru', 'Menunggu Bayar'].includes(o.status) && !o.bukti ? `<button data-batal="${aman(o.id)}">Batalkan Pesanan</button>` : ''}</div></div>`;
    }).join('') || '<div class="card">Belum ada pesanan. <a href="index.html#katalog">Mulai belanja</a></div>'}</div></div>`;
}
async function jalankan(tombol, kerja) {
  tombol.disabled = true; el('pesan').textContent = 'Memproses…';
  try { await kerja(); el('pesan').textContent = ''; } catch (x) { el('pesan').textContent = x.message; }
  tombol.disabled = false;
}
document.addEventListener('submit', e => {
  e.preventDefault();
  const f = e.target, v = Object.fromEntries(new FormData(f));
  jalankan(f.querySelector('button:not([type=button])'), async () => {
    if (f.dataset.p) return pakai(await api('profil', v));
    token = (await api(mode, v)).token; localStorage.setItem('pelanggan', token); await muat();
  });
});
document.addEventListener('click', e => {
  const { m, batal } = e.target.dataset;
  if (m) { mode = m; tampil(); }
  if (batal && confirm('Batalkan pesanan ' + batal + '?')) jalankan(e.target, async () => pakai(await api('batalSaya', { id: batal })));
});
el('keluar').onclick = keluar;
tampil(); if (token) muat();
