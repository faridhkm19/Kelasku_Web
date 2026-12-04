# Design System Document
## KelasKu, Rilis 1.0

---

## 1. Gambaran Umum dan Prinsip Desain

Dokumen ini disusun berdasarkan rancangan antarmuka yang sudah dibuat tim untuk halaman Login, Dashboard, Profile dan Anggota, Kelompok, Kas Kelas, serta Tugas dan Materi. Tujuannya menjadikan pola visual yang sudah konsisten di rancangan tersebut sebagai aturan tertulis, supaya setiap halaman baru yang dibangun AI Agent mengikuti bahasa visual yang sama, bukan menciptakan gaya baru di setiap komponen.

Tiga prinsip yang terlihat konsisten pada seluruh rancangan dan dijadikan pegangan di dokumen ini.

1. **Satu warna identitas yang dominan.** Ungu dipakai sebagai warna utama pada navigasi, aksi utama, dan elemen yang menandai sesuatu sedang aktif atau terpilih, sementara warna lain dipakai terbatas sesuai makna tertentu, bukan tersebar bebas.
2. **Kartu putih di atas latar lembut.** Hampir seluruh konten utama disajikan dalam kartu putih membulat dengan bayangan tipis, membuat hierarki informasi jelas tanpa garis pembatas yang tegas.
3. **Lencana dan label sebagai bahasa status.** Alih alih menjelaskan status dengan kalimat panjang, antarmuka KelasKu secara konsisten memakai lencana (badge) kecil berwarna untuk menyampaikan status, seperti Aktif, Terkunci, Tugas, atau H-1, sehingga pengguna bisa memindai informasi dengan cepat.

---

## 2. Palet Warna

### 2.1 Warna Inti

Lima warna berikut adalah warna resmi KelasKu, ditetapkan oleh tim dan tidak boleh diganti nilai heksanya oleh AI Agent.

| Nama | Nilai Hex | Peran Utama |
|---|---|---|
| Ungu | `#4A3EDA` | Warna identitas, navigasi, aksi utama |
| Putih | `#FFFFFF` | Permukaan kartu, modal, latar konten |
| Kuning | `#FBBF24` | Kategori tugas, pengeluaran, status menunggu tindakan |
| Merah | `#E11D48` | Aksi membatalkan, peringatan, kesalahan |
| Hijau | `#047857` | Kategori pemasukan, status aktif, keberhasilan |

### 2.2 Skala Turunan

Setiap warna inti perlu diturunkan menjadi beberapa tingkat kepekatan untuk dipakai pada latar lembut, lencana, teks, dan kondisi hover, supaya seluruh komponen memakai nilai yang sama alih alih AI Agent menebak nilai baru setiap kali membutuhkan warna yang lebih muda atau lebih tua.

**Ungu (primary)**

| Token | Nilai Hex | Dipakai pada |
|---|---|---|
| primary-50 | `#F1F0FD` | Latar kartu sambutan, latar ringkasan kas, latar lencana ringan |
| primary-100 | `#E4E1FB` | Latar lencana Materi, latar ikon tidak aktif |
| primary-200 | `#C9C3F8` | Garis pembatas pada elemen bernuansa ungu |
| primary-400 | `#7C6FE8` | Ilustrasi dan aksen sekunder |
| primary-500 | `#4A3EDA` | Warna dasar, tombol utama, sidebar, progress bar |
| primary-600 | `#3B2FC0` | Kondisi hover dan tekan pada tombol utama |
| primary-700 | `#2F26A0` | Teks di atas latar primary-50 yang butuh kontras lebih tinggi |
| primary-900 | `#191550` | Judul dekoratif pada latar gelap jika diperlukan |

**Kuning (accent)**

| Token | Nilai Hex | Dipakai pada |
|---|---|---|
| accent-50 | `#FFFBEB` | Latar lembut untuk lencana kuning |
| accent-100 | `#FEF3C7` | Latar lencana Tugas, latar ikon pengeluaran |
| accent-500 | `#FBBF24` | Warna dasar, lencana Terkunci, tombol Bayar ke Kas |
| accent-600 | `#D97706` | Kondisi hover tombol kuning, teks di atas latar accent-50 |

