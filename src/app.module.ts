import { Module } from '@nestjs/common';
import { APP_FILTER, APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { ServeStaticModule } from '@nestjs/serve-static';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import { ScheduleModule } from '@nestjs/schedule';
import { join } from 'path';
import { UserModule } from './modules/user/user.module';
import { AuthModule } from './modules/auth/auth.module';
import { UploadModule } from './modules/upload/upload.module';
import { MailModule } from './modules/mail/mail.module';
import { JwtAuthGuard } from './common/guards/jwt-auth.guard';
import { RolesGuard } from './common/guards/roles.guard';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';
import { LoggingInterceptor } from './common/interceptors/logging.interceptor';
import { CustomLoggerService } from './common/services/logger.service';
import { ProfessionsModule } from './modules/professions/professions.module';
import { JobsModule } from './modules/jobs/jobs.module';
import { CertificatesModule } from './modules/certificates/certificates.module';
import { PreRegistrationModule } from './modules/pre-registration/pre-registration.module';
import { AdsModule } from './modules/ads/ads.module';
import { IyzicoModule } from './modules/iyzico/iyzico.module';
import { KikVideosModule } from './modules/kik-videos/kik-videos.module';
import { StatsModule } from './modules/stats/stats.module';
import { LanguageTestModule } from './modules/language-test/language-test.module';
import { PaymentsModule } from './modules/payments/payments.module';
import { NotificationModule } from './modules/notification/notification.module';
import { CleanupModule } from './modules/cleanup/cleanup.module';
import { WhatsappModule } from './modules/whatsapp/whatsapp.module';
import { ReferencesModule } from './modules/references/references.module';
import { UserReminderSettingsModule } from './modules/user-reminder-settings/user-reminder-settings.module';
import { WpMessageModule } from './modules/wp-message/wp-message.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    ...(process.env.NODE_ENV !== 'development'
      ? [ScheduleModule.forRoot()]
      : []),
    ThrottlerModule.forRoot([
      {
        ttl: 60000, // 1 minute
        limit: 100, // 100 requests per minute
      },
    ]),
    MongooseModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => ({
        uri: configService.get<string>('MONGO_URI'),
      }),
      inject: [ConfigService],
    }),
    ServeStaticModule.forRoot({
      rootPath: join(__dirname, '..', 'uploads'),
      serveRoot: '/uploads',
    }),
    UserModule,
    AuthModule,
    UploadModule,
    MailModule,
    ProfessionsModule,
    JobsModule,
    CertificatesModule,
    PreRegistrationModule,
    AdsModule,
    IyzicoModule,
    KikVideosModule,
    StatsModule,
    LanguageTestModule,
    PaymentsModule,
    CleanupModule,
    WhatsappModule,
    ReferencesModule,
    UserReminderSettingsModule,
    NotificationModule,
    WpMessageModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    CustomLoggerService,
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
    {
      provide: APP_GUARD,
      useClass: RolesGuard,
    },
    {
      provide: APP_FILTER,
      useClass: HttpExceptionFilter,
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: LoggingInterceptor,
    },
  ],
})
export class AppModule {}
