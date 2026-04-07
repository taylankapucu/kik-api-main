import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import {
  UserReminderSettings,
  UserReminderSettingsSchema,
} from 'src/models/user-reminder-settings.schema';
import { UserReminderSettingsController } from './user-reminder-settings.controller';
import { UserReminderSettingsService } from './user-reminder-settings.service';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: UserReminderSettings.name, schema: UserReminderSettingsSchema },
    ]),
  ],
  controllers: [UserReminderSettingsController],
  providers: [UserReminderSettingsService],
  exports: [UserReminderSettingsService],
})
export class UserReminderSettingsModule {}
