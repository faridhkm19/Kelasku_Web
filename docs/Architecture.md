# Architecture Document
## KelasKu, Rilis 1.0

---

## 1. Gambaran Umum Arsitektur

KelasKu dibangun sebagai **aplikasi web konvensional (Single Page Application)** menggunakan **React di atas Vite**, yang kini menyertakan manifest dan service worker minimal khusus untuk notifikasi push (bisa dipasang lewat "Add to Home Screen"), namun tetap tanpa dukungan kerja luring ataupun caching aset, batasan tersebut tidak berubah. Pendekatan ini dipilih karena seluruh pengguna KelasKu, baik Anggota maupun pengurus, mengakses aplikasi lewat peramban pada koneksi kampus atau rumah yang relatif stabil, berbeda dari kebutuhan kerja lapangan tanpa sinyal. Baik frontend maupun backend ditulis dengan **JavaScript biasa**, bukan TypeScript, sesuai batasan desain yang sudah ditetapkan tim pada tahap analisis.

Struktur kode mengikuti pendekatan **arsitektur berlapis berbasis modul fitur**, yaitu kode dikelompokkan berdasarkan fitur bisnis (autentikasi, halaman utama, data kelas, tugas dan materi, pembagian kelompok, kas kelas), bukan dikelompokkan berdasarkan tipe teknis semata. Setiap modul di backend memisahkan tanggung jawabnya ke beberapa lapisan:

- **Routes:** menerima permintaan HTTP dan memetakannya ke fungsi controller yang sesuai, tanpa logika bisnis di dalamnya.
- **Controller:** menjembatani permintaan HTTP dengan service, mengambil data dari body atau parameter permintaan, lalu mengembalikan respons.
- **Service:** berisi logika bisnis sesungguhnya, seperti perhitungan harga kas, pengacakan kelompok, dan pemeriksaan aturan unik, berinteraksi dengan basis data lewat Prisma Client.
- **Schema (Zod):** mendefinisikan aturan validasi data masukan untuk setiap modul, dipanggil sebagai middleware sebelum permintaan sampai ke controller.

Arsitektur ini dipilih dengan pertimbangan berikut.

1. **Modular dan mudah diarahkan ke AI Agent.** Setiap modul memiliki batas folder yang jelas, sehingga instruksi ke AI Agent di Google Antigravity dapat diarahkan ke satu modul tanpa risiko mengubah modul lain secara tidak sengaja.
2. **Pemisahan tegas antara validasi, logika bisnis, dan akses data.** Aturan seperti NPM harus unik, deadline tidak boleh sudah lewat, atau hasil kelompok yang terkunci tidak boleh diubah, semuanya diletakkan di lapisan service, bukan tersebar di controller maupun langsung dieksekusi di query Prisma.
3. **Sesuai skala kebutuhan satu kelas.** KelasKu melayani 35 mahasiswa dalam satu kelas pada rilis 1.0, sehingga arsitektur dirancang sederhana dan mudah dipelihara tim pengembang yang masih berstatus mahasiswa, tanpa kerumitan yang tidak diperlukan seperti manajemen state kompleks atau layanan terpisah untuk setiap fitur.

Untuk kebutuhan backend, KelasKu membangun **REST API custom** memakai Express di atas Node.js, bukan memakai pendekatan Backend as a Service secara penuh. Supabase dipakai semata sebagai penyedia basis data PostgreSQL terkelola, bukan sebagai penyedia autentikasi, penyimpanan berkas, maupun fungsi server. Keputusan ini konsisten dengan kebutuhan autentikasi KelasKu yang memakai NPM dan kata sandi lewat token JWT buatan sendiri, bukan lewat skema akun email milik Supabase Auth.

---

## 2. Topologi Sistem

KelasKu beroperasi dalam arsitektur tiga lapis klasik yang terbagi ke dalam empat bagian utama.

**Lapisan Klien (Peramban)**
Aplikasi React yang dirender penuh di peramban pengguna, baik di laptop maupun ponsel, memakai peramban modern seperti Chrome, Edge, Firefox, atau Safari versi terbaru, tanpa pemasangan aplikasi tambahan apa pun.

**Lapisan Hosting Frontend (Vercel, proyek `kelasku-frontend`)**
Vercel paket Hobby menghosting berkas statis hasil build Vite, yaitu HTML, CSS, dan JavaScript yang sudah dipaketkan. Repositori GitHub terhubung ke Vercel sehingga setiap perubahan pada cabang utama memicu proses deployment otomatis.

