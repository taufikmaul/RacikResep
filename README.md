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
