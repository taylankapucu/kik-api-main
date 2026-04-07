import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import * as crypto from 'crypto';

import { CreatePaymentDto } from 'src/dtos/create-payment.dto';
import { CreateSubscriptionDto } from 'src/dtos/create-subscription.dto';
import { AssignSubscriptionDto } from 'src/dtos/assign-subscription.dto';
import { Certificates } from 'src/models/certificates.schema';
import { Payment } from 'src/models/payment.schema';
import { Subscription } from 'src/models/subscription.schema';
import { CertificateSettings } from 'src/models/certificate-settings.schema';
import { certificateEnrollment } from 'src/models/certificateEnrollment.schema';
import { User } from 'src/models/user.schema';
import {
  SubscriptionStatus,
  SUBSCRIPTION_LIMITS,
} from 'src/common/enums/subscription.enum';
import { MailService } from '../mail/mail.service';
import { certificatePaymentSuccessContent } from 'src/helpers/mail-html-contents';
import { CustomLoggerService } from 'src/common/services/logger.service';
import { Jobs } from 'src/models/jobs.schema';

export enum IyzicoSubscriptionStatus {
  ACTIVE = 'ACTIVE',
  PENDING = 'PENDING',
  CANCELED = 'CANCELED',
  EXPIRED = 'EXPIRED',
}

@Injectable()
export class IyzicoService {
  private readonly logger = new CustomLoggerService('IyzicoService');

  private apiKey: string;
  private secretKey: string;
  private baseUrl: string;
  private readonly jobSeekerUrl: string;
  private readonly employerUrl: string;

  constructor(
    private configService: ConfigService,
    @InjectModel(Certificates.name)
    private certificatesModel: Model<Certificates>,
    @InjectModel(CertificateSettings.name)
    private certificateSettingsModel: Model<CertificateSettings>,
    @InjectModel(Payment.name)
    private paymentModel: Model<Payment>,
    @InjectModel(certificateEnrollment.name)
    private certificateEnrollmentModel: Model<certificateEnrollment>,
    @InjectModel(Subscription.name)
    private subscriptionModel: Model<Subscription>,
    @InjectModel(User.name)
    private userModel: Model<User>,
    @InjectModel(Jobs.name)
    private jobsModel: Model<Jobs>,
    private mailService: MailService,
  ) {
    this.apiKey = this.configService.get<string>('IYZICO_API_KEY');
    this.secretKey = this.configService.get<string>('IYZICO_SECRET_KEY');
    this.baseUrl = this.configService.get<string>(
      'IYZICO_BASE_URL',
      'https://sandbox-api.iyzipay.com',
    );
    this.jobSeekerUrl = this.configService.get<string>('JOBSEEKER_URL');
    this.employerUrl = this.configService.get<string>('EMPLOYER_URL');
  }

