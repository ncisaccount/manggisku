# Panduan Pasang MANGGISKU (Tahap 1)

## A. Backend (Google Apps Script)
1. Buka script.google.com, buat proyek baru, tempel isi `backend/Kode.gs`.
2. Pilih fungsi `setup`, klik Run, izinkan akses.
3. Buka Log, catat sandi akun `owner` (hanya tampil sekali). Lupa: jalankan `resetSandiOwner`.
4. Deploy > New deployment > Web app. Execute as: **Me**. Access: **Anyone**. Salin URL `/exec`.

## B. Frontend (GitHub Pages)
1. Isi URL tadi di `js/config.js`.
2. Buat repositori Public kosong, lalu di folder proyek (tanpa folder `backend`):
   `git init`, `git add index.html css js`, `git commit -m "awal"`, `git branch -M main`,
   `git remote add origin https://github.com/USERNAME/REPO.git`, `git push -u origin main`.
   Saat diminta password, pakai Personal Access Token.
3. Settings > Pages > Deploy from a branch > `main` / root.

## C. Urutan pakai pertama
Harga Harian → Pasokan & Sortir → Penjualan. Coba dulu dengan data latihan.

## Catatan
- Setelah mengubah Kode.gs: Deploy > Manage deployments > Edit > New version.
- Pembelian dianggap dibayar tunai (belum ada utang ke supplier).

## Memperbarui dari tahap 1
1. Ganti isi Kode.gs, pilih fungsi `upgrade`, klik Run.
2. Deploy > Manage deployments > Edit > New version (URL tetap).
3. Timpa `index.html`, `css`, `js` (pertahankan `config.js` Anda), lalu commit dan push.

## Halaman toko dan PWA
- `index.html` sekarang halaman toko publik; aplikasi internal pindah ke `admin.html`.
- Tambahkan di `js/config.js`: `const WA_TOKO = '628xxxxxxxxxx';`
- Isi teks bertanda [..] di `index.html`. Foto hero (opsional): `foto/hero.jpg`.
- Ganti isi Kode.gs, Deploy versi baru, lalu `git add .` di folder frontend (tanpa `backend`), commit, push.
- Pasang di HP: menu browser > Tambahkan ke layar utama.

## Pesanan online
1. Ganti isi Kode.gs, jalankan `upgrade`, deploy New version, lalu push frontend.
2. Menu Pesanan: Terima (stok dipesan) > Sudah dibayar (Owner/Keuangan, cek mutasi rekening dulu) > Selesai (masuk omzet).
3. Pesanan belum dibayar dibatalkan manual dengan tombol Batal; stok kembali.
4. Struk memakai dialog cetak browser: pilih kertas 58 mm, margin None.

## Ongkir, utang-piutang, supplier
- Ganti Kode.gs, jalankan `upgrade`, deploy New version, push frontend.
- Ongkir: menu Harga Harian > Simpan Zona. Biaya antar yang Anda bayar dicatat di Kas sebagai Beban.
- Utang: isi "Dibayar sekarang" saat pasokan. Piutang: metode Tempo (Owner).
- Supplier: buat akun peran Supplier, lalu pilih akunnya saat mencatat pasokan.

## Tampilan toko baru
1. Ganti Kode.gs, jalankan `upgrade`, deploy New version.
2. Timpa index.html, css, js (kecuali config.js), lalu push. Muat ulang dengan Ctrl+F5.
3. Isi teks, promo, foto, dan WhatsApp lewat admin.html > Isi Toko.
