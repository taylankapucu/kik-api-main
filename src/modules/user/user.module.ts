import { Module, forwardRef } from '@nestjs/common';
import { UserService } from './user.service';
import { UserController } from './user.controller';
import { User, UserSchema } from '../../models/user.schema';
import { MongooseModule } from '@nestjs/mongoose';
import {
  LanguageTest,
  LanguageTestSchema,
} from 'src/models/language-test.schema';
import { WhatsappModule } from 'src/modules/whatsapp/whatsapp.module';
import { UserWeeklyNotificationService } from './user-weekly-notification.service';
import { MailModule } from '../mail/mail.module';
import { Jobs, JobsSchema } from 'src/models/jobs.schema';
import {
  UserReminderSettings,
  UserReminderSettingsSchema,
} from 'src/models/user-reminder-settings.schema';
import { IyzicoModule } from '../iyzico/iyzico.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: User.name, schema: UserSchema },
      { name: UserReminderSettings.name, schema: UserReminderSettingsSchema },
      { name: LanguageTest.name, schema: LanguageTestSchema },
      { name: Jobs.name, schema: JobsSchema },
    ]),
    forwardRef(() => WhatsappModule),
    MailModule,
    IyzicoModule,
  ],
  providers: [UserService, UserWeeklyNotificationService],
  controllers: [UserController],
  exports: [UserService, MongooseModule],
})
export class UserModule {}
