// lib/prisma.js
// Singleton Prisma Client — dipakai ulang di seluruh modul untuk menjaga
// jumlah koneksi tetap rendah sesuai batas Supabase paket Free (System_Design.md Bagian 3.1)
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

module.exports = prisma;
