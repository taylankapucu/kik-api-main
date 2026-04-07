import { Cron } from '@nestjs/schedule';
import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import { accountDeactivatedContent } from 'src/helpers/mail-html-contents';
import { Role } from 'src/common/enums/role.enum';
import { User } from 'src/models/user.schema';
import { WhatsappService } from '../whatsapp/whatsapp.service';
import { MailService } from '../mail/mail.service';
import { ConfigService } from '@nestjs/config';
import { UserReminderSettings } from 'src/models/user-reminder-settings.schema';

@Injectable()
export class UserWeeklyNotificationService {
  private readonly logger = new Logger(UserWeeklyNotificationService.name);
  private readonly BATCH_SIZE = 50;
  private readonly DELAY_BETWEEN_BATCHES = 1000;

  constructor(
    @InjectModel('User') private readonly userModel: Model<User>,
    @InjectModel(UserReminderSettings.name)
    private userReminderSettingsModel: Model<UserReminderSettings>,
    private readonly whatsappService: WhatsappService,
    private readonly mailService: MailService,
    private readonly configService: ConfigService,
  ) {}

  @Cron('0 0 9 * * *', {
    name: 'send-user-updates',
    timeZone: 'Europe/Istanbul',
  })
  async handleUserWeeklyNotifications() {
    const startTime = Date.now();
    this.logger.log('Starting user weekly notifications process...');

    try {
      const stats = {
        remindersSent: 0,
        usersDeactivated: 0,
        errors: 0,
      };

      await Promise.allSettled([
        this.sendReminders(stats),
        this.deactivatePassiveUsers(stats),
      ]);

      const duration = Date.now() - startTime;
      this.logger.log(
        `User weekly notifications completed in ${duration}ms. Stats: ${JSON.stringify(stats)}`,
      );
    } catch (error) {
      this.logger.error('User weekly notifications failed:', error);
    }
  }

  private async sendReminders(stats: any) {
    try {
      const now = new Date();
      const reminderSettings = await this.userReminderSettingsModel
        .find({ isActive: true })
        .lean()
        .exec();

      if (reminderSettings.length === 0) {
        this.logger.log('No active reminder settings found');
        return;
      }

      // Her reminder setting için ayrı sorgular oluştur ve birleştir
      const userQueries = reminderSettings.map((setting) => {
        const query: any = {
          phone: { $exists: true, $ne: '' },
          role: Role.JobSeeker,
          isActive: true,
        };

        const periodStart = new Date(
          now.getTime() - setting.period * 24 * 60 * 60 * 1000,
        );
        const periodEnd = new Date(
          now.getTime() - (setting.period - 1) * 24 * 60 * 60 * 1000,
        );

        query.lastControlDate = {
          $gte: periodStart,
          $lt: periodEnd,
        };

        // Filtreleri ekle (sadece tanımlı olanları)
        if (
          setting.isTurkishCitizen !== undefined &&
          setting.isTurkishCitizen !== null
        ) {
          query.isTurkishCitizen = setting.isTurkishCitizen === 'yes';
        }

        if (
          setting.hasResidencePermit !== undefined &&
          setting.hasResidencePermit !== null
        ) {
          query.hasResidencePermit = setting.hasResidencePermit === 'yes';
        }
        if (
          setting.hasWorkPermit !== undefined &&
          setting.hasWorkPermit !== null
        ) {
          query.hasWorkPermit = setting.hasWorkPermit === 'yes';
        }

        if (setting.englishLevel) {
          query.englishLevel = setting.englishLevel;
        }

        if (setting.cities && setting.cities.length > 0) {
          query.city = { $in: setting.cities };
        }

        if (setting.districts && setting.districts.length > 0) {
          query.district = { $in: setting.districts };
        }

        if (setting.professions && setting.professions.length > 0) {
          query.professions = {
            $in: setting.professions,
          };
        }
        if (setting.preferredSectors && setting.preferredSectors.length > 0) {
          query.preferredSectors = { $in: setting.preferredSectors };
        }
        if (
          setting.workingTimePreferences &&
          setting.workingTimePreferences.length > 0
        ) {
          query.workingTimePreferences = {
            $in: setting.workingTimePreferences,
          };
        }
        if (setting.shiftPreferences && setting.shiftPreferences.length > 0) {
          query.shiftPreferences = { $in: setting.shiftPreferences };
        }

        return query;
      });

      // Tüm sorguları $or ile birleştir
      const users = await this.userModel
        .find({
          $or: userQueries,
        })
        .select('_id phone firstName lastName lastControlDate')
        .lean()
        .exec();

      if (users.length === 0) {
        this.logger.log('No users found for reminders');
        return;
      }

      this.logger.log(`Found ${users.length} users for reminders`);

      await this.processBatch(
        users,
        this.sendReminderToUser.bind(this),
        stats,
        'remindersSent',
      );
    } catch (error) {
      this.logger.error('Error in sendReminders:', error);
      stats.errors++;
    }
  }

