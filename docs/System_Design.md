# System Design Document
## KelasKu, Rilis 1.0

---

## 1. Gambaran Umum dan Tujuan Dokumen

Architecture.md menjelaskan dari komponen apa KelasKu disusun dan di mana masing masing komponen itu berjalan. Dokumen ini melangkah satu tingkat lebih Sebelum mengerjakan apa pun, baca System_Design.md Bagian 2 secara
lengkap (2.1 sampai 2.13), Bagian 3.2, Bagian 7.2, Bagian 8, dan
Architecture.md Bagian 3 dan 5.

Jangan mulai menulis apa pun sebelum memahami dokumen dokumen ini.
Kalau ada hal yang tidak jelas atau bertentangan antar dokumen,
berhenti dan tanyakan dulu, jangan menebak sendiri, sesuai Agents.md
Bagian 7.

Tugas saya sekarang, menulis ulang apps/backend/prisma/schema.prisma
supaya berisi seluruh model data sesuai System_Design.md Bagian 2,
tanpa mengubah blok datasource dan generator yang sudah ada di berkas
itu dari tahap Inisialisasi Backend.

Ketentuan penulisan model.

1. Setiap model memakai nama PascalCase (MataKuliah, Mahasiswa, User,
   UserRole, Tugas, Materi, Kelompok, AnggotaKelompok, KasBulan,
   KasPembayaran, KasTransaksi), field memakai camelCase, dipetakan ke
   nama tabel dan kolom snake_case persis seperti di System_Design.md
   lewat @map pada field dan @@map pada model, supaya kode JavaScript
   yang nanti memakai Prisma Client tetap bisa memakai camelCase
   seperti dicontohkan di System_Design.md Bagian 6 (dikunciOleh,
   kasBulanId, dibatalkanAt, dan seterusnya).

2. Tipe data mengikuti tabel di System_Design.md persis, SERIAL jadi
   Int dengan @id @default(autoincrement()), VARCHAR(n) jadi String
   dengan @db.VarChar(n), CHAR(8) jadi String dengan @db.Char(8),
   TEXT jadi String tanpa anotasi tambahan, SMALLINT jadi Int dengan
   @db.SmallInt, TIMESTAMPTZ jadi DateTime dengan @db.Timestamptz(6),
   DATE jadi DateTime dengan @db.Date, TIME jadi DateTime dengan
   @db.Time(), BOOLEAN jadi Boolean.

3. Empat ENUM berikut, HariKuliah (SENIN, SELASA, RABU, KAMIS, JUMAT,
   SABTU) dipetakan ke nama tipe hari_kuliah lewat @@map, PeranUser
   (PJ, KETUA_KELAS, BENDAHARA) dipetakan ke nama tipe peran_user
   lewat @@map, KategoriTugas (TUGAS, UJIAN) dan JenisKasTransaksi
   (PEMASUKAN, PENGELUARAN, SALDO_AWAL) tidak perlu @@map, biarkan
   nama bawaan.

4. Kolom jenis pada model Materi tetap String biasa dengan
   @db.VarChar(20), BUKAN enum, karena ini masih keputusan terbuka di
   Agents.md Bagian 3, menunggu konfirmasi PJ Mata Kuliah.

5. Seluruh foreign key memakai perilaku bawaan Prisma (jangan menulis
   onDelete apa pun secara eksplisit kecuali memang diperlukan),
   supaya relasi wajib otomatis berperilaku RESTRICT dan relasi opsional
   otomatis berperilaku SetNull, sesuai katalog aturan bisnis
   System_Design.md Bagian 8 soal larangan hapus data yang masih
   direferensikan.

6. Tambahkan empat indeks performa berikut lewat @@index biasa,
   idx_tugas_matkul_deadline pada Tugas(matkulId, deadline),
   idx_materi_matkul pada Materi(matkulId, pertemuanKe),
   idx_transaksi_bulan pada KasTransaksi(kasBulanId, tanggal),
   idx_pembayaran_mahasiswa pada KasPembayaran(mahasiswaId). Jangan
   tambahkan idx_mahasiswa_aktif di sini, itu indeks parsial, disiapkan
   terpisah lewat SQL mentah di langkah berikutnya, bukan di
   schema.prisma, karena Prisma tidak mendukung klausa WHERE pada
   atribut @@index.

7. Jangan menambahkan constraint CHECK, indeks unik parsial, atau
   indeks idx_mahasiswa_aktif di schema.prisma ini. Keempatnya disiapkan
   di langkah terpisah lewat SQL mentah, bukan di berkas ini, karena
   bahasa skema Prisma tidak punya cara deklaratif untuk itu.

8. Setelah schema.prisma selesai, jalankan npx prisma format untuk
   merapikan urutan dan spasi, lalu npx prisma validate untuk
   memastikan skema sah secara sintaks. Jangan menjalankan
   prisma migrate dev atau perintah lain yang menyentuh basis data
   sungguhan, migrasi disiapkan di langkah terpisah berikutnya.

9. Sambil di sini, perbaiki satu kalimat kecil di System_Design.md
   Bagian 2, kalimat pembuka yang berbunyi "KelasKu memakai versi 10
   tabel" diubah jadi "KelasKu memakai versi 11 tabel", karena Bagian
   2.1 sampai 2.13 sebenarnya mencakup 11 tabel termasuk user_roles.
   Jangan ubah kalimat lain di paragraf itu.

Jangan menulis kode modul fitur, controller, service, atau endpoint
apa pun, itu bagian Fase 3, bukan tahap ini.dalam, menjelaskan bagaimana sistem harus berperilaku secara presisi, aturan apa yang wajib ditegakkan pada setiap operasi, dan bagaimana keamanan dijamin pada level data dan permintaan. Tujuannya supaya AI Agent tidak perlu menebak bentuk data, kode error, atau urutan langkah saat menulis kode, karena seluruhnya sudah ditetapkan di sini.

Tiga keputusan berikut sudah disepakati tim sebelum dokumen ini disusun, dan menjadi dasar beberapa bagian selanjutnya.

