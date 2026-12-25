const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

function run(cmd) {
  console.log(`[vercel-build] Running: ${cmd}`);
  execSync(cmd, { stdio: 'inherit' });
}

run('npx prisma generate');

if (process.env.VERCEL_ENV === 'production') {
  console.log('[vercel-build] VERCEL_ENV=production detected -> applying Prisma migrations...');
  run('npx prisma migrate deploy');
} else {
  console.log(
    `[vercel-build] Skipping prisma migrate deploy (VERCEL_ENV=${process.env.VERCEL_ENV || 'local'}).`,
  );
}

run('npx nest build');

const entryPath = path.resolve(__dirname, '..', 'dist', 'serverless.js');
if (!fs.existsSync(entryPath)) {
  console.error('[vercel-build] Expected dist/serverless.js after build, but it was not found.');
  process.exit(1);
}

console.log('[vercel-build] Build complete: dist/serverless.js verified.');
