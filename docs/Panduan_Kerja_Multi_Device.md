# Panduan Kerja Bergantian Antar Device untuk KelasKu

Panduan ini terpisah dari Roadmap.md, karena ini soal cara kerja
(workflow) saat lebih dari satu orang atau lebih dari satu device
mengerjakan proyek yang sama, bukan tahap pengembangan fitur. Berlaku
untuk seluruh sisa proyek, setiap kali ada anggota tim yang berpindah
device, atau setiap kali dua anggota tim bekerja di waktu yang
berdekatan.

## Satu Keputusan yang Perlu Disepakati Tim Sebelum Mulai

KelasKu, sesuai Architecture.md dan System_Design.md, hanya memakai
**satu** basis data PostgreSQL di Supabase, diakses langsung lewat
Prisma dari backend, tanpa basis data lokal terpisah di tiap device.
Ini berbeda dari proyek yang pernah Anda kerjakan sebelumnya, yang
memisahkan basis data lokal per device dari basis data cloud
development dan production.

Konsekuensinya, kalau dua anggota tim menjalankan migrasi skema yang
berbeda secara hampir bersamaan, keduanya menulis ke basis data yang
sama persis, bukan ke salinan masing masing. Ini perlu disepakati salah
satu dari dua opsi berikut sebelum tim mulai bekerja paralel.

- **Opsi A, tetap satu basis data bersama (dipakai sebagai dasar panduan ini).**
  Lebih sederhana, tidak menambah biaya atau langkah setup, tapi
  mengharuskan tim disiplin memakai aturan di Bagian B.3 soal migrasi.
- **Opsi B, tambahkan satu proyek Supabase kedua khusus development.**
  Proyek production (data sungguhan kelas 3KA10) dipisah dari proyek
  development (tempat tim bereksperimen), keduanya tetap gratis di
  tingkat Supabase Free. Lebih aman dari tabrakan data, tapi menambah
  satu set variabel lingkungan lagi yang perlu dikelola, dan baru
  bermanfaat kalau tim mulai sering saling mengganggu data uji satu
  sama lain.

Panduan ini saya tulis mengikuti Opsi A, karena itu yang sesuai dengan
dokumen yang sudah ada. Kalau di tengah jalan tim merasa sering
bertabrakan, beri tahu saya, dan panduan ini bisa diperbarui mengikuti
Opsi B tanpa mengubah kode aplikasi, hanya menambah proyek dan variabel
lingkungan baru.

---

## Prinsip Dasar

Git/GitHub menyinkronkan **kode dan riwayat migration Prisma** antar
device secara otomatis lewat push/pull. Beberapa hal berikut **tidak**
ikut tersinkron lewat git, dan itu sumber masalah kalau tidak disiapkan
dengan benar.

1. File `.env` di backend dan `.env.local` di frontend, kunci rahasia,
   sengaja tidak masuk git.
2. `node_modules` di kedua aplikasi, selalu di-generate ulang per
   device, tidak masalah.
3. Sesi login aplikasi KelasKu (token JWT di local storage browser),
   wajar beda tiap device atau peramban.

Basis data PostgreSQL di Supabase sudah otomatis sama persis di seluruh
device, karena memang satu basis data cloud yang sama, bukan salinan
per device, tidak perlu disiapkan ulang satu per satu. Justru karena
"sama persis" inilah kehati hatian soal migrasi di Bagian B.3 penting
dipatuhi, bukan diabaikan karena dikira otomatis aman.

---

## Bagian A, Persiapan Satu Kali di Device Baru

Langkah berikut ditulis untuk Windows. Kalau device yang dipakai ternyata
memakai macOS atau Linux, beri tahu saya, karena beberapa perintah
instalasi akan sedikit berbeda.

### A.1, Cek Versi Node.js, Samakan dengan Device yang Sudah Dipakai