  private async deactivatePassiveUsers(stats: any) {
    try {
      const now = new Date();
      const oneDayAgo = new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000);

      const passiveUsers = await this.userModel
        .find({
          phone: { $exists: true, $ne: '' },
          role: Role.JobSeeker,
          isActive: true,
          lastReminderSent: { $exists: true, $lte: oneDayAgo },
          lastControlDate: { $lte: oneDayAgo },
          availabilityStatus: { $ne: 'not_available' },
        })
        .select('_id phone email firstName lastName')
        .lean()
        .exec();

      if (passiveUsers.length === 0) {
        this.logger.log('No passive users found for deactivation');
        return;
      }

      this.logger.log(
        `Found ${passiveUsers.length} passive users for deactivation`,
      );

      const bulkUpdateResult = await this.userModel.updateMany(
        { _id: { $in: passiveUsers.map((user) => user._id) } },
        {
          $set: {
            availabilityStatus: 'not_available',
            deactivatedAt: new Date(),
          },
        },
      );

      this.logger.log(`Bulk updated ${bulkUpdateResult.modifiedCount} users`);

      await this.processBatch(
        passiveUsers,
        this.sendDeactivationNotification.bind(this),
        stats,
        'usersDeactivated',
      );
    } catch (error) {
      this.logger.error('Error in deactivatePassiveUsers:', error);
      stats.errors++;
    }
  }

  private async processBatch<T>(
    items: T[],
    processor: (item: T) => Promise<void>,
    stats: any,
    statKey: string,
  ) {
    for (let i = 0; i < items.length; i += this.BATCH_SIZE) {
      const batch = items.slice(i, i + this.BATCH_SIZE);

      const results = await Promise.allSettled(
        batch.map((item) => processor(item)),
      );

      results.forEach((result, index) => {
        if (result.status === 'fulfilled') {
          stats[statKey]++;
        } else {
          stats.errors++;
          this.logger.error(
            `Error processing item ${i + index}:`,
            result.reason,
          );
        }
      });

      if (i + this.BATCH_SIZE < items.length) {
        await this.delay(this.DELAY_BETWEEN_BATCHES);
      }
    }
  }

  private async sendReminderToUser(user: any) {
    try {
      await this.whatsappService.sendTemplateMessage(
        user.phone,
        [
          {
            type: 'text',
            parameter_name: 'customer_name',
            text: `${user.firstName} ${user.lastName}`,
          },
        ],
        user._id.toString(),
      );

      await this.userModel.updateOne(
        { _id: user._id },
        {
          $set: {
            lastReminderSent: new Date(),
            lastControlDate: new Date(),
          },
        },
      );

      this.logger.debug(`Reminder sent to: ${user.phone}`);
    } catch (error) {
      this.logger.error(`Failed to send reminder to ${user.phone}:`, error);
      throw error;
    }
  }

  private async sendDeactivationNotification(user: any) {
    const fullName = `${user.firstName} ${user.lastName}`;

    try {
      await Promise.allSettled([
        this.sendDeactivationEmail(user, fullName),
        this.sendDeactivationWhatsApp(user.phone),
      ]);

      this.logger.debug(`Deactivation notifications sent to: ${user.email}`);
    } catch (error) {
      this.logger.error(
        `Failed to send deactivation notification to ${user.email}:`,
        error,
      );
      throw error;
    }
  }

  private async sendDeactivationEmail(user: any, fullName: string) {
    try {
      await this.mailService.sendEmail({
        to: user.email,
        subject: 'Hesabınız Pasif Hale Getirildi',
        html: accountDeactivatedContent({
          fullName,
          email: user.email,
          adminPanelUrl: this.configService.get('JOBSEEKER_URL'),
        }),
      });
    } catch (error) {
      this.logger.error(`Email failed for ${user.email}:`, error);
      // Email hatası WhatsApp'ı etkilemesin
    }
  }

  private async sendDeactivationWhatsApp(phone: string) {
    try {
      await this.whatsappService.sendMessage({
        to: phone,
        text: 'Hesabınız pasif hale getirildi. Eğer tekrar aktif hale getirmek isterseniz, panelden işlemlerinizi gerçekleştirebilirsiniz.',
      });
    } catch (error) {
      this.logger.error(`WhatsApp failed for ${phone}:`, error);
      // WhatsApp hatası email'i etkilemesin
    }
  }

  private delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}
