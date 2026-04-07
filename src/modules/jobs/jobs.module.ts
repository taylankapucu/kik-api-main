import { Module } from '@nestjs/common';
import { JobsService } from './jobs.service';
import { JobsController } from './jobs.controller';
import { MongooseModule } from '@nestjs/mongoose';
import { Jobs, JobsSchema } from 'src/models/jobs.schema';
import { User, UserSchema } from 'src/models/user.schema';
import { MailModule } from '../mail/mail.module';
import { IyzicoModule } from '../iyzico/iyzico.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Jobs.name, schema: JobsSchema },
      { name: User.name, schema: UserSchema },
    ]),
    MailModule,
    IyzicoModule,
  ],
  providers: [JobsService],
  controllers: [JobsController],
  exports: [JobsService, MongooseModule],
})
export class JobsModule {}
