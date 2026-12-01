# Product Requirements Document (PRD)
## KelasKu, Rilis 1.0

---

## 1. Cara Kami Membangun Proyek Ini

### Pendekatan Pengembangan

KelasKu dibangun secara kolaboratif antara tim pengembang dan AI Agent melalui Google Antigravity. AI Agent berperan membantu menulis kode frontend dan backend, menyusun skema basis data PostgreSQL lewat Prisma, menyusun logika pemeriksaan hak akses di sisi server, menjalankan algoritma pengacakan kelompok, dan menjaga konsistensi dokumentasi proyek. Sementara itu, seluruh keputusan yang menyangkut arah produk, seperti fitur apa yang dibangun di rilis 1.0, bagaimana alur kerja pengelolaan kelas yang sebelumnya manual dipetakan ke sistem, dan batasan teknis mana yang disengaja diterapkan, sepenuhnya ada di tangan tim pengembang sebagai pemilik kebutuhan, dengan dosen pengampu mata kuliah Pemrograman Berbasis Web bertindak sebagai evaluator tahap analisis.

Seluruh dokumen pendukung, PRD ini, Architecture.md, Design_System.md, Agents.md, Claude.md, dan System_Design.md, berfungsi sebagai sumber kebenaran tunggal bagi AI Agent. AI Agent tidak diperkenankan mengambil keputusan bisnis atau arsitektur yang tidak tercantum di dokumen dokumen ini. Jika ada kebutuhan yang belum jelas atau bertentangan antar dokumen, AI Agent wajib menandai hal tersebut sebagai pertanyaan terbuka kepada tim, bukan menebak atau mengisi sendiri dengan asumsi.

Tim pengembang yang terlibat dalam proyek ini terdiri dari Valentino H. Tampubolon sebagai Project Manager, Farid Hakim pada UI/UX dan Frontend, Reno K. B. Hermawan pada Frontend, Muhammad Ikrom R. A. pada Backend dan Database, serta Grasya dan Muhammad Naufal F. F. pada Quality Assurance.

### Pembagian Tanggung Jawab

**Tim pengembang bertanggung jawab untuk:**
- Merencanakan dan mendefinisikan fitur yang akan dibangun sebelum implementasi dimulai
- Memvalidasi hasil kuesioner anggota dan pengurus kelas terhadap kebutuhan teknis yang akan dibangun
- Merancang alur kerja digital yang memetakan proses pengelolaan kelas yang sebelumnya berjalan lewat grup WhatsApp, dokumen Word atau Excel, dan buku catatan manual, ke dalam fitur dan status di sistem
- Memilih teknologi yang dipakai pada setiap lapisan, yaitu React dengan Vite di sisi antarmuka, Express dengan Prisma dan PostgreSQL di sisi server dan data, serta Vercel dan Supabase sebagai penyedia layanan, dengan frontend dan backend dideploy sebagai dua proyek Vercel terpisah
- Menguji secara manual setiap alur, termasuk skenario keterlambatan aktivasi backend akibat paket gratis yang digunakan
- Memvalidasi hasil setiap fase sebelum lanjut ke fase berikutnya
- Memutuskan penyimpangan dari rancangan awal, seperti penyederhanaan struktur data dosen dan pemindahan status penyelesaian tugas ke penyimpanan lokal peramban, sebagai keputusan sadar yang dicatat di dokumen ini

**AI Agent membantu dalam hal:**
- Menulis kode sesuai spesifikasi dan konteks yang sudah didefinisikan tim pengembang di dokumen dokumen pendukung
- Menjelaskan konsep teknis yang relevan, seperti JSON Web Token, Role Based Access Control, algoritma Fisher Yates, dan Object Relational Mapping lewat Prisma
- Menyusun dan memperbarui dokumentasi proyek seiring perubahan keputusan
- Memberikan saran perbaikan dan alternatif solusi saat ada hambatan teknis, tanpa mengubah keputusan bisnis yang sudah ditetapkan

---

## 2. Latar Belakang Masalah

### Situasi Saat Ini

KelasKu dikembangkan untuk mendukung pengelolaan kelas 3KA10 yang berjumlah 35 mahasiswa. Sebelum KelasKu dibangun, informasi tugas disampaikan dosen kepada penanggung jawab mata kuliah, kemudian diteruskan ke grup WhatsApp kelas. Data mahasiswa, mata kuliah beserta jadwalnya, dan data dosen disimpan oleh Ketua Kelas dalam dokumen Word atau Excel, dengan perubahan disebarkan lewat grup WhatsApp pengurus. Pembagian kelompok tugas ditentukan secara manual oleh penanggung jawab mata kuliah. Pencatatan kas kelas dilakukan oleh Bendahara secara manual di buku atau Excel pribadi, dengan bukti pembayaran berupa foto nota atau transfer yang dikirim lewat pesan pribadi, dan rekapitulasi hanya disampaikan ketika ada anggota yang bertanya.

