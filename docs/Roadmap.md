# Roadmap Pengembangan KelasKu
## Dari Setup Proyek sampai Rilis 1.0 Siap Pakai

---

## Cara Membaca Roadmap Ini

Roadmap ini disusun sebagai daftar tugas bertahap, bukan jadwal per tanggal, supaya tetap relevan meskipun kecepatan pengerjaan setiap anggota tim berbeda beda. Setiap butir yang sudah mencantumkan kode FR, NFR, atau bagian dokumen tertentu berarti detail pengerjaannya sudah dijelaskan di sana, bukan perlu diputuskan ulang saat mengerjakan. Kotak centang dipakai untuk menandai progres, dan status di setiap fase bisa diubah manual oleh tim seiring pengerjaan berjalan.

Tabel berikut memetakan fase di roadmap ini ke linimasa delapan minggu yang sudah direncanakan sejak Tahap Analisis, supaya posisi proyek tetap terlihat jelas.

| Fase | Setara Milestone Tahap Analisis | Status Saat Dokumen Ini Ditulis |
|---|---|---|
| Fase 0, Fondasi Perencanaan | M1 sampai M4 | Selesai |
| Fase 1, Setup Proyek dan Infrastruktur | Awal M5 | Belum dimulai |
| Fase 2, Basis Data | M5 | Belum dimulai |
| Fase 3, Backend Seluruh Modul | M5 sampai M6 | Belum dimulai |
| Fase 4, Frontend Fondasi | M6 | Belum dimulai |
| Fase 5, Frontend Seluruh Modul | M6 sampai M7 | Belum dimulai |
| Fase 6, Integrasi dan Penanganan Error | M7 | Belum dimulai |
| Fase 7, Pengujian | M7 sampai M8 | Belum dimulai |
| Fase 8, Deployment dan Go Live | M8 | Belum dimulai |
| Fase 9, Pasca Peluncuran | Setelah M8 | Belum dimulai |

---

## Fase 0, Fondasi Perencanaan (Selesai)

- [x] Proposal dan presentasi awal KelasKu
- [x] Software Requirements Specification versi 1.0
- [x] Analisis kelayakan, identifikasi stakeholder, dan analisis proses bisnis
- [x] Desain data, model konseptual, logis, dan fisik
- [x] Wireframe dan prototipe antarmuka untuk Login, Dashboard, Profile dan Anggota, Kelompok, Kas Kelas, Tugas dan Materi
- [x] PRD.md, Architecture.md, System_Design.md, Design_System.md, Agents.md, dan Claude.md

---

## Fase 1, Setup Proyek dan Infrastruktur

### Repositori dan Struktur Folder
- [ ] Buat satu repositori GitHub, sesuai struktur folder di Architecture.md Bagian 3
- [ ] Buat folder `apps/frontend`, `apps/backend`, dan `docs`, pindahkan keenam dokumen ke `docs`
- [ ] Susun berkas `README.md` ringkas berisi cara menjalankan proyek secara lokal

### Provisioning Layanan
- [ ] Buat proyek Supabase paket Free, region Singapura, catat `DATABASE_URL` dan `DIRECT_URL`
- [ ] Jalankan `ALTER DEFAULT PRIVILEGES` di Supabase untuk mencabut akses peran `anon` dan `authenticated` secara pre-emptif sebelum tabel pertama dibuat, sesuai System_Design.md Bagian 8 dan Panduan_Fase1_Provisioning_Layanan.md
- [ ] Buat proyek Vercel paket Hobby `kelasku-backend` untuk backend (fungsi serverless Express), region disamakan dengan Supabase
- [ ] Hubungkan proyek Vercel paket Hobby `kelasku-frontend` ke folder `apps/frontend`
- [ ] Simpan seluruh variabel lingkungan (`DATABASE_URL`, `DIRECT_URL`, `JWT_SECRET`, origin frontend untuk CORS) di pengaturan masing masing layanan, bukan di repositori