1. Saldo kas dihitung ulang penuh dari riwayat transaksi setiap diminta, tidak disimpan sebagai nilai berjalan, karena pada skala KelasKu keduanya sama cepatnya sementara hitung ulang jauh lebih aman dari risiko selisih data.
2. Pembatasan percobaan masuk (FR-4) menjadi satu satunya mekanisme pembatasan permintaan pada rilis 1.0. Pembatasan permintaan umum per alamat IP di seluruh endpoint dicatat sebagai rencana pengembangan, bukan dibangun sekarang.
3. Data referensi yang jarang berubah, seperti data mata kuliah dan dosen, diambil lewat kueri langsung ke basis data setiap diminta, tanpa lapisan cache di memori backend.

---

## 2. Skema Basis Data Final

Bagian ini adalah sumber kebenaran tunggal untuk `schema.prisma`, menggantikan dua versi skema yang pernah tercatat berbeda di SRS (12 tabel) dan Desain Data Tahap 3 (10 tabel). KelasKu memakai **versi 11 tabel**, dengan dosen dicatat sebagai teks pada data mata kuliah, dan status Tandai Selesai tugas tersimpan di peramban, bukan di tabel tersendiri, sesuai keputusan yang sudah diambil pada tahap Architecture.md.

### 2.1 mata_kuliah

| Kolom | Tipe | Keterangan |
|---|---|---|
| id | SERIAL, PK | |
| kode | VARCHAR(10), UNIQUE | |
| nama | VARCHAR(100) | |
| sks | SMALLINT | CHECK antara 1 dan 6 |
| dosen | VARCHAR(100) | Teks bebas, bukan relasi ke tabel lain |
| pj_id | INTEGER, FK ke users.id | Boleh kosong sebelum PJ ditetapkan |
| hari | ENUM hari_kuliah | senin sampai sabtu |
| jam_mulai | TIME | |
| jam_selesai | TIME | CHECK lebih besar dari jam_mulai |
| ruang | VARCHAR(20) | |
| moda | ENUM moda_perkuliahan | Bawaan LURING, nilai LURING atau DARING |

### 2.2 mahasiswa

| Kolom | Tipe | Keterangan |
|---|---|---|
| id | SERIAL, PK | |
| npm | CHAR(8), UNIQUE | CHECK hanya angka, 8 digit |
| nama | VARCHAR(100) | |
| aktif | BOOLEAN | Bawaan true |

### 2.3 users

| Kolom | Tipe | Keterangan |
|---|---|---|
| id | SERIAL, PK | |
| mahasiswa_id | INTEGER, FK ke mahasiswa.id, UNIQUE | Satu mahasiswa maksimal satu akun |
| username | VARCHAR(50), UNIQUE | Sama dengan NPM |
| password_hash | VARCHAR(255) | Hasil bcrypt cost 10 |
| harus_ganti_password | BOOLEAN | Bawaan true |
| gagal_login | SMALLINT | Bawaan 0, direset ke 0 setiap login berhasil |
| terkunci_sampai | TIMESTAMPTZ | Kosong jika tidak sedang terkunci |
| notif_dibaca_at | TIMESTAMPTZ | Lihat catatan di Bagian 5.4 |

Kolom peran tidak lagi disimpan sebagai satu kolom `role` pada tabel ini. Satu akun pengurus diizinkan memegang lebih dari satu peran sekaligus apabila merangkap jabatan, sehingga peran dipindah ke tabel terpisah `user_roles` yang dijelaskan di Bagian 2.13.

### 2.4 tugas

| Kolom | Tipe | Keterangan |
|---|---|---|
| id | SERIAL, PK | |
| matkul_id | INTEGER, FK ke mata_kuliah.id | |
| judul | VARCHAR(150) | |
| deskripsi | TEXT | |
| kategori | ENUM (TUGAS, UJIAN) | |
| tautan_lampiran | VARCHAR(500) | Boleh kosong, CHECK diawali http:// atau https:// |
| deadline | TIMESTAMPTZ | |
| created_by | INTEGER, FK ke users.id | |
| created_at | TIMESTAMPTZ | Bawaan waktu saat ini |

### 2.5 materi

| Kolom | Tipe | Keterangan |
|---|---|---|
| id | SERIAL, PK | |
| matkul_id | INTEGER, FK ke mata_kuliah.id | |
| jenis | VARCHAR(20) | Belum berupa ENUM, menunggu konfirmasi PJ |
| judul | VARCHAR(150) | |
| deskripsi | TEXT | |
| link | VARCHAR(500) | CHECK diawali http:// atau https:// |
| tanggal | DATE | |
| pertemuan_ke | SMALLINT | CHECK antara 1 dan 16 |

### 2.6 kelompok

| Kolom | Tipe | Keterangan |
|---|---|---|
| id | SERIAL, PK | |
| matkul_id | INTEGER, FK ke mata_kuliah.id | |
| nomor | SMALLINT | |
| nama | VARCHAR(50) | |
| terkunci | BOOLEAN | Bawaan false |
| jumlah_spin | SMALLINT | Bawaan 0 |
| dikunci_at | TIMESTAMPTZ | Kosong sebelum dikunci |
| dikunci_oleh | INTEGER, FK ke users.id | Kosong sebelum dikunci |

### 2.7 anggota_kelompok

| Kolom | Tipe | Keterangan |
|---|---|---|
| kelompok_id | INTEGER, PK gabungan, FK ke kelompok.id | |
| mahasiswa_id | INTEGER, PK gabungan, FK ke mahasiswa.id | |
| matkul_id | INTEGER, FK ke mata_kuliah.id | Disalin untuk keperluan constraint |

Constraint tambahan: `UNIQUE(mahasiswa_id, matkul_id)` memastikan satu mahasiswa hanya terdaftar pada satu kelompok untuk mata kuliah yang sama.

### 2.8 kas_bulan

| Kolom | Tipe | Keterangan |
|---|---|---|
| id | SERIAL, PK | |
| bulan | DATE, UNIQUE | Tanggal 1 setiap bulan |
| nominal_iuran | INTEGER | Rupiah tanpa desimal |

