import { PrismaClient, UserRole } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const landlord = await prisma.user.upsert({
    where: { email: 'landlord@example.com' },
    update: {},
    create: {
      name: 'Demo Landlord',
      email: 'landlord@example.com',
      password: await bcrypt.hash('password123', 12),
      role: UserRole.LANDLORD,
    },
  });

  await prisma.user.upsert({
    where: { email: 'tenant@example.com' },
    update: {},
    create: {
      name: 'Demo Tenant',
      email: 'tenant@example.com',
      password: await bcrypt.hash('password123', 12),
      role: UserRole.TENANT,
    },
  });

  await prisma.room.upsert({
    where: { id: 1 },
    update: {},
    create: {
      id: 1,
      title: 'Room B-204',
      address: '12 Street 310, Phnom Penh',
      monthlyPrice: 180,
      isAvailable: false,
      landlordId: landlord.id,
    },
  });

  await prisma.room.upsert({
    where: { id: 2 },
    update: {},
    create: {
      id: 2,
      title: 'Room C-101',
      address: '8 Street 51, Phnom Penh',
      monthlyPrice: 200,
      isAvailable: true,
      landlordId: landlord.id,
    },
  });
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
