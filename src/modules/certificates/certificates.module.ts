import { Module } from '@nestjs/common';
import { CertificatesService } from './certificates.service';
import { CertificatesController } from './certificates.controller';
import { CertificateSettingsService } from './certificate-settings.service';
import { CertificateSettingsController } from './certificate-settings.controller';
import { MongooseModule } from '@nestjs/mongoose';
import {
  Certificates,
  CertificatesSchema,
} from 'src/models/certificates.schema';
import {
  CertificateSettings,
  CertificateSettingsSchema,
} from 'src/models/certificate-settings.schema';
import {
  certificateEnrollment,
  certificateEnrollmentSchema,
} from 'src/models/certificateEnrollment.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Certificates.name, schema: CertificatesSchema },
      { name: CertificateSettings.name, schema: CertificateSettingsSchema },
      { name: certificateEnrollment.name, schema: certificateEnrollmentSchema },
    ]),
  ],
  providers: [CertificatesService, CertificateSettingsService],
  controllers: [CertificatesController, CertificateSettingsController],
  exports: [CertificatesService, CertificateSettingsService, MongooseModule],
})
export class CertificatesModule {}
