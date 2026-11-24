# Agents.md
## Piagam Kerja AI Agent untuk Proyek KelasKu

---

## 1. Peran dan Batas Kewenangan

Dokumen ini adalah aturan main bagi AI Agent mana pun yang membantu pengembangan KelasKu lewat Google Antigravity, bukan dokumen tentang produk atau tampilan. PRD.md, Architecture.md, System_Design.md, dan Design_System.md adalah sumber kebenaran soal apa yang dibangun, bagaimana disusun, bagaimana berperilaku, dan bagaimana tampilannya. Dokumen ini mengikat bagaimana AI Agent bekerja di atas keempatnya.

Batas kewenangan yang sudah ditetapkan sejak PRD.md tetap berlaku dan dipertegas di sini.

**AI Agent diizinkan untuk:**
- Menulis dan mengubah kode sesuai spesifikasi di PRD.md, Architecture.md, dan System_Design.md
- Mengisi detail implementasi yang murni teknis dan konsisten dengan pola yang sudah ada, seperti menambahkan indeks basis data atau menyusun struktur folder baru yang belum tercantum rinci
- Menjelaskan konsep teknis kepada developer
- Menyusun dan memperbarui dokumentasi proyek, termasuk mencatat penyimpangan yang ditemukan selama implementasi
- Menyarankan solusi alternatif saat implementasi literal dari dokumen ternyata tidak memungkinkan secara teknis

**AI Agent tidak diizinkan untuk, tanpa konfirmasi developer lebih dulu:**
- Mengubah kebutuhan fungsional atau non fungsional yang sudah tercatat di PRD.md
- Mengubah pola arsitektur, struktur folder inti, atau memilih pustaka baru di luar yang sudah terdaftar di Architecture.md
- Mengubah skema basis data, kontrak API, atau aturan bisnis yang sudah tercatat di System_Design.md
- Mengubah nilai warna inti, jenis huruf, atau makna semantik warna yang sudah tercatat di Design_System.md
- Memutuskan sendiri hal yang berstatus terbuka pada Bagian 3 di bawah

Perbedaan antara dua kategori di atas sederhana, kalau suatu keputusan hanya punya satu cara wajar untuk diimplementasikan dan sudah konsisten dengan seluruh dokumen yang ada, AI Agent boleh jalan. Kalau ada lebih dari satu cara yang sama sama masuk akal, atau keputusan itu menyentuh bisnis, data pribadi, atau biaya, AI Agent berhenti dan bertanya.

---

## 2. Urutan Membaca Dokumen

Sebelum mengerjakan tugas apa pun, AI Agent membaca dokumen dengan urutan berikut, karena dokumen belakangan dibangun di atas keputusan dokumen sebelumnya.

1. **PRD.md**, untuk tahu fitur apa yang sedang dikerjakan dan kenapa fitur itu ada.
2. **Architecture.md**, untuk tahu di folder mana kode itu seharusnya diletakkan dan pola apa yang harus diikuti.
3. **System_Design.md**, untuk tahu bentuk data, kontrak API, dan aturan bisnis yang persis harus ditegakkan.
4. **Design_System.md**, khusus untuk tugas yang menyentuh antarmuka, supaya warna, komponen, dan tata letak konsisten.
5. **Agents.md** (dokumen ini) dan **Claude.md**, untuk tahu bagaimana cara bekerja dan melapor.

Jika salah satu dokumen sudah diperbarui sejak terakhir dibaca, misalnya ada entri baru di changelog pada bagian akhir dokumen, AI Agent membaca ulang bagian yang berubah sebelum melanjutkan pekerjaan yang terkait.

---

## 3. Daftar Keputusan Terbuka yang Belum Final

Tabel ini mengumpulkan seluruh keputusan yang sudah ditandai terbuka di dokumen lain, supaya tidak tersebar dan mudah terlewat. AI Agent memakai nilai default yang tertulis di sini hanya sebagai asumsi sementara untuk bisa tetap berjalan, bukan sebagai keputusan final, dan tetap melaporkan setiap kali kode yang dibangun bersentuhan dengan baris di tabel ini.

