import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import type { IncomingMessage, ServerResponse } from 'http';
import { AppModule } from './app.module';
import { configureApp } from './bootstrap.config';
import { validateRequiredBackendEnv } from './common/env.util';

type ExpressHandler = (req: IncomingMessage, res: ServerResponse) => void;

let cachedServer: ExpressHandler | null = null;
let bootstrapPromise: Promise<ExpressHandler> | null = null;

async function bootstrapServer(): Promise<ExpressHandler> {
  if (cachedServer) {
    return cachedServer;
  }

  if (!bootstrapPromise) {
    bootstrapPromise = (async () => {
      validateRequiredBackendEnv();
      const app = await NestFactory.create(AppModule);
      configureApp(app);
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
        health: '/api/v1/health',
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
        message: 'Internal server error',
      }),
    );
  }
}