### 2.9 kas_pembayaran

| Kolom | Tipe | Keterangan |
|---|---|---|
| id | SERIAL, PK | |
| kas_bulan_id | INTEGER, FK ke kas_bulan.id | |
| mahasiswa_id | INTEGER, FK ke mahasiswa.id | |
| dibayar_at | TIMESTAMPTZ | |
| bukti_link | VARCHAR(500) | Boleh kosong untuk pembayaran tunai, CHECK diawali http:// atau https:// jika diisi |
| dicatat_oleh | INTEGER, FK ke users.id | |
| dibatalkan_at | TIMESTAMPTZ | Kosong berarti pembayaran masih berlaku |
| dibatalkan_oleh | INTEGER, FK ke users.id | |

Constraint tambahan yang perlu ditulis sebagai indeks unik parsial, bukan unique constraint biasa:

```sql
CREATE UNIQUE INDEX uq_pembayaran_aktif
ON kas_pembayaran (kas_bulan_id, mahasiswa_id)
WHERE dibatalkan_at IS NULL;
```

Alasan memakai indeks parsial, bukan `UNIQUE(kas_bulan_id, mahasiswa_id)` biasa, adalah karena pembatalan tidak menghapus baris lama. Jika memakai unique constraint biasa, mahasiswa yang pembayarannya dibatalkan tidak akan bisa dicatat ulang pembayarannya pada bulan yang sama, karena baris lama yang sudah dibatalkan tetap dihitung sebagai pelanggar keunikan. Indeks parsial ini hanya menegakkan keunikan pada baris yang belum dibatalkan, sehingga riwayat tetap utuh sekaligus aturan tidak boleh ada pembayaran ganda yang aktif tetap terjaga.

### 2.10 kas_transaksi

| Kolom | Tipe | Keterangan |
|---|---|---|
| id | SERIAL, PK | |
| kas_bulan_id | INTEGER, FK ke kas_bulan.id | |
| jenis | ENUM (PEMASUKAN, PENGELUARAN, SALDO_AWAL) | |
| tanggal | DATE | |
| keterangan | VARCHAR(200) | |
| nominal | INTEGER | CHECK lebih besar dari 0 |
| no_invoice | VARCHAR(50) | Dibuat oleh backend, lihat Bagian 3.4 |
| bukti_link | VARCHAR(500) | CHECK diawali http:// atau https:// jika diisi |
| dibatalkan_at | TIMESTAMPTZ | Kosong berarti transaksi masih berlaku |
| alasan_batal | VARCHAR(200) | Wajib diisi jika dibatalkan_at terisi |
| dicatat_oleh | INTEGER, FK ke users.id | |

Constraint tambahan di level basis data:

```sql
ALTER TABLE kas_transaksi
  ADD CONSTRAINT ck_bukti_wajib_pengeluaran
  CHECK (jenis != 'PENGELUARAN' OR bukti_link IS NOT NULL);

ALTER TABLE kas_transaksi
  ADD CONSTRAINT ck_alasan_batal_wajib
  CHECK (dibatalkan_at IS NULL OR alasan_batal IS NOT NULL);
```

### 2.11 Indeks

| Nama | Kolom | Kegunaan |
|---|---|---|
| idx_tugas_matkul_deadline | tugas(matkul_id, deadline) | Kalender dan notifikasi H-3 |
| idx_materi_matkul | materi(matkul_id, pertemuan_ke) | Materi per pertemuan |
| idx_mahasiswa_aktif | mahasiswa(id) WHERE aktif | Pengambilan mahasiswa aktif saat spin kelompok |
| idx_transaksi_bulan | kas_transaksi(kas_bulan_id, tanggal) | Riwayat dan rekap kas per bulan |
| idx_pembayaran_mahasiswa | kas_pembayaran(mahasiswa_id) | Status bayar per mahasiswa |

Primary key dan constraint UNIQUE secara otomatis membentuk indeksnya sendiri, sehingga tidak perlu didaftarkan ulang di sini.

### 2.12 Penempatan Logika Bisnis

Slide Desain Data Tahap 3 sebelumnya mengusulkan sejumlah view, trigger, dan stored procedure di level PostgreSQL (`trg_no_invoice`, `trg_cek_saldo`, `sp_void_transaksi`, dan seterusnya). KelasKu **tidak memakai pendekatan ini**. Seluruh logika bisnis, termasuk pembuatan nomor invoice, perhitungan saldo, dan pembatalan transaksi, ditempatkan di lapisan service Express, sejalan dengan prinsip yang sudah ditetapkan di Architecture.md bahwa aturan bisnis harus berada di satu tempat yang bisa dibaca dan diubah AI Agent lewat kode JavaScript, bukan tersebar antara kode aplikasi dan skrip SQL yang terpisah. Basis data pada KelasKu hanya menjalankan peran sebagai penyimpan data dan penegak constraint struktural (primary key, foreign key, unique, check), bukan sebagai tempat logika bisnis.

### 2.13 user_roles

Tabel ini menggantikan kolom `role` tunggal yang sebelumnya ada di `users`, supaya satu akun bisa memegang lebih dari satu peran sekaligus, sesuai kebutuhan pengurus yang merangkap jabatan, misalnya Bendahara yang juga menjabat PJ Mata Kuliah.

| Kolom | Tipe | Keterangan |
|---|---|---|
| user_id | INTEGER, PK gabungan, FK ke users.id | |
| role | ENUM peran_user, PK gabungan | PJ, KETUA_KELAS, BENDAHARA |

Primary key gabungan pada `(user_id, role)` mencegah peran yang sama tercatat dua kali untuk akun yang sama, sementara tetap mengizinkan satu akun memiliki beberapa baris dengan peran berbeda. Saat autentikasi, backend mengambil seluruh baris `user_roles` milik akun tersebut dan menuliskannya sebagai daftar peran pada token JWT, bukan nilai tunggal.

### 2.14 push_subscription

