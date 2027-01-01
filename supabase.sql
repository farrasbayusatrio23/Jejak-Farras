-- Jalankan di Supabase: SQL Editor > New query > tempel semua > Run

create table admins (user_id uuid primary key references auth.users on delete cascade);
alter table admins enable row level security;

create function is_admin() returns boolean language sql security definer set search_path = public
as $$ select exists (select 1 from admins where user_id = auth.uid()) $$;

create table posting (
  id bigint generated always as identity primary key,
  jenis text not null check (jenis in ('Kenangan','Karya','Lagu')),
  judul text not null check (char_length(judul) between 1 and 80),
  isi text not null default '',
  tautan text not null default '',
  foto text not null default '',
  tanggal date not null default current_date,
  dibuat timestamptz not null default now()
);
alter table posting enable row level security;
create policy "semua bisa melihat" on posting for select using (true);
create policy "admin menambah" on posting for insert to authenticated with check (is_admin());
create policy "admin menghapus" on posting for delete to authenticated using (is_admin());

create table komentar (
  id bigint generated always as identity primary key,
  nama text not null default 'Anonim' check (char_length(nama) between 1 and 40),
  pesan text not null check (char_length(pesan) between 1 and 500),
  dibuat timestamptz not null default now()
);
alter table komentar enable row level security;
create policy "semua bisa melihat" on komentar for select using (true);
create policy "siapa saja berkomentar" on komentar for insert with check (true);
create policy "admin menghapus" on komentar for delete to authenticated using (is_admin());

-- Penahan spam: paling banyak 5 komentar per menit untuk seluruh pengunjung
create function batasi_komentar() returns trigger language plpgsql security definer set search_path = public
as $$
begin
  new.dibuat := now();
  if (select count(*) from komentar where dibuat > now() - interval '1 minute') >= 5 then
    raise exception 'Terlalu banyak komentar, coba lagi sebentar.';
  end if;
  return new;
end $$;
create trigger batas_komentar before insert on komentar for each row execute function batasi_komentar();

-- Tempat foto: bisa dilihat semua orang, hanya admin yang mengunggah dan menghapus
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('foto', 'foto', true, 5242880, array['image/jpeg']);
create policy "admin unggah foto" on storage.objects for insert to authenticated with check (bucket_id = 'foto' and public.is_admin());
create policy "admin lihat foto" on storage.objects for select to authenticated using (bucket_id = 'foto' and public.is_admin());
create policy "admin hapus foto" on storage.objects for delete to authenticated using (bucket_id = 'foto' and public.is_admin());
