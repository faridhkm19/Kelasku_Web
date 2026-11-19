# KelasKu

KelasKu adalah aplikasi web yang memusatkan pengelolaan informasi dan kegiatan kelas dalam satu platform, mencakup kalender tugas dan materi dengan pengingat tenggat otomatis, pembagian kelompok berbasis server, serta pencatatan kas kelas yang transparan, guna mengatasi permasalahan informasi yang tersebar dan mudah tertimbun di grup percakapan.

---

## Status Proyek

Rilis 1.0 sedang dalam pengembangan untuk kelas 3KA10, Universitas Gunadarma.

---

## Stack Teknologi

Ringkasan teknologi yang digunakan sesuai dengan [Architecture.md](docs/Architecture.md):

- **Frontend**: React, JavaScript (ES2022+), Vite, Tailwind CSS, `react-router-dom`, `axios`, `@fullcalendar/react`
- **Backend**: Node.js (LTS), Express, JavaScript (ES2022+), Prisma ORM (`@prisma/client`), `zod`, `jsonwebtoken`, `bcrypt`, `cors`, `dotenv`
- **Basis Data**: PostgreSQL (Supabase)
- **Layanan Hosting**: Vercel (Frontend), Render (Backend), Supabase (Basis Data Terkelola)
- **Perkakas Pengembangan & Pengujian**: `prisma`, `nodemon`, `eslint`, `vitest`

---

## Struktur Folder

- `apps/frontend/`: Aplikasi antarmuka pengguna berbasis React dan Vite.
- `apps/backend/`: Layanan REST API berbasis Node.js, Express, dan Prisma ORM.
- `docs/`: Dokumentasi lengkap perancangan, arsitektur, panduan teknis, dan operasional proyek.

---

## Menjalankan Proyek Secara Lokal

Langkah ringkas untuk menyiapkan dan menjalankan proyek di lingkungan pengembangan lokal:

1. **Pasang dependensi** di kedua aplikasi:
   ```bash
   cd apps/backend && npm install
   cd ../frontend && npm install
   ```
2. **Siapkan berkas konfigurasi lingkungan**:
   - Siapkan `apps/backend/.env` (memuat `DATABASE_URL`, `DIRECT_URL`, dan `JWT_SECRET`).
   - Siapkan `apps/frontend/.env.local` (memuat `VITE_API_URL`).
3. **Jalankan migrasi basis data** (jika skema Prisma sudah tersedia):
   ```bash
   cd apps/backend
   npx prisma generate
   npx prisma migrate deploy
   ```
4. **Jalankan kedua aplikasi** pada dua terminal terpisah:
   - Terminal 1: `cd apps/backend && npm run dev`
   - Terminal 2: `cd apps/frontend && npm run dev`

> Untuk panduan langkah demi langkah yang detail, konfigurasi connection string Supabase, dan aturan sinkronisasi tim, silakan lihat [docs/Panduan_Kerja_Multi_Device.md](docs/Panduan_Kerja_Multi_Device.md) Bagian A.

---

## Dokumentasi Proyek

Rujukan lengkap dokumentasi proyek di folder `docs/`:

| Dokumen | Kapan Dibaca / Isinya |
|---|---|
| [docs/PRD.md](docs/PRD.md) | Latar belakang masalah, tujuan produk, user stories, kebutuhan fungsional & non-fungsional, serta ruang lingkup rilis 1.0 |
| [docs/Architecture.md](docs/Architecture.md) | Struktur folder, stack teknologi, pola kode per fitur, alur kritis, dan arsitektur sistem |
| [docs/System_Design.md](docs/System_Design.md) | Skema basis data, kontrak API, mesin status, katalog aturan bisnis, dan desain keamanan |
| [docs/Design_System.md](docs/Design_System.md) | Palet warna, tipografi, komponen UI, dan pedoman tata letak antarmuka |
| [docs/Roadmap.md](docs/Roadmap.md) | Tahapan pengerjaan proyek dari setup awal hingga pasca peluncuran |
| [docs/Panduan_Kerja_Multi_Device.md](docs/Panduan_Kerja_Multi_Device.md) | Panduan setup perangkat baru, alur kerja git, dan aturan penting migrasi basis data bersama |
| [docs/Agents.md](docs/Agents.md) | Piagam kerja, batas kewenangan, konvensi kode, larangan eksplisit, dan keputusan terbuka bagi AI Agent |
| [docs/Claude.md](docs/Claude.md) | Lembar konteks kerja praktis, ringkasan perintah, dan pengingat keputusan penting |