**Lapisan Aplikasi (Vercel, proyek `kelasku-backend`, Fungsi Serverless)**
Express dijalankan sebagai satu Vercel Function pada paket Hobby, menangani seluruh logika bisnis, mencakup autentikasi JWT, pemeriksaan hak akses berbasis peran, validasi Zod, algoritma pengacakan kelompok, dan perhitungan kas. Aplikasi Express tetap ditulis seperti aplikasi Node.js biasa, cukup diekspor sebagai modul dari `src/app.js` (lihat Bagian 5.1), tanpa pembungkus tambahan apa pun, karena Vercel mendukung deployment Express tanpa konfigurasi khusus. Fungsi ini memakai Fluid Compute secara bawaan pada paket Hobby, yang menjaga instance tetap hangat lebih lama dan menekan frekuensi cold start dibanding model Web Service yang mematikan diri sepenuhnya setelah periode tanpa permintaan. Permintaan pertama pada instance yang benar benar dingin tetap mungkin memakan waktu lebih lama dari permintaan biasa, dan ini ditangani lewat indikator pemuatan di frontend (lihat Bagian 9), bukan dihindari sepenuhnya. Batas waktu eksekusi fungsi pada paket Hobby adalah 300 detik, jauh melampaui kebutuhan operasi KelasKu yang paling berat sekalipun, seperti perhitungan rekap kas maupun pengacakan kelompok.

**Lapisan Data (PostgreSQL di Supabase, diakses lewat Prisma)**
Basis data PostgreSQL dikelola Supabase paket Free dengan batas penyimpanan 500 MB dan kuota egress 5 GB. Backend mengakses basis data secara eksklusif lewat Prisma ORM, dengan dua jenis koneksi berbeda, yaitu Transaction Pooler pada port 6543 untuk kueri aplikasi sehari hari, dan koneksi langsung pada port 5432 yang khusus dipakai saat menjalankan migrasi skema. Proyek Supabase ditempatkan pada region Singapura, dan region fungsi pada proyek Vercel `kelasku-backend` diatur mengikuti region yang sama (kode region `sin1`, diatur lewat pengaturan Function Regions pada proyek atau lewat berkas `vercel.json`) agar latensi ke pengguna di Indonesia tetap rendah. Paket Hobby membatasi fungsi hanya boleh berjalan di satu region, sehingga pemilihan region ini perlu dipastikan benar sejak awal karena tidak bisa dipecah ke lebih dari satu region seperti pada paket berbayar.

**Lapisan Eksternal (Tautan Google Drive)**
Materi perkuliahan, lampiran tugas, dan bukti transaksi kas tidak diunggah ke server KelasKu, melainkan disimpan sebagai tautan menuju berkas yang sudah ada di Google Drive pengguna masing masing. KelasKu hanya menyimpan string tautan tersebut di basis data, tanpa integrasi API apa pun ke Google Drive.

---

## 3. Struktur Folder Project

