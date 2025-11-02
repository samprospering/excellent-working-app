// packages/backend/prisma/seed.ts
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const defaultPassword = 'ChangeMe@1234';
  const passwordHash = await bcrypt.hash(defaultPassword, 10);

  // --- Create or find a Client
  const clientEmail = 'client@example.com';
  let client = await prisma.client.findUnique({ where: { email: clientEmail } });

  if (!client) {
    client = await prisma.client.create({
      data: {
        name: 'Sample Client',
        email: clientEmail,
      },
    });
    console.log('Created client id=', client.id);
  } else {
    console.log('Client already exists id=', client.id);
  }

  // --- Create or update an Admin user for that client (uses email & name)
  const adminEmail = 'admin@example.com';
  const adminName = 'Client Admin';

  const existingAdmin = await prisma.user.findUnique({ where: { email: adminEmail } });

  if (existingAdmin) {
    // If user exists, update password and role if needed
    await prisma.user.update({
      where: { email: adminEmail },
      data: {
        passwordHash,
        name: adminName,
        role: 'user', // your schema default is "user"; you can set 'ADMIN' if you plan to use role checks
      },
    });
    console.log('Updated admin user:', adminEmail);
  } else {
    await prisma.user.create({
      data: {
        email: adminEmail,
        name: adminName,
        passwordHash,
        role: 'user', // set to 'ADMIN' if your app expects that string; schema allows any string
      },
    });
    console.log('Created admin user:', adminEmail);
  }

  // --- Create or update Super Admin (global user)
  const superEmail = 'superadmin@example.com';
  const superName = 'Super Admin';

  const existingSuper = await prisma.user.findUnique({ where: { email: superEmail } });

  if (existingSuper) {
    await prisma.user.update({
      where: { email: superEmail },
      data: {
        passwordHash,
        name: superName,
        role: 'user', // change to 'SUPER_ADMIN' if your app checks this literal
      },
    });
    console.log('Updated super admin:', superEmail);
  } else {
    await prisma.user.create({
      data: {
        email: superEmail,
        name: superName,
        passwordHash,
        role: 'user', // change to 'SUPER_ADMIN' if required by app logic
      },
    });
    console.log('Created super admin:', superEmail);
  }

  console.log('Seed finished. Default password for created users:', defaultPassword);
}

main()
  .catch((e) => {
    console.error('Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
