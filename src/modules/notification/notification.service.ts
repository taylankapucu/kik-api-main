import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { CreateNotificationDto } from 'src/dtos/create-notification.dto';
import { UpdateNotificationDto } from 'src/dtos/update-notification.dto';
import { Notification } from 'src/models/notification.schema';
import { CustomException } from 'src/common/exceptions/custom.exception';
import { ResourceService } from 'src/services/resource.service';

@Injectable()
export class NotificationService extends ResourceService<
  Notification,
  CreateNotificationDto,
  Partial<Notification>
> {
  constructor(
    @InjectModel(Notification.name)
    private NotificationModel: Model<Notification>,
  ) {
    super(NotificationModel);
  }

  async findById(id: string): Promise<Notification> {
    const setting = await this.findByID(id);

    if (!setting) {
      throw new CustomException('Hatırlatıcı ayarı bulunamadı', 404);
    }

    return setting;
  }

  async updateWithValidation(
    id: string,
    updateDto: UpdateNotificationDto,
  ): Promise<Notification> {
    const setting = await this.findByID(id);

    if (!setting) {
      throw new CustomException('Hatırlatıcı ayarı bulunamadı', 404);
    }

    return await this.update(id, updateDto as Partial<Notification>);
  }

  async deleteWithValidation(id: string): Promise<{ message: string }> {
    const setting = await this.findByID(id);

    if (!setting) {
      throw new CustomException('Hatırlatıcı ayarı bulunamadı', 404);
    }

    return await this.delete(id);
  }

  getLastNotification(role: string): Promise<Notification> {
    return this.NotificationModel.findOne({ role })
      .sort({ createdAt: -1 })
      .exec();
  }

  async getAllNotificationWithPagination(
    page: number = 1,
    limit: number = 10,
    role?: string,
    sortBy: string = 'createdAt',
    sortOrder: 'asc' | 'desc' = 'desc',
  ) {
    try {
      const query: any = {};

      if (role) {
        query.role = role;
      }

      const sort: any = {};
      sort[sortBy] = sortOrder === 'asc' ? 1 : -1;

      const result = await this.paginate(
        page,
        limit,
        query,
        [],
        sortOrder === 'asc' ? 1 : -1,
        { __v: 0 },
      );

      return result;
    } catch (error) {
      throw error;
    }
  }
}
