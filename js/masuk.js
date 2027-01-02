// Halaman login sesuai referensi
const renderInduk = render;
render = function () {
  if (D) return renderInduk();
  $('#app').innerHTML = `<div class="masuk"><div class="logo">🌿 MANGGISKU<small>Sistem Perdagangan &amp; Keuangan</small></div>
    <form class="card" data-a="login"><h2>Masuk ke Akun Anda</h2><p>Akun staf dan supplier dibuat oleh Owner.</p>
    ${input('wa', 'No. WhatsApp / username', 'text', 'required autocomplete="username"')}${input('sandi', 'Kata sandi', 'password', 'required autocomplete="current-password"')}
    <label><input type="checkbox" id="lihat" style="display:inline;width:auto;min-height:0"> Tampilkan sandi</label>
    <button>Masuk ke Dashboard</button><p><a href="index.html">← Kembali ke Beranda</a></p></form></div>`;
};
document.addEventListener('change', e => {
  if (e.target.id === 'lihat') document.querySelector('[name=sandi]').type = e.target.checked ? 'text' : 'password';
});
if (!D) render();
