import * as path from 'path';
import * as fs from 'fs';

// Load .env using native Node.js support before AppModule loads
const envPaths = [
  path.resolve(process.cwd(), '.env'),
  path.resolve(__dirname, '..', '.env'),
];

for (const envPath of envPaths) {
  if (fs.existsSync(envPath) && typeof process.loadEnvFile === 'function') {
    try {
      process.loadEnvFile(envPath);
      break;
    } catch {
      // Ignore if cannot read
    }
  }
}

import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { configureApp } from './bootstrap.config';
import { validateRequiredBackendEnv } from './common/env.util';

async function bootstrap() {
  validateRequiredBackendEnv();

  const app = await NestFactory.create(AppModule);
  configureApp(app);

  const port = process.env.PORT || 4000;
  await app.listen(port);
  console.log(`AllBotHub Backend API listening on port ${port}`);
}
bootstrap();
