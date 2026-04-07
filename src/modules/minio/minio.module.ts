import { Global, Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { MINIO_TOKEN } from './minio.decorator';
import * as Minio from 'minio';
import { MinioService } from './minio.service';

@Global()
@Module({
  providers: [
    {
      inject: [ConfigService],
      provide: MINIO_TOKEN,
      useFactory: async (
        configService: ConfigService,
      ): Promise<Minio.Client> => {
        const client = new Minio.Client({
          endPoint: configService.get('MINIO_ENDPOINT'),
          port: +configService.get('MINIO_PORT'),
          accessKey: configService.get('MINIO_ACCESS_KEY'),
          secretKey: configService.get('MINIO_SECRET_KEY'),
          useSSL: configService.get('MINIO_USE_SSL') === 'true',
        });
        return client;
      },
    },
    MinioService,
  ],
  exports: [MINIO_TOKEN, MinioService],
})
export class MinioModule {}