### Inisialisasi Frontend
- [ ] Inisialisasi proyek React dengan Vite, JavaScript biasa, bukan TypeScript
- [ ] Pasang Tailwind, salin token warna dan radius dari Design_System.md Bagian 12 ke `styles/tokens.css` dan `tailwind.config.js`
- [ ] Muat font Plus Jakarta Sans lewat Google Fonts
- [ ] Pasang `lucide-react`, `react-router-dom`, `axios`, dan `@fullcalendar/react`
- [ ] Susun folder `features`, `components`, `layouts`, `context`, `routes` sesuai Architecture.md Bagian 3

### Inisialisasi Backend
- [ ] Inisialisasi proyek Node.js dengan Express, JavaScript biasa
- [ ] Pasang `cors`, `jsonwebtoken`, `bcrypt`, `zod`, `@prisma/client`, `prisma`, `dotenv`
- [ ] Susun folder `modules`, `middleware`, `lib` sesuai Architecture.md Bagian 3
- [ ] Inisialisasi Prisma, arahkan `DATABASE_URL` ke Transaction Pooler dan `DIRECT_URL` ke koneksi langsung

---

## Fase 2, Basis Data

- [ ] Tulis `schema.prisma` lengkap untuk seluruh tabel di System_Design.md Bagian 2, yaitu `mata_kuliah`, `mahasiswa`, `users`, `user_roles`, `tugas`, `materi`, `kelompok`, `anggota_kelompok`, `kas_bulan`, `kas_pembayaran`, `kas_transaksi`
- [ ] Tambahkan seluruh constraint CHECK, UNIQUE, dan foreign key sesuai Bagian 2.1 sampai 2.13
- [ ] Tambahkan indeks unik parsial pada `kas_pembayaran` sesuai Bagian 2.9
- [ ] Tambahkan lima indeks performa pada Bagian 2.11
- [ ] Jalankan migrasi pertama lewat `DIRECT_URL`
- [ ] Buat skrip seed untuk akun Ketua Kelas pertama, lengkap dengan kewajiban ganti kata sandi awal
- [ ] Isi data contoh untuk pengembangan lokal, mahasiswa, mata kuliah, dan jadwal, tanpa memakai data pribadi sungguhan
- [ ] Verifikasi ulang bahwa peran `anon` dan `authenticated` benar benar tidak bisa mengakses tabel yang baru dibuat, melanjutkan langkah pre-emptif di Fase 1 Provisioning Layanan

---

## Fase 3, Backend Seluruh Modul

### Modul Autentikasi
- [ ] Endpoint login dengan validasi NPM 8 digit, pengecekan bcrypt, dan penguncian 15 menit setelah lima kali gagal (FR-1 sampai FR-4)
- [ ] Penerbitan token JWT berisi id dan larik `roles` dari tabel `user_roles` (System_Design.md Bagian 2.13, 4.1)
- [ ] Middleware `authenticate` dan `authorize` sesuai Architecture.md Bagian 5.2
- [ ] Endpoint ganti kata sandi sendiri dan atur ulang kata sandi oleh Ketua Kelas (FR-7, FR-8)

### Modul Data Kelas
- [ ] Endpoint daftar mahasiswa tanpa email dan nomor HP, endpoint detail khusus Ketua Kelas dengan data lengkap (System_Design.md Bagian 4.3, 7.4)
- [ ] CRUD mata kuliah, termasuk kolom dosen sebagai teks bebas dan penetapan PJ (FR-19 sampai FR-21)
- [ ] Aturan status aktif atau tidak aktif mahasiswa dan dampaknya ke kas serta kelompok (FR-17)

### Modul Halaman Utama
- [ ] Endpoint dashboard yang mengembalikan kalender, jadwal hari itu, ringkasan kas, dan tugas mentah dalam rentang tiga hari ke depan tanpa menyaring status selesai (System_Design.md Bagian 4.2, 9)