Berdasarkan hasil kuesioner yang disebarkan kepada anggota dan pengurus kelas, sebanyak 90 persen anggota memperoleh informasi tugas lewat grup WhatsApp, 62 persen pernah terlambat mengumpulkan tugas dengan 10 dari 13 kasus disebabkan lupa deadline, 57 persen pernah merasa pembagian kelompok tidak adil, dan 67 persen tidak mengetahui status pembayaran kas mereka sendiri sementara 62 persen mempertanyakan penggunaan dana kas. Untuk akses materi perkuliahan, 95 persen anggota mengandalkan grup WhatsApp, 67 persen mengakses lewat V Class, dan 52 persen menyimpan salinan pribadi di Google Drive, sehingga materi tersebar di berbagai kanal tanpa satu pusat rujukan.

### Masalah yang Dihadapi

1. **Informasi tugas mudah tertimbun di grup WhatsApp.** Pesan deadline, deskripsi, dan lampiran tugas bercampur dengan obrolan lain, membuat anggota lupa tenggat waktu dan terlambat mengumpulkan tugas.

2. **Data kelas tersebar dan rawan tidak sinkron.** Data mahasiswa, mata kuliah, jadwal, dan dosen disimpan di dokumen pribadi Ketua Kelas, dengan perubahan yang disebarkan manual lewat grup WhatsApp pengurus sehingga berpotensi terlambat diketahui oleh penanggung jawab mata kuliah lain.

3. **Pembagian kelompok dianggap kurang transparan.** Penunjukan anggota kelompok secara manual memicu persepsi bias pertemanan dan protes dari sebagian anggota, meski jawaban terbuka kuesioner menunjukkan ketidakadilan tersebut lebih sering terkait perbedaan kontribusi anggota, bukan semata metode pembagiannya.

4. **Pencatatan kas kelas tidak transparan bagi anggota.** Anggota tidak memiliki cara mandiri untuk memeriksa status pembayaran iuran mereka sendiri maupun melihat penggunaan dana kas, karena rekapitulasi hanya disampaikan Bendahara ketika ditanya.

5. **Tidak ada pengingat otomatis untuk deadline tugas maupun tagihan iuran.** Baik anggota maupun pengurus mengandalkan ingatan masing masing, tanpa mekanisme pengingat yang berjalan dengan sendirinya.

6. **Materi perkuliahan tersebar di berbagai kanal tanpa pusat rujukan.** Anggota harus mencari materi di grup WhatsApp, V Class, atau penyimpanan pribadi, tergantung di kanal mana materi tersebut pertama kali dibagikan.

### Kenapa KelasKu Dibuat

Permasalahan di atas mendorong dibangunnya **KelasKu**, sebuah aplikasi web yang memusatkan pengelolaan informasi dan kegiatan kelas dalam satu platform, mencakup kalender tugas dan materi dengan pengingat deadline otomatis, pembagian kelompok yang dijalankan dan dicatat oleh server, serta pencatatan kas kelas yang dapat dipantau setiap anggota secara mandiri, tanpa menggantikan peran V Class sebagai platform pembelajaran resmi kampus.

---

## 3. Tujuan Produk

**G-1: Sentralisasi Informasi Tugas dan Materi**
Informasi tugas dan materi perkuliahan dipusatkan dalam satu kalender yang dapat disaring per mata kuliah, menggantikan ketergantungan pada grup WhatsApp yang mudah tertimbun obrolan.

**G-2: Pengingat Deadline Otomatis**
Sistem menampilkan notifikasi untuk tugas dengan deadline dalam tiga hari ke depan setiap kali halaman utama dibuka, mengurangi keterlambatan pengumpulan tugas yang disebabkan lupa tenggat waktu.

**G-3: Pembagian Kelompok yang Transparan**
Pengacakan anggota kelompok dijalankan di server menggunakan algoritma yang memberi peluang sama pada setiap kemungkinan susunan, dengan jumlah pengulangan pengacakan tercatat dan hasil akhir terkunci agar proses dapat ditelusuri ulang.

**G-4: Transparansi Keuangan Kelas**
Status pembayaran iuran, histori transaksi, dan saldo kas dihitung otomatis serta dapat dilihat oleh seluruh anggota kapan saja, tanpa harus menunggu rekapitulasi manual dari Bendahara.

