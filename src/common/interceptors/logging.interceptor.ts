import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap, catchError } from 'rxjs/operators';
import { CustomLoggerService } from '../services/logger.service';
import { Request, Response } from 'express';
import { throwError } from 'rxjs';

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  private readonly logger = new CustomLoggerService('HTTP');

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest<Request>();
    const response = context.switchToHttp().getResponse<Response>();
    const { method, url, ip, headers } = request;
    const userAgent = headers['user-agent'] || '';
    const startTime = Date.now();

    // Generate correlation ID for request tracking
    const correlationId = this.generateCorrelationId();
    request['correlationId'] = correlationId;

    // Log incoming request with correlation ID
    this.logger.http(`Incoming ${method} ${url}`, 'HTTP');
    this.logger.logWithData(
      'http',
      'Request details',
      {
        method,
        url,
        ip,
        userAgent,
        correlationId,
        headers: this.sanitizeHeaders(headers),
        timestamp: new Date().toISOString(),
      },
      'HTTP',
    );

    return next.handle().pipe(
      tap({
        next: () => {
          const { statusCode } = response;
          const responseTime = Date.now() - startTime;

          // Enhanced request logging with more details
          this.logger.logRequest(
            method,
            url,
            statusCode,
            responseTime,
            'HTTP',
            userAgent,
            ip,
          );

          // Log performance metrics
          this.logger.logPerformance(`${method} ${url}`, startTime, 'HTTP', {
            statusCode,
            correlationId,
            ip,
            userAgent,
          });
        },
      }),
      catchError((error) => {
        const { statusCode } = response;
        const responseTime = Date.now() - startTime;

        // Enhanced error logging
        this.logger.logError(error, correlationId, 'HTTP', {
          method,
          url,
          ip,
          userAgent,
          responseTime,
          statusCode: statusCode || 500,
        });

        this.logger.logRequest(
          method,
          url,
          statusCode || 500,
          responseTime,
          'HTTP',
          userAgent,
          ip,
        );

        return throwError(() => error);
      }),
    );
  }

  private generateCorrelationId(): string {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  private sanitizeHeaders(headers: any): any {
    const sensitiveHeaders = [
      'authorization',
      'cookie',
      'x-api-key',
      'x-auth-token',
    ];
    const sanitized = { ...headers };

    sensitiveHeaders.forEach((header) => {
      if (sanitized[header]) {
        sanitized[header] = '***REDACTED***';
      }
    });

    return sanitized;
  }
}