| Kolom | Tipe | Keterangan |
|---|---|---|
| id | SERIAL, PK | |
| endpoint | TEXT, UNIQUE | Alamat endpoint push dari peramban pengguna |
| p256dh | TEXT | Kunci publik enkripsi payload milik peramban |
| auth | TEXT | Rahasia autentikasi subscription milik peramban |
| created_at | TIMESTAMPTZ | Waktu subscription dibuat |

Tabel ini sengaja tidak bertaut ke `users` karena notifikasi bersifat siaran untuk semua pengguna (termasuk Anggota tanpa akun), bukan personalisasi per pengguna.

---

## 3. Strategi Koneksi dan Pengelolaan Data

### 3.1 Prisma Client sebagai Singleton

Prisma Client diinisialisasi satu kali per instance fungsi backend yang aktif dan dipakai ulang di seluruh permintaan yang ditangani instance tersebut, bukan dibuat baru setiap ada permintaan masuk.

```js
// lib/prisma.js
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

module.exports = prisma;
```

Seluruh modul mengimpor instance yang sama ini. Pola ini wajib diikuti karena Supabase paket Free membatasi jumlah koneksi ke basis data, dan membuat instance baru di setiap permintaan akan menghabiskan kuota tersebut dengan cepat, terutama saat fungsi backend baru aktif dari cold start dan menerima beberapa permintaan hampir bersamaan.

### 3.2 Pemisahan Koneksi Pooler dan Koneksi Langsung

Variabel lingkungan `DATABASE_URL` memakai Transaction Pooler pada port 6543 dan dipakai oleh Prisma Client untuk seluruh kueri aplikasi. Variabel `DIRECT_URL` memakai koneksi langsung pada port 5432 dan hanya dipakai perintah `prisma migrate` saat menjalankan migrasi skema. AI Agent tidak diperkenankan memakai `DIRECT_URL` untuk kueri aplikasi biasa dengan alasan performa, karena pooler sudah dirancang menangani pola koneksi pendek dan berulang seperti pada REST API.

### 3.3 Tanpa Cache di Memori Backend

Data referensi seperti daftar mata kuliah, jadwal, dan dosen diambil lewat kueri langsung ke basis data setiap kali diminta, tanpa lapisan cache tambahan di proses backend. Keputusan ini diambil karena skala data KelasKu kecil dan kueri langsung dengan indeks yang sudah dirancang di Bagian 2.11 sudah cukup cepat untuk target performa di PRD.md, sehingga kerumitan tambahan berupa cache dan penanganan data yang perlu disegarkan tidak memberi manfaat nyata pada rilis 1.0.

### 3.4 Perhitungan Saldo Kas dan Nomor Invoice

Saldo, total pemasukan, total pengeluaran, dan persentase pelunasan untuk satu bulan dihitung ulang penuh setiap diminta, lewat agregasi `SUM` terhadap baris `kas_transaksi` dan `kas_pembayaran` yang belum dibatalkan pada bulan tersebut, dijalankan di dalam satu fungsi service `hitungRekapKas(kasBulanId)`. Tidak ada kolom saldo yang disimpan dan diperbarui tiap transaksi.

Nomor invoice pada transaksi dibuat oleh service saat transaksi baru disimpan, memakai format `INV-{kode_bulan}-{urutan}`, dengan urutan dihitung dari jumlah transaksi yang sudah ada pada bulan yang sama, bukan lewat trigger basis data, sejalan dengan Bagian 2.12.

### 3.5 Kebijakan Header Cache HTTP

| Jenis Respons | Kebijakan |
|---|---|
| Aset statis frontend (JS, CSS hasil build Vite) | Cache jangka panjang di peramban, ditangani otomatis oleh Vercel karena setiap build menghasilkan nama berkas unik |
| Seluruh respons REST API | `Cache-Control: no-store`, supaya peramban atau proxy jaringan tidak pernah menyimpan dan menyajikan data kas, kelompok, atau tugas yang sudah usang |

---

## 4. Kontrak API

Tabel berikut melengkapi Tabel 5.1 pada SRS dengan rincian bentuk permintaan, respons, dan kode status, mengikuti format JSON dengan header `Authorization: Bearer <token>` untuk endpoint yang memerlukan sesi.

### 4.1 Autentikasi

| Metode | Endpoint | Akses | Body Permintaan | Respons Sukses |
|---|---|---|---|---|
| POST | /api/auth/login | Publik | `{ npm, password }` | 200, `{ token, roles, harusGantiPassword }`, dengan `roles` berupa larik karena satu akun bisa memegang lebih dari satu peran |
| POST | /api/auth/ganti-password | Pengurus | `{ passwordLama, passwordBaru }` | 200, `{ message }` |

Contoh respons gagal login:
```json
{ "error": { "message": "NPM atau password salah" } }
```
dengan kode 401, dan tanpa menyebut apakah NPM atau password yang keliru, sesuai FR-3 yang masih berstatus sementara. Jika akun sedang terkunci, respons memakai kode 423 dengan pesan yang menyebut sisa waktu kunci.

### 4.2 Halaman Utama

| Metode | Endpoint | Akses | Respons Sukses |
|---|---|---|---|
| GET | /api/dashboard | Publik | 200, `{ kalender, jadwalHariIni, ringkasanKas, notifikasi }` |

Struktur `notifikasi` berisi seluruh tugas dengan deadline dalam rentang tiga hari ke depan, tanpa menyaring status selesai, karena status tersebut hanya diketahui frontend lewat local storage, dijelaskan lebih lanjut di Bagian 9.

### 4.3 Data Kelas