**G-5: Sentralisasi Data Kelas**
Data mahasiswa, mata kuliah, jadwal, dan penanggung jawab mata kuliah disimpan dalam satu sumber data yang dapat dilihat seluruh pengguna, menggantikan dokumen Word atau Excel yang sebelumnya hanya dipegang Ketua Kelas.

**G-6: Kemudahan Akses Tanpa Hambatan bagi Anggota**
Anggota dapat melihat seluruh informasi kelas tanpa perlu membuat akun atau masuk ke sistem, sehingga adopsi aplikasi tidak terhambat oleh proses pendaftaran.

**G-7: Kendali dan Akuntabilitas Berbasis Peran**
Hak akses Ketua Kelas, Penanggung Jawab Mata Kuliah, dan Bendahara dibatasi sesuai tanggung jawab masing masing, dengan pemeriksaan hak akses yang dilakukan ulang di server pada setiap permintaan, bukan hanya disembunyikan di tampilan.

**G-8: Operasional dengan Biaya Infrastruktur Nol**
Seluruh layanan yang dipakai berjalan pada tingkat gratis masing masing penyedia, sesuai dengan skala kebutuhan satu kelas berisi 35 mahasiswa tanpa anggaran operasional.

---

## 4. Siapa yang Menggunakan Aplikasi Ini

### Anggota Kelas

Anggota adalah kelompok pengguna terbesar sekaligus prioritas utama KelasKu. Mereka mengakses aplikasi tanpa perlu membuat akun, untuk melihat kalender tugas dan materi, jadwal kuliah hari itu, status kelompok, dan laporan kas. Kebutuhan utama anggota adalah informasi yang mudah ditemukan dan pengingat deadline yang tidak mengandalkan ingatan sendiri, mengingat sebagian besar dari mereka sebelumnya mencatat deadline secara manual atau tidak mencatatnya sama sekali.

### Penanggung Jawab Mata Kuliah

Penanggung jawab mata kuliah bertugas meneruskan tugas dan materi dari dosen ke KelasKu untuk mata kuliah yang menjadi tanggung jawabnya, serta menjalankan pembagian kelompok bila diperlukan. Terdapat delapan penanggung jawab mata kuliah dalam satu kelas, masing masing memegang satu mata kuliah, sehingga kebutuhan mereka adalah formulir input tugas yang cepat diisi dan proses pengacakan kelompok yang jelas hasilnya.

### Ketua Kelas

Ketua Kelas memegang kewenangan tertinggi pada data kelas, mencakup data mahasiswa, mata kuliah, dan akun pengurus, sekaligus mewarisi seluruh hak penanggung jawab mata kuliah untuk semua mata kuliah. Sebelumnya, Ketua Kelas menyimpan data tersebut dalam dokumen pribadi dan menilai kendala pengelolaan data manual cukup besar, sehingga kebutuhan utamanya adalah satu tempat pengelolaan data kelas yang dapat diakses dan diperbarui tanpa bergantung pada berkas pribadi.

### Bendahara Kelas

Bendahara bertanggung jawab atas pencatatan iuran bulanan, saldo kas, dan transaksi pemasukan maupun pengeluaran kelas. Sebelumnya, pencatatan dilakukan manual di buku dengan rekapitulasi yang hanya disampaikan saat ditanya, sehingga kebutuhan utama Bendahara adalah pencatatan yang otomatis menghitung saldo dan persentase pelunasan, serta riwayat transaksi yang dapat ditelusuri kembali tanpa risiko kehilangan catatan.

---

## 5. User Stories

### Autentikasi dan Akses

- Sebagai anggota, saya ingin melihat seluruh informasi kelas tanpa perlu masuk ke akun, supaya saya tidak perlu melalui proses pendaftaran hanya untuk mengecek tugas atau jadwal.
- Sebagai pengurus kelas, saya ingin masuk menggunakan NPM dan kata sandi pribadi, supaya hanya saya yang dapat mengelola data sesuai peran saya.
- Sebagai Ketua Kelas, saya ingin dapat membuat akun untuk pengurus baru dan menetapkan perannya, supaya pergantian kepengurusan tidak memerlukan bantuan pihak luar sistem.

### Halaman Utama dan Notifikasi

- Sebagai anggota, saya ingin melihat kalender tugas, jadwal kuliah hari ini, dan ringkasan kas pada satu halaman, supaya saya tidak perlu membuka banyak menu untuk informasi dasar.
- Sebagai anggota, saya ingin mendapat notifikasi ketika deadline tugas saya tinggal tiga hari lagi, supaya saya tidak lagi terlambat karena lupa tenggat waktu.
- Sebagai anggota, saya ingin pengingat iuran muncul apabila saya belum membayar bulan berjalan, supaya saya tidak melewatkan kewajiban tanpa harus ditagih langsung oleh Bendahara.

