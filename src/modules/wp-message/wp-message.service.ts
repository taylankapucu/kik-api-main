import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { CreateWpMessageDto } from 'src/dtos/create-wp-message.dto';
import { UpdateWpMessageDto } from 'src/dtos/update-wp-message.dto';
import { WpMessage } from 'src/models/wp-message.schema';
import { CustomException } from 'src/common/exceptions/custom.exception';
import { ResourceService } from 'src/services/resource.service';
import { Role } from 'src/common/enums/role.enum';
import { User } from 'src/models/user.schema';
import { WhatsappService } from '../whatsapp/whatsapp.service';

@Injectable()
export class WpMessageService extends ResourceService<
  WpMessage,
  CreateWpMessageDto,
  UpdateWpMessageDto
> {
  constructor(
    @InjectModel(WpMessage.name)
    private wpMessageModel: Model<WpMessage>,
    @InjectModel(User.name)
    private userModel: Model<User>,
    private readonly whatsappService: WhatsappService,
  ) {
    super(wpMessageModel);
  }

  async sendMessage(data: CreateWpMessageDto) {
    const query: any = {
      phone: { $exists: true, $ne: '' },
      role: Role.JobSeeker,
      isActive: true,
    };

    if (data.role !== undefined) {
      query.role = { $in: data.role };
    }

    if (data.isTurkishCitizen !== undefined && data.isTurkishCitizen !== null) {
      query.isTurkishCitizen = data.isTurkishCitizen === 'yes';
    }

    if (data.cities && data.cities.length > 0) {
      query.city = { $in: data.cities };
    }

    if (data.districts && data.districts.length > 0) {
      query.district = { $in: data.districts };
    }
    if (
      data.hasResidencePermit !== undefined &&
      data.hasResidencePermit !== null
    ) {
      query.hasResidencePermit = data.hasResidencePermit === 'yes';
    }
    if (data.hasWorkPermit !== undefined && data.hasWorkPermit !== null) {
      query.hasWorkPermit = data.hasWorkPermit === 'yes';
    }
    if (data.englishLevel) {
      query.englishLevel = data.englishLevel;
    }

    if (data.professions && data.professions.length > 0) {
      query.professions = {
        $in: data.professions,
      };
    }
    if (data.preferredSectors && data.preferredSectors.length > 0) {
      query.preferredSectors = { $in: data.preferredSectors };
    }
    if (data.workingTimePreferences && data.workingTimePreferences.length > 0) {
      query.workingTimePreferences = {
        $in: data.workingTimePreferences,
      };
    }
    if (data.shiftPreferences && data.shiftPreferences.length > 0) {
      query.shiftPreferences = { $in: data.shiftPreferences };
    }

    const users = await this.userModel
      .find(query)
      .select('_id phone firstName lastName lastControlDate')
      .lean()
      .exec();

    if (users.length === 0) {
      return;
    }

    // Önce kampanyayı kaydet
    const campaign = await this.wpMessageModel.create({
      ...data,
      totalSent: users.length,
      recipientIds: users.map((u) => u.phone),
    });

    // Her kullanıcıya mesaj gönder ve campaignId'yi kaydet
    const sendPromises = users.map(async (user) => {
      try {
        await this.whatsappService.sendTextMessage(
          user.phone,
          data.name,
          [
            {
              type: 'text',
              parameter_name: 'customer_name',
              text: `${user.firstName} ${user.lastName}`,
            },
          ],
          'tr',
          campaign._id.toString(),
          data.name,
        );
      } catch (error) {
        console.error(`Error sending message to ${user.phone}:`, error);
      }
    });

    await Promise.all(sendPromises);

    return campaign;
  }

  async findById(id: string): Promise<WpMessage> {
    const setting = await this.findByID(id);

    if (!setting) {
      throw new CustomException('Hatırlatıcı ayarı bulunamadı', 404);
    }

    return setting;
  }

  async getAllWithPagination(
    page: number = 1,
    limit: number = 10,
    name?: string,
    sortBy: string = 'createdAt',
    sortOrder: 'asc' | 'desc' = 'desc',
  ) {
    try {
      const query: any = {};

      if (name) {
        query.name = { $regex: name, $options: 'i' };
      }

      const sort: any = {};
      sort[sortBy] = sortOrder === 'asc' ? 1 : -1;

      const result = await this.paginate(
        page,
        limit,
        query,
        [],
        sortOrder === 'asc' ? 1 : -1,
        {},
      );

      return result;
    } catch (error) {
      throw new CustomException(
        `Kampanyalar listelenirken hata oluştu: ${error.message}`,
        500,
      );
    }
  }

  async getCampaignAnalytics(campaignId: string): Promise<any> {
    try {
      // Kampanya bilgisini al
      const campaign = await this.wpMessageModel.findById(campaignId);

      if (!campaign) {
        throw new CustomException('Kampanya bulunamadı', 404);
      }

      // Bu kampanyaya ait tüm mesaj durumlarını getir
      const messageStatuses =
        await this.whatsappService.getMessageStatusesByCampaign(campaignId);

      // Her mesaj için son durumu bul
      const messageMap = new Map<
        string,
        {
          latestStatus: string;
          recipientId: string;
          statuses: any[];
        }
      >();

      messageStatuses.forEach((status: any) => {
        const existing = messageMap.get(status.messageId);
        if (!existing) {
          messageMap.set(status.messageId, {
            latestStatus: status.status,
            recipientId: status.recipientId,
            statuses: [status],
          });
        } else {
          existing.statuses.push(status);
          // En son status'u güncelle (timestamp'e göre)
          if (
            parseInt(status.timestamp) >
            parseInt(existing.statuses[0].timestamp)
          ) {
            existing.latestStatus = status.status;
          }
        }
      });

      // Status sayılarını hesapla
      const statusCounts: Record<string, number> = {
        sent: 0,
        delivered: 0,
        read: 0,
        failed: 0,
      };

      messageMap.forEach((msg) => {
        statusCounts[msg.latestStatus] =
          (statusCounts[msg.latestStatus] || 0) + 1;
      });

      // Kullanıcı bilgilerini al
      const recipientIds = Array.from(
        new Set(Array.from(messageMap.values()).map((m) => m.recipientId)),
      );
      const users = await this.userModel
        .find({ phone: { $in: recipientIds } })
        .select('_id phone firstName lastName email role')
        .lean();

      const userMap = new Map(users.map((u) => [u.phone, u]));

      // Detaylı mesaj listesi
      const detailedMessages = Array.from(messageMap.entries()).map(
        ([messageId, data]) => {
          const user = userMap.get(data.recipientId);
          return {
            messageId,
            recipientId: data.recipientId,
            user: user
              ? {
                  id: user._id,
                  firstName: user.firstName,
                  lastName: user.lastName,
                  email: user.email,
                  role: user.role,
                }
              : null,
            latestStatus: data.latestStatus,
            statusHistory: data.statuses.map((s: any) => ({
              status: s.status,
              timestamp: s.timestamp,
              createdAt: s.createdAt,
            })),
          };
        },
      );

      // Kampanya bilgisini güncelle
      await this.wpMessageModel.findByIdAndUpdate(campaignId, {
        totalDelivered: statusCounts.delivered || 0,
        totalRead: statusCounts.read || 0,
        totalFailed: statusCounts.failed || 0,
      });

      return {
        campaign: {
          id: campaign._id,
          name: campaign.name,
          createdAt: (campaign as any).createdAt,
          filters: {
            cities: campaign.cities,
            districts: campaign.districts,
            professions: campaign.professions,
            role: campaign.role,
          },
        },
        summary: {
          totalSent: campaign.totalSent || 0,
          totalDelivered: statusCounts.delivered || 0,
          totalRead: statusCounts.read || 0,
          totalFailed: statusCounts.failed || 0,
          deliveryRate:
            campaign.totalSent > 0
              ? ((statusCounts.delivered || 0) / campaign.totalSent) * 100
              : 0,
          readRate:
            statusCounts.delivered > 0
              ? ((statusCounts.read || 0) / statusCounts.delivered) * 100
              : 0,
          statusCounts,
        },
        messages: detailedMessages,
      };
    } catch (error: any) {
      if (error instanceof CustomException) {
        throw error;
      }
      throw new CustomException(
        `Kampanya analizi alınırken hata oluştu: ${error.message}`,
        500,
      );
    }
  }

  async getAllCampaignsAnalytics(): Promise<any> {
    try {
      const campaigns = await this.wpMessageModel
        .find()
        .sort({ createdAt: -1 })
        .lean();

      const campaignAnalytics = await Promise.all(
        campaigns.map(async (campaign) => {
          const messageStatuses =
            await this.whatsappService.getMessageStatusesByCampaign(
              campaign._id.toString(),
            );

          const statusCounts: Record<string, number> = {
            sent: 0,
            delivered: 0,
            read: 0,
            failed: 0,
          };

          // Her mesaj için son durumu bul
          const messageMap = new Map<string, string>();
          messageStatuses.forEach((status: any) => {
            const existing = messageMap.get(status.messageId);
            if (!existing || parseInt(status.timestamp) > parseInt(existing)) {
              messageMap.set(status.messageId, status.status);
            }
          });

          messageMap.forEach((status) => {
            statusCounts[status] = (statusCounts[status] || 0) + 1;
          });

          return {
            id: campaign._id,
            name: campaign.name,
            createdAt: (campaign as any).createdAt,
            totalSent: campaign.totalSent || 0,
            totalDelivered: statusCounts.delivered || 0,
            totalRead: statusCounts.read || 0,
            totalFailed: statusCounts.failed || 0,
            deliveryRate:
              (campaign.totalSent || 0) > 0
                ? ((statusCounts.delivered || 0) / campaign.totalSent) * 100
                : 0,
            readRate:
              statusCounts.delivered > 0
                ? ((statusCounts.read || 0) / statusCounts.delivered) * 100
                : 0,
          };
        }),
      );

      const totalStats = campaignAnalytics.reduce(
        (acc, campaign) => ({
          totalCampaigns: acc.totalCampaigns + 1,
          totalSent: acc.totalSent + campaign.totalSent,
          totalDelivered: acc.totalDelivered + campaign.totalDelivered,
          totalRead: acc.totalRead + campaign.totalRead,
          totalFailed: acc.totalFailed + campaign.totalFailed,
        }),
        {
          totalCampaigns: 0,
          totalSent: 0,
          totalDelivered: 0,
          totalRead: 0,
          totalFailed: 0,
        },
      );

      return {
        overall: {
          ...totalStats,
          averageDeliveryRate:
            totalStats.totalSent > 0
              ? (totalStats.totalDelivered / totalStats.totalSent) * 100
              : 0,
          averageReadRate:
            totalStats.totalDelivered > 0
              ? (totalStats.totalRead / totalStats.totalDelivered) * 100
              : 0,
        },
        campaigns: campaignAnalytics,
      };
    } catch (error: any) {
      throw new CustomException(
        `Kampanya analizleri alınırken hata oluştu: ${error.message}`,
        500,
      );
    }
  }
}
