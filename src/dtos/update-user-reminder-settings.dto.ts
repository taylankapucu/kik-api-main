import { PartialType } from '@nestjs/swagger';
import { CreateUserReminderSettingsDto } from './create-user-reminder-settings.dto';

export class UpdateUserReminderSettingsDto extends PartialType(
  CreateUserReminderSettingsDto,
) {}