1. Di device yang sudah dipakai, buka terminal di folder proyek,
   jalankan:
   ```
   node -v
   ```
   Catat angkanya, misalnya `v20.11.1`.
2. Cek juga `package.json` di `apps/backend` dan `apps/frontend`, kalau
   ada bagian `"engines": { "node": "..." }`, itu versi resmi yang
   disyaratkan, pakai sebagai acuan utama.
3. Di device baru, cek dulu:
   ```
   node -v
   ```
   Kalau belum terpasang atau jauh berbeda, unduh installer dari
   `https://nodejs.org`, pilih versi yang sama, lalu jalankan seperti
   instalasi program Windows biasa. Kalau berencana sering gonta ganti
   versi Node, alternatifnya memakai nvm for Windows
   (`https://github.com/coreybutler/nvm-windows`).
4. Tutup dan buka ulang terminal, verifikasi lagi dengan `node -v`.
5. npm ikut terpasang otomatis, verifikasi dengan `npm -v`.

### A.2, Pastikan Git Terpasang dan Identitas Commit Sama

1. Cek dengan `git --version`.
2. Kalau belum ada, unduh dari `https://git-scm.com/download/win`,
   pilihan default installer sudah cukup aman.
3. Set identitas commit supaya sama dengan device sebelumnya, pakai
   email yang sama dengan akun GitHub:
   ```
   git config --global user.name "Nama Anda"
   git config --global user.email "email-github-anda@contoh.com"
   ```
   Verifikasi dengan `git config --global --list`.

KelasKu tidak memerlukan Docker Desktop sama sekali, berbeda dari
proyek sebelumnya. Backend terhubung langsung ke basis data Supabase
lewat connection string, tidak menjalankan container Postgres lokal
apa pun. Langkah ini sengaja dilewati.

### A.3, Install Editor dan Ekstensi Antigravity

1. Install editor yang sama dengan device sebelumnya.
2. Buka Extensions di editor tersebut, cari dan install ekstensi
   Antigravity yang sama, login dengan akun yang sama kalau diminta.

### A.4, (Opsional) Install GitHub CLI

Hanya diperlukan kalau Anda memakai `gh` untuk login atau membuat Pull
Request lewat terminal.
```
winget install --id GitHub.cli
gh auth login
```
Pilih GitHub.com, HTTPS, login lewat browser, pakai akun yang sama
dengan device sebelumnya.

### A.5, Clone Repository

```
cd Documents
git clone https://github.com/<akun-anda>/<nama-repo>.git
cd <nama-repo>
```

### A.6, Install Dependencies di Kedua Aplikasi

Berbeda dari proyek sebelumnya yang satu `package.json` di root,
KelasKu punya dua aplikasi terpisah, masing masing wajib di-install
sendiri sendiri.

```
cd apps/backend
npm install
cd ../frontend
npm install
```

Baris "warning" kuning umumnya wajar, yang perlu diperhatikan hanya
baris "error" merah di akhir proses.

### A.7, Siapkan File `.env` di Backend

File ini tidak ikut ter-clone, sengaja masuk `.gitignore`. Buat
`apps/backend/.env`:

```
DATABASE_URL=postgresql://...pooler.supabase.com:6543/postgres
DIRECT_URL=postgresql://...supabase.com:5432/postgres
JWT_SECRET=<nilai yang disepakati tim untuk development>
```

Cara mengambil `DATABASE_URL` dan `DIRECT_URL`, buka
`https://supabase.com/dashboard`, login, pilih proyek KelasKu, buka
**Project Settings** (ikon gerigi) lalu **Database**, salin **Connection
string** mode **Transaction** untuk `DATABASE_URL` (port 6543), dan mode
**Session** atau **Direct connection** untuk `DIRECT_URL` (port 5432).
Password basis data disertakan di connection string itu, jangan disalin
terpisah ke tempat lain.

