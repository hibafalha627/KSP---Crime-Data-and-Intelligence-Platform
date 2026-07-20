import bcrypt from 'bcryptjs';
import prisma from '../src/prisma/client';
import { validateRuntimeEnv } from '../src/config/env';

validateRuntimeEnv();

async function main() {
  const roles = [
    { name: 'Admin', description: 'Platform administrator with full permissions.' },
    { name: 'SP', description: 'Superintendent of Police.' },
    { name: 'DSP', description: 'Deputy Superintendent of Police.' },
    { name: 'Inspector', description: 'Inspector-level investigator.' },
    { name: 'Officer', description: 'Patrol officer and case investigator.' },
  ];

  for (const role of roles) {
    await prisma.role.upsert({
      where: { name: role.name },
      update: { description: role.description },
      create: role,
    });
  }

  await prisma.user.upsert({
    where: { username: 'admin' },
    update: {
      email: 'admin@ksp.local',
      passwordHash: await bcrypt.hash('Admin@1234', 12),
      fullName: 'KSP System Administrator',
      role: { connect: { name: 'Admin' } },
      active: true,
    },
    create: {
      username: 'admin',
      email: 'admin@ksp.local',
      passwordHash: await bcrypt.hash('Admin@1234', 12),
      fullName: 'KSP System Administrator',
      role: { connect: { name: 'Admin' } },
      phoneNumber: '+919000000000',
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