  async createCertificatePayment(
    createPaymentDto: CreatePaymentDto,
    userId: string,
  ): Promise<any> {
    try {
      const {
        certificateId,
        firstName,
        lastName,
        email,
        phone,
        streetAddress,
        district,
        postalCode,
        identityNumber,
        includeShipping,
        city,
        country,
      } = createPaymentDto;

      const certificate = await this.certificatesModel.findById(certificateId);
      let shippingPrice = 0;

      const conversationId = `certificate_${certificateId}_${userId}_${crypto.randomBytes(6).toString('hex')}`;

      if (!certificate) {
        throw new NotFoundException('Sertifika bulunamadı');
      }

      if (includeShipping) {
        const settings = await this.certificateSettingsModel.findOne();

        if (!settings) {
          throw new NotFoundException('Aktif sertifika ayarları bulunamadı');
        }

        certificate.price += settings.shippingPrice;
        shippingPrice = settings.shippingPrice;
      }

      const payload = {
        conversationId,
        price: certificate.price.toString(),
        paidPrice: certificate.price.toString(),
        currency: 'TRY',
        basketId: `basket_${certificateId}_${userId}`,
        callbackUrl: `${this.configService.get('BASE_URL')}/iyzico/callback/${conversationId}`,
        buyer: {
          id: userId,
          name: firstName,
          surname: lastName,
          gsmNumber: phone,
          email,
          identityNumber,
          lastLoginDate: new Date()
            .toISOString()
            .slice(0, 19)
            .replace('T', ' '),
          registrationDate: new Date()
            .toISOString()
            .slice(0, 19)
            .replace('T', ' '),
          registrationAddress: `${streetAddress}, ${district}, ${city}`,
          ip: '127.0.0.1',
          city,
          country,
          zipCode: postalCode,
        },
        shippingAddress: {
          contactName: `${firstName} ${lastName}`,
          city,
          country,
          address: `${streetAddress} , ${district}`,
          zipCode: postalCode,
        },
        billingAddress: {
          contactName: `${firstName} ${lastName}`,
          city,
          country,
          address: `${streetAddress} , ${district}`,
          zipCode: postalCode,
        },
        basketItems: [
          {
            id: certificateId,
            name: certificate.name,
            category1: 'Sertifika',
            itemType: 'VIRTUAL',
            price: certificate.price.toString(),
          },
        ],
      };

      // İyzico API'sine istek gönder
      const response = await this.sendRequest(
        '/payment/iyzipos/checkoutform/initialize/auth/ecom',
        payload,
      );

      if (response.status === 'success') {
        // Ödeme kaydı oluştur
        await this.paymentModel.create({
          userId,
          certificateId,
          originalAmount: certificate.price,
          shippingAmount: shippingPrice,
          includeShipping: includeShipping,
          status: 'pending',
          iyzicoToken: response.token,
          iyzicoConversationId: payload.conversationId,
        });

        return {
          success: true,
          checkoutFormContent: response.checkoutFormContent,
          paymentPageUrl: response.paymentPageUrl,
          token: response.token,
        };
      } else {
        throw new BadRequestException(
          `İyzico ödeme başlatma hatası: ${response.errorMessage}`,
        );
      }
    } catch (error) {
      console.log('Iyzico ödeme oluşturma hatası:', error);
      throw new BadRequestException(
        `İyzico ödeme işlemi sırasında hata oluştu: ${error.message}`,
      );
    }
  }

  async createSubscriptionPayment(
    createSubscriptionDto: CreateSubscriptionDto,
    userId: string,
  ): Promise<any> {
    try {
      const {
        firstName,
        lastName,
        email,
        phone,
        streetAddress,
        district,
        postalCode,
        identityNumber,
        city,
        country,
        subscriptionPlan,
      } = createSubscriptionDto;

      const pricingPlan = SUBSCRIPTION_LIMITS[subscriptionPlan];

      const conversationId = `subscription_${userId}_${Date.now()}`;

      const payload = {
        conversationId,
        price: pricingPlan.price.toString(),
        paidPrice: pricingPlan.price.toString(),
        currency: 'TRY',
        basketId: `basket_${subscriptionPlan}_${userId}_subscription`,
        callbackUrl: `${this.configService.get('BASE_URL')}/iyzico/callback/${conversationId}`,
        buyer: {
          id: userId,
          name: firstName,
          surname: lastName,
          gsmNumber: `+${phone}`,
          email,
          identityNumber,
          lastLoginDate: new Date()
            .toISOString()
            .slice(0, 19)
            .replace('T', ' '),
          registrationDate: new Date()
            .toISOString()
            .slice(0, 19)
            .replace('T', ' '),
          registrationAddress: `${streetAddress}, ${district}, ${city}`,
          ip: '127.0.0.1',
          city,
          country,
          zipCode: postalCode,
        },
        shippingAddress: {
          contactName: `${firstName} ${lastName}`,
          city,
          country,
          address: `${streetAddress} , ${district}`,
          zipCode: postalCode,
        },
        billingAddress: {
          contactName: `${firstName} ${lastName}`,
          city,
          country,
          address: `${streetAddress} , ${district}`,
          zipCode: postalCode,
        },
        basketItems: [
          {
            id: subscriptionPlan,
            name: subscriptionPlan,
            category1: 'Abonelik',
            itemType: 'VIRTUAL',
            price: pricingPlan.price.toString(),
          },
        ],
      };

      const response = await this.sendRequest(
        '/payment/iyzipos/checkoutform/initialize/auth/ecom',
        payload,
      );

      if (response.status === 'success') {
        // Abonelik kaydı oluştur
        await this.subscriptionModel.create({
          userId,
          plan: subscriptionPlan,
          status: SubscriptionStatus.PENDING,
          amount: SUBSCRIPTION_LIMITS[subscriptionPlan].price || 0,
          currency: 'TRY',
          iyzicoToken: response.token,
          iyzicoConversationId: payload.conversationId,
        });

        return {
          success: true,
          checkoutFormContent: response.checkoutFormContent,
          token: response.token,
          tokenExpireTime: response.tokenExpireTime,
          conversationId: payload.conversationId,
        };
      } else {
        throw new BadRequestException(
          `İyzico abonelik başlatma hatası: ${response.errorMessage}`,
        );
      }
    } catch (error) {
      console.log('İyzico abonelik oluşturma hatası:', error);
      throw new BadRequestException(
        `İyzico abonelik işlemi sırasında hata oluştu: ${error.message}`,
      );
    }
  }

