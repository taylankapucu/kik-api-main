import { Injectable, BadRequestException } from '@nestjs/common';
import { PreRegistration } from '../../models/pre-registration.schema';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { ResourceService } from 'src/services/resource.service';
import { CustomLoggerService } from 'src/common/services/logger.service';
import { CreatePreRegistrationDto } from 'src/dtos';

@Injectable()
export class PreRegistrationService extends ResourceService<
  PreRegistration,
  CreatePreRegistrationDto,
  Partial<PreRegistration>
> {
  private readonly logger = new CustomLoggerService('PreRegistrationService');

  constructor(
    @InjectModel(PreRegistration.name)
    private preRegistrationModel: Model<PreRegistration>,
  ) {
    super(preRegistrationModel);
  }

  async create(data: CreatePreRegistrationDto, session?: any) {
    try {
      return await super.create(data, session);
    } catch (error) {
      this.logger.error('Error creating pre-registration', error);

      // MongoDB duplicate key error
      if (error.code === 11000) {
        if (error.message.includes('email_1')) {
          throw new BadRequestException(
            'Bu email adresi ile zaten bir ön kayıt bulunmaktadır. Lütfen farklı bir email adresi kullanın.',
          );
        }
        throw new BadRequestException('Bu kayıt zaten mevcut.');
      }

      // Diğer hatalar için genel mesaj
      throw new BadRequestException('Kayıt oluşturulurken bir hata oluştu.');
    }
  }

  async findWithCompany(): Promise<PreRegistration[]> {
    return await this.preRegistrationModel
      .find({
        companyName: {
          $exists: true,
          $nin: [null, '', undefined],
        },
      })
      .exec();
  }

  async findWithoutCompany(): Promise<PreRegistration[]> {
    return await this.preRegistrationModel
      .find({
        companyName: { $exists: false },
      })
      .exec();
  }
}