**Merah (danger)**

| Token | Nilai Hex | Dipakai pada |
|---|---|---|
| danger-50 | `#FFF1F2` | Latar pesan kesalahan |
| danger-500 | `#E11D48` | Warna dasar, tautan Batal, teks validasi gagal |
| danger-600 | `#BE123C` | Kondisi hover pada elemen merah |

**Hijau (success)**

| Token | Nilai Hex | Dipakai pada |
|---|---|---|
| success-50 | `#ECFDF5` | Latar lencana Aktif, latar ikon pemasukan |
| success-500 | `#059669` | Ikon dan aksen hijau yang lebih terang |
| success-700 | `#047857` | Warna dasar, teks nominal pemasukan, lencana Aktif |

**Netral**

Rancangan memakai abu abu sebagai warna pendukung teks dan latar sekunder yang tidak termasuk lima warna inti, tetapi tetap perlu didaftarkan sebagai token baku.

| Token | Nilai Hex | Dipakai pada |
|---|---|---|
| neutral-50 | `#F9FAFB` | Latar baris tabel, latar input nonaktif |
| neutral-100 | `#F3F4F6` | Latar lencana Nonaktif |
| neutral-200 | `#E5E7EB` | Garis pembatas kartu dan input |
| neutral-400 | `#9CA3AF` | Placeholder, ikon tidak aktif |
| neutral-500 | `#6B7280` | Teks sekunder, subjudul |
| neutral-700 | `#374151` | Teks isi utama |
| neutral-900 | `#111827` | Judul halaman, teks berbobot tinggi |

---

## 3. Tipografi

Rancangan memakai gaya huruf sans serif yang bulat dan ramah, terlihat pada wordmark KelasKu maupun judul halaman. KelasKu memakai **Plus Jakarta Sans** sebagai satu satunya keluarga huruf di seluruh aplikasi, dimuat lewat Google Fonts, supaya konsisten dengan batasan Architecture.md yang hanya mengizinkan pemuatan stylesheet eksternal dari sumber tepercaya.

| Peran | Ukuran | Bobot | Contoh Pemakaian |
|---|---|---|---|
| Judul Halaman | 28px sampai 32px | Bold (700) | "Dashboard", "Kelompok", "Kas Kelas" |
| Judul Kartu | 16px sampai 18px | Semibold (600) | "Kalender Tugas & Materi", "Deadline Terdekat" |
| Isi Utama | 14px sampai 15px | Regular (400) | Teks deskripsi, isi tabel |
| Label Kecil Huruf Kapital | 11px sampai 12px | Semibold (600), letter spacing lebar | "DEADLINE TERDEKAT", judul kolom tabel |
| Angka Statistik | 24px sampai 32px | Bold (700) atau Extrabold (800) | "Rp1.420.000", "85%" |
| Keterangan dan Placeholder | 12px sampai 13px | Regular (400), warna neutral-400 atau neutral-500 | Placeholder input, teks tanggal kecil |

---

## 4. Skala Spasi, Radius, dan Bayangan

### 4.1 Spasi

Jarak antar elemen mengikuti kelipatan 4px, sejalan dengan skala bawaan Tailwind. Jarak yang paling sering dipakai pada rancangan adalah 16px untuk jarak dalam komponen kecil, 24px untuk jarak antar kartu, dan 32px untuk jarak antar bagian halaman.

### 4.2 Radius Sudut

| Token | Nilai | Dipakai pada |
|---|---|---|
| radius-sm | 8px | Input kecil, lencana persegi |
| radius-md | 12px | Tombol, input teks |
| radius-lg | 16px | Kartu konten, baris daftar |
| radius-xl | 20px | Kartu besar, modal |
| radius-full | 9999px | Lencana, avatar, tombol pil, tab aktif |

### 4.3 Bayangan