`JWT_SECRET` untuk kebutuhan development boleh satu nilai yang sama
dipakai seluruh anggota tim di device masing masing, supaya tidak
membingungkan saat debugging token, tapi nilai ini **tidak pernah**
sama dengan `JWT_SECRET` yang dipakai di proyek Vercel `kelasku-backend` untuk production.
Bagikan nilainya lewat kanal terpisah seperti pesan pribadi, bukan lewat
git atau dokumen yang ikut ter-commit.

### A.8, Siapkan File `.env.local` di Frontend

Buat `apps/frontend/.env.local`:

```
VITE_API_URL=http://localhost:3000
```

Sesuaikan port dengan port yang dipakai backend saat dijalankan lokal.
Frontend KelasKu tidak pernah menghubungi Supabase secara langsung,
seluruh komunikasi lewat backend, sehingga tidak ada kunci Supabase
apa pun yang perlu dimasukkan ke berkas ini.

### A.9, Jalankan Migrasi Prisma di Device Ini

Karena basis data yang dituju sama persis dengan yang sudah dipakai
device lain, langkah ini hanya **menerapkan** migrasi yang sudah ada
di riwayat git, bukan membuat migrasi baru.

```
cd apps/backend
npx prisma generate
npx prisma migrate deploy
```

Pakai `migrate deploy`, bukan `migrate dev`, kalau Anda hanya ingin
menyamakan skema basis data lokal Anda dengan yang sudah ada, tanpa
membuat perubahan skema baru. Perbedaan dua perintah ini penting dan
dibahas lebih lanjut di Bagian B.3.

### A.10, Verifikasi Akhir

Jalankan backend dan frontend di dua jendela terminal terpisah.

```
# Terminal 1
cd apps/backend
npm run dev

# Terminal 2
cd apps/frontend
npm run dev
```

Buka alamat yang muncul dari frontend, biasanya `http://localhost:5173`.
Coba login memakai salah satu akun pengurus yang sudah pernah dibuat
lewat skrip seed (lihat Roadmap.md Fase 2), pastikan koneksi ke basis
data bersama berjalan tanpa error. Kalau CORS menolak permintaan dari
`http://localhost:5173`, pastikan alamat ini sudah termasuk daftar
origin yang diizinkan di backend sesuai Architecture.md Bagian 8, bukan
hanya domain Vercel produksi.

---

## Bagian B, Rutinitas Setiap Kali Berpindah Device

### B.1, Sebelum Meninggalkan Satu Device

1. Jangan pernah meninggalkan perubahan yang belum di-commit. Commit
   dan push, meski pekerjaan belum sepenuhnya selesai.
   ```
   git add .
   git commit -m "wip: <deskripsi singkat progres>"
   git push -u origin <nama-branch>
   ```
2. Kalau Anda baru saja membuat migrasi skema baru lewat
   `npx prisma migrate dev`, migrasi itu **sudah langsung berlaku** di
   basis data bersama saat perintah itu dijalankan, bukan menunggu
   di-push dulu seperti kode biasa. Segera push berkas migrasinya ke
   git, dan beri tahu tim lewat kanal komunikasi bersama bahwa ada
   migrasi baru, supaya anggota lain tahu harus menjalankan
   `prisma migrate deploy` sebelum melanjutkan pekerjaan mereka.
3. Catat di mana Anda berhenti, supaya saat kembali dari device lain,
   Anda tahu langkah terakhir yang sudah dikerjakan.

### B.2, Saat Mulai Kerja di Device yang Baru

1. Tarik perubahan terbaru.
   ```
   git checkout main
   git pull origin main
   git checkout <nama-branch>
   git pull origin <nama-branch>
   ```
   Kalau branch belum ada secara lokal di device ini:
   ```
   git fetch origin
   git checkout <nama-branch>
   ```
2. Install ulang dependency kalau ada perubahan `package.json` di salah
   satu aplikasi sejak terakhir Anda kerja di device ini.
   ```
   cd apps/backend && npm install
   cd ../frontend && npm install
   ```
