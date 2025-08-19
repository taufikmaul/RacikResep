# Racik Resep

Racik Resep adalah aplikasi web modern yang dirancang untuk membantu pengguna mengelola resep masakan mereka. Aplikasi ini memungkinkan pengguna untuk membuat, melihat, mengedit, dan mengatur resep dengan mudah. Selain itu, aplikasi ini juga dilengkapi dengan fitur untuk mengelola bahan-bahan masakan dan kategori resep.

## 🚀 Tumpukan Teknologi

Proyek ini dibangun menggunakan tumpukan teknologi modern yang berfokus pada kinerja, skalabilitas, dan pengalaman pengembang yang luar biasa.

- **Framework**: [Next.js](https://nextjs.org/) - Framework React untuk aplikasi web modern.
- **Bahasa**: [TypeScript](https://www.typescriptlang.org/) - Superset JavaScript yang menambahkan tipe statis.
- **Styling**: [Tailwind CSS](https://tailwindcss.com/) - Utilitas-kerangka kerja CSS pertama untuk desain kustom yang cepat.
- **UI Components**: [Shadcn/UI](https://ui.shadcn.com/) - Kumpulan komponen UI yang dapat digunakan kembali.
- **Manajemen Form**: [React Hook Form](https://react-hook-form.com/) & [Zod](https://zod.dev/) - Untuk manajemen form yang efisien dan validasi skema.
- **Ikon**: [Lucide React](https://lucide.dev/) - Pustaka ikon yang indah dan konsisten.

## 🏁 Memulai

Untuk menjalankan proyek ini secara lokal, ikuti langkah-langkah di bawah ini.

### Prasyarat

Pastikan Anda telah menginstal [Node.js](https://nodejs.org/en/) (versi 18 atau lebih baru) dan [pnpm](https://pnpm.io/) di mesin Anda.

### Instalasi

1.  **Kloning Repositori**

    ```bash
    git clone https://github.com/nama-pengguna-anda/racik-resep.git
    cd racik-resep
    ```

2.  **Instal Dependensi**

    Gunakan `pnpm` untuk menginstal semua dependensi yang diperlukan.

    ```bash
    pnpm install
    ```

### Menjalankan Aplikasi

Setelah instalasi selesai, Anda dapat menjalankan server pengembangan lokal.

```bash
pnpm dev
```

Buka [http://localhost:3000](http://localhost:3000) di browser Anda untuk melihat aplikasi beraksi.

## 📂 Struktur Proyek

Struktur proyek ini dirancang agar mudah dipahami dan dikelola.

```
/
├── app/                # Halaman dan rute utama aplikasi
│   ├── dashboard/
│   ├── ingredients/
│   ├── recipes/
│   └── ...
├── components/         # Komponen UI yang dapat digunakan kembali
│   ├── ui/             # Komponen dasar dari Shadcn/UI
│   └── ...
├── contexts/           # Konteks React untuk manajemen state global
├── hooks/              # Kumpulan custom hooks
├── lib/                # Fungsi utilitas dan pustaka
├── public/             # Aset statis (gambar, ikon, dll.)
└── ...
```

- **`app/`**: Direktori ini berisi semua rute dan halaman aplikasi menggunakan App Router dari Next.js. Setiap folder di dalam direktori ini mewakili sebuah segmen rute.
- **`components/`**: Komponen React yang dapat digunakan kembali di seluruh aplikasi. Komponen UI dari `Shadcn/UI` ditempatkan di subdirektori `ui/`.
- **`contexts/`**: Berisi React Contexts untuk berbagi state antar komponen, seperti data resep atau bahan.
- **`hooks/`**: Custom hooks yang digunakan untuk mengelola logika state dan efek samping.
- **`lib/`**: Fungsi utilitas umum, seperti fungsi format tanggal atau helper lainnya.
- **`public/`**: Tempat untuk menyimpan aset statis seperti gambar, logo, dan font.
 
## 🔌 Supabase Setup

Jalankan SQL berikut di Supabase untuk membuat skema dan kebijakan RLS:

```sql
create extension if not exists "uuid-ossp";

create table if not exists public.categories (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references auth.users(id) on delete cascade,
  name text not null,
  description text,
  type text check (type in ('ingredient','recipe')) not null,
  created_at timestamptz default now()
);

create table if not exists public.ingredients (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references auth.users(id) on delete cascade,
  name text not null,
  category_id uuid references public.categories(id) on delete set null,
  purchase_price numeric not null,
  net_weight numeric not null,
  purchase_unit text not null,
  usage_unit text not null,
  created_at timestamptz default now()
);

create table if not exists public.recipes (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references auth.users(id) on delete cascade,
  name text not null,
  category_id uuid references public.categories(id) on delete set null,
  total_yield numeric not null,
  yield_unit text not null,
  total_cogs numeric not null,
  labor_cost jsonb,
  operational_cost jsonb,
  packaging_cost jsonb,
  can_be_used_as_ingredient boolean default false,
  ingredients jsonb,
  sub_recipe_ingredients jsonb,
  created_at timestamptz default now()
);

create table if not exists public.user_settings (
  user_id uuid primary key references auth.users(id) on delete cascade,
  restaurant_info jsonb,
  app_settings jsonb,
  updated_at timestamptz default now()
);

alter table public.categories enable row level security;
alter table public.ingredients enable row level security;
alter table public.recipes enable row level security;
alter table public.user_settings enable row level security;

create policy "categories_select_own" on public.categories for select using (auth.uid() = user_id);
create policy "categories_modify_own" on public.categories for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "ingredients_select_own" on public.ingredients for select using (auth.uid() = user_id);
create policy "ingredients_modify_own" on public.ingredients for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "recipes_select_own" on public.recipes for select using (auth.uid() = user_id);
create policy "recipes_modify_own" on public.recipes for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "user_settings_select_own" on public.user_settings for select using (auth.uid() = user_id);
create policy "user_settings_modify_own" on public.user_settings for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
```

Buat file `.env.local` dengan variabel berikut:

```
NEXT_PUBLIC_SUPABASE_URL=your-project-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```