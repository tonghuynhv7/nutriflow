-- NutriFlow: bảng dữ liệu và quy tắc bảo mật theo từng người dùng.
-- Chạy một lần trong Supabase: SQL Editor > New query > dán toàn bộ > Run.

create table public.profiles (
  user_id     uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  sex         text not null check (sex in ('nam', 'nu')),
  age         numeric not null check (age between 18 and 90),
  height      numeric not null check (height between 120 and 220),
  weight      numeric not null check (weight between 30 and 250),
  activity    text not null check (activity in ('it', 'nhe', 'vua', 'nhieu')),
  goal        text not null check (goal in ('giam', 'giu', 'tang')),
  water_goal  numeric not null check (water_goal between 500 and 5000),
  custom_kcal numeric check (custom_kcal between 1200 and 5000)
);

create table public.diary_entries (
  user_id    uuid not null default auth.uid() references auth.users (id) on delete cascade,
  id         text not null check (char_length(id) between 1 and 64),
  food_id    text not null check (char_length(food_id) between 1 and 64),
  date       date not null,
  meal       text not null check (meal in ('sang', 'trua', 'toi', 'phu')),
  grams      numeric not null check (grams between 1 and 3000),
  created_at timestamptz not null default now(),
  primary key (user_id, id)
);
create index diary_entries_user_date on public.diary_entries (user_id, date);

create table public.water_logs (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  date    date not null,
  ml      numeric not null check (ml between 0 and 6000),
  primary key (user_id, date)
);

create table public.favorites (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  food_id text not null check (char_length(food_id) between 1 and 64),
  primary key (user_id, food_id)
);

-- Row Level Security: mỗi người chỉ đọc và sửa được dòng của chính mình.
alter table public.profiles      enable row level security;
alter table public.diary_entries enable row level security;
alter table public.water_logs    enable row level security;
alter table public.favorites     enable row level security;

create policy "Chỉ chủ tài khoản" on public.profiles for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Chỉ chủ tài khoản" on public.diary_entries for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Chỉ chủ tài khoản" on public.water_logs for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Chỉ chủ tài khoản" on public.favorites for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- Khách chưa đăng nhập không có quyền gì trên các bảng này.
revoke all on public.profiles, public.diary_entries, public.water_logs, public.favorites from anon, authenticated;
grant select, insert, update, delete on public.profiles, public.diary_entries, public.water_logs, public.favorites to authenticated;

-- Cho phép người dùng tự xóa tài khoản của mình. Dữ liệu ở các bảng trên xóa theo.
create function public.delete_my_account() returns void
language sql security definer set search_path = ''
as $$ delete from auth.users where id = (select auth.uid()); $$;
revoke execute on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