```
KelasKu/
├── apps/
│   ├── frontend/                        <- Aplikasi React + Vite
│   │   ├── src/
│   │   │   ├── features/                <- Modul fitur sesuai hak akses dan kebutuhan bisnis
│   │   │   │   ├── auth/                <- Login pengurus, context sesi, ganti kata sandi
│   │   │   │   ├── dashboard/           <- Kalender, jadwal hari ini, ringkasan kas, notifikasi
│   │   │   │   ├── kelas/               <- Data mahasiswa, mata kuliah, dosen
│   │   │   │   ├── tugas-materi/        <- Kalender tugas, materi per mata kuliah, tandai selesai
│   │   │   │   ├── kelompok/            <- Pembagian kelompok, spin, kunci hasil
│   │   │   │   └── kas/                 <- Saldo, pembayaran iuran, transaksi
│   │   │   │       └── <fitur>/
│   │   │   │           ├── api/         <- Pemanggilan Axios ke backend
│   │   │   │           ├── components/  <- Komponen khusus fitur ini
│   │   │   │           └── hooks/       <- Custom hook pengambilan dan pengubahan data
│   │   │   ├── components/              <- Komponen UI reusable (Button, Modal, Badge, Table)
│   │   │   ├── layouts/                 <- Sidebar dan layout utama dashboard
│   │   │   ├── context/                 <- AuthContext (token, peran pengguna)
│   │   │   ├── routes/                  <- Definisi react-router dan pembatas akses per rute
│   │   │   ├── styles/                  <- Konfigurasi Tailwind dan token desain
│   │   │   ├── utils/                   <- Format tanggal, format rupiah, pushNotifikasi.js, helper lain
│   │   │   ├── App.jsx
│   │   │   └── main.jsx                 <- Entry point React
│   │   ├── public/
│   │   │   ├── icons/                   <- Ikon aplikasi untuk Add to Home Screen & notifikasi push
│   │   │   ├── manifest.json            <- Manifest web untuk Add to Home Screen
│   │   │   └── service-worker.js        <- Service worker khusus push & notificationclick
│   │   ├── index.html
│   │   ├── vite.config.js
│   │   └── tailwind.config.js
│   └── backend/                          <- REST API Express
│       ├── src/
│       │   ├── modules/                  <- Satu folder per fitur bisnis
│       │   │   ├── auth/
│       │   │   ├── dashboard/
│       │   │   ├── kelas/
│       │   │   ├── tugas-materi/
│       │   │   ├── kelompok/
│       │   │   ├── kas/
│       │   │   └── push-notifikasi/
│       │   │       └── <modul>/
│       │   │           ├── <modul>.routes.js
│       │   │           ├── <modul>.controller.js
│       │   │           ├── <modul>.service.js
│       │   │           └── <modul>.schema.js   <- Skema validasi Zod
│       │   ├── middleware/                <- authenticate, authorize, errorHandler
│       │   ├── lib/                       <- Instance Prisma Client, konstanta aplikasi
│       │   └── app.js, server.js
│       ├── prisma/
│       │   ├── schema.prisma
│       │   └── migrations/
│       └── package.json
├── docs/                                  <- PRD.md, Architecture.md, Design_System.md, dan dokumen lain
└── README.md
```

Frontend dan backend berada dalam satu repositori GitHub yang sama, sejalan dengan batasan desain yang menetapkan satu repositori untuk seluruh kode sumber. Masing masing aplikasi tetap dideploy secara terpisah lewat dua proyek Vercel yang berbeda pada akun yang sama, folder `apps/frontend` diarahkan ke proyek `kelasku-frontend` dan folder `apps/backend` diarahkan ke proyek `kelasku-backend`, lewat pengaturan direktori akar pada masing masing proyek.

---

## 4. Stack Teknologi

### Framework dan Bahasa

| Teknologi | Peran |
|---|---|
| React | Library UI utama di frontend |
| JavaScript (ES2022+) | Bahasa pemrograman di frontend maupun backend, bukan TypeScript |
| Vite | Build tool dan dev server frontend |
| Node.js (versi LTS) | Runtime JavaScript di backend |
| Express | Framework REST API di backend |

### Dependency Utama Frontend

| Package | Fungsi |
|---|---|
| `react-router-dom` | Routing antar halaman di dalam aplikasi |
| `axios` | Pemanggilan REST API ke backend dengan format JSON |
| `tailwindcss` | Utility CSS yang dikonfigurasi mengikuti token warna dan tipografi di Design_System.md |
| `lucide-react` | Satu satunya sumber ikon di seluruh aplikasi, sesuai Design_System.md Bagian 5 |
| `@fullcalendar/react` beserta `@fullcalendar/daygrid` | Komponen kalender untuk menampilkan tugas, materi, dan jadwal kuliah, plugin daygrid menyediakan tampilan grid bulanan |

Pengelolaan status sesi login memakai Context API bawaan React, sementara pengambilan data dari backend memakai kombinasi `axios` dan custom hook per fitur yang membungkus `useState` dan `useEffect`. Pendekatan ini dipilih dibanding pustaka manajemen state pihak ketiga karena skala data KelasKu kecil, hanya melayani satu kelas, sehingga kebutuhan caching atau sinkronisasi data yang rumit belum diperlukan pada rilis 1.0.

### Dependency Utama Backend

| Package | Fungsi |
|---|---|
| `express` | Framework REST API |
| `cors` | Pembatasan origin yang diizinkan mengakses API |
| `jsonwebtoken` | Pembuatan dan verifikasi token JWT untuk sesi pengurus |
| `bcrypt` | Hashing kata sandi pengurus dengan cost 10 |
| `zod` | Validasi data masukan di sisi server |
| `@prisma/client` | Klien untuk mengakses PostgreSQL lewat Prisma ORM |
| `dotenv` | Pemuatan variabel lingkungan saat pengembangan lokal |
| `web-push` | Pengiriman Web Push notification native memakai kunci VAPID |

Modul `crypto` bawaan Node.js dipakai langsung untuk fungsi `randomInt` pada algoritma Fisher Yates, tanpa memerlukan package tambahan.