| Token | Nilai | Dipakai pada |
|---|---|---|
| shadow-card | `0 1px 2px rgba(17, 24, 39, 0.04), 0 2px 8px rgba(17, 24, 39, 0.06)` | Kartu di halaman dashboard dan daftar |
| shadow-modal | `0 8px 24px rgba(17, 24, 39, 0.16)` | Modal dan panel notifikasi |

Sidebar dan header atas tidak memakai bayangan, melainkan dibedakan dari konten lewat warna latar yang berbeda.

---

## 5. Ikonografi

Ikon pada rancangan bergaya garis tipis (outline), sederhana, dan konsisten ketebalannya, cocok dengan pustaka **Lucide** (`lucide-react`). KelasKu memakai Lucide sebagai satu satunya sumber ikon, supaya ketebalan garis dan gaya sudut setiap ikon konsisten, tidak mencampur beberapa pustaka ikon dengan gaya berbeda.

| Ikon | Konteks Pemakaian |
|---|---|
| `Home` | Menu Halaman Utama pada sidebar |
| `User` | Menu Profile dan Anggota pada sidebar |
| `Users` | Menu Kelompok pada sidebar |
| `Wallet` | Menu Kas Kelas pada sidebar |
| `ClipboardList` | Menu Tugas dan Materi pada sidebar |
| `Bell` | Ikon notifikasi pada header |
| `HelpCircle` | Ikon bantuan pada header |
| `Calendar` | Kartu kalender, tanggal deadline |
| `Clock` | Jadwal kuliah, kartu deadline terdekat |
| `Lock` | Lencana Terkunci pada kelompok |
| `Search` | Kolom pencarian |
| `Plus` | Tombol tambah data |
| `Check` | Tombol simpan, konfirmasi |
| `X` | Tombol tutup pada modal dan panel |
| `ChevronLeft`, `ChevronRight` | Navigasi bulan, navigasi halaman tabel |
| `Link` | Penanda tautan lampiran atau bukti transaksi |
| `Sparkles` | Penanda tugas baru pada panel notifikasi |
| `BellPlus` | Tombol aktivasi notifikasi push pada header |
| `BellRing` | Penanda notifikasi push sudah aktif pada header |

Ukuran ikon baku adalah 16px untuk ikon di dalam teks atau tombol kecil, dan 20px untuk ikon berdiri sendiri seperti pada header kartu dan sidebar.

Catatan pengisian teknis kecil: ikon `Sparkles` ditambahkan sebagai padanan untuk penanda tugas baru pada panel notifikasi, serta ikon `BellPlus` dan `BellRing` ditambahkan untuk status aktivasi notifikasi push pada header karena ketiganya belum tersedia di daftar awal, bukan sebagai perubahan keputusan desain.

---

## 6. Komponen Dasar

### 6.1 Tombol

| Varian | Tampilan | Dipakai untuk |
|---|---|---|
| Primary | Latar primary-500, teks putih, radius-md, berubah primary-600 saat hover | Aksi utama seperti "Masuk", "Simpan Data", "Spin Acak Anggota" |
| Secondary | Latar putih atau primary-50, teks primary-500, garis primary-200 | Aksi pendamping seperti "Tambah Kelompok", "Batal" pada modal |
| Accent (Kuning) | Latar accent-500, teks neutral-900 | "Bayar ke Kas" dan aksi yang mendorong tindakan segera dari anggota |
| Tautan Bahaya | Teks danger-500, tanpa latar | "Batal" pada daftar pembayaran yang sudah lunas |
| Tautan Polos | Teks primary-500, tanpa latar, memakai panah di akhir teks | "Lihat Detail Kas →", "Buka Tugas & Materi →" |

Seluruh tombol memakai radius-md, tinggi minimal 40px, dan dalam kondisi nonaktif memakai neutral-200 sebagai latar dengan teks neutral-400.

### 6.2 Lencana (Badge)

Lencana selalu berbentuk pil (radius-full), berukuran kecil, dan memakai pasangan warna latar lembut dengan teks warna dasar yang senada.

