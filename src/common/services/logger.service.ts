import { Injectable, LoggerService, Optional } from '@nestjs/common';
import { winstonLogger } from '../config/logger.config';

@Injectable()
export class CustomLoggerService implements LoggerService {
  private context?: string;

  constructor(@Optional() context?: string) {
    this.context = context;
  }

  setContext(context: string) {
    this.context = context;
  }

  log(message: string, context?: string) {
    const logContext = context || this.context;
    winstonLogger.info(message, { context: logContext });
  }

  error(message: string, trace?: string, context?: string) {
    const logContext = context || this.context;
    winstonLogger.error(message, {
      context: logContext,
      stack: trace,
    });
  }

  warn(message: string, context?: string) {
    const logContext = context || this.context;
    winstonLogger.warn(message, { context: logContext });
  }

  debug(message: string, context?: string) {
    const logContext = context || this.context;
    winstonLogger.debug(message, { context: logContext });
  }

  verbose(message: string, context?: string) {
    const logContext = context || this.context;
    winstonLogger.verbose(message, { context: logContext });
  }

  // HTTP level logging for request/response cycles
  http(message: string, context?: string) {
    const logContext = context || this.context;
    winstonLogger.http(message, { context: logContext });
  }

  // Additional methods for structured logging
  logWithData(level: string, message: string, data?: any, context?: string) {
    const logContext = context || this.context;
    winstonLogger.log(level, message, {
      context: logContext,
      data: data,
    });
  }

  // HTTP request logging with enhanced data
  logRequest(
    method: string,
    url: string,
    statusCode?: number,
    responseTime?: number,
    context?: string,
    userAgent?: string,
    ip?: string,
  ) {
    const logContext = context || this.context || 'HTTP';
    const logData = {
      context: logContext,
      method,
      url,
      statusCode,
      responseTime: responseTime ? `${responseTime}ms` : undefined,
      userAgent,
      ip,
      timestamp: new Date().toISOString(),
    };

    // Use appropriate log level based on status code
    if (!statusCode || statusCode < 400) {
      winstonLogger.http(`${method} ${url}`, logData);
    } else if (statusCode < 500) {
      winstonLogger.warn(`${method} ${url}`, logData);
    } else {
      winstonLogger.error(`${method} ${url}`, logData);
    }
  }

  // Database operation logging with performance metrics
  logDatabaseOperation(
    operation: string,
    collection: string,
    duration?: number,
    context?: string,
    query?: any,
  ) {
    const logContext = context || this.context || 'Database';
    winstonLogger.info(`${operation} on ${collection}`, {
      context: logContext,
      operation,
      collection,
      duration: duration ? `${duration}ms` : undefined,
      query: query && process.env.NODE_ENV !== 'production' ? query : undefined,
      timestamp: new Date().toISOString(),
    });

    // Log slow queries
    if (duration && duration > 1000) {
      winstonLogger.warn(
        `Slow database operation detected: ${operation} on ${collection}`,
        {
          context: logContext,
          operation,
          collection,
          duration: `${duration}ms`,
          slow: true,
        },
      );
    }
  }

  // Authentication logging with security context
  logAuth(
    action: string,
    email?: string,
    success?: boolean,
    context?: string,
    ip?: string,
    userAgent?: string,
  ) {
    const logContext = context || this.context || 'Auth';
    const level = success !== false ? 'info' : 'warn';

    winstonLogger.log(level, `Auth ${action}`, {
      context: logContext,
      action,
      email: email ? this.maskEmail(email) : undefined,
      success,
      ip,
      userAgent,
      timestamp: new Date().toISOString(),
      security: true,
    });

    // Log failed authentication attempts with higher severity
    if (success === false) {
      winstonLogger.warn(`Failed authentication attempt: ${action}`, {
        context: logContext,
        action,
        email: email ? this.maskEmail(email) : undefined,
        ip,
        userAgent,
        failedAuth: true,
        timestamp: new Date().toISOString(),
      });
    }
  }

  // Security event logging
  logSecurity(
    event: string,
    severity: 'low' | 'medium' | 'high' | 'critical',
    context?: string,
    details?: any,
  ) {
    const logContext = context || this.context || 'Security';
    const logLevel =
      severity === 'critical' || severity === 'high' ? 'error' : 'warn';

    winstonLogger.log(logLevel, `Security Event: ${event}`, {
      context: logContext,
      event,
      severity,
      details,
      security: true,
      timestamp: new Date().toISOString(),
    });
  }

  // Performance logging helper
  logPerformance(
    operation: string,
    startTime: number,
    context?: string,
    metadata?: any,
  ) {
    const logContext = context || this.context || 'Performance';
    const duration = Date.now() - startTime;
    winstonLogger.info(`Performance: ${operation}`, {
      context: logContext,
      operation,
      duration: `${duration}ms`,
      ...metadata,
    });
  }

  // API call logging (for external services)
  logApiCall(
    service: string,
    endpoint: string,
    method: string,
    statusCode?: number,
    duration?: number,
    context?: string,
  ) {
    const logContext = context || this.context || 'API';

    winstonLogger.info(`External API call: ${service}`, {
      context: logContext,
      service,
      endpoint,
      method,
      statusCode,
      duration: duration ? `${duration}ms` : undefined,
      external: true,
      timestamp: new Date().toISOString(),
    });
  }

  // Business logic logging
  logBusiness(
    event: string,
    entityId?: string,
    entityType?: string,
    context?: string,
    data?: any,
  ) {
    const logContext = context || this.context || 'Business';

    winstonLogger.info(`Business Event: ${event}`, {
      context: logContext,
      event,
      entityId,
      entityType,
      data,
      business: true,
      timestamp: new Date().toISOString(),
    });
  }

  // File operation logging
  logFileOperation(
    operation: string,
    fileName: string,
    size?: number,
    context?: string,
  ) {
    const logContext = context || this.context || 'File';

    winstonLogger.info(`File ${operation}: ${fileName}`, {
      context: logContext,
      operation,
      fileName,
      size: size ? `${size} bytes` : undefined,
      file: true,
      timestamp: new Date().toISOString(),
    });
  }

  // Helper method to mask sensitive email information
  private maskEmail(email: string): string {
    const [localPart, domain] = email.split('@');
    if (localPart.length <= 2) {
      return `**@${domain}`;
    }
    return `${localPart.substring(0, 2)}***@${domain}`;
  }

  // Method to create child logger with specific context
  createChildLogger(context: string): CustomLoggerService {
    return new CustomLoggerService(context);
  }

  // Structured error logging with correlation ID
  logError(
    error: Error,
    correlationId?: string,
    context?: string,
    metadata?: any,
  ) {
    const logContext = context || this.context || 'Error';

    winstonLogger.error(error.message, {
      context: logContext,
      error: {
        name: error.name,
        message: error.message,
        stack: error.stack,
      },
      correlationId,
      metadata,
      timestamp: new Date().toISOString(),
    });
  }
}