  async handleCallback(id: string, body: any): Promise<any> {
    this.logger.log(
      `Iyzico ödeme detay alma isteği: ${JSON.stringify(body)} }`,
    );
    const response = await this.sendRequest(
      '/payment/iyzipos/checkoutform/auth/ecom/detail',
      {
        token: body.token,
      },
    );

    this.logger.log(
      `Iyzico ödeme detay alma isteği: ${JSON.stringify(body)} ${JSON.stringify(response)}`,
    );

    if (response.paymentStatus != 'SUCCESS') {
      return response.paymentStatus;
    }
    const userId = id.split('_')[1];

    if (id.split('_')[0] === 'certificate') {
      return this.handleCertificatePaymentSuccess(id, body, response, userId);
    }

    if (id.split('_')[0] === 'subscription') {
      return this.handleSubscriptionPaymentSuccess(id, body, response, userId);
    }

    throw new BadRequestException('Geçersiz callback ID formatı');
  }

  private async handleCertificatePaymentSuccess(
    id: string,
    body: any,
    response: any,
    userId: string,
  ) {
    const certificateId = id.split('_')[1];

    await this.certificateEnrollmentModel.create({
      userId,
      certificateId,
    });

    try {
      await this.paymentModel.findOneAndUpdate(
        { iyzicoConversationId: id, iyzicoToken: body.token },
        {
          status: response.paymentStatus,
        },
        { new: true },
      );
    } catch (error) {
      this.logger.error(`Payment update error: ${error.message}`);
    }

    try {
      const user = await this.userModel
        .findById(userId)
        .select('email firstName lastName');
      const certificate = await this.certificatesModel.findById(certificateId);
      const certificateSettings = await this.certificateSettingsModel.findOne();

      if (
        user &&
        certificate &&
        Array.isArray(certificateSettings?.trainingPdfUrls) &&
        certificateSettings.trainingPdfUrls.length > 0
      ) {
        await this.mailService.sendEmail({
          to: user.email,
          subject: 'Sertifika Ödemeniz Başarıyla Tamamlandı!',
          html: certificatePaymentSuccessContent(
            `${user.firstName} ${user.lastName}`,
            certificate.name,
            certificateSettings.trainingPdfUrls,
          ),
        });
      }
    } catch (mailError) {
      this.logger.error(`Mail gönderme hatası: ${mailError.message}`);
    }

    return {
      paymentStatus: response.paymentStatus,
      url: this.jobSeekerUrl + '/sertifikalar',
    };
  }

