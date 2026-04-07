import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { CleanupService } from './cleanup.service';
import { MinioModule } from '../minio/minio.module';
import { User, UserSchema } from '../../models/user.schema';
import { Ads, AdsSchema } from '../../models/ads.schema';
import { Company, CompanySchema } from '../../models/company.schema';
import {
  CertificateSettings,
  CertificateSettingsSchema,
} from 'src/models/certificate-settings.schema';

@Module({
  imports: [
    MinioModule,
    MongooseModule.forFeature([
      { name: User.name, schema: UserSchema },
      { name: Ads.name, schema: AdsSchema },
      { name: Company.name, schema: CompanySchema },
      { name: CertificateSettings.name, schema: CertificateSettingsSchema },
    ]),
  ],
  providers: [CleanupService],
  exports: [CleanupService],
})
export class CleanupModule {}
