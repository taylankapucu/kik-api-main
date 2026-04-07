import { Module } from '@nestjs/common';
import { StatsService } from './stats.service';
import { StatsController } from './stats.controller';
import { User, UserSchema } from '../../models/user.schema';
import { MongooseModule } from '@nestjs/mongoose';
import { Jobs, JobsSchema } from 'src/models/jobs.schema';
import {
  certificateEnrollment,
  certificateEnrollmentSchema,
} from 'src/models/certificateEnrollment.schema';
import { Payment, PaymentSchema } from 'src/models/payment.schema';
import {
  Subscription,
  SubscriptionSchema,
} from 'src/models/subscription.schema';
import { Company, CompanySchema } from 'src/models/company.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Jobs.name, schema: JobsSchema },
      { name: certificateEnrollment.name, schema: certificateEnrollmentSchema },
      { name: User.name, schema: UserSchema },
      { name: Payment.name, schema: PaymentSchema },
      { name: Subscription.name, schema: SubscriptionSchema },
      { name: Company.name, schema: CompanySchema },
    ]),
  ],
  providers: [StatsService],
  controllers: [StatsController],
  exports: [StatsService, MongooseModule],
})
export class StatsModule {}
