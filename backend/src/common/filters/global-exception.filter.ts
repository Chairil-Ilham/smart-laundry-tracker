import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { Request, Response } from 'express';

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    let statusCode = HttpStatus.INTERNAL_SERVER_ERROR;
    let errorCode = 'INTERNAL_SERVER_ERROR';
    let message = 'Terjadi kesalahan internal pada server.';

    if (exception instanceof HttpException) {
      statusCode = exception.getStatus();
      const res = exception.getResponse() as Record<string, any>;

      if (typeof res === 'object' && res !== null) {
        errorCode =
          res.errorCode ||
          (statusCode === 400 ? 'VALIDATION_ERROR' : 'HTTP_ERROR');

        if (Array.isArray(res.message)) {
          message = res.message.join('; ');
        } else if (res.message) {
          message = res.message;
        }
      } else if (typeof res === 'string') {
        message = res;
      }
    }

    response.status(statusCode).json({
      statusCode,
      timestamp: new Date().toISOString(),
      path: request.url,
      errorCode,
      message,
    });
  }
}