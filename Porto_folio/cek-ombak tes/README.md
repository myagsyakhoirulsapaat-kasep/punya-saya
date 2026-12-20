# Portfolio Yagsya

Website statis portfolio pribadi. File utama berada di `index.html`; CSS, JavaScript, gambar, dan audio disimpan terpisah agar mudah dikelola.

## Struktur

```text
cek-ombak tes/
├── assets/
│   ├── audio/
│   ├── css/
│   │   ├── style.css
│   │   └── no-js.css
│   ├── images/
│   └── js/
│       └── script.js
├── index.html
├── adminkuh.sql
└── README.md
```

## Menjalankan lokal

Buka `index.html` di browser. Tidak perlu instalasi dependency atau proses build.

## Deploy ke Vercel

Impor repository GitHub ke Vercel dan atur **Root Directory** ke folder `cek-ombak tes` (atau `.` jika repository hanya berisi isi folder ini). Karena ini website HTML statis, biarkan **Build Command** dan **Output Directory** kosong; tidak perlu framework preset.

Setelah push perubahan ke branch yang terhubung, Vercel akan menjalankan deployment otomatis.

## Admin feedback

Feedback memakai Supabase Auth untuk login admin. Buat satu akun dengan email
`myagsyakhoirulsapaat@gmail.com` di **Authentication > Users > Add user** di dashboard
Supabase, lalu gunakan password yang sudah ditentukan saat login tombol **Login Admin**
di bagian feedback.

Aktifkan RLS dan batasi akses DELETE hanya untuk email admin tersebut. Jalankan SQL berikut
di **SQL Editor** Supabase:

```sql
alter table public.feedbacks enable row level security;

-- Publik hanya boleh membaca kolom yang memang ditampilkan di website.
-- Email lama tetap tersimpan, tetapi tidak dapat dibaca lewat API publik.
revoke select on table public.feedbacks from PUBLIC, anon, authenticated;
grant select (id, name, message, rating, created_at)
on table public.feedbacks to anon, authenticated;

drop policy if exists "Public can read feedbacks" on public.feedbacks;
create policy "Public can read feedbacks"
on public.feedbacks for select
to anon, authenticated
using (true);

drop policy if exists "Public can submit feedback" on public.feedbacks;
create policy "Public can submit feedback"
on public.feedbacks for insert
to anon, authenticated
with check (true);

drop policy if exists "Only admin can delete feedback" on public.feedbacks;
create policy "Only admin can delete feedback"
on public.feedbacks for delete
to authenticated
using ((auth.jwt() ->> 'email') = 'myagsyakhoirulsapaat@gmail.com');
```
