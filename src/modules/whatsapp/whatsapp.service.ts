import {
  Injectable,
  Inject,
  forwardRef,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import axios from 'axios';
import { CustomLoggerService } from 'src/common/services/logger.service';
import { UserService } from 'src/modules/user/user.service';
import {
  WpMessageStatus,
  WpMessageStatusDocument,
} from 'src/models/wp-message-status.schema';

@Injectable()
export class WhatsappService {
  private readonly logger = new CustomLoggerService('WhatsappService');
  private readonly phoneNumberId: string;
  private readonly whatsappAccessToken: string;
  private readonly webhookVerifyToken: string;

  constructor(
    @Inject(forwardRef(() => UserService))
    private readonly userService: UserService,
    private readonly configService: ConfigService,
    @InjectModel(WpMessageStatus.name)
    private wpMessageStatusModel: Model<WpMessageStatusDocument>,
  ) {
    this.phoneNumberId =
      this.configService.get<string>('WHATSAPP_PHONE_NUMBER_ID') ||
      '724676920734742';

    this.whatsappAccessToken = this.configService.get<string>(
      'WHATSAPP_ACCESS_TOKEN',
    );

    this.webhookVerifyToken = this.configService.get<string>(
      'WHATSAPP_WEBHOOK_VERIFY_TOKEN',
    );
  }

  verifyWebhook(
    mode: string,
    token: string,
    challenge: string,
    res: any,
  ): boolean {
    this.logger.log(
      `Verifying webhook with mode: ${mode}, token: ${token}, challenge: ${challenge}`,
    );

    console.log(mode, token, challenge, this.webhookVerifyToken);

    if (mode && token === this.webhookVerifyToken) {
      return res.status(HttpStatus.OK).send(challenge);
    }

    return res.sendStatus(HttpStatus.FORBIDDEN);
  }

  async sendMessage({ to, text }: { to: string; text: string }): Promise<void> {
    try {
      const url = `https://graph.facebook.com/v22.0/${this.phoneNumberId}/messages`;
      const data = {
        messaging_product: 'whatsapp',
        to,
        type: 'text',
        text: {
          body: text,
        },
      };
      this.logger.debug(`Sending WhatsApp text message to ${to} ${text}`);
      const response = await axios({
        url,
        method: 'post',
        headers: {
          Authorization: `Bearer ${this.whatsappAccessToken}`,
          'Content-Type': 'application/json',
        },
        data: JSON.stringify(data),
      });

      this.logger.debug(
        `WhatsApp text message sent successfully: ${JSON.stringify(response.data)}`,
      );
    } catch (error: any) {
      this.logger.error(
        `Error sending WhatsApp text message: ${error.message}`,
        error.response?.data,
      );
      throw new HttpException('Failed to send WhatsApp text message', 500);
    }
  }

  async sendTemplateMessage(
    to: string,
    parameters: Array<{ type: string; parameter_name: string; text: string }>,
    userId: string,
    templateName: string = 'musaitlik_durumu',
    languageCode: string = 'tr',
  ): Promise<void> {
    try {
      const url = `https://graph.facebook.com/v22.0/${this.phoneNumberId}/messages`;
      const data = {
        messaging_product: 'whatsapp',
        to,
        type: 'template',
        template: {
          name: templateName,
          language: {
            code: languageCode,
          },
          components: [
            {
              type: 'body',
              parameters: parameters,
            },
            {
              type: 'button',
              sub_type: 'quick_reply',
              index: '0',
              parameters: [
                {
                  type: 'payload',
                  payload: `available-${userId}`,
                },
              ],
            },
            {
              type: 'button',
              sub_type: 'quick_reply',
              index: '1',
              parameters: [
                {
                  type: 'payload',
                  payload: `partially_available-${userId}`,
                },
              ],
            },
            {
              type: 'button',
              sub_type: 'quick_reply',
              index: '2',
              parameters: [
                {
                  type: 'payload',
                  payload: `not_available-${userId}`,
                },
              ],
            },
          ],
        },
      };
      this.logger.debug(
        `Sending WhatsApp template message to ${to} with template ${templateName}`,
      );

      await axios({
        url,
        method: 'post',
        headers: {
          Authorization: `Bearer ${this.whatsappAccessToken}`,
          'Content-Type': 'application/json',
        },
        data: JSON.stringify(data),
      });
    } catch (error) {
      this.logger.error(
        `Error sending WhatsApp template message: ${error.message}`,
        JSON.stringify(error.response?.data),
      );
      throw new HttpException('Failed to send WhatsApp template message', 500);
    }
  }

  async sendTextMessage(
    to: string,
    templateName: string = 'musaitlik_durumu',
    parameters: Array<{ type: string; parameter_name: string; text: string }>,
    languageCode: string = 'tr',
    campaignId?: string,
    campaignName?: string,
  ): Promise<void> {
    try {
      const url = `https://graph.facebook.com/v22.0/${this.phoneNumberId}/messages`;
      const data = {
        messaging_product: 'whatsapp',
        to,
        type: 'template',
        template: {
          name: templateName,
          language: {
            code: languageCode,
          },
          components: [
            {
              type: 'body',
              parameters: parameters,
            },
          ],
        },
      };
      this.logger.debug(
        `Sending WhatsApp template message to ${to} with template ${templateName}${campaignId ? ` (Campaign: ${campaignId})` : ''}`,
      );

      console.log(this.whatsappAccessToken);

      const response = await axios({
        url,
        method: 'post',
        headers: {
          Authorization: `Bearer ${this.whatsappAccessToken}`,
          'Content-Type': 'application/json',
        },
        data: JSON.stringify(data),
      });

      // Eğer campaignId varsa, mesaj gönderimini hemen kaydet
      const responseData: any = response.data;
      if (campaignId && responseData?.messages?.[0]?.id) {
        try {
          await this.wpMessageStatusModel.create({
            messageId: responseData.messages[0].id,
            status: 'sent',
            recipientId: to,
            timestamp: Math.floor(Date.now() / 1000).toString(),
            campaignId,
            campaignName,
            displayPhoneNumber: this.phoneNumberId,
            phoneNumberId: this.phoneNumberId,
            rawData: responseData,
          });
          this.logger.debug(`Logged sent message for campaign ${campaignId}`);
        } catch (error: any) {
          this.logger.error(
            `Error logging sent message: ${error.message}`,
            error.stack,
          );
        }
      }
    } catch (error) {
      this.logger.error(
        `Error sending WhatsApp template message: ${error.message}`,
        JSON.stringify(error.response?.data),
      );
      throw new HttpException('Failed to send WhatsApp template message', 500);
    }
  }

  async callback(body: any) {
    const { entry } = body;

    this.logger.log(`Received WhatsApp callback: ${JSON.stringify(body)}`);

    if (!entry || entry.length === 0) {
      throw new HttpException('Invalid Request', 400);
    }

    const changes = entry[0].changes;
    if (!changes || changes.length === 0) {
      throw new HttpException('Invalid Request', 400);
    }

    const value = changes[0].value;

    // Statuses - Mesaj durumu güncellemeleri (delivered, read, sent, failed)
    this.logger.log(`Processing WhatsApp statuses: ${JSON.stringify(value)}`);
    if (value.statuses && value.statuses.length > 0) {
      for (const statusUpdate of value.statuses) {
        try {
          await this.wpMessageStatusModel.create({
            messageId: statusUpdate.id,
            status: statusUpdate.status,
            recipientId: statusUpdate.recipient_id,
            timestamp: statusUpdate.timestamp,
            conversation: statusUpdate.conversation,
            pricing: statusUpdate.pricing,
            displayPhoneNumber: value.metadata?.display_phone_number,
            phoneNumberId: value.metadata?.phone_number_id,
            businessAccountId: entry[0].id,
            rawData: body,
          });

          this.logger.log(
            `WhatsApp status saved: ${statusUpdate.status} for recipient ${statusUpdate.recipient_id}`,
          );
        } catch (error) {
          this.logger.error(
            `Error saving WhatsApp status: ${error.message}`,
            error,
          );
        }
      }
    }

    // Messages - Kullanıcıdan gelen mesajlar
    const messages = value.messages ? value.messages[0] : null;

    if (messages) {
      if (messages.type === 'button') {
        const [status, userId] = messages.button.payload.split('-');

        await this.userService.updateUser(userId, {
          availabilityStatus: status,
        });

        await this.sendMessage({
          to: messages.from,
          text:
            status === 'available'
              ? 'Müsaitlik durumunuz müsait olarak güncellenmiştir.'
              : status === 'partially_available'
                ? 'Müsaitlik durumunuz kısmen müsait olarak güncellenmiştir.'
                : status === 'not_available'
                  ? 'Müsaitlik durumunuz müsait değil olarak güncellenmiştir.'
                  : 'Bir hata oluştu',
        });
      }
    }
  }

  async getTemplates(): Promise<any> {
    try {
      const url = `https://graph.facebook.com/v22.0/1262386478419855/message_templates`;
      this.logger.debug(`Fetching WhatsApp message templates`);

      const response = await axios({
        url,
        method: 'get',
        headers: {
          Authorization: `Bearer ${this.whatsappAccessToken}`,
        },
      });

      this.logger.debug(
        `Fetched WhatsApp message templates successfully: ${JSON.stringify(
          response.data,
        )}`,
      );

      return response.data;
    } catch (error: any) {
      this.logger.error(
        `Error fetching WhatsApp message templates: ${error.message}`,
        error.response?.data,
      );
      throw new HttpException(
        'Failed to fetch WhatsApp message templates',
        500,
      );
    }
  }

  async getMessageAnalytics(
    startDate?: Date,
    endDate?: Date,
    recipientId?: string,
    page: number = 1,
    limit: number = 10,
    userFilter?: string,
    sortBy: string = 'createdAt',
    sortOrder: string = 'desc',
    latestStatus?: string,
    userRole?: string,
  ): Promise<any> {
    try {
      const matchStage: any = {};

      if (startDate || endDate) {
        matchStage.createdAt = {};
        if (startDate) matchStage.createdAt.$gte = startDate;
        if (endDate) matchStage.createdAt.$lte = endDate;
      }

      if (recipientId) {
        matchStage.recipientId = { $regex: recipientId, $options: 'i' };
      }

      // Sıralama için field ve direction
      const sortDirection = sortOrder === 'asc' ? 1 : -1;
      const sortField = sortBy || 'createdAt';

      // Aggregation pipeline
      const pipeline: any[] = [
        ...(Object.keys(matchStage).length > 0 ? [{ $match: matchStage }] : []),
        {
          $sort: { timestamp: -1 },
        },
        {
          $group: {
            _id: '$messageId',
            latestStatus: { $first: '$status' },
            recipientId: { $first: '$recipientId' },
            statuses: {
              $push: {
                status: '$status',
                timestamp: '$timestamp',
              },
            },
            conversation: { $first: '$conversation' },
            pricing: { $first: '$pricing' },
            createdAt: { $first: '$createdAt' },
          },
        },
      ];

      // latestStatus filtresini MongoDB'de uygula
      if (latestStatus) {
        pipeline.push({
          $match: { latestStatus },
        });
      }

      // User bilgilerini çekmek için $lookup ekle
      pipeline.push({
        $lookup: {
          from: 'users',
          let: { phone: '$recipientId' },
          pipeline: [
            {
              $match: {
                $expr: { $eq: ['$phone', '$$phone'] },
              },
            },
            {
              $project: {
                _id: 1,
                firstName: 1,
                lastName: 1,
                email: 1,
                role: 1,
              },
            },
          ],
          as: 'userInfo',
        },
      });

      // userInfo array'ini tek objeye çevir
      pipeline.push({
        $addFields: {
          user: { $arrayElemAt: ['$userInfo', 0] },
        },
      });

      // userRole filtresini MongoDB'de uygula
      if (userRole) {
        pipeline.push({
          $match: { 'user.role': userRole },
        });
      }

      // userFilter (isim/email) filtresini MongoDB'de uygula
      if (userFilter) {
        const filterLower = userFilter.toLowerCase();
        pipeline.push({
          $match: {
            $or: [
              {
                $expr: {
                  $regexMatch: {
                    input: {
                      $toLower: {
                        $concat: ['$user.firstName', ' ', '$user.lastName'],
                      },
                    },
                    regex: filterLower,
                  },
                },
              },
              {
                $expr: {
                  $regexMatch: {
                    input: { $toLower: '$user.email' },
                    regex: filterLower,
                  },
                },
              },
            ],
          },
        });
      }

      // Toplam sayı için pipeline kopyası
      const countPipeline = [...pipeline, { $count: 'total' }];

      // Sıralama, skip ve limit ekle
      pipeline.push(
        { $sort: { [sortField]: sortDirection } },
        { $skip: (page - 1) * limit },
        { $limit: limit },
      );

      // Paralel olarak hem sonuçları hem de toplam sayıyı al
      const [messageStatuses, countResult] = await Promise.all([
        this.wpMessageStatusModel.aggregate(pipeline),
        this.wpMessageStatusModel.aggregate(countPipeline),
      ]);

      const total = countResult[0]?.total || 0;

      // Detaylı mesaj listesi (kullanıcı bilgileri zaten var)
      const detailedMessages = messageStatuses.map((msg) => ({
        messageId: msg._id,
        recipientId: msg.recipientId,
        user: msg.user || null,
        latestStatus: msg.latestStatus,
        statusHistory: msg.statuses,
        conversation: msg.conversation,
        pricing: msg.pricing,
        createdAt: msg.createdAt,
      }));

      return {
        data: detailedMessages,
        totalPages: Math.ceil(total / limit),
        currentPage: page,
        totalCount: total,
      };
    } catch (error: any) {
      this.logger.error(
        `Error getting message analytics: ${error.message}`,
        error.stack,
      );
      throw new HttpException('Failed to get message analytics', 500);
    }
  }

  async getRecipientAnalytics(recipientId: string): Promise<any> {
    try {
      const messages = await this.wpMessageStatusModel.aggregate([
        { $match: { recipientId } },
        { $sort: { timestamp: -1 } },
        {
          $group: {
            _id: '$messageId',
            latestStatus: { $first: '$status' },
            statuses: {
              $push: {
                status: '$status',
                timestamp: '$timestamp',
              },
            },
            conversation: { $first: '$conversation' },
            pricing: { $first: '$pricing' },
            createdAt: { $first: '$createdAt' },
          },
        },
      ]);

      // Kullanıcı bilgisi
      const users = await this.userService.findUsersByPhones([recipientId]);
      const user = users[0] || null;

      // İstatistikler
      const totalMessages = messages.length;
      const statusCounts = messages.reduce(
        (acc, msg) => {
          acc[msg.latestStatus] = (acc[msg.latestStatus] || 0) + 1;
          return acc;
        },
        {} as Record<string, number>,
      );

      // Her mesajın sent -> delivered -> read sürelerini hesapla
      const messageTimelines = messages.map((msg) => {
        const timeline: any = {};
        msg.statuses.forEach((s: any) => {
          timeline[s.status] = s.timestamp;
        });

        // Süre hesaplamaları
        const deliveryTime =
          timeline.sent && timeline.delivered
            ? parseInt(timeline.delivered) - parseInt(timeline.sent)
            : null;
        const readTime =
          timeline.delivered && timeline.read
            ? parseInt(timeline.read) - parseInt(timeline.delivered)
            : null;

        return {
          messageId: msg._id,
          latestStatus: msg.latestStatus,
          timeline,
          deliveryTime,
          readTime,
          conversation: msg.conversation,
          pricing: msg.pricing,
          createdAt: msg.createdAt,
        };
      });

      return {
        recipientId,
        user: user
          ? {
              id: user._id,
              firstName: user.firstName,
              lastName: user.lastName,
              email: user.email,
              phone: user.phone,
              role: user.role,
            }
          : null,
        statistics: {
          totalMessages,
          statusCounts,
          deliveredRate: totalMessages
            ? ((statusCounts['delivered'] || 0) / totalMessages) * 100
            : 0,
          readRate: totalMessages
            ? ((statusCounts['read'] || 0) / totalMessages) * 100
            : 0,
        },
        messages: messageTimelines,
      };
    } catch (error: any) {
      this.logger.error(
        `Error getting recipient analytics: ${error.message}`,
        error.stack,
      );
      throw new HttpException('Failed to get recipient analytics', 500);
    }
  }

  async getOverallStatistics(): Promise<any> {
    try {
      const stats = await this.wpMessageStatusModel.aggregate([
        {
          $sort: { timestamp: -1 },
        },
        {
          $group: {
            _id: '$messageId',
            latestStatus: { $first: '$status' },
            recipientId: { $first: '$recipientId' },
            pricing: { $first: '$pricing' },
            conversation: { $first: '$conversation' },
          },
        },
        {
          $group: {
            _id: null,
            totalMessages: { $sum: 1 },
            uniqueRecipients: { $addToSet: '$recipientId' },
            statusCounts: {
              $push: '$latestStatus',
            },
            pricingCategories: {
              $push: '$pricing.category',
            },
            conversationOrigins: {
              $push: '$conversation.origin.type',
            },
          },
        },
      ]);

      if (!stats || stats.length === 0) {
        return {
          totalMessages: 0,
          uniqueRecipients: 0,
          statusBreakdown: {},
          categoryBreakdown: {},
          originBreakdown: {},
        };
      }

      const data = stats[0];

      // Status dağılımı
      const statusBreakdown = data.statusCounts.reduce(
        (acc: any, status: string) => {
          acc[status] = (acc[status] || 0) + 1;
          return acc;
        },
        {},
      );

      // Kategori dağılımı
      const categoryBreakdown = data.pricingCategories
        .filter((c: any) => c)
        .reduce((acc: any, category: string) => {
          acc[category] = (acc[category] || 0) + 1;
          return acc;
        }, {});

      // Origin dağılımı
      const originBreakdown = data.conversationOrigins
        .filter((o: any) => o)
        .reduce((acc: any, origin: string) => {
          acc[origin] = (acc[origin] || 0) + 1;
          return acc;
        }, {});

      return {
        totalMessages: data.totalMessages,
        uniqueRecipients: data.uniqueRecipients.length,
        statusBreakdown,
        categoryBreakdown,
        originBreakdown,
        successRate:
          ((statusBreakdown['delivered'] || 0) / data.totalMessages) * 100,
        readRate: ((statusBreakdown['read'] || 0) / data.totalMessages) * 100,
      };
    } catch (error: any) {
      this.logger.error(
        `Error getting overall statistics: ${error.message}`,
        error.stack,
      );
      throw new HttpException('Failed to get overall statistics', 500);
    }
  }

  async getMessageStatusesByCampaign(campaignId: string): Promise<any[]> {
    try {
      return await this.wpMessageStatusModel
        .find({ campaignId })
        .sort({ timestamp: -1 })
        .lean()
        .exec();
    } catch (error: any) {
      this.logger.error(
        `Error getting message statuses by campaign: ${error.message}`,
        error.stack,
      );
      return [];
    }
  }
}
