-- Jalankan sekali di Supabase > SQL Editor (setelah tabel "requests" ada).
create table if not exists public.apf_admins (user_id uuid primary key references auth.users(id) on delete cascade);
alter table public.apf_admins enable row level security; -- tanpa policy: tidak bisa dibaca/diubah dari website

create or replace function public.apf_is_admin() returns boolean
language sql stable security definer set search_path = ''
as $$ select exists(select 1 from public.apf_admins where user_id = auth.uid()) $$;
grant execute on function public.apf_is_admin() to anon, authenticated;

grant update (status, admin_note), delete on public.requests to authenticated;
drop policy if exists apf_admin_update on public.requests;
create policy apf_admin_update on public.requests for update to authenticated
  using (public.apf_is_admin()) with check (public.apf_is_admin());
drop policy if exists apf_admin_delete on public.requests;
create policy apf_admin_delete on public.requests for delete to authenticated
  using (public.apf_is_admin());

-- Jadikan akunmu admin (ganti email kalau pakai akun lain; akunnya harus sudah terdaftar).
insert into public.apf_admins (user_id)
select id from auth.users where email = 'imutkucing299@gmail.com'
on conflict do nothing;