3. Kalau ada migrasi baru ikut ter-pull (berkas baru di
   `apps/backend/prisma/migrations`), terapkan ke basis data bersama.
   ```
   cd apps/backend
   npx prisma migrate deploy
   npx prisma generate
   ```
4. Pastikan `.env` di backend dan `.env.local` di frontend masih ada dan
   isinya valid.
5. Jalankan kedua `npm run dev` dan pastikan normal sebelum lanjut
   bekerja.

### B.3, Aturan Paling Penting untuk KelasKu

**Jangan pernah membuat migrasi skema baru dari dua device secara
bersamaan.** Ini aturan yang lebih ketat dari sekadar "jangan edit
branch yang sama", karena migrasi lewat `prisma migrate dev` langsung
menulis ke basis data bersama saat dijalankan, tidak menunggu proses
review atau merge seperti kode biasa. Kalau dua orang menjalankannya
hampir bersamaan untuk perubahan skema yang berbeda, basis data bersama
bisa berakhir dalam keadaan yang tidak konsisten dengan riwayat
migration di git.

Konvensi yang dipakai tim untuk menghindari ini.

- Sebelum membuat migrasi baru, selalu `git pull` dulu dan pastikan
  tidak ada migrasi lain yang baru saja dibuat anggota tim lain.
- Satu orang menyelesaikan satu perubahan skema sampai ter-push,
  sebelum anggota lain mulai membuat migrasi skema yang berbeda.
- Kalau hanya menerapkan migrasi yang sudah dibuat orang lain, selalu
  pakai `prisma migrate deploy`, jangan `prisma migrate dev`, supaya
  tidak tanpa sengaja membuat migrasi baru yang kosong atau duplikat.

Aturan dari pola kerja sebelumnya tetap berlaku juga di KelasKu, jangan
pernah mengedit branch yang sama dari dua device di waktu bersamaan.
Kalau mau benar benar paralel, pastikan keduanya di branch yang
berbeda, masing masing dari `main` yang sudah ter-update.

---

## Bagian C, Ringkasan Cepat

**Sebelum pindah device.**
1. Commit dan push branch yang sedang dikerjakan.
2. Kalau baru membuat migrasi baru, pastikan sudah ter-push dan tim
   sudah diberi tahu.

**Setelah sampai di device lain.**
1. `git pull` branch yang sedang dikerjakan, atau `main` dulu kalau
   mulai branch baru.
2. `npm install` di `apps/backend` dan `apps/frontend` kalau ada
   perubahan dependency.
3. `npx prisma migrate deploy` dan `npx prisma generate` di
   `apps/backend` kalau ada migrasi baru.
4. Pastikan `.env` dan `.env.local` ada dan valid.
5. Jalankan dua `npm run dev` untuk verifikasi sebelum lanjut kerja.

**Jangan pernah.**
- Commit `.env` atau `.env.local` ke git.
- Menjalankan `prisma migrate dev` dari dua device tanpa koordinasi
  lebih dulu.
- Mengerjakan branch yang sama dari dua device di waktu bersamaan.
- Meninggalkan perubahan hanya tersimpan lokal tanpa push saat
  berpindah device.

---

## Yang Tidak Perlu Dikhawatirkan

- Isi basis data Supabase sendiri, karena hanya ada satu dan otomatis
  sama persis di semua device, tidak perlu langkah sinkronisasi apa
  pun untuk data yang sudah tersimpan.
- Riwayat Pull Request, Issues, dan status merge di GitHub, tidak
  terikat device, otomatis sama di mana saja Anda login GitHub.
- Deployment kedua proyek Vercel (`kelasku-frontend` dan
  `kelasku-backend`), berjalan di cloud, tidak terikat device mana yang
  mem-push.
- Sesi login aplikasi KelasKu di browser, ini memang per device atau
  peramban, wajar kalau harus login ulang di device baru.