| Metode | Endpoint | Akses | Body Permintaan | Respons |
|---|---|---|---|---|
| GET | /api/mahasiswa | Publik | | 200, larik `{ id, npm, nama, aktif }` |
| GET | /api/mahasiswa/:id | Ketua Kelas | | 200, data mahasiswa `{ id, npm, nama, aktif }`, dipakai untuk mengisi formulir edit |
| POST | /api/mahasiswa | Ketua Kelas | `{ npm, nama }` | |
| PUT | /api/mahasiswa/:id | Ketua Kelas | field yang diubah | |
| PUT | /api/mahasiswa/:id/status | Ketua Kelas | `{ aktif }` | |
| GET | /api/mata-kuliah | Publik | |
| POST, PUT, DELETE | /api/mata-kuliah(/:id) | Ketua Kelas | `{ kode, nama, sks, dosen, pjId, hari, jamMulai, jamSelesai, ruang }` |
| PUT | /api/users/:id/reset-password | Ketua Kelas | |
| GET | /api/users | Ketua Kelas | | 200, larik `{ id, nama, roles }`, daftar akun pengurus untuk kebutuhan pemilihan PJ mata kuliah |

Permintaan DELETE pada `/api/mata-kuliah/:id` yang masih memiliki tugas, materi, atau kelompok terkait akan ditolak oleh foreign key di basis data, diterjemahkan backend menjadi respons 409 dengan pesan yang menyebut alasan penolakan, bukan meneruskan pesan error PostgreSQL mentah ke klien. Endpoint `GET /api/users` sengaja dibatasi khusus Ketua Kelas, berbeda dari pola GET publik pada endpoint lain di tabel ini, karena mengembalikan daftar akun pengurus beserta perannya, bukan data referensi netral seperti mata kuliah atau jadwal.

### 4.4 Tugas dan Materi

| Metode | Endpoint | Akses | Body Permintaan |
|---|---|---|---|
| GET | /api/tugas?matkul=&kategori= | Publik | |
| POST | /api/tugas | PJ (mata kuliahnya), Ketua Kelas | `{ matkulId, judul, deskripsi, kategori, tautanLampiran, deadline }` |
| PUT, DELETE | /api/tugas/:id | PJ (mata kuliahnya), Ketua Kelas | |
| GET, POST, PUT, DELETE | /api/materi(/:id) | sama seperti tugas | `{ matkulId, jenis, judul, deskripsi, link, tanggal, pertemuanKe }` |

Permintaan POST /api/tugas dengan `deadline` yang sudah lewat waktu saat ini ditolak dengan kode 400 dan pesan `"Deadline tidak boleh sudah lewat"`.

### 4.5 Pembagian Kelompok

| Metode | Endpoint | Akses | Body Permintaan |
|---|---|---|---|
| GET | /api/kelompok?matkul= | Publik | |
| POST | /api/kelompok/:matkulId/spin | PJ (mata kuliahnya), Ketua Kelas | `{ jumlahKelompok, dikecualikan: [mahasiswaId] }` |
| POST | /api/kelompok/:matkulId/kunci | PJ (mata kuliahnya), Ketua Kelas | |
| POST | /api/kelompok/:matkulId/buka-kunci | PJ (mata kuliahnya), Ketua Kelas | |

Permintaan spin pada kelompok yang sudah terkunci ditolak dengan kode 409 dan pesan `"Hasil kelompok untuk mata kuliah ini sudah dikunci"`. Untuk mengacak ulang hasil yang sudah dikunci, PJ mata kuliah terkait atau Ketua Kelas dapat membuka kuncinya terlebih dahulu lewat `POST /api/kelompok/:matkulId/buka-kunci`.

### 4.6 Kas Kelas

| Metode | Endpoint | Akses | Body Permintaan |
|---|---|---|---|
| GET | /api/kas/:bulan | Publik | Format bulan YYYY-MM |
| POST | /api/kas/saldo-awal | Bendahara | `{ nominal }` |
| POST | /api/kas/:bulan/bayar | Bendahara | `{ mahasiswaId, buktiLink }` |
| PUT | /api/kas/pembayaran/:id/batal | Bendahara | |
| POST | /api/kas/:bulan/transaksi | Bendahara | `{ jenis, tanggal, keterangan, nominal, buktiLink }` |
| PUT | /api/kas/transaksi/:id/batal | Bendahara | `{ alasan }` |

Permintaan pencatatan pembayaran yang melanggar indeks unik parsial pada Bagian 2.9 ditangkap backend lewat kode error Prisma `P2002`, diterjemahkan menjadi respons 409 dengan pesan `"Pembayaran untuk mahasiswa ini pada bulan ini sudah tercatat"`, bukan meneruskan pesan teknis basis data ke klien.

### 4.7 Notifikasi Push

| Metode | Endpoint | Akses | Body Permintaan |
|---|---|---|---|
| POST | /api/notifikasi-push/subscribe | Publik | `{ endpoint, keys: { p256dh, auth } }` |
| DELETE | /api/notifikasi-push/subscribe | Publik | `{ endpoint }` |
| POST | /api/notifikasi-push/kirim-pengingat-deadline | Internal (header `Authorization: Bearer <CRON_SECRET>`, dipanggil Vercel Cron, bukan pengguna) | Tanpa body |

---

## 5. Mesin Status

### 5.1 Status Kelompok per Mata Kuliah

```
BELUM_DIBUAT --(spin pertama)--> DRAFT --(spin ulang)--> DRAFT
DRAFT --(kunci hasil)--> TERKUNCI
TERKUNCI --(buka kunci oleh PJ matkul terkait / Ketua Kelas)--> DRAFT
```

Status ini disimpulkan dari kolom `terkunci` dan ada tidaknya baris `kelompok` untuk mata kuliah tersebut, bukan kolom status tersendiri. Permintaan spin maupun kunci terhadap kelompok berstatus TERKUNCI selalu ditolak sampai kuncinya dibuka kembali via endpoint buka kunci, diperiksa di dalam transaksi yang sama dengan penulisan, dijelaskan di Bagian 6.1.

### 5.2 Status Pembayaran Iuran per Mahasiswa per Bulan

```
BELUM_BAYAR --(catat pembayaran)--> SUDAH_BAYAR
SUDAH_BAYAR --(batalkan)--> BELUM_BAYAR (baris lama tetap tersimpan, ditandai dibatalkan_at)
BELUM_BAYAR --(catat pembayaran ulang)--> SUDAH_BAYAR (baris baru)
```