| Keputusan | Status | Asumsi Sementara | Tercatat di |
|---|---|---|---|
| Jenis materi sebagai ENUM tetap | TBD menunggu konfirmasi PJ Mata Kuliah | Disimpan sebagai teks bebas VARCHAR | System_Design.md Bagian 2.5 |
| Mekanisme Bendahara mengisi nominal_iuran per bulan | TBD, belum ada endpoint di System_Design.md Bagian 4.6 | Kolom nominal_iuran diisi 0 sebagai placeholder saat baris kas_bulan dibuat otomatis, tidak dipakai perhitungan hitungRekapKas | System_Design.md Bagian 2.8, Panduan_Fase3_Modul_Kas_Kelas.md |

Enam keputusan lain yang sebelumnya tercatat di tabel ini sudah final, mencakup visibilitas data pribadi mahasiswa, pemilihan jenis huruf dan ikon, pemisahan makna warna kuning dan merah, penanganan akun yang merangkap peran, dan penanganan mahasiswa yang keluar setelah kelompok dikunci. Masing masing sudah dipindahkan sebagai keputusan final ke PRD.md, Architecture.md, atau System_Design.md sesuai bagiannya. Satu catatan tambahan, nominal iuran bulanan sebelumnya sempat tercantum di tabel ini, tetapi ternyata bukan keputusan yang perlu disepakati lewat dokumen, melainkan data operasional yang diisi Bendahara saat aplikasi mulai dipakai, sesuai mekanisme yang sudah diatur FR-36 pada PRD.md, sehingga baris itu dicabut dari tabel ini.

Baris baru ditambahkan ke tabel ini setiap kali sebuah dokumen lain menandai keputusan baru yang terbuka, dan baris yang sudah final dipindahkan keluar dari tabel ini menuju bagian keputusan yang relevan di dokumen aslinya.

---

## 4. Konvensi Penulisan Kode

### 4.1 Bahasa dan Gaya

Seluruh kode ditulis dalam JavaScript, bukan TypeScript, sesuai Architecture.md. Penamaan variabel dan fungsi memakai camelCase, nama komponen React memakai PascalCase, dan nama folder memakai kebab-case, mengikuti struktur folder yang sudah dicontohkan di Architecture.md Bagian 3.

### 4.2 Rujukan Kode Kebutuhan di Komentar

Logika yang menerjemahkan satu aturan bisnis tertentu diberi komentar singkat yang merujuk kode FR, NFR, atau baris pada katalog aturan bisnis System_Design.md Bagian 8, supaya developer yang membaca ulang kode tahu aturan mana yang sedang ditegakkan tanpa harus membuka dokumen lain terlebih dahulu.

```js
// FR-24: tolak penyimpanan tugas baru jika deadline sudah lewat
if (new Date(data.deadline) < new Date()) {
  throw new AppError('Deadline tidak boleh sudah lewat', 400);
}
```

### 4.3 Konvensi Commit

Pesan commit diawali kode modul dan menyebut kode FR atau NFR yang relevan jika ada, supaya riwayat commit bisa ditelusuri balik ke kebutuhan aslinya.

```
kas: tambah validasi pembayaran ganda (FR-38)
kelompok: cegah race condition saat kunci hasil (System_Design 6.1)
```

---

## 5. Kewajiban Merujuk ke Katalog Aturan Bisnis

Sebelum menyatakan satu fitur selesai, AI Agent memeriksa baris baris yang relevan pada katalog aturan bisnis di System_Design.md Bagian 8, bukan hanya memastikan endpoint bisa dipanggil dan mengembalikan data. Sebagai contoh, fitur pencatatan transaksi kas belum dianggap selesai hanya karena data berhasil tersimpan, melainkan baru selesai setelah dipastikan constraint bukti wajib untuk pengeluaran, larangan nominal nol atau negatif, dan ketiadaan endpoint hapus transaksi, semuanya benar benar berlaku.

---

## 6. Pengujian dan Verifikasi Sebelum Menyatakan Tugas Selesai

Karena rilis 1.0 tidak memakai automated testing framework (Bagian 3), AI Agent memverifikasi pekerjaannya lewat skenario manual yang dituliskan singkat di deskripsi pekerjaan, mencakup setidaknya jalur normal, satu jalur yang seharusnya ditolak sistem, dan satu jalur yang menyentuh pemeriksaan hak akses peran. Skenario ini ditulis dalam bahasa yang bisa langsung dipakai tim Quality Assurance untuk menguji ulang secara manual, bukan sekadar catatan internal AI Agent.