### Modul Tugas dan Materi
- [ ] CRUD tugas dengan validasi deadline tidak boleh lewat dan tautan lampiran http atau https (FR-22 sampai FR-24)
- [ ] CRUD materi per mata kuliah dan pertemuan (FR-25)
- [ ] Penyaringan daftar berdasarkan mata kuliah dan jenis konten (FR-26)

### Modul Pembagian Kelompok
- [ ] Implementasi Fisher Yates dengan `crypto.randomInt` di sisi server (FR-31, Architecture.md Bagian 5.5)
- [ ] Endpoint spin yang membagi hasil bergiliran dan mencatat jumlah pengulangan (FR-32, FR-33)
- [ ] Endpoint kunci hasil yang dibungkus transaksi database untuk mencegah race condition (System_Design.md Bagian 6.1)

### Modul Kas Kelas
- [ ] Endpoint saldo awal, hanya bisa dicatat sekali (FR-36)
- [ ] Endpoint catat pembayaran dengan penanganan error indeks unik parsial (FR-37, FR-38, System_Design.md Bagian 6.2)
- [ ] Endpoint pembatalan pembayaran dan pembatalan transaksi dengan alasan wajib (FR-39, FR-41)
- [ ] Endpoint tambah transaksi dengan validasi bukti wajib untuk pengeluaran (FR-40)
- [ ] Fungsi `hitungRekapKas` yang menghitung ulang penuh setiap diminta (System_Design.md Bagian 6.3)

### Unit Test Vitest
- [ ] Uji distribusi hasil Fisher Yates, memastikan selisih antar kelompok tidak lebih dari satu
- [ ] Uji fungsi `hitungRekapKas` dengan beberapa skenario transaksi dan pembatalan
- [ ] Uji skema Zod untuk NPM, validasi tautan, dan validasi deadline

---

## Fase 4, Frontend Fondasi

- [ ] Halaman Login sesuai pola pada Design_System.md Bagian 6 dan 7
- [ ] AuthContext yang menyimpan token dan larik peran, serta membaca sesi dari local storage saat aplikasi dibuka ulang
- [ ] Layout sidebar lima menu, ikon aktif dan tidak aktif, menyesuaikan tampilan menu buka tutup di layar sempit (System_Design.md Bagian 8, PRD.md NFR-11)
- [ ] Header dengan sapaan, judul halaman, ikon bantuan, ikon notifikasi, dan profil pengguna

---

## Fase 5, Frontend Seluruh Modul

### Halaman Utama
- [ ] Kartu sambutan, kalender tugas dan materi memakai FullCalendar yang ditema ulang sesuai Design_System.md
- [ ] Kartu jadwal kuliah hari ini
- [ ] Kartu ringkasan kas dan kartu deadline terdekat
- [ ] Panel notifikasi yang menyaring data mentah dari backend berdasarkan local storage sebelum ditampilkan (System_Design.md Bagian 9)

### Profile dan Anggota
- [ ] Tabel mahasiswa, kolom nama, NPM, status, dan aksi saja, tanpa email dan nomor HP di tampilan daftar
- [ ] Modal tambah dan edit mahasiswa yang memuat data lengkap lewat endpoint detail
- [ ] Tab data mata kuliah beserta pengelolaannya oleh Ketua Kelas

### Tugas dan Materi
- [ ] Kalender dan daftar tugas serta materi per mata kuliah
- [ ] Modal tambah tugas dan materi, dengan kolom tautan sebagai cara utama melampirkan berkas
- [ ] Tombol Tandai Selesai yang menulis dan membaca status dari local storage, bukan memanggil backend

### Pembagian Kelompok
- [ ] Daftar kartu kelompok per mata kuliah dengan lencana Terkunci
- [ ] Modal tambah kelompok dan modal spin lengkap dengan animasi roda, hasil akhir tetap ditentukan server
- [ ] Tombol kunci hasil dengan dialog konfirmasi

