-- Jalankan sekali di Supabase > SQL Editor.
-- Hanya mengembalikan nama, foto, dan tanggal daftar. Email tidak ikut.
create or replace function public.public_profile(uid uuid)
returns table(name text, avatar text, joined timestamptz)
language sql stable security definer set search_path = ''
as $$
  select coalesce(u.raw_user_meta_data->>'display_name', u.raw_user_meta_data->>'full_name',
                  u.raw_user_meta_data->>'name', u.raw_user_meta_data->>'user_name', 'Pengguna'),
         coalesce(u.raw_user_meta_data->>'avatar_custom', u.raw_user_meta_data->>'avatar_url',
                  u.raw_user_meta_data->>'picture'),
         u.created_at
  from auth.users u where u.id = uid;
$$;
revoke all on function public.public_profile(uuid) from public;
grant execute on function public.public_profile(uuid) to anon, authenticated;