  private async handleSubscriptionPaymentSuccess(
    id: string,
    body: any,
    response: any,
    userId: string,
  ): Promise<any> {
    try {
      const subscriptionToActivate = await this.subscriptionModel.findOne({
        iyzicoConversationId: id,
        iyzicoToken: body.token,
      });

      if (!subscriptionToActivate) {
        this.logger.error(
          '[handleSubscriptionCallback] Abonelik kaydı bulunamadı',
        );
        throw new NotFoundException('Abonelik kaydı bulunamadı');
      }

      if (subscriptionToActivate.status === SubscriptionStatus.ACTIVE) {
        this.logger.warn(
          `[handleSubscriptionCallback] Abonelik zaten aktif - subscriptionId: ${subscriptionToActivate._id}`,
        );
        return {
          paymentStatus: response.paymentStatus,
          url: this.employerUrl + '/subscriptions',
        };
      }

      const planLimits = SUBSCRIPTION_LIMITS[subscriptionToActivate.plan];

      const now = new Date();
      const startDate = new Date(now.getTime() + 3 * 60 * 60 * 1000); // UTC+3
      const endDate = new Date(startDate);
      endDate.setMonth(endDate.getMonth() + planLimits.resetPeriodMonths);

      // Tek bir bulkWrite operasyonu ile tüm güncellemeleri yap
      await this.subscriptionModel.bulkWrite([
        // Yeni aboneliği aktifleştir
        {
          updateOne: {
            filter: { _id: subscriptionToActivate._id },
            update: {
              $set: {
                status: SubscriptionStatus.ACTIVE,
                startDate,
                endDate,
              },
            },
          },
        },
        // Eski aktif abonelikleri expired yap
        {
          updateMany: {
            filter: {
              userId,
              status: SubscriptionStatus.ACTIVE,
              _id: { $ne: subscriptionToActivate._id },
            },
            update: {
              $set: {
                status: SubscriptionStatus.CANCELLED,
                endDate: new Date(),
              },
            },
          },
        },
        // Eski pending abonelikleri failed yap
        {
          updateMany: {
            filter: {
              userId,
              status: SubscriptionStatus.PENDING,
              _id: { $ne: subscriptionToActivate._id },
            },
            update: {
              $set: {
                status: SubscriptionStatus.FAILED,
              },
            },
          },
        },
      ]);

      return {
        paymentStatus: response.paymentStatus,
        url: this.employerUrl + '/subscriptions',
      };
    } catch (error) {
      this.logger.error(
        `[handleSubscriptionCallback] İyzico abonelik callback hatası: ${error.message}`,
      );
      throw new BadRequestException(
        `İyzico abonelik callback işlemi sırasında hata oluştu: ${error.message}`,
      );
    }
  }

  async getMySubscription(userId: string, filters: any = {}): Promise<any> {
    try {
      this.logger.log(
        `[getMySubscription] Abonelik sorgulama - userId: ${userId}, filters: ${JSON.stringify(filters)}`,
      );

      const subscription = await this.subscriptionModel.findOne({
        userId,
        ...filters,
      });

      if (!subscription) {
        this.logger.log(
          `[getMySubscription] Abonelik bulunamadı - userId: ${userId}`,
        );
        return null;
      }

      this.logger.log(
        `[getMySubscription] Abonelik bulundu - subscriptionId: ${subscription._id}, status: ${subscription.status}, endDate: ${subscription.endDate}`,
      );

      // Aboneliğin son tarihi geçmiş mi kontrol et
      if (
        subscription.endDate &&
        subscription.status === SubscriptionStatus.ACTIVE
      ) {
        const now = new Date();
        const endDate = new Date(subscription.endDate);
        const nowTimestamp = now.getTime();
        const endDateTimestamp = endDate.getTime();

        if (nowTimestamp > endDateTimestamp) {
          this.logger.warn(
            `[getMySubscription] Abonelik süresi dolmuş - subscriptionId: ${subscription._id}, now: ${now.toISOString()}, endDate: ${endDate.toISOString()}, nowTimestamp: ${nowTimestamp}, endDateTimestamp: ${endDateTimestamp}`,
          );

          // Aboneliği expired olarak işaretle
          await this.subscriptionModel.findByIdAndUpdate(subscription._id, {
            status: SubscriptionStatus.EXPIRED,
          });

          subscription.status = SubscriptionStatus.EXPIRED;
          this.logger.log(
            `[getMySubscription] Abonelik durumu EXPIRED olarak güncellendi - subscriptionId: ${subscription._id}`,
          );
        }
      }

      return subscription;
    } catch (error) {
      this.logger.error(`[getMySubscription] Hata oluştu: ${error.message}`);
      throw new BadRequestException(
        `Abonelik listesi alma işlemi sırasında hata oluştu: ${error.message}`,
      );
    }
  }