### Data Kelas

- Sebagai anggota, saya ingin melihat data mahasiswa, mata kuliah, jadwal, dan dosen pengampu, supaya saya memiliki rujukan yang sama dengan pengurus kelas.
- Sebagai Ketua Kelas, saya ingin menambah dan memperbarui data mahasiswa serta mata kuliah langsung di sistem, supaya saya tidak lagi bergantung pada dokumen Word atau Excel pribadi.
- Sebagai Ketua Kelas, saya ingin menetapkan satu penanggung jawab untuk setiap mata kuliah, supaya pembagian tanggung jawab pengelolaan tugas jelas sejak awal.

### Tugas dan Materi

- Sebagai penanggung jawab mata kuliah, saya ingin menambahkan tugas lengkap dengan deadline dan tautan lampiran, supaya informasi yang sampai ke anggota tidak lagi mengandalkan teruskan pesan di WhatsApp.
- Sebagai penanggung jawab mata kuliah, saya ingin menambahkan materi perkuliahan berdasarkan pertemuan, supaya anggota dapat menemukan materi sebelumnya tanpa mencarinya di banyak kanal berbeda.
- Sebagai anggota, saya ingin menandai tugas saya sendiri sebagai selesai, supaya tugas tersebut tidak lagi muncul sebagai pengingat deadline bagi saya.

### Pembagian Kelompok

- Sebagai penanggung jawab mata kuliah, saya ingin menjalankan pengacakan kelompok lewat sistem, supaya hasil pembagian tidak dianggap bias oleh anggota kelas.
- Sebagai penanggung jawab mata kuliah, saya ingin dapat mengulang pengacakan sebelum menguncinya, supaya saya punya kesempatan memeriksa hasil sebelum ditetapkan final.
- Sebagai anggota, saya ingin melihat kelompok saya setelah hasilnya dikunci, supaya saya tahu dengan siapa saya akan mengerjakan tugas kelompok tersebut.

### Kas Kelas

- Sebagai Bendahara, saya ingin mencatat pembayaran iuran anggota dengan menandainya sebagai sudah membayar, supaya saya tidak perlu menulis ulang di buku catatan terpisah.
- Sebagai Bendahara, saya ingin mencatat transaksi pemasukan dan pengeluaran kas, supaya saldo kas selalu terhitung otomatis tanpa rekonsiliasi manual di akhir bulan.
- Sebagai anggota, saya ingin melihat status pembayaran iuran saya sendiri dan riwayat transaksi kas, supaya saya tidak perlu bertanya langsung kepada Bendahara untuk mengetahui kondisi keuangan kelas.

---

## 6. Fitur yang Dibangun (Functional Requirements)

### Modul: Autentikasi dan Manajemen Akun

| Kode | Kebutuhan |
|---|---|
| FR-1 | Anggota dapat mengakses seluruh informasi KelasKu tanpa proses masuk, dengan hak akses baca saja. |
| FR-2 | Ketua Kelas, Penanggung Jawab Mata Kuliah, dan Bendahara masuk ke sistem menggunakan NPM sebanyak 8 digit sebagai nama pengguna dan kata sandi pribadi. |
| FR-3 | Sistem memvalidasi format NPM sebagai 8 digit angka sebelum memproses permintaan masuk. |
| FR-4 | Sistem memblokir sementara proses masuk pada sebuah akun selama 5 menit setelah lima kali percobaan berturut-turut gagal, dan menambah 5 menit untuk setiap kegagalan berikutnya setelah masa blokir berakhir (maksimal 60 menit) hingga berhasil masuk atau direset oleh Ketua Kelas. |
| FR-5 | Sesi masuk pengurus berlaku selama 24 jam melalui token JWT yang memuat identitas dan peran pengguna, dan pengurus harus masuk kembali setelah sesi berakhir. |
| FR-6 | Ketua Kelas dapat membuat akun untuk pengurus baru dan menetapkan satu atau lebih peran kepadanya, yaitu Ketua Kelas, Penanggung Jawab Mata Kuliah, atau Bendahara. Satu akun diizinkan memegang lebih dari satu peran sekaligus apabila pengurus tersebut merangkap jabatan, misalnya Bendahara yang juga menjabat PJ Mata Kuliah. |
| FR-7 | Pengurus wajib mengganti kata sandi awal pada saat pertama kali masuk, dengan kata sandi baru minimal 8 karakter. |
| FR-8 | Pengurus dapat mengganti kata sandi miliknya sendiri, dan Ketua Kelas dapat mengatur ulang kata sandi pengurus lain. |
| FR-9 | Setiap permintaan yang memerlukan pembatasan akses diperiksa ulang di sisi server berdasarkan token dan peran pengguna, bukan hanya disembunyikan di tampilan antarmuka. |