Status SUDAH_BAYAR ditentukan dari ada tidaknya baris `kas_pembayaran` dengan `dibatalkan_at` kosong untuk kombinasi mahasiswa dan bulan tersebut, bukan dari kolom status eksplisit.

### 5.3 Status Transaksi Kas

```
AKTIF --(batalkan dengan alasan)--> DIBATALKAN
DIBATALKAN (status akhir, tidak bisa diaktifkan kembali atau diubah)
```

Koreksi kesalahan transaksi yang sudah dibatalkan dilakukan dengan mencatat transaksi baru yang benar, bukan mengaktifkan kembali transaksi yang sudah dibatalkan.

### 5.4 Status Akun Terkunci

```
TIDAK_TERKUNCI --(5 kali gagal berturut turut)--> TERKUNCI selama 15 menit
TERKUNCI --(15 menit berlalu, dicek saat percobaan masuk berikutnya)--> TIDAK_TERKUNCI
TIDAK_TERKUNCI --(1 kali berhasil masuk)--> gagal_login direset ke 0
```

Tidak ada proses terjadwal yang membuka kunci secara aktif. Pemeriksaan `terkunci_sampai` dibandingkan terhadap waktu saat ini hanya dilakukan pada saat ada percobaan masuk baru.

### 5.5 Penanda Notifikasi Sudah Dilihat

Kolom `notif_dibaca_at` pada tabel `users` hanya dimiliki pengurus yang memiliki akun. Anggota tidak memiliki baris di tabel `users` karena mengakses tanpa login, sehingga tidak ada tempat di server untuk menyimpan kapan seorang Anggota terakhir membuka daftar notifikasi.

**Catatan keputusan turunan.** Untuk menjaga perilaku yang konsisten antara Anggota dan pengurus, penanda notifikasi sudah dilihat disimpan di local storage peramban untuk seluruh pengguna, mengikuti pola yang sama dengan status Tandai Selesai tugas yang sudah disepakati di Architecture.md. Kolom `notif_dibaca_at` pada tabel `users` tetap dipertahankan di skema sebagai cadangan untuk kebutuhan pengurus di masa depan, tetapi tidak dipakai aktif oleh logika notifikasi pada rilis 1.0. Ini keputusan yang saya ambil demi konsistensi dengan pola yang sudah disetujui, bukan keputusan baru yang terpisah, tetapi tetap perlu diketahui tim karena mengubah cara kolom tersebut dipakai dibanding yang tersirat di SRS.

---

## 6. Alur Teknis Operasi Kritis

### 6.1 Penguncian Hasil Kelompok

Mencegah dua permintaan kunci atau permintaan spin dan kunci yang datang hampir bersamaan saling menimpa.

```js
async function kunciHasil(matkulId, userId) {
  return prisma.$transaction(async (tx) => {
    const kelompok = await tx.kelompok.findFirst({
      where: { matkulId },
    });

    if (!kelompok || kelompok.terkunci) {
      throw new AppError('Hasil kelompok sudah dikunci atau belum dibuat', 409);
    }

    return tx.kelompok.updateMany({
      where: { matkulId },
      data: { terkunci: true, dikuncAt: new Date(), dikunciOleh: userId },
    });
  });
}
```

Pemeriksaan status `terkunci` dan penulisan status baru berada di dalam transaksi database yang sama, sehingga permintaan kedua yang datang hampir bersamaan akan menunggu transaksi pertama selesai, lalu menemukan status sudah berubah dan ditolak, bukan membaca status lama yang belum diperbarui.

### 6.2 Pencatatan Pembayaran Kas

```js
async function catatPembayaran(kasBulanId, mahasiswaId, buktiLink, userId) {
  try {
    return await prisma.kasPembayaran.create({
      data: { kasBulanId, mahasiswaId, buktiLink, dicatatOleh: userId, dibayarAt: new Date() },
    });
  } catch (err) {
    if (err.code === 'P2002') {
      throw new AppError('Pembayaran untuk mahasiswa ini pada bulan ini sudah tercatat', 409);
    }
    throw err;
  }
}
```

Kegagalan constraint pada indeks unik parsial (Bagian 2.9) ditangkap dan diterjemahkan menjadi pesan yang bisa dipahami Bendahara, bukan diteruskan sebagai pesan teknis basis data.

### 6.3 Perhitungan Rekap Kas

```js
async function hitungRekapKas(kasBulanId) {
  const transaksi = await prisma.kasTransaksi.findMany({
    where: { kasBulanId, dibatalkanAt: null },
  });

  const pemasukan = transaksi.filter((t) => t.jenis === 'PEMASUKAN' || t.jenis === 'SALDO_AWAL')
    .reduce((total, t) => total + t.nominal, 0);
  const pengeluaran = transaksi.filter((t) => t.jenis === 'PENGELUARAN')
    .reduce((total, t) => total + t.nominal, 0);

  const totalMahasiswaAktif = await prisma.mahasiswa.count({ where: { aktif: true } });
  const sudahBayar = await prisma.kasPembayaran.count({
    where: { kasBulanId, dibatalkanAt: null },
  });

  return {
    totalPemasukan: pemasukan,
    totalPengeluaran: pengeluaran,
    saldoAkhir: pemasukan - pengeluaran,
    persentasePelunasan: totalMahasiswaAktif === 0 ? 0 : (sudahBayar / totalMahasiswaAktif) * 100,
  };
}
```

Fungsi ini dipanggil setiap kali endpoint `/api/kas/:bulan` diminta, tanpa menyimpan hasilnya ke kolom tersendiri, sesuai keputusan di Bagian 3.4.

---

## 7. Desain Keamanan

### 7.1 Matriks Hak Akses per Endpoint

| Kelompok Endpoint | Anggota (tanpa login) | PJ Mata Kuliah | Ketua Kelas | Bendahara |
|---|---|---|---|---|
| Lihat data (GET) pada seluruh modul | Boleh | Boleh | Boleh | Boleh |
| Kelola mahasiswa, mata kuliah, akun | Tidak boleh | Tidak boleh | Boleh | Tidak boleh |
| Kelola tugas, materi, kelompok mata kuliah sendiri | Tidak boleh | Boleh | Boleh (semua mata kuliah) | Tidak boleh |
| Kelola kas (saldo awal, pembayaran, transaksi) | Tidak boleh | Tidak boleh | Tidak boleh | Boleh |

