// Slider hero: ganti otomatis tiap 5 detik, berhenti saat disentuh kursor
window.pasangHero = function (slide) {
  if (!slide.length) return;
  const judul = document.querySelector('[data-k=judul]'), sub = document.querySelector('[data-k=subjudul]'), foto = document.getElementById('foto');
  const dasar = [judul.textContent, sub.textContent], titik = document.createElement('div');
  let i = 0, jeda = false;
  slide.forEach(s => { new Image().src = s.foto; });
  function tampilkan(n) {
    i = (n + slide.length) % slide.length;
    const s = slide[i];
    judul.textContent = s.judul || dasar[0]; sub.textContent = s.subjudul || dasar[1];
    judul.style.color = s.warna_judul || ''; sub.style.color = s.warna_teks || '';
    foto.style.opacity = 0;
    setTimeout(() => { foto.src = s.foto; foto.style.opacity = 1; }, 200);
    [...titik.children].forEach((b, x) => b.classList.toggle('on', x === i));
  }
  if (slide.length > 1) {
    titik.className = 'titik';
    slide.forEach((s, n) => {
      const b = document.createElement('button');
      b.setAttribute('aria-label', 'Slide ' + (n + 1)); b.onclick = () => tampilkan(n); titik.append(b);
    });
    foto.parentElement.after(titik);
    const area = document.querySelector('.hero');
    area.onmouseenter = () => jeda = true; area.onmouseleave = () => jeda = false;
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) setInterval(() => { if (!jeda && !document.hidden) tampilkan(i + 1); }, 5000);
  }
  tampilkan(0);
};