### Modul: Halaman Utama dan Notifikasi

| Kode | Kebutuhan |
|---|---|
| FR-10 | Halaman utama menampilkan kalender bulan berjalan dengan penanda berbeda untuk tanggal deadline tugas, tanggal materi, dan tanggal hari ini. |
| FR-11 | Halaman utama menampilkan jadwal kuliah hari itu, mencakup nama mata kuliah, waktu, dan ruang. |
| FR-12 | Halaman utama menampilkan ringkasan kas bulan berjalan, mencakup total pemasukan, total pengeluaran, saldo, dan persentase pelunasan iuran. |
| FR-13 | Sistem menghitung dan menampilkan notifikasi tugas dengan deadline dalam tiga hari ke depan yang belum ditandai selesai, dihitung ulang setiap kali halaman utama dibuka tanpa penjadwalan otomatis di latar belakang. |
| FR-14 | Sistem menampilkan notifikasi tugas baru yang ditambahkan sejak terakhir kali anggota membuka daftar notifikasi, serta pengingat iuran bulan berjalan bagi anggota yang belum membayar. |

### Modul: Data Kelas

| Kode | Kebutuhan |
|---|---|
| FR-15 | Seluruh pengguna dapat melihat daftar mahasiswa, daftar mata kuliah beserta jadwal dan penanggung jawabnya, serta nama dosen pengampu tiap mata kuliah. |
| FR-16 | Ketua Kelas dapat menambah dan mengubah data mahasiswa, dengan validasi NPM unik (kolom email dan nomor HP mahasiswa ditiadakan demi menjaga privasi data pribadi). |
| FR-17 | Ketua Kelas dapat mengubah status mahasiswa menjadi aktif atau tidak aktif, dan mahasiswa berstatus tidak aktif dikecualikan dari perhitungan kas maupun pembagian kelompok. |
| FR-18 | Sistem tidak mengizinkan penghapusan permanen mahasiswa yang sudah memiliki riwayat kas atau kelompok, dan Ketua Kelas hanya dapat mengubah statusnya menjadi tidak aktif. |
| FR-19 | Ketua Kelas dapat menambah, mengubah, dan menghapus data mata kuliah, dengan validasi kode mata kuliah unik dan jam selesai lebih besar dari jam mulai. |
| FR-20 | Nama dosen pengampu dicatat sebagai teks bebas pada data mata kuliah, bukan sebagai data tersendiri yang memiliki nomor identitas atau alamat surel, sehingga pembaruan nama dosen dilakukan langsung pada mata kuliah yang bersangkutan. |
| FR-21 | Ketua Kelas menetapkan satu penanggung jawab untuk setiap mata kuliah, dan sistem tidak mengizinkan penghapusan mata kuliah yang masih memiliki tugas, materi, atau kelompok terkait. |

### Modul: Tugas dan Materi

| Kode | Kebutuhan |
|---|---|
| FR-22 | Penanggung Jawab Mata Kuliah dapat menambah, mengubah, dan menghapus tugas pada mata kuliah yang menjadi tanggung jawabnya, sementara Ketua Kelas dapat melakukan hal yang sama pada seluruh mata kuliah. |
| FR-23 | Formulir tugas memuat judul, deskripsi, deadline, kategori tugas atau ujian, dan tautan lampiran opsional berformat http atau https, tanpa fitur unggah berkas langsung ke server. |
| FR-24 | Sistem menolak penyimpanan tugas baru apabila deadline yang dimasukkan sudah lewat. |
| FR-25 | Penanggung Jawab Mata Kuliah dapat menambah, mengubah, dan menghapus materi pada mata kuliah yang menjadi tanggung jawabnya, mencakup jenis, judul, deskripsi, tautan, tanggal, dan nomor pertemuan. |
| FR-26 | Pengguna dapat menyaring tampilan tugas dan materi berdasarkan mata kuliah dan jenis konten. |
| FR-27 | Setiap pengguna dapat menandai tugas sebagai selesai atau membatalkan tanda tersebut, dengan status tersimpan secara lokal pada peramban perangkat yang digunakan, bukan pada basis data di server. |
| FR-28 | Karena status selesai tersimpan secara lokal, tanda tugas selesai yang dibuat pada satu perangkat tidak akan muncul ketika anggota yang sama membuka KelasKu dari perangkat atau peramban lain. |

