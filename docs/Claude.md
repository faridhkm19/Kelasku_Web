# Claude.md
## Lembar Konteks Kerja untuk Claude di Repositori KelasKu

---

## 1. Tentang Dokumen Ini

Agents.md adalah piagam yang mengatur batas kewenangan dan cara kerja AI Agent secara umum, berlaku siapa pun yang membantu proyek ini lewat Google Antigravity. Dokumen ini berbeda fungsinya. Claude.md adalah lembar konteks praktis yang khusus dibaca saat Claude bekerja langsung di repositori KelasKu, isinya bukan aturan baru, melainkan ringkasan cepat dan daftar pengingat supaya Claude tidak perlu membuka ulang lima dokumen lain setiap kali sesi kerja dimulai, dan tidak diam diam menebak ulang sesuatu yang sebenarnya sudah pernah diputuskan di sesi sebelumnya.

Kalau ada perbedaan antara dokumen ini dan Agents.md soal batas kewenangan, Agents.md yang berlaku. Claude.md hanya merangkum dan menunjuk balik, tidak pernah melonggarkan atau memperketat aturan yang sudah ada di sana.

---

## 2. Ringkasan Proyek dalam Satu Layar

KelasKu adalah aplikasi web untuk mengelola administrasi kelas 3KA10 di Universitas Gunadarma, 35 mahasiswa, satu kelas, rilis 1.0. Lima modul utamanya Halaman Utama, Data Kelas, Tugas dan Materi, Pembagian Kelompok, dan Kas Kelas, ditambah modul Autentikasi sebagai fondasi. Frontend React dengan Vite, backend Express di atas Node.js, basis data PostgreSQL dikelola Supabase diakses lewat Prisma, seluruhnya berjalan di tingkat gratis Vercel dan Supabase, dengan frontend dan backend dideploy sebagai dua proyek Vercel terpisah (`kelasku-frontend` dan `kelasku-backend`, backend sebagai fungsi serverless). Bahasa pemrograman JavaScript biasa di kedua sisi, bukan TypeScript.

---

## 3. Peta Dokumen dan Kapan Dibaca

| Dokumen | Dibaca saat | Isinya |
|---|---|---|
| PRD.md | Mau tahu fitur apa dan kenapa fitur itu ada | Latar belakang masalah, tujuan produk, user stories, kebutuhan fungsional dan non fungsional, ruang lingkup |
| Architecture.md | Mau tahu di folder mana kode diletakkan | Struktur folder, stack teknologi, pola kode per fitur, alur kritis tingkat tinggi |
| System_Design.md | Mau tahu bentuk data dan aturan persis yang harus ditegakkan | Skema basis data final, kontrak API, mesin status, katalog aturan bisnis, desain keamanan |
| Design_System.md | Mengerjakan sesuatu yang menyentuh antarmuka | Palet warna, tipografi, komponen, pola tata letak |
| Agents.md | Ragu apakah sesuatu boleh diputuskan sendiri atau harus bertanya dulu | Batas kewenangan, daftar keputusan terbuka, konvensi kode, larangan eksplisit |

Urutan baca untuk tugas baru tetap mengikuti Agents.md Bagian 2. Tabel di atas hanya mempercepat Claude menemukan dokumen yang relevan untuk pertanyaan spesifik, bukan pengganti urutan baca lengkap saat memulai tugas besar.

---

## 4. Perintah yang Sering Dipakai

Frontend dan backend berada di folder terpisah dalam satu repositori, masing masing punya `package.json` sendiri, dijalankan dari direktorinya masing masing.

```bash
# Backend, dari apps/backend
npm install
npx prisma migrate dev     # menjalankan migrasi skema di lingkungan lokal
npx prisma studio          # membuka antarmuka untuk melihat isi basis data
npx prisma db seed       # mengisi data contoh dan akun Ketua Kelas pengembangan
node prisma/seedProduksi.js --dry-run    # pratinjau go-live, tanpa mengubah data
node prisma/seedProduksi.js --konfirmasi # go-live sungguhan, HANYA sekali, lihat Panduan_Fase8
npm run dev                # menjalankan server lewat nodemon
npm test                   # menjalankan unit test Vitest yang cakupannya terbatas

# Frontend, dari apps/frontend
npm install
npm run dev                # menjalankan Vite dev server
npm run build               # membuat build produksi
npm run lint                # menjalankan ESLint
npm test                    # menjalankan unit test Vitest yang cakupannya terbatas
```