### Dev Dependency

| Package | Fungsi |
|---|---|
| `prisma` | Antarmuka baris perintah untuk migrasi skema dan generate Prisma Client |
| `nodemon` | Memuat ulang server backend otomatis saat pengembangan lokal |
| `eslint` | Aturan lint dan konsistensi gaya penulisan kode |
| `vitest` | Unit test terbatas untuk logika murni berisiko tinggi, lihat penjelasan di bawah |

Pengujian pada rilis 1.0 tetap mengandalkan QA manual oleh tim Quality Assurance untuk sebagian besar alur dan skenario peran, sesuai rencana di Tahap Analisis. Sebagai tambahan yang sudah disepakati, Vitest dipakai untuk unit test pada tiga bagian logika murni yang risikonya tinggi jika hanya diuji manual, yaitu fungsi pengacakan Fisher Yates pada modul kelompok, fungsi `hitungRekapKas` pada modul kas, dan skema validasi Zod yang krusial seperti validasi NPM dan validasi tautan. Vitest dipilih karena berjalan baik di atas ekosistem Vite yang sudah dipakai KelasKu, baik di frontend maupun backend, tanpa konfigurasi tambahan yang rumit. Pengujian ini dijalankan manual oleh developer lewat `npm test` sebelum menggabungkan kode, tanpa pipeline CI terpisah. Cakupan unit test tidak diperluas ke integration test API maupun end to end test lewat browser otomatis pada rilis 1.0.

### Mengapa Supabase Hanya Dipakai sebagai Basis Data Terkelola

Berbeda dari pendekatan yang memakai Supabase Auth, Supabase Storage, dan Edge Functions sekaligus, KelasKu hanya memakai Supabase sebagai penyedia PostgreSQL. Keputusan ini diambil karena dua alasan. Pertama, kebutuhan autentikasi KelasKu memakai NPM sebagai nama pengguna dan sesi JWT buatan sendiri, berbeda dari skema akun yang disediakan Supabase Auth. Kedua, Prisma Client terhubung langsung ke basis data lewat connection string, bukan lewat API klien Supabase, sehingga Row Level Security pada tingkat `anon` dan `authenticated` milik Supabase tidak menjadi mekanisme kontrol akses utama, mekanisme utama tetap berada pada pemeriksaan token JWT dan peran di middleware Express.

---

## 5. Pola Arsitektur Per Fitur

### 5.1 Inisialisasi Backend

Berkas `app.js` menyusun middleware global sebelum rute per modul didaftarkan, memastikan setiap permintaan melalui pemrosesan JSON, pembatasan CORS, dan autentikasi sebelum sampai ke logika bisnis.

```js
const express = require('express');
const cors = require('cors');
const errorHandler = require('./middleware/errorHandler');

const app = express();

app.use(cors({ origin: allowedOrigins }));
app.use(express.json());

app.use('/api/auth', require('./modules/auth/auth.routes'));
app.use('/api/dashboard', require('./modules/dashboard/dashboard.routes'));
app.use('/api/kelas', require('./modules/kelas/kelas.routes'));
app.use('/api/tugas', require('./modules/tugas-materi/tugas.routes'));
app.use('/api/kelompok', require('./modules/kelompok/kelompok.routes'));
app.use('/api/kas', require('./modules/kas/kas.routes'));

app.use(errorHandler);

module.exports = app;
```

### 5.2 Middleware Autentikasi dan Otorisasi

Setiap rute yang memerlukan sesi pengurus dibungkus middleware `authenticate` untuk memverifikasi token JWT, dilanjutkan middleware `authorize` untuk memeriksa apakah salah satu peran yang dimiliki pengguna sesuai dengan peran yang diizinkan mengakses rute tersebut. Satu akun dapat memegang lebih dari satu peran sekaligus apabila pengurus tersebut merangkap jabatan, sehingga token JWT membawa daftar peran, bukan satu nilai tunggal.

```js
function authenticate(req, res, next) {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Akses ditolak' });

  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch {
    return res.status(401).json({ error: 'Akses ditolak' });
  }
}

function authorize(...allowedRoles) {
  return (req, res, next) => {
    const punyaAkses = req.user.roles.some((peran) => allowedRoles.includes(peran));
    if (!punyaAkses) {
      return res.status(403).json({ error: 'Akses ditolak' });
    }
    next();
  };
}

router.post('/', authenticate, authorize('KETUA_KELAS'), mahasiswaController.tambah);
```