### Modul: Pembagian Kelompok

| Kode | Kebutuhan |
|---|---|
| FR-29 | Penanggung Jawab Mata Kuliah menentukan jumlah kelompok untuk mata kuliah yang dipegangnya, dengan jumlah minimal dua dan maksimal sebanyak jumlah mahasiswa aktif yang disertakan. |
| FR-30 | Penanggung Jawab Mata Kuliah dapat mengecualikan mahasiswa tertentu dari proses pembagian sebelum pengacakan dijalankan. |
| FR-31 | Pengacakan anggota kelompok dijalankan di sisi server menggunakan algoritma Fisher Yates, dan peramban hanya mengirimkan mata kuliah, jumlah kelompok, dan daftar mahasiswa yang dikecualikan. |
| FR-32 | Hasil pengacakan dibagikan secara bergiliran sehingga selisih jumlah anggota antar kelompok paling banyak satu orang. |
| FR-33 | Selama hasil belum dikunci, Penanggung Jawab Mata Kuliah dapat mengulang proses pengacakan, dan sistem mencatat jumlah pengulangan yang dilakukan. |
| FR-34 | Setelah Penanggung Jawab Mata Kuliah mengunci hasil pembagian, sistem menolak perubahan apa pun terhadap hasil kelompok untuk mata kuliah tersebut hingga kunci dibuka kembali melalui tombol Buka Kunci oleh Penanggung Jawab Mata Kuliah terkait atau Ketua Kelas. |
| FR-35 | Seluruh pengguna dapat melihat daftar kelompok yang sudah dikunci beserta anggotanya, sementara hasil yang belum dikunci hanya dapat dilihat oleh Penanggung Jawab Mata Kuliah terkait dan Ketua Kelas. |

### Modul: Kas Kelas

| Kode | Kebutuhan |
|---|---|
| FR-36 | Bendahara mencatat saldo awal kas satu kali pada saat KelasKu mulai digunakan, dan nilai tersebut menjadi dasar perhitungan saldo pada periode pertama. |
| FR-37 | Bendahara dapat mencatat pembayaran iuran dengan menandai mahasiswa yang bersangkutan sebagai sudah membayar, dilengkapi tautan bukti transfer yang bersifat opsional untuk pembayaran tunai. |
| FR-38 | Sistem menolak pencatatan pembayaran ganda untuk mahasiswa dan periode bulan yang sama. |
| FR-39 | Pembatalan pembayaran tidak menghapus catatan asli, melainkan menandainya sebagai dibatalkan sambil tetap menyimpan riwayatnya. |
| FR-40 | Bendahara dapat mencatat transaksi pemasukan atau pengeluaran lain, lengkap dengan tanggal, keterangan, nominal, nomor nota, dan tautan bukti, dengan tautan bukti wajib diisi khusus untuk transaksi pengeluaran. |
| FR-41 | Sistem tidak mengizinkan penghapusan transaksi yang sudah tercatat, dan koreksi kesalahan dilakukan melalui mekanisme pembatalan disertai alasan sebelum Bendahara memasukkan transaksi yang benar. |
| FR-42 | Sistem menghitung total pemasukan, total pengeluaran, saldo akhir, dan persentase pelunasan iuran secara otomatis untuk setiap bulan. |
| FR-43 | Seluruh pengguna dapat melihat daftar anggota yang sudah dan belum membayar, daftar transaksi, serta rekap kas untuk setiap bulan yang tersedia. |

---

## 7. Kebutuhan Non Fungsional

### Keamanan

| Kode | Kebutuhan |
|---|---|
| NFR-1 | Kata sandi pengurus disimpan dalam bentuk hash bcrypt dengan cost 10, tidak pernah dalam bentuk teks biasa di basis data maupun log aplikasi. |
| NFR-2 | Backend memvalidasi token JWT dan hak akses berdasarkan peran pada setiap permintaan yang memerlukan autentikasi, termasuk memastikan Penanggung Jawab Mata Kuliah hanya dapat mengelola mata kuliah yang menjadi tanggung jawabnya. |
| NFR-3 | Seluruh data masukan divalidasi menggunakan Zod di sisi backend sebelum disimpan, terlepas dari validasi yang sudah dilakukan di sisi antarmuka. |
| NFR-4 | Rahasia aplikasi seperti kunci token dan alamat koneksi basis data disimpan sebagai variabel lingkungan dan tidak pernah dimasukkan ke repositori kode sumber. |
| NFR-5 | Basis data tidak dapat diakses langsung secara publik melalui layanan penyedia basis data, dan seluruh akses data berjalan melalui backend. |

