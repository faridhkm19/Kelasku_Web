-- CreateEnum
CREATE TYPE "ModaPerkuliahan" AS ENUM ('LURING', 'DARING');

-- AlterTable
ALTER TABLE "mata_kuliah" ADD COLUMN     "moda" "ModaPerkuliahan" NOT NULL DEFAULT 'LURING';
