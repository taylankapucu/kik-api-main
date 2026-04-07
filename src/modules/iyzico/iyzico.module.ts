import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { IyzicoController } from './iyzico.controller';
import { IyzicoService } from './iyzico.service';
import {
  Certificates,
  CertificatesSchema,
} from 'src/models/certificates.schema';
import { Payment, PaymentSchema } from 'src/models/payment.schema';
import {
  Subscription,
  SubscriptionSchema,
} from 'src/models/subscription.schema';
import {
  CertificateSettings,
  CertificateSettingsSchema,
} from 'src/models/certificate-settings.schema';
import {
  certificateEnrollment,
  certificateEnrollmentSchema,
} from 'src/models/certificateEnrollment.schema';
import { User, UserSchema } from 'src/models/user.schema';
import { MailModule } from '../mail/mail.module';
import { Jobs, JobsSchema } from 'src/models/jobs.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Certificates.name, schema: CertificatesSchema },
      { name: CertificateSettings.name, schema: CertificateSettingsSchema },
      { name: Payment.name, schema: PaymentSchema },
      { name: Subscription.name, schema: SubscriptionSchema },
      { name: certificateEnrollment.name, schema: certificateEnrollmentSchema },
      { name: User.name, schema: UserSchema },
      { name: Jobs.name, schema: JobsSchema },
    ]),
    MailModule,
  ],
  controllers: [IyzicoController],
  providers: [IyzicoService],
  exports: [IyzicoService],
})
export class IyzicoModule {}
