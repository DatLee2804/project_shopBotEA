import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import type { IncomingMessage, ServerResponse } from 'http';
import { AppModule } from './app.module';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';

type ExpressHandler = (req: IncomingMessage, res: ServerResponse) => void;

let cachedServer: ExpressHandler | null = null;
let bootstrapPromise: Promise<ExpressHandler> | null = null;

async function bootstrapServer(): Promise<ExpressHandler> {
  if (cachedServer) {
    return cachedServer;
  }

  if (!bootstrapPromise) {
    bootstrapPromise = (async () => {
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

      const allowedOrigins = [
        process.env.FRONTEND_URL,
        'https://allbothub.com',
        'https://www.allbothub.com',
        'https://frontend-shopbotea.vercel.app',
        'http://localhost:3000',
        'http://localhost:4000',
      ].filter(Boolean) as string[];

      app.enableCors({
        origin: (origin, callback) => {
          if (
            !origin ||
            allowedOrigins.includes(origin) ||
            origin.endsWith('.vercel.app')
          ) {
            callback(null, true);
          } else {
            callback(null, true);
          }
        },
        credentials: true,
        methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
        allowedHeaders: ['Content-Type', 'Authorization'],
      });

      const swaggerConfig = new DocumentBuilder()
        .setTitle('AllBotHub Official Store — API & CRUD Playground')
        .setDescription(
          'API hệ thống AllBotHub Official Store (Bot EA, Indicator, Signal, Rankings, Reviews, Inquiries, Licenses, Users).',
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
        customSiteTitle: 'AllBotHub Swagger UI — Production API',
        customCssUrl:
          'https://cdnjs.cloudflare.com/ajax/libs/swagger-ui/5.17.14/swagger-ui.min.css',
        customJs: [
          'https://cdnjs.cloudflare.com/ajax/libs/swagger-ui/5.17.14/swagger-ui-bundle.js',
          'https://cdnjs.cloudflare.com/ajax/libs/swagger-ui/5.17.14/swagger-ui-standalone-preset.js',
        ],
        swaggerOptions: {
          persistAuthorization: true,
          docExpansion: 'list',
          filter: true,
          displayRequestDuration: true,
        },
      });

      await app.init();
      const instance = app.getHttpAdapter().getInstance() as ExpressHandler;
      cachedServer = instance;
      return instance;
    })().catch((err) => {
      bootstrapPromise = null;
      cachedServer = null;
      throw err;
    });
  }

  return bootstrapPromise;
}

export default async function handler(
  req: IncomingMessage,
  res: ServerResponse,
) {
  if (req.url === '/favicon.ico') {
    res.statusCode = 204;
    res.end();
    return;
  }

  if (req.url === '/' || req.url === '') {
    res.statusCode = 200;
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.end(
      JSON.stringify({
        success: true,
        service: 'AllBotHub Backend API',
        docs: '/api/docs',
        health: 'ok',
      }),
    );
    return;
  }

  try {
    const server = await bootstrapServer();
    return server(req, res);
  } catch (error) {
    console.error('[Vercel Serverless Bootstrap Error]', error);
    res.statusCode = 500;
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.end(
      JSON.stringify({
        success: false,
        errorCode: 'SERVER_BOOT_ERROR',
        message:
          error instanceof Error
            ? error.message
            : 'Internal server bootstrap error',
      }),
    );
  }
}
