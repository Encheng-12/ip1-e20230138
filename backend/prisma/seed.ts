import 'dotenv/config';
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

  const tenant = await prisma.user.upsert({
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
    update: { isAvailable: false },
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
    update: { isAvailable: true },
    create: {
      id: 2,
      title: 'Room C-101',
      address: '8 Street 51, Phnom Penh',
      monthlyPrice: 200,
      isAvailable: true,
      landlordId: landlord.id,
    },
  });

  const existingRental = await prisma.rental.findFirst({
    where: { roomId: 1, tenantId: tenant.id },
  });
  const rental = existingRental
    ? await prisma.rental.update({
        where: { id: existingRental.id },
        data: { status: 'APPROVED' },
      })
    : await prisma.rental.create({
        data: { roomId: 1, tenantId: tenant.id, status: 'APPROVED' },
      });

  const month = new Date().toISOString().slice(0, 7);
  await prisma.invoice.upsert({
    where: { rentalId_month: { rentalId: rental.id, month } },
    update: {},
    create: {
      rentalId: rental.id,
      month,
      rent: 180,
      utilities: 35,
    },
  });

  const existingIssue = await prisma.issue.findFirst({
    where: { roomId: 1, tenantId: tenant.id, title: 'Leaking kitchen sink' },
  });
  if (existingIssue) {
    await prisma.issue.update({
      where: { id: existingIssue.id },
      data: {
        category: 'PLUMBING',
        description: 'The kitchen sink has been leaking slowly since this morning.',
        status: 'OPEN',
      },
    });
  } else {
    await prisma.issue.create({
      data: {
        roomId: 1,
        tenantId: tenant.id,
        title: 'Leaking kitchen sink',
        category: 'PLUMBING',
        description: 'The kitchen sink has been leaking slowly since this morning.',
        status: 'OPEN',
      },
    });
  }

  await prisma.$queryRaw`
    SELECT setval(
      pg_get_serial_sequence('"Room"', 'id'),
      COALESCE(MAX(id), 1)
    )
    FROM "Room"
  `;
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