### 5.3 Pola Modul (Routes, Controller, Service, Schema)

Setiap modul mengikuti susunan yang sama, dicontohkan di sini untuk modul tugas.

```js
// tugas.schema.js
const tambahTugasSchema = z.object({
  matkulId: z.number(),
  judul: z.string().min(1),
  deskripsi: z.string().optional(),
  deadline: z.string().datetime(),
  tautanLampiran: z.string().url().optional(),
  kategori: z.enum(['TUGAS', 'UJIAN']),
});

// tugas.service.js
async function tambahTugas(data, createdBy) {
  if (new Date(data.deadline) < new Date()) {
    throw new AppError('Deadline tidak boleh sudah lewat', 400);
  }
  return prisma.tugas.create({ data: { ...data, createdBy } });
}

// tugas.controller.js
async function tambah(req, res, next) {
  try {
    const data = tambahTugasSchema.parse(req.body);
    const tugas = await tugasService.tambahTugas(data, req.user.id);
    res.status(201).json(tugas);
  } catch (err) {
    next(err);
  }
}
```

Pola ini memastikan aturan bisnis seperti larangan menyimpan tugas dengan deadline yang sudah lewat selalu diperiksa di lapisan service, sehingga tidak bergantung pada validasi di frontend saja.

### 5.4 Akses Data Lewat Axios dan Custom Hook

Komponen di frontend tidak pernah memanggil `axios` secara langsung di dalam JSX. Pemanggilan dibungkus custom hook per fitur, contohnya untuk pengambilan daftar tugas.

```js
function useTugas(matkulId) {
  const [tugas, setTugas] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/tugas?matkul=${matkulId}`)
      .then((res) => setTugas(res.data))
      .finally(() => setLoading(false));
  }, [matkulId]);

  return { tugas, loading };
}
```

### 5.5 Pengacakan Kelompok di Backend

Algoritma Fisher Yates dijalankan sepenuhnya di sisi server memakai `crypto.randomInt`, tidak pernah di sisi klien, sesuai batasan desain yang sudah ditetapkan.

```js
const { randomInt } = require('crypto');

