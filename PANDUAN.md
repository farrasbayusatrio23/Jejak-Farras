# Panduan memasang website

Nama menu di Supabase dan Vercel bisa sedikit berbeda kalau tampilannya sudah diperbarui.

## A. Supabase

1. Daftar di https://supabase.com, lalu buat **New project**. Simpan kata sandi database di tempat aman.
2. Buka **SQL Editor > New query**, tempel seluruh isi `supabase.sql`, lalu **Run**. Cukup sekali.
3. Buka **Authentication > Users > Add user > Create new user**. Isi email dan kata sandi admin Anda, centang *Auto Confirm User*.
4. Kembali ke **SQL Editor**, jalankan ini setelah mengganti emailnya:

   ```sql
   insert into admins select id from auth.users where email = 'EMAIL-ANDA';
   ```

5. Di **Authentication > Sign In / Providers**, matikan **Allow new users to sign up**.
6. Salin **Project URL** dan kunci **publishable** (atau **anon**) ke `config.js`.
   Jangan pernah memakai kunci `secret` atau `service_role`.

## B. Coba di komputer

Di PowerShell:

```powershell
npx serve "D:\Project Iam"
```

Buka alamat yang muncul, lalu tambahkan `/admin.html` untuk masuk sebagai admin. Terbitkan satu postingan dan cek apakah muncul di halaman utama.

## C. Vercel

1. Daftar di https://vercel.com.
2. Di PowerShell:

   ```powershell
   npx vercel login
   ```

3. Lalu:

   ```powershell
   npx vercel "D:\Project Iam" --prod
   ```

   Jawab pertanyaannya dengan pilihan bawaan (tekan Enter). Tidak perlu perintah build.

Setiap kali file diubah, jalankan lagi perintah nomor 3. Menambah postingan lewat halaman admin tidak perlu deploy ulang.

## Catatan

- Foto beranda: simpan sebagai `foto.jpg` di folder ini sebelum deploy.
- Bagian "Tentang saya" dan judul halaman diubah langsung di `index.html`.
- Komentar dibatasi 5 per menit untuk semua pengunjung. Ini penahan sederhana, bukan anti-spam penuh; komentar bisa dihapus dari halaman admin.

## D. GitHub dan auto deploy (pengganti bagian C nomor 2 dan 3)

1. Buat repositori kosong di https://github.com/new. Pilih **Private**, jangan centang README atau .gitignore.
2. Hubungkan dan kirim kode (ganti alamatnya):

   ```powershell
   git -C "D:\Project Iam" remote add origin https://github.com/NAMA-ANDA/NAMA-REPO.git
   ```

   ```powershell
   git -C "D:\Project Iam" push -u origin main
   ```

3. Di Vercel: **Add New > Project > Import** repositori tersebut. Framework Preset **Other**, tanpa perintah build, lalu **Deploy**.

Setelah itu, setiap `git push` otomatis di-deploy:

```powershell
git -C "D:\Project Iam" add -A; git -C "D:\Project Iam" commit -m "Perbarui website"; git -C "D:\Project Iam" push
```