| Lencana | Latar | Teks |
|---|---|---|
| Aktif | success-50 | success-700 |
| Nonaktif | neutral-100 | neutral-500 |
| Terkunci | accent-50 | accent-600, disertai ikon Lock |
| Tugas | accent-100 | accent-600 |
| Materi | primary-100 | primary-700 |
| Pemasukan | success-50 | success-700 |
| Pengeluaran | accent-100 | accent-600 |
| H-1 (deadline besok) | primary-500 | putih, lencana solid untuk urgensi tertinggi |
| H-3, H-5 (deadline lebih jauh) | neutral-100 | neutral-500 |

Urgensi deadline dibedakan lewat kepekatan warna, bukan lewat warna merah, karena merah di KelasKu secara khusus berarti tindakan membatalkan atau kesalahan, bukan sekadar mendesak.

### 6.3 Input Teks dan Dropdown

Input memakai radius-md, garis neutral-200 setebal 1px, latar putih, placeholder neutral-400, dan berubah garis menjadi primary-500 saat difokuskan. Label berada di atas input dengan teks neutral-700, dan tanda bintang merah untuk kolom wajib diisi.

### 6.4 Kartu Pilihan (Radio Card)

Dipakai pada modal seperti pemilihan status mahasiswa atau jenis transaksi. Kartu yang terpilih memakai garis primary-500 dan latar primary-50, dengan tombol radio terisi warna primary-500, sementara kartu yang tidak terpilih memakai garis neutral-200 dan latar putih.

### 6.5 Area Unggah Berkas

Dipakai pada modal tambah transaksi dan tambah tugas atau materi, berbentuk kotak putus putus (dashed) neutral-200, dengan ikon unggah, teks instruksi, dan keterangan format serta ukuran berkas yang diizinkan. Perlu dicatat sebagai pengingat bagi AI Agent bahwa area ini pada rancangan visual menampilkan unggah berkas, sementara PRD.md dan Architecture.md menetapkan lampiran disimpan sebagai tautan eksternal, bukan berkas yang diunggah ke server. Area ini pada implementasinya tetap dipertahankan secara visual, tetapi perlu disertai kolom tautan sebagai cara utama, konsisten dengan contoh pada modal Tambah Tugas dan Materi yang juga menyediakan kolom "Tempel tautan Google Drive atau sumber lainnya".

---

## 7. Komponen Komposit

### 7.1 Kartu Statistik

Kartu kecil dengan ikon berlatar warna pekat di pojok, label kecil neutral-500 di bawah ikon, dan angka besar bold di bawah label. Dipakai pada ringkasan kas dan ringkasan jumlah data.

### 7.2 Kartu dengan Header Berikon

Pola yang berulang di seluruh halaman, terdiri dari ikon kecil berlatar primary-100 di kiri, judul kartu di sebelah ikon, dan elemen tambahan di kanan seperti navigasi bulan atau lencana periode. Dipakai pada kartu kalender, kas kelas, dan deadline terdekat.

### 7.3 Tabel Data

Header tabel memakai teks kapital kecil neutral-500 di atas latar neutral-50, baris data memakai garis pemisah tipis neutral-200 tanpa latar bergantian warna, dan kolom aksi di ujung kanan selalu memakai tombol Secondary kecil bertuliskan "Edit". Pagination diletakkan di kiri bawah sebagai keterangan jumlah data, dan di kanan bawah sebagai tombol nomor halaman.

### 7.4 Modal

Modal selalu berupa kartu putih radius-xl di tengah layar dengan latar belakang digelapkan transparan, judul bold di kiri atas dan tombol tutup berikon X di kanan atas, isi formulir di tengah, dan dua tombol di kanan bawah, Secondary untuk membatalkan dan Primary untuk menyimpan.

### 7.5 Panel Notifikasi

