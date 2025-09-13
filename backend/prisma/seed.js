import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  // Hapus data existing dulu
  await prisma.registration.deleteMany();
  await prisma.class.deleteMany();
  await prisma.user.deleteMany();

  // Hash passwords
  const adminPassword = await bcrypt.hash("admin123", 10);
  const studentPassword = await bcrypt.hash("student123", 10);

  // Tambah User dengan password
  await prisma.user.createMany({
    data: [
      { 
        name: "sopia_rita_meliala", 
        email: "sopia@student.com", 
        password: studentPassword, // sekarang optional, tapi kita isi
        role: "student" 
      },
      { 
        name: "Admin UNSIA", 
        email: "admin@unsia.ac.id", 
        password: adminPassword, // sekarang optional, tapi kita isi
        role: "admin" 
      },
    ],
  });

  // Tambah Class
  await prisma.class.createMany({
    data: [
      { title: "Pemrograman Berbasis Web", description: "Belajar dasar web", quota: 15 },
      { title: "Analisis dan Perancangan Sistem Informasi", description: "Belajar Analis Sistem Informasi", quota: 10 }
    ],
  });

  console.log("✅ Seeding selesai!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });