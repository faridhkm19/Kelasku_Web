-- DropIndex
DROP INDEX "mahasiswa_email_key";

-- AlterTable
ALTER TABLE "mahasiswa" DROP COLUMN "email",
DROP COLUMN "no_hp";
