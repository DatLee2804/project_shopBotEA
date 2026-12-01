import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Response } from 'express';

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();

    if (exception instanceof HttpException) {
      const status = exception.getStatus();
      const exceptionResponse = exception.getResponse();

      let message = exception.message;
      let errorCode = 'UNKNOWN_ERROR';

      if (typeof exceptionResponse === 'object' && exceptionResponse !== null) {
        const resp = exceptionResponse as Record<string, unknown>;
        if (resp.errorCode) {
          errorCode = resp.errorCode as string;
        }
        if (resp.message) {
          message = Array.isArray(resp.message)
            ? resp.message.join(', ')
            : (resp.message as string);
        }
      }

      return response.status(status).json({
        success: false,
        errorCode,
        message,
      });
    }

    const rawMessage =
      exception instanceof Error ? exception.message : String(exception);
    const errorName =
      exception instanceof Error ? exception.name : 'UnknownError';

    if (
      errorName === 'PrismaClientInitializationError' ||
      rawMessage.includes("Can't reach database server")
    ) {
      return response.status(HttpStatus.SERVICE_UNAVAILABLE).json({
        success: false,
        errorCode: 'DB_OFFLINE',
        message:
          'Chưa kết nối được PostgreSQL (localhost:5432). Vui lòng bật dịch vụ postgresql-x64-15 trong Windows Services!',
      });
    }

    this.logger.error(`Unhandled Error (${errorName}): ${rawMessage}`);

    return response.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
      success: false,
      errorCode: 'INTERNAL_ERROR',
      message: 'Lỗi hệ thống máy chủ (Internal Server Error)',
    });
  }
}
