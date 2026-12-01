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

// Fallback default DATABASE_URL if still undefined to avoid PrismaClientInitializationError
if (!process.env.DATABASE_URL) {
  process.env.DATABASE_URL =
    'postgresql://postgres:123456@localhost:5432/ea_marketplace?schema=public';
}

import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.setGlobalPrefix('api/v1');

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  app.useGlobalFilters(new HttpExceptionFilter());

  const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
  app.enableCors({
    origin: [frontendUrl, 'http://localhost:3000', 'http://localhost:4000'],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  });

  // Cấu hình Swagger UI tại /api/docs
  const swaggerConfig = new DocumentBuilder()
    .setTitle('OceanEA Official Store — API & CRUD Playground')
    .setDescription(
      [
        'Giao diện kiểm thử đầy đủ **CRUD (Create - Read - Update - Delete)** cho hệ thống cửa hàng **Bot EA & Indicator MT4/MT5**.',
        '',
        '### Hướng dẫn mở khóa quyền Admin để test CRUD (3 bước):',
        '1. Mở mục **1. Auth** -> chọn `POST /api/v1/auth/login` -> bấm **Try it out** -> bấm **Execute** *(đã điền sẵn `admin@oceanea.com` / `Password@123`)*.',
        '2. Copy giá trị `accessToken` trong phần Response.',
        '3. Bấm nút **Authorize** (biểu tượng ổ khóa góc phải trên) -> dán `accessToken` vào ô **Value** -> bấm **Authorize** -> **Close**.',
      ].join('\n'),
    )
    .setVersion('1.0.0')
    .addBearerAuth({
      type: 'http',
      scheme: 'bearer',
      bearerFormat: 'JWT',
      description: 'Dán accessToken lấy từ API POST /api/v1/auth/login vào đây',
    })
    .build();

  const swaggerDocument = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('api/docs', app, swaggerDocument, {
    customSiteTitle: 'OceanEA Swagger UI — Test CRUD',
    swaggerOptions: {
      persistAuthorization: true,
      docExpansion: 'list',
      filter: true,
      displayRequestDuration: true,
    },
  });

  const port = process.env.PORT || 4000;
  await app.listen(port, '0.0.0.0');
  console.log(`🚀 OceanEA Backend API: http://localhost:${port}/api/v1`);
  console.log(`📘 Swagger CRUD UI:     http://localhost:${port}/api/docs`);
}

bootstrap();