function fisherYatesShuffle(mahasiswaIds) {
  const hasil = [...mahasiswaIds];
  for (let i = hasil.length - 1; i > 0; i--) {
    const j = randomInt(0, i + 1);
    [hasil[i], hasil[j]] = [hasil[j], hasil[i]];
  }
  return hasil;
}
```

---

## 6. Alur Kritis

### 6.1 Masuk sebagai Pengurus

1. **Form Login:** pengurus memasukkan NPM dan kata sandi pada halaman login.
2. **Validasi Format:** frontend maupun backend memvalidasi NPM sebagai 8 digit angka sebelum permintaan diproses lebih lanjut.
3. **Pemeriksaan Kredensial:** backend mencari akun berdasarkan NPM, membandingkan hash kata sandi memakai bcrypt, dan memeriksa apakah akun sedang dalam status terkunci akibat kegagalan berulang.
4. **Penerbitan Token:** jika kredensial valid, backend menerbitkan token JWT berisi id dan daftar peran pengguna, karena satu akun dapat memegang lebih dari satu peran sekaligus, dengan masa berlaku 24 jam, dikembalikan ke frontend.
5. **Penyimpanan Sesi:** frontend menyimpan token di local storage dan memperbarui AuthContext, lalu mengarahkan pengguna ke halaman sesuai perannya.
6. **Ganti Kata Sandi Awal:** jika ini kali pertama pengurus masuk, sistem meminta penggantian kata sandi sebelum mengizinkan akses ke fitur lain.

### 6.2 Menandai Tugas Selesai

1. **Interaksi Anggota:** anggota menekan tombol Tandai Selesai pada sebuah tugas di halaman Tugas dan Materi.
2. **Penyimpanan Lokal:** frontend menyimpan status selesai tugas tersebut ke local storage peramban yang sedang dipakai, bukan mengirim permintaan ke backend.
3. **Pembaruan Tampilan:** tugas yang sudah ditandai selesai tidak lagi dihitung pada notifikasi deadline di halaman utama selama sesi peramban yang sama dipakai.
4. **Keterbatasan Antar Perangkat:** karena status tersimpan lokal, anggota yang membuka KelasKu dari perangkat atau peramban lain akan melihat tugas yang sama seolah belum ditandai selesai, sesuai batasan yang sudah dicatat di PRD.md.

### 6.3 Pembagian Kelompok

1. **Pemilihan Mata Kuliah:** Penanggung Jawab Mata Kuliah memilih mata kuliah dan menentukan jumlah kelompok.
2. **Pengecualian Mahasiswa:** Penanggung Jawab Mata Kuliah dapat mengecualikan mahasiswa tertentu dari daftar yang akan diacak.
3. **Permintaan Spin:** frontend mengirim mata kuliah, jumlah kelompok, dan daftar pengecualian ke backend, tanpa mengirim data mahasiswa lengkap.
4. **Pengacakan di Server:** backend mengambil daftar mahasiswa aktif, menjalankan Fisher Yates, membagi hasil secara bergiliran, lalu menyimpan hasil sementara dan menambah jumlah spin tercatat.
5. **Tinjauan dan Penguncian:** Penanggung Jawab Mata Kuliah dapat mengulang spin selama belum dikunci, dan setelah menekan Kunci Hasil, backend menolak permintaan perubahan apa pun pada hasil tersebut.

### 6.4 Pencatatan Pembayaran Kas

1. **Centang Pembayaran:** Bendahara menandai mahasiswa tertentu sebagai sudah membayar pada periode bulan berjalan, dengan tautan bukti transfer bersifat opsional untuk pembayaran tunai.
2. **Pemeriksaan Duplikasi:** backend menolak permintaan apabila mahasiswa tersebut sudah tercatat membayar pada periode yang sama.
3. **Perhitungan Ulang Otomatis:** setelah pembayaran tersimpan, backend menghitung ulang total pemasukan, saldo, dan persentase pelunasan untuk bulan tersebut.
4. **Pembatalan Jika Keliru:** jika terjadi kesalahan centang, Bendahara memilih Batal, dan backend menandai catatan tersebut dibatalkan tanpa menghapusnya, lalu memperbarui status pembayaran mahasiswa.

### 6.5 Penanganan Backend yang Sedang Tidur

1. **Permintaan Pertama Setelah Idle:** ketika frontend mengirim permintaan ke backend yang sedang tidur akibat 15 menit tanpa aktivitas, permintaan tersebut membutuhkan waktu lebih lama untuk direspons.
2. **Indikator di Antarmuka:** frontend mendeteksi keterlambatan respons dan menampilkan keterangan bahwa server sedang disiapkan, bukan membiarkan tampilan terlihat diam tanpa keterangan.
3. **Permintaan Berhasil:** begitu backend aktif kembali, permintaan diproses seperti biasa dan indikator pemuatan dihilangkan.

---

## 7. Arsitektur Navigasi Utama

Berbeda dari aplikasi yang memisahkan area admin dan area publik secara terpisah, KelasKu memakai satu struktur halaman yang sama untuk Anggota maupun pengurus. Tombol dan kontrol yang memerlukan hak akses tertentu ditampilkan atau disembunyikan berdasarkan peran yang tersimpan di AuthContext, sementara backend tetap memvalidasi ulang hak akses pada setiap permintaan, sesuai prinsip yang sudah ditetapkan di PRD.md.

Navigasi utama memakai sidebar yang menampilkan lima menu, dengan ikon notifikasi dan menu profil pengguna, berisi nama, peran, dan tombol Keluar, berada di bagian kanan Header. Pada lebar layar ponsel, sidebar berubah menjadi menu yang dapat dibuka dan ditutup.

| Rute | Halaman | Akses Lihat | Akses Kelola |
|---|---|---|---|
| `/` | Halaman Utama | Seluruh pengguna | Tidak ada |
| `/login` | Login Pengurus | Seluruh pengguna | Tidak berlaku |
| `/kelas` | Data Kelas | Seluruh pengguna | Ketua Kelas |
| `/tugas-materi` | Tugas dan Materi | Seluruh pengguna | PJ Mata Kuliah untuk mata kuliahnya, Ketua Kelas untuk semua |
| `/kelompok` | Pembagian Kelompok | Seluruh pengguna, hasil belum dikunci hanya terlihat PJ terkait dan Ketua Kelas | PJ Mata Kuliah untuk mata kuliahnya, Ketua Kelas untuk semua |
| `/kas` | Kas Kelas | Seluruh pengguna | Bendahara |

Halaman login tidak memiliki tempat di sidebar, hanya diakses lewat tautan masuk yang muncul bagi pengguna yang belum memiliki sesi.

---

## 8. Keamanan dan Manajemen Data

### Autentikasi dan Token

Sesi pengurus memakai JWT yang ditandatangani dengan `JWT_SECRET`, memuat id dan peran pengguna, dengan masa berlaku 24 jam. Kata sandi pengurus disimpan sebagai hash bcrypt dengan cost 10, tidak pernah dalam bentuk teks biasa di basis data maupun log aplikasi.

### Pemeriksaan Hak Akses Berbasis Peran

Middleware `authenticate` dan `authorize` memeriksa token dan peran pada setiap permintaan yang memerlukan pembatasan akses, mencakup pemastian bahwa Penanggung Jawab Mata Kuliah hanya dapat mengelola data pada mata kuliah yang menjadi tanggung jawabnya, bukan seluruh mata kuliah. Pemeriksaan ini selalu dilakukan di server, terlepas dari kontrol apa pun yang sudah diterapkan di tampilan frontend.

### Pembatasan Percobaan Masuk

Setelah lima kali percobaan masuk berturut turut gagal pada satu akun, backend mencatat jumlah kegagalan dan waktu kunci pada kolom `gagal_login` dan `terkunci_sampai`, lalu menolak percobaan masuk selanjutnya selama 15 menit.

### Validasi Data

Seluruh data masukan divalidasi memakai skema Zod di backend sebelum disimpan lewat Prisma, terlepas dari validasi yang sudah dilakukan di sisi frontend lewat atribut formulir.

### Pembatasan Origin

Backend membatasi permintaan lintas origin memakai `cors`, hanya mengizinkan domain frontend di Vercel dan alamat localhost selama pengembangan. Pembatasan ini mengatur origin yang diizinkan peramban, bukan pengganti autentikasi maupun otorisasi di backend.

### Rahasia Aplikasi

`JWT_SECRET`, `DATABASE_URL`, dan `DIRECT_URL` disimpan sebagai variabel lingkungan di layanan hosting masing masing, tidak pernah dimasukkan ke repositori kode sumber.

### Pembatasan Akses Publik ke Basis Data

Karena Prisma terhubung ke PostgreSQL lewat connection string langsung, bukan lewat API klien Supabase, KelasKu tidak pernah memakai API otomatis (Data API atau PostgREST) yang disediakan Supabase. Mekanisme utama untuk memastikan jalur ini benar benar tertutup adalah mematikan pengaturan Enable Data API sejak proyek Supabase dibuat, sehingga PostgREST tidak pernah aktif sama sekali, bukan sekadar dibatasi hak aksesnya belakangan. Sebagai lapisan tambahan, hak akses peran `anon` dan `authenticated` milik Supabase pada tabel yang akan dibuat juga dicabut lewat perintah `ALTER DEFAULT PRIVILEGES`, dan pengaturan Enable RLS on new tables automatically dinyalakan supaya setiap tabel baru hasil migrasi Prisma otomatis mendapat Row Level Security yang menolak akses secara bawaan, tanpa mengganggu Prisma karena peran yang dipakainya untuk koneksi melewati RLS secara default. Ketiga lapisan ini dieksekusi langkah demi langkah di Panduan_Fase1_Provisioning_Layanan.md, termasuk verifikasi ulang setelah tabel pertama benar benar dibuat lewat migrasi Prisma. Dengan seluruh lapisan ini berjalan, satu satunya jalur masuk ke basis data yang benar benar berfungsi adalah lewat backend Express.

### Pencadangan dan Retensi Data

Basis data dicadangkan secara manual setiap minggu memakai `pg_dump`, dengan berkas cadangan disimpan di penyimpanan dengan akses terbatas. Data KelasKu disimpan hingga satu bulan setelah berakhirnya semester berjalan, setelah itu dihapus atau dianonimkan sesuai kebijakan retensi yang disepakati tim.

---

## 9. Penanganan Error

- Backend memakai satu middleware penanganan error terpusat yang mengembalikan bentuk respons konsisten berupa `{ error: { message } }`, sehingga frontend tidak perlu menangani banyak format error yang berbeda beda.
- Kegagalan validasi Zod dikembalikan sebagai status 400 dengan pesan yang mengarah ke isian yang bermasalah, ditampilkan oleh frontend tepat di bawah isian tersebut.
- Kegagalan autentikasi dikembalikan sebagai pesan umum, misalnya NPM atau password salah tanpa menyebut bagian mana yang keliru, sesuai kebutuhan yang masih berstatus sementara di PRD.md.
- Frontend mendeteksi keterlambatan respons akibat backend baru bangun dari keadaan tidur, lalu menampilkan indikator pemuatan beserta keterangan bahwa server sedang disiapkan, tanpa membiarkan tombol aksi tetap aktif selama proses berlangsung.
- Tombol aksi yang memicu permintaan ke server dinonaktifkan sementara selama proses berlangsung, untuk mencegah pengiriman data duplikat akibat beberapa kali ketukan.
- KelasKu tidak memiliki mekanisme antrean luring. Kegagalan koneksi internet ditampilkan sebagai pesan bahwa permintaan gagal dan pengguna perlu mencoba kembali, berbeda dari aplikasi yang menyimpan perubahan secara lokal untuk disinkronkan nanti.
- Sistem menampilkan dialog konfirmasi sebelum tindakan yang berpotensi menimbulkan perubahan permanen atau sulit dibatalkan, seperti mengunci hasil kelompok, menonaktifkan mahasiswa, atau membatalkan pembayaran.

---

## 10. Rencana Pengembangan Arsitektur ke Depan

Beberapa area berikut sengaja belum dibangun pada rilis 1.0, mengikuti batasan yang sudah dicatat di PRD.md, dan menjadi arah pengembangan arsitektur berikutnya jika kebutuhan kelas bertambah.

**Pemulihan Entitas Dosen sebagai Data Tersendiri.** Saat ini nama dosen dicatat sebagai teks bebas pada data mata kuliah. Jika kebutuhan menyimpan nomor identitas atau alamat surel dosen muncul kembali, entitas `dosen` perlu dikembalikan sebagai tabel tersendiri dengan relasi ke `mata_kuliah`, sejalan dengan rancangan awal yang pernah dicatat pada tahap spesifikasi kebutuhan.

**Pemindahan Status Tugas Selesai ke Server.** Status Tandai Selesai saat ini tersimpan lokal di peramban, sehingga tidak konsisten antar perangkat. Jika kebutuhan rekap status pengerjaan tugas per anggota muncul di kemudian hari, diperlukan tabel `status_tugas` di server beserta mekanisme identifikasi anggota tanpa mewajibkan mereka membuat akun penuh, misalnya lewat token perangkat yang tersimpan sekali di awal pemakaian.

**Ekspor Laporan ke PDF atau Excel.** Struktur data kas dan kelompok sudah cukup lengkap untuk mendukung fitur ekspor di fase berikutnya, tinggal menambahkan modul pembuatan berkas pada backend tanpa mengubah skema data yang sudah ada.

**Dukungan Multi Kelas.** Skema basis data saat ini mengasumsikan satu kelas tunggal. Jika KelasKu dipakai lebih dari satu kelas, diperlukan kolom `kelas_id` pada tabel tabel utama beserta penyesuaian middleware otorisasi agar setiap pengurus hanya dapat mengakses data kelasnya sendiri.

**Integrasi Unggah Berkas.** Saat ini lampiran tugas dan bukti transaksi hanya berupa tautan eksternal. Jika kebutuhan muncul, Supabase Storage atau layanan penyimpanan berkas lain dapat ditambahkan sebagai lapisan baru tanpa mengubah arsitektur inti backend.

---

## Changelog

- 2026-12-02, menambah kolom moda (Luring/Daring) pada mata_kuliah dan endpoint PUT /api/mata-kuliah/:id/moda, PJ Mata Kuliah diberi akses terbatas mengubah field ini untuk mata kuliah miliknya sendiri.
- 2026-12-04, **Notifikasi di Luar Aplikasi (SUDAH DIBANGUN lewat Panduan_Tambahan_Notifikasi_Push.md):** pengingat deadline tugas H-3 kini dikirim melalui Web Push API native dan Vercel Cron Job harian (`0 1 * * *` UTC / 08:00 WIB) ke `POST /api/notifikasi-push/kirim-pengingat-deadline`. Catatan keterbatasan tetap berlaku sebagai alasan pengingat dikirim sekali sehari bukan real-time: Vercel paket Hobby membatasi Cron Jobs berjalan maksimal sekali sehari dengan ketepatan waktu yang tidak presisi (lebih cocok untuk ringkasan harian daripada pengingat waktu nyata), sedangkan pengiriman otomatis lewat WhatsApp atau surel dengan jadwal lebih sering atau lebih tepat waktu tetap memerlukan layanan pihak ketiga berbayar atau peningkatan ke paket Vercel berbayar.

---

*Dokumen ini akan terus diperbarui seiring keputusan teknis baru yang muncul selama pengembangan. Perubahan arsitektur yang signifikan dari yang tertulis di sini sebaiknya dicatat juga di bagian changelog dokumen ini.*
