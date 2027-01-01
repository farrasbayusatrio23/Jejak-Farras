-- Jalankan sekali di Supabase: SQL Editor > New query > Run (setelah supabase.sql)
create policy "admin mengubah" on posting for update to authenticated using (is_admin()) with check (is_admin());

create table pengaturan (kunci text primary key, nilai text not null default '');
alter table pengaturan enable row level security;
create policy "semua bisa melihat" on pengaturan for select using (true);
create policy "admin menambah" on pengaturan for insert to authenticated with check (is_admin());
create policy "admin mengubah" on pengaturan for update to authenticated using (is_admin()) with check (is_admin());
