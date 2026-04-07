import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Ads } from '../../models/ads.schema';
import { CreateAdDto } from '../../dtos/create-ad.dto';
import { UpdateAdDto } from '../../dtos/update-ad.dto';
import { ResourceService } from '../../services/resource.service';
import { CustomLoggerService } from '../../common/services/logger.service';

@Injectable()
export class AdsService extends ResourceService<Ads, CreateAdDto, UpdateAdDto> {
  private readonly logger = new CustomLoggerService('AdsService');

  constructor(@InjectModel(Ads.name) private adsModel: Model<Ads>) {
    super(adsModel);
  }

  async findActive(isActive: boolean): Promise<Ads[]> {
    const startTime = Date.now();
    this.logger.debug('Finding active ads');

    try {
      const ads = await this.adsModel
        .find({
          isActive,
        })
        .exec();

      this.logger.logDatabaseOperation(
        'find',
        'ads',
        Date.now() - startTime,
        'AdsService',
      );

      return ads;
    } catch (error) {
      this.logger.logError(error, undefined, 'AdsService');
      throw error;
    }
  }

  async findByCompany(companyName: string): Promise<Ads[]> {
    const startTime = Date.now();
    this.logger.debug(`Finding ads by company: ${companyName}`);

    try {
      const ads = await this.adsModel.find({ companyName }).exec();

      this.logger.logDatabaseOperation(
        'find',
        'ads',
        Date.now() - startTime,
        'AdsService',
        { companyName },
      );

      return ads;
    } catch (error) {
      this.logger.logError(error, undefined, 'AdsService', { companyName });
      throw error;
    }
  }
}