  /**
   * Süper Admin tarafından kullanıcıya doğrudan abonelik atama
   */
  async assignSubscriptionToUser(
    assignSubscriptionDto: AssignSubscriptionDto,
  ): Promise<any> {
    try {
      const { userId, plan, endDate, metadata } = assignSubscriptionDto;

      // Kullanıcının mevcut olup olmadığını kontrol et
      const user = await this.userModel.findById(userId);
      if (!user) {
        throw new NotFoundException('Kullanıcı bulunamadı');
      }

      // Kullanıcının aktif bir aboneliği var mı kontrol et
      const existingSubscription = await this.subscriptionModel.findOne({
        userId,
        status: SubscriptionStatus.ACTIVE,
      });

      if (existingSubscription) {
        // Mevcut aboneliği iptal et
        this.logger.log(
          `Kullanıcının mevcut aboneliği iptal ediliyor - userId: ${userId}, subscriptionId: ${existingSubscription._id}`,
        );
        await this.subscriptionModel.findByIdAndUpdate(
          existingSubscription._id,
          {
            status: SubscriptionStatus.CANCELLED,
            endDate: new Date(),
          },
        );
      }

      // Yeni abonelik oluştur
      const newSubscription = await this.subscriptionModel.create({
        userId,
        plan,
        status: SubscriptionStatus.ACTIVE,
        amount: SUBSCRIPTION_LIMITS[plan].price || 0,
        currency: 'TRY',
        startDate: new Date(),
        endDate: new Date(endDate),
        metadata: metadata || SUBSCRIPTION_LIMITS[plan],
      });

      return {
        success: true,
        message: existingSubscription
          ? 'Mevcut abonelik iptal edildi ve yeni abonelik başarıyla atandı'
          : 'Abonelik başarıyla atandı',
        subscription: newSubscription,
        cancelledSubscription: existingSubscription?._id,
      };
    } catch (error) {
      this.logger.error(`Abonelik atama hatası: ${error.message}`);
      throw new BadRequestException(
        `Abonelik atama işlemi sırasında hata oluştu: ${error.message}`,
      );
    }
  }

  private async sendRequest(
    endpoint: string,
    payload: any,
    method: string = 'POST',
  ): Promise<any> {
    const randomKey = Date.now().toString() + '123456789';
    const uriPath = endpoint;
    const requestBody = JSON.stringify(payload);

    let dataToSign = randomKey + uriPath;

    if (requestBody) {
      dataToSign += requestBody;
    }

    const signature = crypto
      .createHmac('sha256', this.secretKey)
      .update(dataToSign)
      .digest('hex');

    const authString = `apiKey:${this.apiKey}&randomKey:${randomKey}&signature:${signature}`;
    const base64Auth = Buffer.from(authString).toString('base64');
    const authorization = `IYZWSv2 ${base64Auth}`;

    const response = await fetch(`${this.baseUrl}${endpoint}`, {
      method,
      headers: {
        'Content-Type': 'application/json',
        Authorization: authorization,
        'x-iyzi-rnd': randomKey,
      },
      ...(requestBody ? { body: requestBody } : {}),
    });

    return await response.json();
  }

  /**
   * Kullanıcının aktif aboneliğini getirir ve son tarihi kontrol eder
   * Eğer abonelik süresi dolmuşsa otomatik olarak 'expired' durumuna çeker
   */
  async getActiveSubscription(
    userId: string | Types.ObjectId,
  ): Promise<Subscription | null> {
    const subscription = await this.subscriptionModel
      .findOne({
        userId,
        status: SubscriptionStatus.ACTIVE,
      })
      .exec();

    if (!subscription) {
      return null;
    }

    // Son tarihi kontrol et
    if (subscription.endDate) {
      // Mevcut zamanı al (UTC+3 için)
      const now = new Date();
      const endDate = new Date(subscription.endDate);

      // Tarihleri timestamp'e çevirerek karşılaştır (milisaniye cinsinden)
      const nowTimestamp = now.getTime();
      const endDateTimestamp = endDate.getTime();

      this.logger.debug(
        `Subscription check - userId: ${userId}, now: ${now.toISOString()}, endDate: ${endDate.toISOString()}, nowTimestamp: ${nowTimestamp}, endDateTimestamp: ${endDateTimestamp}`,
      );

      if (nowTimestamp > endDateTimestamp) {
        // Abonelik süresi dolmuş, otomatik olarak expired yap
        this.logger.warn(
          `Subscription expired for user ${userId}. Current time: ${now.toISOString()}, End date: ${endDate.toISOString()}. Marking as expired.`,
        );
        subscription.status = SubscriptionStatus.EXPIRED;
        await subscription.save();
        return null;
      }
    }

    return subscription;
  }
}