### Kinerja

| Kode | Kebutuhan |
|---|---|
| NFR-6 | Permintaan data utama ditargetkan selesai dalam waktu maksimal dua detik pada koneksi 4G yang stabil, ketika backend dalam keadaan aktif. |
| NFR-7 | Sistem menampilkan indikator pemuatan dan keterangan bahwa server sedang disiapkan ketika permintaan pertama ke backend mengalami cold start akibat fungsi serverless yang baru aktif setelah periode tanpa lalu lintas pada paket gratis layanan hosting. |
| NFR-8 | Proses pengacakan kelompok untuk rentang 35 sampai 50 mahasiswa ditargetkan selesai dalam waktu kurang dari satu detik di luar waktu komunikasi jaringan. |
| NFR-9 | Sistem ditargetkan mampu melayani seluruh anggota kelas yang mengakses secara bersamaan tanpa kesalahan yang mengganggu fungsi utama. |

### Kemudahan Penggunaan

| Kode | Kebutuhan |
|---|---|
| NFR-10 | Seluruh teks antarmuka menggunakan Bahasa Indonesia yang sederhana dan konsisten. |
| NFR-11 | Antarmuka dirancang dengan pendekatan mobile first dan tetap nyaman digunakan pada lebar layar mulai dari 360 piksel. |
| NFR-12 | Pesan kesalahan ditampilkan secara spesifik di dekat isian yang bermasalah, disertai keterangan cara memperbaikinya apabila memungkinkan. |
| NFR-13 | Sistem menampilkan dialog konfirmasi sebelum tindakan yang berpotensi menimbulkan perubahan permanen atau sulit dibatalkan, seperti mengunci hasil kelompok atau membatalkan pembayaran. |

### Keandalan dan Pemeliharaan

| Kode | Kebutuhan |
|---|---|
| NFR-14 | Seluruh riwayat transaksi kas dan hasil pembagian kelompok dipertahankan secara permanen dan tidak dihapus, koreksi hanya dilakukan melalui mekanisme pembatalan. |
| NFR-15 | Kode sumber disimpan di satu repositori, dan perubahan pada cabang utama diterapkan melalui proses deployment otomatis ke layanan hosting frontend dan backend. |
| NFR-16 | Basis data dicadangkan secara manual setiap minggu, dengan berkas cadangan disimpan pada penyimpanan dengan akses terbatas. |

### Internasionalisasi dan Lokalisasi

| Kode | Kebutuhan |
|---|---|
| NFR-17 | Waktu disimpan dalam format waktu universal dan ditampilkan dalam zona waktu Indonesia Barat pada antarmuka. |
| NFR-18 | Seluruh nominal keuangan ditampilkan dalam mata uang rupiah tanpa angka desimal, dengan format pemisah ribuan yang konsisten. |

---

## 8. Ruang Lingkup Proyek

### Yang Dibangun di Rilis 1.0

**Autentikasi dan Akses**
- Akses baca tanpa masuk bagi anggota
- Masuk pengurus lewat NPM dan kata sandi dengan sesi berbasis JWT
- Pembatasan akses berbasis peran antara Ketua Kelas, Penanggung Jawab Mata Kuliah, dan Bendahara

**Halaman Utama dan Notifikasi**
- Kalender bulan berjalan, jadwal kuliah hari itu, dan ringkasan kas
- Notifikasi deadline tugas tiga hari ke depan dan pengingat iuran, dihitung setiap halaman dibuka

**Data Kelas**
- Pengelolaan data mahasiswa, mata kuliah, jadwal, dan penanggung jawab mata kuliah oleh Ketua Kelas
- Tampilan data kelas yang dapat dilihat seluruh pengguna

**Tugas dan Materi**
- Pengelolaan tugas dan materi oleh Penanggung Jawab Mata Kuliah untuk mata kuliahnya masing masing
- Tampilan kalender tugas dan materi dengan penyaringan per mata kuliah dan jenis konten
- Penandaan tugas selesai secara lokal pada perangkat anggota

**Pembagian Kelompok**
- Pengacakan kelompok lewat algoritma Fisher Yates yang dijalankan di server
- Mekanisme pengulangan pengacakan dan penguncian hasil akhir

**Kas Kelas**
- Pencatatan saldo awal, pembayaran iuran, dan transaksi pemasukan maupun pengeluaran oleh Bendahara
- Perhitungan otomatis saldo dan persentase pelunasan, dapat dilihat seluruh pengguna

**Fondasi Teknis**
- Arsitektur tiga lapis dengan React dan Vite, Express dengan Prisma, serta PostgreSQL di Supabase
- Seluruh layanan berjalan pada tingkat gratis masing masing penyedia