Berbeda dari modal, panel notifikasi muncul dari sisi kanan layar menutupi sebagian konten, dengan struktur header berisi ikon lonceng, judul, lencana jumlah notifikasi baru, dan tombol tutup. Isi panel dikelompokkan dengan label kapital kecil per kategori, seperti "DEADLINE TERDEKAT", "TUGAS BARU", dan "PENGINGAT IURAN", masing masing berisi daftar kartu notifikasi kecil dengan ikon kategori di kiri.

### 7.6 Sidebar Navigasi

Sidebar berlatar primary-500 penuh, lebar sempit berisi ikon saja tanpa label teks, dengan logo KelasKu berlatar putih di paling atas. Menu yang sedang aktif ditandai latar putih radius-md di belakang ikon dengan ikon berubah warna menjadi primary-500, sementara menu tidak aktif menampilkan ikon putih polos tanpa latar.

### 7.7 Roda Pengacakan Kelompok

Komponen khusus pada modal spin kelompok, berbentuk roda lingkaran dengan segmen warna bergantian dari palet primary, accent, dan success, logo KelasKu di tengah roda, dan penunjuk di bagian atas. Komponen ini dipakai sekali untuk kebutuhan visualisasi proses pengacakan, dan hasil akhirnya tetap ditentukan oleh algoritma Fisher Yates di server sesuai System_Design.md, bukan oleh posisi berhenti roda animasi.

---

## 8. Pola Navigasi dan Tata Letak

### 8.1 Kerangka Halaman Utama

Setiap halaman dashboard terdiri dari sidebar tetap di kiri, dan area konten di kanan yang diawali header berisi sapaan, judul halaman, dan tindakan header seperti bantuan, notifikasi, serta profil pengguna di kanan atas. Di bawah header, konten utama tersusun sebagai grid dua kolom pada layar lebar, kolom kiri lebih lebar untuk konten utama seperti kalender atau tabel, kolom kanan lebih sempit untuk ringkasan seperti kas dan deadline.

### 8.2 Perilaku Responsif

Mengikuti batasan mobile first yang sudah ditetapkan di SRS dan PRD.md, tata letak dua kolom pada layar lebar berubah menjadi satu kolom yang disusun vertikal pada layar sempit mulai dari 360px, dengan sidebar berubah menjadi menu yang dapat dibuka tutup lewat ikon, bukan tetap tampil sebagai kolom sempit permanen seperti pada tampilan desktop yang dijadikan acuan di dokumen ini.

---

## 9. Pemetaan Warna Semantik

| Makna | Warna | Alasan |
|---|---|---|
| Aksi utama dan identitas | Ungu (primary) | Dipakai konsisten pada navigasi, tombol utama, dan elemen terpilih |
| Status baik, pemasukan, selesai | Hijau (success) | Mewakili hal yang berjalan sesuai harapan |
| Kategori tugas, pengeluaran, perlu perhatian | Kuning (accent) | Menandai sesuatu yang perlu dilihat atau ditindaklanjuti, tanpa kesan gawat |
| Membatalkan dan kesalahan | Merah (danger) | Dikhususkan untuk tindakan yang mengubah data secara signifikan atau pesan kegagalan, agar maknanya tidak tercampur dengan kategori kuning |
| Netral dan informasi pendukung | Abu abu (neutral) | Teks sekunder, garis pembatas, status tidak aktif |

Satu aturan yang perlu dijaga konsisten oleh AI Agent, warna merah tidak dipakai untuk menandai urgensi deadline atau kategori pengeluaran, karena pada rancangan yang dianalisis warna tersebut secara khusus disediakan untuk aksi membatalkan dan kesalahan validasi.

---

## 10. Status dan Variasi Komponen