Satu pengecualian pada baris pertama tabel di atas, `GET /api/users` dibatasi khusus Ketua Kelas, tidak mengikuti pola umum "lihat data selalu boleh", karena endpoint ini mengembalikan identitas akun pengurus dan peran mereka, bukan data referensi netral.

Pemeriksaan ini dilakukan middleware `authorize`, dan untuk modul tugas, materi, dan kelompok, pemeriksaan tambahan memastikan PJ hanya mengelola mata kuliah dengan `pjId` yang cocok dengan id penggunanya sendiri, bukan sekadar memeriksa peran secara umum. Pengecualian sempit, PJ Mata Kuliah diizinkan mengubah KHUSUS field moda (Luring/Daring) pada mata kuliah yang menjadi tanggung jawabnya sendiri, lewat endpoint terpisah PUT /api/mata-kuliah/:id/moda, field lain pada mata kuliah tetap tertutup bagi PJ.

### 7.2 Validasi Tautan Eksternal

Seluruh kolom tautan (`tautan_lampiran`, `link` pada materi, `bukti_link`) divalidasi dengan pola yang sama di dua lapisan, skema Zod di backend dan constraint CHECK di basis data, keduanya menolak nilai yang tidak diawali `http://` atau `https://`. Ini mencegah skema tautan lain seperti `javascript:` tersisipkan ke basis data lalu berpotensi dieksekusi saat dirender di frontend.

### 7.3 Konsolidasi Jejak Audit

| Kolom | Tabel | Mencatat |
|---|---|---|
| created_by, created_at | tugas | Siapa dan kapan tugas dibuat |
| dicatat_oleh | kas_pembayaran, kas_transaksi | Siapa yang mencatat pembayaran atau transaksi |
| dibatalkan_oleh, dibatalkan_at | kas_pembayaran | Siapa dan kapan pembatalan dilakukan |
| alasan_batal, dibatalkan_at | kas_transaksi | Alasan dan waktu pembatalan transaksi |
| dikunci_oleh, dikunci_at | kelompok | Siapa dan kapan kelompok dikunci |

Seluruh kolom ini wajib diisi backend secara otomatis dari identitas pengguna pada token JWT, tidak pernah diminta sebagai input manual dari klien, untuk mencegah seseorang mengatasnamakan pengguna lain.

### 7.4 Kepatuhan terhadap UU Nomor 27 Tahun 2022

SRS sebelumnya memiliki dua bagian yang saling bertentangan soal data pribadi mahasiswa, FR-21 menyebut seluruh pengguna termasuk Anggota tanpa login boleh melihat email dan nomor HP, sementara NFR-17 menyebut data pribadi hanya boleh diakses pihak yang berwenang.

**Keputusan final (diperbarui pasca QA Fase 7).** Setelah sebelumnya memisahkan tampilan daftar dan detail, tim memutuskan untuk **menghapus sepenuhnya kolom `email` dan `no_hp` dari tabel `mahasiswa`, API, serta formulir antarmuka**, karena data kontak pribadi mahasiswa tidak dibutuhkan oleh fungsi inti KelasKu. Dengan tidak menyimpan `email` dan `no_hp` sama sekali di basis data, risiko kebocoran data pribadi mahasiswa tereliminasi sepenuhnya sekaligus menjaga kepatuhan terhadap UU Nomor 27 Tahun 2022.

### 7.5 Pembatasan Permintaan

Rilis 1.0 hanya memakai penguncian akun setelah lima kali gagal masuk berturut turut (FR-4) sebagai mekanisme pembatasan permintaan, diterapkan khusus pada endpoint login. Pembatasan permintaan umum per alamat IP di seluruh endpoint lain dicatat sebagai rencana pengembangan pada Architecture.md Bagian 10, bukan dibangun sekarang, dengan pertimbangan skala pengguna yang kecil dan jaringan yang dipakai sebagian besar jaringan kampus atau rumah, bukan target serangan otomatis berskala besar.

---

## 8. Katalog Aturan Bisnis dan Invarian Data

| Aturan | Ditegakkan di | Sumber |
|---|---|---|
| NPM mahasiswa dan username unik | Basis data (UNIQUE) dan Zod | FR-16 |
| Kode mata kuliah unik | Basis data (UNIQUE) | FR-19 |
| Jam selesai mata kuliah lebih besar dari jam mulai | Basis data (CHECK) | FR-19 |
| Mahasiswa dengan riwayat kas atau kelompok tidak bisa dihapus permanen | Basis data (FK tanpa CASCADE, bawaan RESTRICT) dan lapisan aplikasi menyembunyikan tombol hapus | FR-18 |
| Mata kuliah dengan tugas, materi, atau kelompok tidak bisa dihapus | Basis data (FK RESTRICT) | FR-21 |
| Larangan hapus dosen yang masih mengampu mata kuliah | Tidak berlaku lagi, karena dosen sudah menjadi kolom teks, bukan entitas relasional, sejak keputusan di Architecture.md | Perubahan dari SRS awal |
| Tugas tidak boleh disimpan dengan deadline yang sudah lewat | Lapisan aplikasi (service), tidak bisa diwakilkan ke CHECK karena melibatkan waktu saat ini | FR-24 |
| Kelompok yang sudah terkunci tidak menerima perubahan apa pun sampai dibuka kuncinya oleh PJ matkul terkait atau Ketua Kelas | Lapisan aplikasi di dalam transaksi database (Bagian 6.1) | FR-34 |
| Satu mahasiswa hanya satu kelompok per mata kuliah | Basis data (UNIQUE pada anggota_kelompok) | FR-32 |
| Tidak ada pembayaran ganda yang aktif per mahasiswa per bulan | Basis data (indeks unik parsial, Bagian 2.9) | FR-38 |
| Transaksi kas tidak bisa dihapus | Lapisan aplikasi, tidak ada endpoint DELETE yang disediakan | FR-41 |
| Transaksi pengeluaran wajib menyertakan bukti | Basis data (CHECK) | FR-40 |
| Nominal transaksi harus lebih besar dari nol | Basis data (CHECK) | FR-40 |
| Satu akun dapat memegang lebih dari satu peran, tetapi tidak boleh mencatat peran yang sama dua kali | Basis data (primary key gabungan pada user_roles, Bagian 2.13) | FR-6 |
| Data pribadi kontak mahasiswa (`email` dan `no_hp`) tidak disimpan | Kolom dihapus dari skema basis data, API, dan UI | System_Design.md Bagian 7.4 |
| Perubahan anggota kelompok setelah hasil dikunci ditangani manual oleh Ketua Kelas di luar antarmuka aplikasi pada rilis 1.0, bukan lewat endpoint khusus | Proses operasional tim, bukan ditegakkan sistem | Diwarisi dari tahap analisis awal |
| Moda perkuliahan (Luring/Daring) hanya bisa diubah Ketua Kelas atau PJ pemilik mata kuliah tersebut | Lapisan aplikasi (pastikanBolehKelolaMataKuliah) | Keputusan tambahan pasca Go Live |
| Push notifikasi dikirim ke seluruh subscription aktif setiap tugas atau materi baru dibuat, terlepas dari jarak deadline/tanggalnya, dan kegagalan pengiriman tidak pernah menggagalkan pembuatan data | Lapisan aplikasi (tugas.service.js, materi.service.js) | Panduan_Tambahan_Notifikasi_Push.md |