### Yang Tidak Dibangun di Rilis 1.0

| Fitur | Alasan |
|---|---|
| **Notifikasi lewat WhatsApp, Telegram, atau surel** | Membutuhkan integrasi layanan tambahan yang berada di luar cakupan rilis 1.0, dan paket backend gratis yang dipakai membatasi pengiriman surel keluar lewat SMTP. |
| **Aplikasi mobile native** | Pendekatan website yang diakses lewat peramban dipilih agar satu basis kode melayani seluruh pengguna tanpa biaya publikasi ke toko aplikasi. |
| **Ekspor laporan ke PDF atau Excel** | Belum menjadi kebutuhan prioritas tinggi berdasarkan hasil kuesioner, sehingga ditunda ke pengembangan berikutnya. |
| **Unggah berkas langsung ke server** | Materi, lampiran tugas, dan bukti transaksi disimpan dalam bentuk tautan Google Drive, untuk menghindari biaya penyimpanan tambahan pada paket gratis Supabase yang dibatasi 500 MB. |
| **Penggunaan oleh banyak kelas sekaligus** | KelasKu dirancang untuk satu kelas yaitu 3KA10 pada rilis 1.0, dukungan banyak kelas memerlukan perubahan skema data dan hak akses yang lebih luas. |
| **Integrasi langsung dengan V Class** | V Class tetap digunakan sebagai platform pembelajaran resmi kampus, KelasKu berfungsi sebagai pelengkap dan bukan pengganti, sehingga tidak ada pertukaran data otomatis antara keduanya. |
| **Pengingat jadwal pertemuan kelompok** | Belum termasuk kebutuhan prioritas tinggi berdasarkan hasil kuesioner, dan dicatat sebagai saran pengembangan lanjutan. |
| **Pembayaran iuran secara online** | Memerlukan integrasi gerbang pembayaran yang berada di luar cakupan rilis 1.0, pencatatan pembayaran tetap dilakukan manual oleh Bendahara setelah menerima transfer atau tunai. |

---

## 9. Batas Simulasi yang Harus Diketahui Tim

Prinsip yang dipegang pada KelasKu sedikit berbeda dari proyek yang bergantung pada infrastruktur pihak ketiga berbayar. Hampir seluruh fitur inti KelasKu dibangun sungguhan sejak awal karena seluruh layanan yang dipakai tersedia pada tingkat gratis tanpa perlu simulasi pembayaran atau API berbayar. Yang perlu diketahui tim justru adalah sejumlah penyederhanaan dan keterbatasan teknis yang disengaja, baik yang berasal dari keputusan desain data maupun dari batasan paket layanan gratis yang digunakan.

| Komponen | Status di Rilis 1.0 | Catatan |
|---|---|---|
| Pengacakan kelompok | Riil | Dijalankan penuh di server dengan algoritma Fisher Yates, hasil tersimpan permanen setelah dikunci |
| Perhitungan kas otomatis | Riil | Saldo dan persentase pelunasan dihitung langsung dari data transaksi dan pembayaran yang tersimpan |
| Notifikasi deadline dan iuran | Riil dengan keterbatasan | Dihitung ulang setiap halaman utama dibuka, tidak memakai penjadwalan otomatis di latar belakang maupun pengiriman di luar aplikasi |
| Status tugas selesai | Disederhanakan | Tersimpan lokal di peramban perangkat anggota, bukan di basis data server, sehingga bersifat per perangkat dan tidak dapat dilihat kembali oleh Penanggung Jawab Mata Kuliah |
| Data dosen | Disederhanakan | Dicatat sebagai kolom teks pada data mata kuliah, bukan sebagai entitas basis data tersendiri dengan nomor identitas dan surel |
| Lampiran tugas, materi, dan bukti kas | Disederhanakan | Disimpan dalam bentuk tautan eksternal Google Drive, bukan berkas yang diunggah langsung ke server |
| Cold start backend setelah idle | Keterbatasan paket gratis | Backend berjalan sebagai fungsi serverless Vercel yang dapat mengalami cold start singkat pada permintaan pertama setelah periode tanpa lalu lintas, ditangani lewat indikator pemuatan di antarmuka |
| Pencadangan basis data | Keterbatasan paket gratis | Dilakukan manual setiap minggu memakai pg_dump, bukan pencadangan otomatis dari penyedia layanan |

---

*Dokumen ini akan terus diperbarui seiring perkembangan proyek. Setiap perubahan fitur atau keputusan arsitektur yang menyimpang dari rencana awal sebaiknya dicatat di sini.*
