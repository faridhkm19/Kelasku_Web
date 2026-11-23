-- CreateEnum
CREATE TYPE "hari_kuliah" AS ENUM ('SENIN', 'SELASA', 'RABU', 'KAMIS', 'JUMAT', 'SABTU');

-- CreateEnum
CREATE TYPE "peran_user" AS ENUM ('PJ', 'KETUA_KELAS', 'BENDAHARA');

-- CreateEnum
CREATE TYPE "KategoriTugas" AS ENUM ('TUGAS', 'UJIAN');

-- CreateEnum
CREATE TYPE "JenisKasTransaksi" AS ENUM ('PEMASUKAN', 'PENGELUARAN', 'SALDO_AWAL');

-- CreateTable
CREATE TABLE "mahasiswa" (
    "id" SERIAL NOT NULL,
    "npm" CHAR(8) NOT NULL,
    "nama" VARCHAR(100) NOT NULL,
    "email" VARCHAR(100) NOT NULL,
    "no_hp" VARCHAR(15) NOT NULL,
    "aktif" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "mahasiswa_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "users" (
    "id" SERIAL NOT NULL,
    "mahasiswa_id" INTEGER NOT NULL,
    "username" VARCHAR(50) NOT NULL,
    "password_hash" VARCHAR(255) NOT NULL,
    "harus_ganti_password" BOOLEAN NOT NULL DEFAULT true,
    "gagal_login" SMALLINT NOT NULL DEFAULT 0,
    "terkunci_sampai" TIMESTAMPTZ(6),
    "notif_dibaca_at" TIMESTAMPTZ(6),

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "user_roles" (
    "user_id" INTEGER NOT NULL,
    "role" "peran_user" NOT NULL,

    CONSTRAINT "user_roles_pkey" PRIMARY KEY ("user_id","role")
);

-- CreateTable
CREATE TABLE "mata_kuliah" (
    "id" SERIAL NOT NULL,
    "kode" VARCHAR(10) NOT NULL,
    "nama" VARCHAR(100) NOT NULL,
    "sks" SMALLINT NOT NULL,
    "dosen" VARCHAR(100) NOT NULL,
    "pj_id" INTEGER,
    "hari" "hari_kuliah" NOT NULL,
    "jam_mulai" TIME NOT NULL,
    "jam_selesai" TIME NOT NULL,
    "ruang" VARCHAR(20) NOT NULL,

    CONSTRAINT "mata_kuliah_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "tugas" (
    "id" SERIAL NOT NULL,
    "matkul_id" INTEGER NOT NULL,
    "judul" VARCHAR(150) NOT NULL,
    "deskripsi" TEXT,
    "kategori" "KategoriTugas" NOT NULL,
    "tautan_lampiran" VARCHAR(500),
    "deadline" TIMESTAMPTZ(6) NOT NULL,
    "created_by" INTEGER NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "tugas_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "materi" (
    "id" SERIAL NOT NULL,
    "matkul_id" INTEGER NOT NULL,
    "jenis" VARCHAR(20) NOT NULL,
    "judul" VARCHAR(150) NOT NULL,
    "deskripsi" TEXT,
    "link" VARCHAR(500) NOT NULL,
    "tanggal" DATE NOT NULL,
    "pertemuan_ke" SMALLINT NOT NULL,

    CONSTRAINT "materi_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "kelompok" (
    "id" SERIAL NOT NULL,
    "matkul_id" INTEGER NOT NULL,
    "nomor" SMALLINT NOT NULL,
    "nama" VARCHAR(50) NOT NULL,
    "terkunci" BOOLEAN NOT NULL DEFAULT false,
    "jumlah_spin" SMALLINT NOT NULL DEFAULT 0,
    "dikunci_at" TIMESTAMPTZ(6),
    "dikunci_oleh" INTEGER,

    CONSTRAINT "kelompok_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "anggota_kelompok" (
    "kelompok_id" INTEGER NOT NULL,
    "mahasiswa_id" INTEGER NOT NULL,
    "matkul_id" INTEGER NOT NULL,

    CONSTRAINT "anggota_kelompok_pkey" PRIMARY KEY ("kelompok_id","mahasiswa_id")
);

-- CreateTable
CREATE TABLE "kas_bulan" (
    "id" SERIAL NOT NULL,
    "bulan" DATE NOT NULL,
    "nominal_iuran" INTEGER NOT NULL,

    CONSTRAINT "kas_bulan_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "kas_pembayaran" (
    "id" SERIAL NOT NULL,
    "kas_bulan_id" INTEGER NOT NULL,
    "mahasiswa_id" INTEGER NOT NULL,
    "dibayar_at" TIMESTAMPTZ(6) NOT NULL,
    "bukti_link" VARCHAR(500),
    "dicatat_oleh" INTEGER NOT NULL,
    "dibatalkan_at" TIMESTAMPTZ(6),
    "dibatalkan_oleh" INTEGER,

    CONSTRAINT "kas_pembayaran_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "kas_transaksi" (
    "id" SERIAL NOT NULL,
    "kas_bulan_id" INTEGER NOT NULL,
    "jenis" "JenisKasTransaksi" NOT NULL,
    "tanggal" DATE NOT NULL,
    "keterangan" VARCHAR(200) NOT NULL,
    "nominal" INTEGER NOT NULL,
    "no_invoice" VARCHAR(50) NOT NULL,
    "bukti_link" VARCHAR(500),
    "dibatalkan_at" TIMESTAMPTZ(6),
    "alasan_batal" VARCHAR(200),
    "dicatat_oleh" INTEGER NOT NULL,

    CONSTRAINT "kas_transaksi_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "mahasiswa_npm_key" ON "mahasiswa"("npm");

-- CreateIndex
CREATE UNIQUE INDEX "mahasiswa_email_key" ON "mahasiswa"("email");

-- CreateIndex
CREATE UNIQUE INDEX "users_mahasiswa_id_key" ON "users"("mahasiswa_id");

-- CreateIndex
CREATE UNIQUE INDEX "users_username_key" ON "users"("username");

-- CreateIndex
CREATE UNIQUE INDEX "mata_kuliah_kode_key" ON "mata_kuliah"("kode");

-- CreateIndex
CREATE INDEX "idx_tugas_matkul_deadline" ON "tugas"("matkul_id", "deadline");

-- CreateIndex
CREATE INDEX "idx_materi_matkul" ON "materi"("matkul_id", "pertemuan_ke");

-- CreateIndex
CREATE UNIQUE INDEX "anggota_kelompok_mahasiswa_id_matkul_id_key" ON "anggota_kelompok"("mahasiswa_id", "matkul_id");

-- CreateIndex
CREATE UNIQUE INDEX "kas_bulan_bulan_key" ON "kas_bulan"("bulan");

-- CreateIndex
CREATE INDEX "idx_pembayaran_mahasiswa" ON "kas_pembayaran"("mahasiswa_id");

-- CreateIndex
CREATE INDEX "idx_transaksi_bulan" ON "kas_transaksi"("kas_bulan_id", "tanggal");

-- AddForeignKey
ALTER TABLE "users" ADD CONSTRAINT "users_mahasiswa_id_fkey" FOREIGN KEY ("mahasiswa_id") REFERENCES "mahasiswa"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_roles" ADD CONSTRAINT "user_roles_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "mata_kuliah" ADD CONSTRAINT "mata_kuliah_pj_id_fkey" FOREIGN KEY ("pj_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tugas" ADD CONSTRAINT "tugas_matkul_id_fkey" FOREIGN KEY ("matkul_id") REFERENCES "mata_kuliah"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tugas" ADD CONSTRAINT "tugas_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "materi" ADD CONSTRAINT "materi_matkul_id_fkey" FOREIGN KEY ("matkul_id") REFERENCES "mata_kuliah"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "kelompok" ADD CONSTRAINT "kelompok_matkul_id_fkey" FOREIGN KEY ("matkul_id") REFERENCES "mata_kuliah"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "kelompok" ADD CONSTRAINT "kelompok_dikunci_oleh_fkey" FOREIGN KEY ("dikunci_oleh") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "anggota_kelompok" ADD CONSTRAINT "anggota_kelompok_kelompok_id_fkey" FOREIGN KEY ("kelompok_id") REFERENCES "kelompok"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "anggota_kelompok" ADD CONSTRAINT "anggota_kelompok_mahasiswa_id_fkey" FOREIGN KEY ("mahasiswa_id") REFERENCES "mahasiswa"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "anggota_kelompok" ADD CONSTRAINT "anggota_kelompok_matkul_id_fkey" FOREIGN KEY ("matkul_id") REFERENCES "mata_kuliah"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "kas_pembayaran" ADD CONSTRAINT "kas_pembayaran_kas_bulan_id_fkey" FOREIGN KEY ("kas_bulan_id") REFERENCES "kas_bulan"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "kas_pembayaran" ADD CONSTRAINT "kas_pembayaran_mahasiswa_id_fkey" FOREIGN KEY ("mahasiswa_id") REFERENCES "mahasiswa"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "kas_pembayaran" ADD CONSTRAINT "kas_pembayaran_dicatat_oleh_fkey" FOREIGN KEY ("dicatat_oleh") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "kas_pembayaran" ADD CONSTRAINT "kas_pembayaran_dibatalkan_oleh_fkey" FOREIGN KEY ("dibatalkan_oleh") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "kas_transaksi" ADD CONSTRAINT "kas_transaksi_kas_bulan_id_fkey" FOREIGN KEY ("kas_bulan_id") REFERENCES "kas_bulan"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "kas_transaksi" ADD CONSTRAINT "kas_transaksi_dicatat_oleh_fkey" FOREIGN KEY ("dicatat_oleh") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- Constraint tambahan yang tidak bisa dinyatakan lewat schema.prisma

ALTER TABLE mata_kuliah ADD CONSTRAINT ck_mata_kuliah_sks CHECK (sks BETWEEN 1 AND 6);
ALTER TABLE mata_kuliah ADD CONSTRAINT ck_mata_kuliah_jam CHECK (jam_selesai > jam_mulai);

ALTER TABLE mahasiswa ADD CONSTRAINT ck_mahasiswa_npm CHECK (npm ~ '^[0-9]{8}$');

ALTER TABLE tugas ADD CONSTRAINT ck_tugas_tautan CHECK (tautan_lampiran IS NULL OR tautan_lampiran ~ '^https?://');

ALTER TABLE materi ADD CONSTRAINT ck_materi_link CHECK (link ~ '^https?://');
ALTER TABLE materi ADD CONSTRAINT ck_materi_pertemuan CHECK (pertemuan_ke BETWEEN 1 AND 16);

ALTER TABLE kas_pembayaran ADD CONSTRAINT ck_pembayaran_bukti CHECK (bukti_link IS NULL OR bukti_link ~ '^https?://');

CREATE UNIQUE INDEX uq_pembayaran_aktif
ON kas_pembayaran (kas_bulan_id, mahasiswa_id)
WHERE dibatalkan_at IS NULL;

ALTER TABLE kas_transaksi ADD CONSTRAINT ck_transaksi_nominal CHECK (nominal > 0);
ALTER TABLE kas_transaksi ADD CONSTRAINT ck_transaksi_bukti CHECK (bukti_link IS NULL OR bukti_link ~ '^https?://');
ALTER TABLE kas_transaksi ADD CONSTRAINT ck_bukti_wajib_pengeluaran CHECK (jenis != 'PENGELUARAN' OR bukti_link IS NOT NULL);
ALTER TABLE kas_transaksi ADD CONSTRAINT ck_alasan_batal_wajib CHECK (dibatalkan_at IS NULL OR alasan_batal IS NOT NULL);

CREATE INDEX idx_mahasiswa_aktif ON mahasiswa (id) WHERE aktif;
