// Mengganti isi contoh dengan isi dari database, lalu menjalankan app.js
(async () => {
  const el = (tag, teks, kelas) => { const e = document.createElement(tag); if (teks) e.textContent = teks; if (kelas) e.className = kelas; return e; };
  const amanTautan = t => /^https?:\/\//i.test(t);
  let db = null;
  try {
    db = await window.siap;
    if (db) {
      // Buang isi contoh lebih dulu agar tidak tampil sebagai isi asli
      document.querySelectorAll('.kartu, .karya-grid article, #lagu .daftar li, #daftarKomen ~ .komen').forEach(e => e.remove());
      document.querySelector('#komentar .catatan')?.remove();

      const [p, k] = await Promise.all([
        db.from('posting').select('*').order('tanggal', { ascending: false }),
        db.from('komentar').select('*').order('dibuat', { ascending: false }).limit(50)
      ]);
      if (p.error || k.error) throw p.error || k.error;
      // Teks dan foto beranda dari dashboard. Kalau belum ada, teks bawaan dipakai.
      const atur = await db.from('pengaturan').select('*');
      const nilai = Object.fromEntries((atur.data || []).map(x => [x.kunci, x.nilai]));
      window.TEKS.forEach(([kunci, , pilih]) => {
        const target = document.querySelector(pilih);
        if (target && nilai[kunci] !== undefined && target.textContent.trim() !== nilai[kunci]) target.textContent = nilai[kunci];
      });
      if (nilai.foto) {
        const foto = document.getElementById('foto');
        foto.style.backgroundImage = `url(${JSON.stringify(nilai.foto)})`;
        foto.textContent = '';
        foto.dataset.terisi = '1';
      }

      const milik = j => p.data.filter(x => x.jenis === j);

      milik('Kenangan').forEach((x, i) => {
        const kartu = el('article', '', 'kartu');
        kartu.style.setProperty('--i', Math.min(i, 5));
        kartu.style.setProperty('--miring', (i % 2 ? 1 : -1) + 'deg');
        const gambar = el('div', '', 'gambar');
        const foto = el('img'); foto.alt = x.judul; if (x.foto) foto.src = x.foto;
        foto.style.cssText = 'width:100%;height:100%;object-fit:cover';
        gambar.append(foto);
        const cerita = el('div', '', 'cerita');
        const tgl = new Date(x.tanggal + 'T00:00').toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
        cerita.append(el('small', tgl), el('h3', x.judul, 'tangan'), el('p', x.isi));
        kartu.append(gambar, cerita);
        document.getElementById('kenangan').append(kartu);
      });

      milik('Karya').forEach(x => {
        const a = el('article', '', 'kertas');
        if (x.foto) { const f = el('img'); f.src = x.foto; f.alt = ''; f.style.cssText = 'width:100%;display:block;margin-bottom:12px'; a.append(f); }
        a.append(el('h3', x.judul), el('p', x.isi));
        if (amanTautan(x.tautan)) { const t = el('a', 'Buka karya'); t.href = x.tautan; t.target = '_blank'; t.rel = 'noopener'; a.append(t); }
        document.querySelector('.karya-grid').append(a);
      });

      milik('Lagu').forEach(x => {
        const li = el('li'), b = el('button', x.judul + ' ', 'putar');
        b.type = 'button'; b.dataset.link = x.tautan; b.setAttribute('aria-pressed', 'false');
        b.append(el('span', x.isi));
        li.append(b);
        document.querySelector('#lagu .daftar').append(li);
      });

      k.data.forEach(x => {
        const d = el('div', '', 'komen');
        d.append(el('strong', x.nama), el('br'), x.pesan);
        document.getElementById('daftarKomen').append(d);
      });
    }
  } catch (e) {
    console.error(e);
    document.getElementById('kenangan').append(el('p', 'Isi belum bisa dimuat. Coba muat ulang halaman.'));
  }
  window.db = db;
  const s = document.createElement('script'); s.src = 'app.js'; document.body.append(s);
})();
