import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { CustomLoggerService } from './common/services/logger.service';
import { createValidationPipe } from './common/config/validation.config';
import { setupSwagger } from './common/config/swagger.config';
import helmet from 'helmet';

async function bootstrap() {
  const logger = new CustomLoggerService('Bootstrap');

  const app = await NestFactory.create(AppModule, {
    logger: ['log', 'error', 'warn', 'debug', 'verbose'],
    bodyParser: true,
  });

  app.use(helmet());

  app.enableCors({
    origin: process.env.ALLOWED_ORIGINS?.split(',') || [
      'http://localhost:3000',
      'http://localhost:5173',
      'http://localhost:5174',
      'http://localhost:5175',
    ],
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
  });

  app.useGlobalPipes(createValidationPipe());

  setupSwagger(app);

  const port = process.env.PORT || 3000;
  await app.listen(port);

  logger.warn(
    `Application is running on: http://localhost:${port}`,
    'Bootstrap',
  );

  logger.warn(
    `Swagger documentation: http://localhost:${port}/api`,
    'Bootstrap',
  );
}

bootstrap().catch((error) => {
  const logger = new CustomLoggerService('Bootstrap');
  logger.error('Failed to start application', error);
  process.exit(1);
});