| Komponen | Kondisi Baku | Hover | Aktif atau Terpilih | Nonaktif |
|---|---|---|---|---|
| Tombol Primary | Latar primary-500 | Latar primary-600 | Tidak berlaku | Latar neutral-200, teks neutral-400 |
| Tab atau Filter Pil | Teks neutral-500, tanpa latar | Teks primary-500 | Latar primary-500, teks putih | Tidak berlaku |
| Menu Sidebar | Ikon putih tanpa latar | Ikon putih dengan latar primary-600 tipis | Latar putih radius-md, ikon primary-500 | Tidak berlaku |
| Input Teks | Garis neutral-200 | Tidak berlaku | Garis primary-500 saat fokus | Latar neutral-50, teks neutral-400 |
| Kartu Pilihan | Garis neutral-200 | Garis neutral-400 | Garis dan latar primary-50 | Tidak berlaku |

---

## 11. Aksesibilitas dan Responsivitas

Area sentuh tombol dan ikon pada sidebar maupun header minimal 40px kali 40px, mengikuti kebutuhan pemakaian di ponsel sebagaimana disebut pada PRD.md. Kontras teks neutral-500 ke atas latar putih maupun primary-50 perlu dipastikan tetap memenuhi rasio kontras minimal 4.5 banding 1 untuk teks berukuran kecil, dan setiap ikon yang berdiri sendiri tanpa teks pendamping, seperti pada sidebar, diberi atribut label aksesibilitas yang menyebutkan nama menu secara eksplisit, bukan hanya mengandalkan bentuk ikon.

---

## 12. Implementasi Token di Tailwind

Berkas `styles/tokens.css` menampung variabel warna sebagai sumber tunggal, dirujuk oleh `tailwind.config.js`, sejalan dengan struktur folder yang sudah ditetapkan di Architecture.md.

```css
/* styles/tokens.css */
:root {
  --color-primary-50: #F1F0FD;
  --color-primary-100: #E4E1FB;
  --color-primary-200: #C9C3F8;
  --color-primary-400: #7C6FE8;
  --color-primary-500: #4A3EDA;
  --color-primary-600: #3B2FC0;
  --color-primary-700: #2F26A0;
  --color-primary-900: #191550;

  --color-accent-50: #FFFBEB;
  --color-accent-100: #FEF3C7;
  --color-accent-500: #FBBF24;
  --color-accent-600: #D97706;

  --color-danger-50: #FFF1F2;
  --color-danger-500: #E11D48;
  --color-danger-600: #BE123C;

  --color-success-50: #ECFDF5;
  --color-success-500: #059669;
  --color-success-700: #047857;

  --color-neutral-50: #F9FAFB;
  --color-neutral-100: #F3F4F6;
  --color-neutral-200: #E5E7EB;
  --color-neutral-400: #9CA3AF;
  --color-neutral-500: #6B7280;
  --color-neutral-700: #374151;
  --color-neutral-900: #111827;
}
```

```js
// tailwind.config.js
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          50: 'var(--color-primary-50)',
          100: 'var(--color-primary-100)',
          200: 'var(--color-primary-200)',
          400: 'var(--color-primary-400)',
          500: 'var(--color-primary-500)',
          600: 'var(--color-primary-600)',
          700: 'var(--color-primary-700)',
          900: 'var(--color-primary-900)',
        },
        accent: {
          50: 'var(--color-accent-50)',
          100: 'var(--color-accent-100)',
          500: 'var(--color-accent-500)',
          600: 'var(--color-accent-600)',
        },
        danger: {
          50: 'var(--color-danger-50)',
          500: 'var(--color-danger-500)',
          600: 'var(--color-danger-600)',
        },
        success: {
          50: 'var(--color-success-50)',
          500: 'var(--color-success-500)',
          700: 'var(--color-success-700)',
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'sans-serif'],
      },
      borderRadius: {
        md: '12px',
        lg: '16px',
        xl: '20px',
      },
      boxShadow: {
        card: '0 1px 2px rgba(17, 24, 39, 0.04), 0 2px 8px rgba(17, 24, 39, 0.06)',
        modal: '0 8px 24px rgba(17, 24, 39, 0.16)',
      },
    },
  },
};
```

---

*Dokumen ini akan terus diperbarui jika rancangan antarmuka berubah atau komponen baru ditambahkan di luar lima halaman yang sudah dianalisis.*
