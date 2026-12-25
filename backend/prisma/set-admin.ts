import { PrismaClient, Role } from '@prisma/client';
import * as bcrypt from 'bcrypt';

if (typeof process.loadEnvFile === 'function') {
  try {
    process.loadEnvFile('.env');
  } catch {
    // .env may already be loaded by environment
  }
}

const prisma = new PrismaClient();

async function main() {
  const email = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD || '';
  const fullName = (process.env.ADMIN_FULL_NAME || 'AllBotHub Admin').trim();

  if (!email) {
    console.error('Missing ADMIN_EMAIL environment variable.');
    process.exit(1);
  }

  if (!password || password.length < 8) {
    console.error('Missing or weak ADMIN_PASSWORD environment variable (min 8 chars).');
    process.exit(1);
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  const user = await prisma.user.upsert({
    where: { email },
    update: {
      password: hashedPassword,
      role: Role.ADMIN,
      ...(process.env.ADMIN_FULL_NAME ? { fullName } : {}),
    },
    create: {
      email,
      password: hashedPassword,
      fullName,
      role: Role.ADMIN,
    },
    select: {
      id: true,
      email: true,
      fullName: true,
      role: true,
    },
  });

  console.log(`Admin account ready: ${user.email} (${user.role})`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
