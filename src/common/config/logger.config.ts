import { createLogger, format, transports, addColors } from 'winston';
import * as DailyRotateFile from 'winston-daily-rotate-file';
import * as fs from 'fs';
import * as path from 'path';

// Log levels
const LOG_LEVELS = {
  error: 0,
  warn: 1,
  info: 2,
  http: 3,
  verbose: 4,
  debug: 5,
  silly: 6,
};

// Colors for different log levels
const LOG_COLORS = {
  error: 'red',
  warn: 'yellow',
  info: 'green',
  http: 'magenta',
  verbose: 'grey',
  debug: 'blue',
  silly: 'rainbow',
};

// Create logs directory if it doesn't exist
const logsDir = path.join(process.cwd(), 'logs');
if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir, { recursive: true });
}

// Custom format for console output
const consoleFormat = format.combine(
  format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
  format.errors({ stack: true }),
  format.colorize({ all: true }),
  format.printf(({ timestamp, level, message, context, stack, ...meta }) => {
    const contextString = context ? `[${context}]` : '';
    const stackString = stack ? `\n${stack}` : '';
    const metaString = Object.keys(meta).length
      ? `\n${JSON.stringify(meta, null, 2)}`
      : '';
    return `${timestamp} ${level} ${contextString} ${message}${stackString}${metaString}`;
  }),
);

// Custom format for file output
const fileFormat = format.combine(
  format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
  format.errors({ stack: true }),
  format.metadata({ fillExcept: ['message', 'level', 'timestamp', 'stack'] }),
  format.json({ space: 2 }),
);

export const winstonLogger = createLogger({
  levels: LOG_LEVELS,
  level: process.env.LOG_LEVEL || 'info',
  defaultMeta: {
    service: 'kik-api',
    environment: process.env.NODE_ENV || 'development',
    timestamp: new Date().toISOString(),
  },
  transports: [
    // Console transport (only in development)
    ...(process.env.NODE_ENV !== 'production'
      ? [
          new transports.Console({
            format: consoleFormat,
            level: 'debug',
          }),
        ]
      : []),

    // Daily rotating file transport for all logs
    new DailyRotateFile({
      filename: 'logs/app-%DATE%.log',
      datePattern: 'YYYY-MM-DD',
      format: fileFormat,
      maxSize: '20m',
      maxFiles: '14d',
      zippedArchive: true,
      auditFile: 'logs/audit.json',
    }),

    // Daily rotating file transport for error logs only
    new DailyRotateFile({
      filename: 'logs/error-%DATE%.log',
      datePattern: 'YYYY-MM-DD',
      level: 'error',
      format: fileFormat,
      maxSize: '20m',
      maxFiles: '30d',
      zippedArchive: true,
      auditFile: 'logs/error-audit.json',
    }),

    // Daily rotating file transport for HTTP logs
    new DailyRotateFile({
      filename: 'logs/http-%DATE%.log',
      datePattern: 'YYYY-MM-DD',
      level: 'http',
      format: fileFormat,
      maxSize: '20m',
      maxFiles: '7d',
      zippedArchive: true,
      auditFile: 'logs/http-audit.json',
    }),

    // Production console logging (minimal)
    ...(process.env.NODE_ENV === 'production'
      ? [
          new transports.Console({
            format: format.combine(
              format.timestamp(),
              format.errors({ stack: true }),
              format.json(),
            ),
            level: 'warn',
          }),
        ]
      : []),
  ],

  // Handle uncaught exceptions and rejections
  exceptionHandlers: [
    new DailyRotateFile({
      filename: 'logs/exceptions-%DATE%.log',
      datePattern: 'YYYY-MM-DD',
      format: fileFormat,
      maxSize: '20m',
      maxFiles: '30d',
      zippedArchive: true,
    }),
  ],

  rejectionHandlers: [
    new DailyRotateFile({
      filename: 'logs/rejections-%DATE%.log',
      datePattern: 'YYYY-MM-DD',
      format: fileFormat,
      maxSize: '20m',
      maxFiles: '30d',
      zippedArchive: true,
    }),
  ],

  // Don't exit on handled exceptions
  exitOnError: false,
});

// Add colors to winston
addColors(LOG_COLORS);

// Performance logging helper
export const performanceLogger = (
  operation: string,
  startTime: number,
  metadata?: any,
) => {
  const duration = Date.now() - startTime;
  winstonLogger.info(`Performance: ${operation}`, {
    operation,
    duration: `${duration}ms`,
    ...metadata,
  });
};
