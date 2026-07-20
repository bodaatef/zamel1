import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

const users = [
  { email: 'admin@zamel1.com', name: 'Admin', password: 'Admin@123', role: 'SUPER_ADMIN' },
  { email: 'lawyer@zamel1.com', name: 'Ahmad Lawyer', password: 'Lawyer@123', role: 'REGISTERED_LAWYER' },
  { email: 'office@zamel1.com', name: 'Alaa Office', password: 'Office@123', role: 'OFFICE_OWNER' },
];

try {
  for (const u of users) {
    const hash = await bcrypt.hash(u.password, 12);
    const user = await prisma.user.upsert({
      where: { email: u.email },
      update: { passwordHash: hash, name: u.name, role: u.role, emailVerified: true, isActive: true, status: 'ACTIVE' },
      create: {
        email: u.email,
        name: u.name,
        passwordHash: hash,
        role: u.role,
        emailVerified: true,
        isActive: true,
        status: 'ACTIVE',
      },
    });
    console.log(`Done: ${u.role} => ${u.email} / ${u.password}`);
  }
} catch (e) {
  console.error('Seed error:', e.message);
} finally {
  await prisma.$disconnect();
}
