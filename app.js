const tenang = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Ganti tulisan petunjuk kalau foto.jpg sudah ada
const cek = new Image();
cek.onload = () => { if (!document.getElementById('foto').dataset.terisi) document.getElementById('foto').textContent = ''; };
cek.src = 'foto.jpg';

// Foto 3D mengikuti kursor / sentuhan
const foto3d = document.getElementById('foto3d');
const hero = document.getElementById('beranda');
if (!tenang) {
  hero.addEventListener('pointermove', e => {
    const r = foto3d.getBoundingClientRect();
    const batas = v => Math.max(-1, Math.min(1, v));
    const x = batas((e.clientX - r.left - r.width / 2) / r.width);
    const y = batas((e.clientY - r.top - r.height / 2) / r.height);
    foto3d.style.transform = `rotateY(${x * 18}deg) rotateX(${-y * 14}deg)`;
  });
  hero.addEventListener('pointerleave', () => foto3d.style.transform = '');
}

// Kartu di bawah mengecil halus saat ditimpa kartu berikutnya
const kartu = [...document.querySelectorAll('.kartu')];
const skala = kartu.map(() => 1);
function animasi() {
  kartu.forEach((k, i) => {
    let target = 1;
    for (let j = i + 1; j < kartu.length; j++) {
      const jarak = kartu[j].getBoundingClientRect().top - k.getBoundingClientRect().top;
      const tutup = Math.max(0, Math.min(1, 1 - jarak / k.offsetHeight));
      target -= tutup * 0.05;
    }
    skala[i] += (target - skala[i]) * 0.12; // perpindahan bertahap agar tidak kaku
    k.style.transform = `scale(${skala[i]})`;
  });
  requestAnimationFrame(animasi);
}
if (!tenang) animasi();

const pengamat = new IntersectionObserver(daftar => daftar.forEach(d => d.isIntersecting && d.target.classList.add('tampak')), { threshold: 0.15 });
document.querySelectorAll('.muncul').forEach(el => pengamat.observe(el));

document.getElementById('form').addEventListener('submit', async e => {
  e.preventDefault();
  const pesan = document.getElementById('pesan').value.trim();
  if (!pesan) return;
  const kirim = e.target.querySelector('button');
  if (window.db) {
    kirim.disabled = true;
    const { error } = await window.db.from('komentar').insert({ nama: document.getElementById('nama').value.trim() || 'Anonim', pesan });
    kirim.disabled = false;
    if (error) { alert('Komentar belum terkirim: ' + error.message); return; }
  }
  const div = document.createElement('div');
  div.className = 'komen';
  const nama = document.createElement('strong');
  nama.textContent = document.getElementById('nama').value.trim() || 'Anonim';
  div.append(nama, document.createElement('br'), pesan);
  document.getElementById('daftarKomen').prepend(div);
  e.target.reset();
});

// Tandai menu sesuai bagian yang sedang dilihat
const menu = [...document.querySelectorAll('nav a')];
function tandai() {
  let aktif = menu[0];
  menu.forEach(a => { if (document.querySelector(a.hash).getBoundingClientRect().top < innerHeight * 0.4) aktif = a; });
  if (innerHeight + scrollY >= document.body.scrollHeight - 4) aktif = menu[menu.length - 1];
  menu.forEach(a => a.classList.toggle('aktif', a === aktif));
}
addEventListener('scroll', tandai, { passive: true }); tandai();

// Klik foto untuk memperbesar
const lihat = document.getElementById('lihat');
let ke = 0;
function buka(i) {
  ke = (i + kartu.length) % kartu.length;
  const salinan = kartu[ke].querySelector('.gambar > *').cloneNode(true);
  salinan.setAttribute('preserveAspectRatio', 'xMidYMid meet');
  document.getElementById('besar').replaceChildren(salinan);
  document.getElementById('teksBesar').replaceChildren(...[...kartu[ke].querySelector('.cerita').children].map(el => el.cloneNode(true)));
  if (!lihat.open) lihat.showModal();
}
kartu.forEach((k, i) => {
  const g = k.querySelector('.gambar');
  g.tabIndex = 0; g.setAttribute('role', 'button'); g.setAttribute('aria-label', 'Perbesar: ' + k.querySelector('h3').textContent);
  g.addEventListener('click', () => buka(i));
  g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); buka(i); } });
});
document.getElementById('mundur').onclick = () => buka(ke - 1);
document.getElementById('maju').onclick = () => buka(ke + 1);
document.getElementById('tutup').onclick = () => lihat.close();
lihat.addEventListener('click', e => { if (e.target === lihat) lihat.close(); });
lihat.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') buka(ke - 1); if (e.key === 'ArrowRight') buka(ke + 1); });

// Pemutar lagu: ubah tautan biasa menjadi tautan sematan
function sematan(link) {
  let u; try { u = new URL(link); } catch { return null; }
  if (u.hostname === 'open.spotify.com') {
    const m = u.pathname.match(/\/(track|album|playlist)\/([A-Za-z0-9]+)/);
    return m && { src: `https://open.spotify.com/embed/${m[1]}/${m[2]}`, tinggi: 152 };
  }
  const id = u.hostname === 'youtu.be' ? u.pathname.slice(1) : /(^|\.)youtube\.com$/.test(u.hostname) ? u.searchParams.get('v') : null;
  return /^[\w-]{11}$/.test(id || '') ? { src: `https://www.youtube-nocookie.com/embed/${id}`, tinggi: 315 } : null;
}
const tombolLagu = [...document.querySelectorAll('.putar')];
tombolLagu.forEach(b => b.onclick = () => {
  tombolLagu.forEach(t => t.setAttribute('aria-pressed', t === b));
  const hasil = sematan(b.dataset.link), wadah = document.getElementById('pemutar');
  if (!hasil) { wadah.textContent = 'Lagu ini belum punya tautan Spotify atau YouTube.'; return; }
  const f = document.createElement('iframe');
  f.src = hasil.src; f.height = hasil.tinggi; f.title = 'Pemutar lagu'; f.allow = 'encrypted-media; fullscreen';
  wadah.replaceChildren(f);
});