### Kas Kelas
- [ ] Kartu statistik iuran, pemasukan, dan pengeluaran
- [ ] Kartu saldo dan donut persentase pelunasan
- [ ] Daftar belum bayar dan sudah bayar, lengkap aksi centang dan batal
- [ ] Tabel transaksi dan modal tambah transaksi dengan nomor invoice otomatis dari backend

---

## Fase 6, Integrasi dan Penanganan Error

- [ ] Hubungkan seluruh hook pengambilan data di frontend ke endpoint backend yang sudah final
- [ ] Interceptor Axios yang mendeteksi keterlambatan akibat cold start fungsi backend Vercel dan menampilkan indikator pemuatan (System_Design.md Bagian 11)
- [ ] Komponen toast untuk pesan kesalahan spesifik per jenis error (System_Design.md Bagian 10)
- [ ] Dialog konfirmasi pada seluruh tindakan permanen, mengunci kelompok, menonaktifkan mahasiswa, membatalkan pembayaran
- [ ] Header `Cache-Control: no-store` pada seluruh respons API (System_Design.md Bagian 3.5)

> **Catatan.** Satu tahap tambahan di luar urutan di atas dikerjakan
> di antara Fase 6 dan Fase 7, mengizinkan ALLOWED_ORIGIN backend
> untuk environment Preview, bukan hanya Production, supaya pengujian
> manual QA di Fase 7 bisa memakai deployment preview sungguhan.

---

## Fase 7, Pengujian

- [ ] Jalankan seluruh unit test Vitest di backend dan frontend, pastikan semua lolos
- [ ] Skenario pengujian manual oleh tim Quality Assurance untuk setiap modul, mengikuti format di Agents.md Bagian 6
- [ ] Uji coba prototipe kepada minimal lima anggota untuk mengukur target kemudahan penggunaan (PRD.md NFR-10, NFR-11)
- [ ] Uji skenario peran, pastikan PJ tidak bisa mengakses mata kuliah lain, Bendahara tidak bisa diakses peran lain
- [ ] Uji ulang seluruh baris di katalog aturan bisnis System_Design.md Bagian 8 satu per satu

---

## Fase 8, Deployment dan Go Live

- [ ] Jalankan migrasi basis data ke lingkungan produksi Supabase
- [ ] Masukkan data sesungguhnya kelas 3KA10, mahasiswa, mata kuliah, dan jadwal semester berjalan
- [ ] Deploy akhir ke kedua proyek Vercel (`kelasku-frontend` dan `kelasku-backend`), pastikan deployment otomatis dari cabang utama berjalan untuk keduanya
- [ ] Verifikasi target performa NFR-6 sampai NFR-9 di lingkungan produksi
- [ ] Jalankan pencadangan `pg_dump` pertama dan simpan di penyimpanan akses terbatas
- [ ] Sesi pengenalan singkat kepada Ketua Kelas, PJ Mata Kuliah, dan Bendahara, ditargetkan selesai dalam waktu sekitar 15 menit per peran

---

## Fase 9, Pasca Peluncuran

- [ ] Jadwalkan pencadangan manual mingguan sebagai rutinitas tim, bukan sekali jalan
- [ ] Periksa log fungsi backend di dashboard Vercel setiap minggu untuk kesalahan yang belum dilaporkan pengguna
- [ ] Tuntaskan satu satunya keputusan terbuka yang tersisa, jenis materi sebagai ENUM tetap, lewat konfirmasi PJ Mata Kuliah
- [ ] Validasi ulang asumsi yang masih berstatus sementara di SRS, misalnya kesediaan anggota memakai KelasKu secara rutin
- [ ] Catat permintaan fitur baru dari pemakaian nyata sebagai bahan Architecture.md Bagian 10, bukan langsung dikerjakan di luar rencana rilis 1.0

---

*Roadmap ini diperbarui seiring progres pengerjaan. Status di tabel ringkasan pada bagian atas disesuaikan manual oleh tim setiap fase berpindah status.*