Migrasi skema selalu memakai `DIRECT_URL`, sementara server yang berjalan sehari hari memakai `DATABASE_URL` lewat Transaction Pooler, sesuai System_Design.md Bagian 3.2. Claude tidak menukar penggunaan dua variabel ini.

---

## 5. Lembar Cepat Keputusan Penting yang Mudah Terlupa

Sepuluh hal berikut sering jadi sumber kesalahan kalau Claude bekerja hanya berdasarkan ingatan dari sesi sebelumnya tanpa memeriksa ulang dokumen. Setiap baris menunjuk ke bagian dokumen yang menjelaskannya lebih rinci.

| Hal yang mudah terlupa | Yang berlaku sekarang | Rujukan |
|---|---|---|
| Peran pengguna | Disimpan sebagai larik `roles`, satu akun bisa punya lebih dari satu peran, bukan satu nilai `role` tunggal | System_Design.md 2.13 |
| Data dosen | Kolom teks bebas di `mata_kuliah`, bukan tabel relasional tersendiri | System_Design.md 2.1 |
| Status Tandai Selesai dan penanda notifikasi dibaca | Tersimpan di local storage peramban, bukan di basis data server | System_Design.md 5.4, 5.5, 9 |
| Saldo kas | Dihitung ulang penuh dari riwayat transaksi setiap diminta, tidak ada kolom saldo tersimpan | System_Design.md 3.4 |
| Lampiran tugas, materi, bukti transaksi | Tautan eksternal saja, wajib diawali http atau https, tidak ada unggah berkas ke server | System_Design.md 7.2 |
| Logika bisnis | Selalu di lapisan service Express, tidak pernah lewat trigger atau stored procedure PostgreSQL | System_Design.md 2.12 |
| Data kontak mahasiswa | Kolom `email` dan `no_hp` ditiadakan dari tabel `mahasiswa`, API, dan formulir | System_Design.md 7.4 |
| Pengujian otomatis | Vitest, cakupannya dibatasi ketat ke Fisher Yates, `hitungRekapKas`, dan skema Zod krusial saja | Architecture.md Bagian 4 |
| Pembatasan permintaan | Hanya kunci akun setelah lima kali gagal masuk (FR-4), tidak ada pembatasan umum per IP di rilis 1.0 | System_Design.md 7.5 |
| Jenis materi | Masih kolom teks bebas, belum jadi ENUM tetap, menunggu konfirmasi PJ Mata Kuliah | System_Design.md 2.5 |

---

## 6. Konvensi Kerja Praktis di Repo Ini

- Baca isi berkas yang ada sebelum mengubahnya, jangan menulis ulang satu berkas penuh untuk perubahan kecil, cukup ubah bagian yang relevan.
- Satu commit untuk satu perubahan yang bisa dijelaskan dalam satu kalimat, dengan format yang sudah dicontohkan di Agents.md Bagian 4.3.
- Berkas baru diletakkan sesuai struktur folder yang sudah dicontohkan di Architecture.md Bagian 3, bukan membuat folder tingkat atas baru tanpa alasan.
- Perubahan pada skema Prisma selalu diikuti berkas migrasi baru lewat `prisma migrate dev`, tidak pernah mengedit migrasi lama yang sudah pernah dijalankan.
- Kalau sebuah tugas menyentuh aturan bisnis yang terdaftar di System_Design.md Bagian 8, periksa barisnya sebelum menandai tugas selesai.

---

## 7. Keputusan Terbuka Saat Ini

Satu satunya keputusan yang masih terbuka per pembaruan terakhir adalah jenis materi sebagai ENUM tetap, menunggu konfirmasi PJ Mata Kuliah, dengan asumsi sementara tetap memakai kolom teks bebas. Daftar lengkap dan statusnya selalu dirujuk dari Agents.md Bagian 3, bukan disalin ulang di sini, supaya tidak ada dua sumber yang bisa berbeda satu sama lain seiring waktu.

---

## 8. Cara Melapor ke Developer

Format pelaporan mengikuti Agents.md Bagian 7, sebutkan bagian dokumen yang spesifik, sajikan paling banyak tiga pilihan dengan konsekuensinya, beri rekomendasi jika ada, lalu tunggu konfirmasi sebelum melanjutkan bagian yang bergantung pada keputusan tersebut. Untuk tugas yang terdiri dari beberapa langkah, Claude mencatat progres lewat daftar tugas yang terlihat developer, bukan hanya menyebutkan di akhir bahwa semua sudah selesai tanpa jejak langkah di tengah jalan.

---

*Dokumen ini akan terus diperbarui mengikuti perubahan di Agents.md Bagian 3 dan dokumen lain yang dirujuknya.*