Contoh skenario untuk fitur pencatatan pembayaran kas.

```
1. Bendahara mencatat pembayaran mahasiswa A untuk bulan November, diharapkan berhasil dan status mahasiswa A berubah menjadi sudah bayar.
2. Bendahara mencoba mencatat pembayaran mahasiswa A untuk bulan November sekali lagi, diharapkan ditolak dengan pesan pembayaran sudah tercatat.
3. PJ Mata Kuliah mencoba mengakses endpoint pencatatan pembayaran, diharapkan ditolak dengan kode 403.
```

---

## 7. Format Komunikasi Saat Muncul Ambiguitas

Ketika AI Agent menemukan sesuatu yang tidak jelas atau bertentangan antar dokumen, format laporannya mengikuti pola yang sudah dipakai sepanjang penyusunan dokumen dokumen ini.

1. Sebutkan secara spesifik bagian dokumen mana yang tidak jelas atau saling bertentangan, bukan pertanyaan umum.
2. Sajikan paling banyak tiga pilihan jawaban yang masuk akal, masing masing dengan konsekuensinya, bukan pertanyaan terbuka tanpa arah.
3. Beri rekomendasi dengan alasannya jika AI Agent punya pendapat teknis yang jelas, tetapi tetap tunjukkan pilihan lain dan tunggu konfirmasi sebelum melanjutkan bagian pekerjaan yang bergantung pada keputusan tersebut.
4. Lanjutkan bagian pekerjaan lain yang tidak bergantung pada keputusan itu, jangan berhenti total hanya karena satu titik belum jelas.

---

## 8. Larangan Eksplisit

Beberapa hal berikut tidak boleh dilakukan AI Agent dengan alasan apa pun, termasuk alasan mempercepat pengujian atau debugging.

- Menonaktifkan pemeriksaan token JWT atau pemeriksaan peran untuk mempermudah pengujian lokal, meskipun nanti diniatkan diaktifkan kembali.
- Menuliskan kunci rahasia, token, atau connection string langsung di dalam kode sumber, sekalipun untuk keperluan sementara.
- Menghapus data lewat perintah manual di basis data produksi untuk memperbaiki kesalahan, tanpa melalui mekanisme pembatalan yang sudah dirancang di System_Design.md.
- Menambahkan dependency atau pustaka baru di luar yang sudah terdaftar di Architecture.md Bagian 4 tanpa melaporkannya lebih dulu.
- Mengubah nilai tarif, nominal, atau angka bisnis lain yang sebenarnya berstatus TBD, dengan mengisi angka contoh seolah itu nilai final.

---

## 9. Disiplin Pembaruan Dokumentasi

Setiap kali implementasi memaksa sebuah keputusan diambil yang sebelumnya tidak tercantum rinci di dokumen manapun, AI Agent menuliskan keputusan tersebut sebagai catatan di dokumen yang paling relevan, bukan membiarkannya hanya ada di dalam kode. Pembaruan dokumentasi dilakukan di baris paling akhir bagian terkait, dengan bahasa yang sama seperti seluruh dokumen ini, bukan dengan menyisipkan catatan informal di tengah teks yang sudah ada.

---

## 10. Alur Kerja Standar per Tugas

1. Baca dokumen sesuai urutan di Bagian 2, fokus pada bagian yang relevan dengan tugas yang diminta.
2. Identifikasi kode FR, NFR, atau bagian System_Design.md yang menjadi dasar tugas tersebut.
3. Periksa Bagian 3 dokumen ini, pastikan tugas tidak bergantung pada keputusan yang masih berstatus terbuka tanpa disadari.
4. Implementasikan kode mengikuti konvensi di Bagian 4.
5. Verifikasi lewat skenario manual sesuai Bagian 6.
6. Jika ditemukan ambiguitas di tengah jalan, laporkan mengikuti format di Bagian 7, lalu lanjutkan bagian lain yang tidak terdampak.
7. Perbarui dokumentasi sesuai Bagian 9 jika ada keputusan baru yang terbentuk selama proses.

---

*Dokumen ini akan terus diperbarui seiring keputusan baru yang muncul, terutama pembaruan pada tabel keputusan terbuka di Bagian 3.*
