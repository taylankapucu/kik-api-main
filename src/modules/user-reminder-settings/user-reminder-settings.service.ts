import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { CreateUserReminderSettingsDto } from 'src/dtos/create-user-reminder-settings.dto';
import { UpdateUserReminderSettingsDto } from 'src/dtos/update-user-reminder-settings.dto';
import { UserReminderSettings } from 'src/models/user-reminder-settings.schema';
import { CustomException } from 'src/common/exceptions/custom.exception';
import { ResourceService } from 'src/services/resource.service';

@Injectable()
export class UserReminderSettingsService extends ResourceService<
  UserReminderSettings,
  CreateUserReminderSettingsDto,
  Partial<UserReminderSettings>
> {
  constructor(
    @InjectModel(UserReminderSettings.name)
    private userReminderSettingsModel: Model<UserReminderSettings>,
  ) {
    super(userReminderSettingsModel);
  }

  async findById(id: string): Promise<UserReminderSettings> {
    const setting = await this.findByID(id);

    if (!setting) {
      throw new CustomException('Hatırlatıcı ayarı bulunamadı', 404);
    }

    return setting;
  }

  async updateWithValidation(
    id: string,
    updateDto: UpdateUserReminderSettingsDto,
  ): Promise<UserReminderSettings> {
    const setting = await this.findByID(id);

    if (!setting) {
      throw new CustomException('Hatırlatıcı ayarı bulunamadı', 404);
    }

    return await this.update(id, updateDto as Partial<UserReminderSettings>);
  }

  async toggleActiveStatus(
    id: string,
    isActive: boolean,
  ): Promise<UserReminderSettings> {
    const setting = await this.findByID(id);

    if (!setting) {
      throw new CustomException('Hatırlatıcı ayarı bulunamadı', 404);
    }

    return await this.update(id, { isActive } as Partial<UserReminderSettings>);
  }

  async deleteWithValidation(id: string): Promise<{ message: string }> {
    const setting = await this.findByID(id);

    if (!setting) {
      throw new CustomException('Hatırlatıcı ayarı bulunamadı', 404);
    }

    return await this.delete(id);
  }
}