---

## 9. Spesifikasi Notifikasi dan Waktu

Notifikasi deadline dihitung dengan jendela bergerak relatif terhadap waktu saat permintaan diterima, bukan dibulatkan ke tengah malam, supaya tidak ada ambiguitas penghitungan hari.

```sql
deadline >= NOW() AND deadline <= NOW() + INTERVAL '3 days'
```

Karena status Tandai Selesai tersimpan di local storage peramban dan tidak diketahui backend, perhitungan notifikasi dibagi menjadi dua tahap. Backend selalu mengembalikan seluruh tugas yang deadline-nya berada dalam rentang tiga hari ke depan, tanpa mengetahui mana yang sudah ditandai selesai oleh pengguna tertentu. Frontend kemudian menyaring daftar tersebut terhadap data local storage miliknya sendiri sebelum menampilkan badge jumlah notifikasi maupun daftar notifikasi ke pengguna. Pola yang sama berlaku untuk seluruh pengguna, baik Anggota maupun pengurus, karena keduanya memakai mekanisme local storage yang sama di peramban masing masing.

Seluruh kolom waktu tersimpan sebagai TIMESTAMPTZ yang secara bawaan dikelola PostgreSQL dalam UTC, dan dikonversi ke zona waktu Indonesia Barat hanya saat ditampilkan di frontend, tidak pernah disimpan dalam zona waktu lokal di basis data.

---

## 10. Format Respons dan Katalog Kode Error

### 10.1 Bentuk Respons

Respons berhasil mengembalikan data secara langsung sebagai objek atau larik JSON sesuai konteks endpoint. Respons gagal selalu mengikuti bentuk berikut.

```json
{ "error": { "message": "Penjelasan singkat yang bisa dipahami pengguna" } }
```

Untuk kegagalan validasi Zod, bentuknya diperluas dengan rincian per kolom.

```json
{ "error": { "message": "Data yang dikirim tidak valid", "fields": { "npm": "NPM harus terdiri dari 8 digit angka" } } }
```

### 10.2 Katalog Kode Status

| Kode | Dipakai untuk |
|---|---|
| 200 | Permintaan berhasil, data dikembalikan |
| 201 | Data baru berhasil dibuat |
| 400 | Kegagalan validasi Zod pada data masukan |
| 401 | Token tidak ada, tidak valid, atau kredensial login salah |
| 403 | Token valid tetapi peran pengguna tidak diizinkan mengakses aksi tersebut |
| 404 | Data yang diminta tidak ditemukan |
| 409 | Konflik aturan bisnis, seperti pembayaran ganda, kelompok terkunci, atau mata kuliah masih memiliki tugas saat akan dihapus |
| 423 | Akun sedang terkunci akibat percobaan masuk gagal berulang |
| 500 | Kegagalan tak terduga di server, ditangani middleware error terpusat |

---

## 11. Keterbatasan Sistem dan Dampaknya terhadap Desain

| Keterbatasan | Dampak pada Desain |
|---|---|
| Status Tandai Selesai tersimpan di local storage, bukan di server | Notifikasi dihitung dua tahap, backend mengembalikan data mentah, frontend menyaring berdasarkan local storage, lihat Bagian 9 |
| Tidak ada penjadwalan otomatis (cron) di backend | Seluruh perhitungan notifikasi dan rekap kas dilakukan saat permintaan diterima, bukan disiapkan lebih dulu oleh proses latar belakang |
| Fungsi backend Vercel dapat mengalami cold start setelah periode tanpa lalu lintas | Tidak ada upaya menjaga fungsi tetap hangat lewat ping buatan, keterlambatan diterima sebagai batasan dan ditangani lewat indikator pemuatan di frontend, bukan dihindari |
| Supabase paket Free membatasi penyimpanan 500 MB dan koneksi | Tidak ada fitur unggah berkas, lampiran disimpan sebagai tautan eksternal, dan Prisma Client dipakai sebagai singleton untuk menjaga jumlah koneksi tetap rendah |
| Data dosen berupa teks bebas, bukan entitas tersendiri | Larangan hapus dosen yang masih mengampu mata kuliah tidak lagi berlaku, dicatat sebagai perubahan cakupan dari SRS awal |

---

*Dokumen ini akan terus diperbarui seiring keputusan teknis baru yang muncul selama pengembangan, termasuk keputusan terbuka pada Bagian 7.4 yang masih menunggu konfirmasi tim.*
