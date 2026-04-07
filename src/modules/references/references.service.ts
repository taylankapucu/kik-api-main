import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { ResourceService } from '../../services/resource.service';
import { CustomLoggerService } from '../../common/services/logger.service';
import { References } from 'src/models/references.schema';
import { CreateReferencesDto } from 'src/dtos/create-references.dto';

@Injectable()
export class ReferencesService extends ResourceService<
  References,
  CreateReferencesDto,
  CreateReferencesDto
> {
  private readonly logger = new CustomLoggerService('ReferencesService');

  constructor(
    @InjectModel(References.name) private referencesModel: Model<References>,
  ) {
    super(referencesModel);
  }

  async findActive(isActive: boolean): Promise<References[]> {
    const startTime = Date.now();
    this.logger.debug('Finding active references');

    try {
      const references = await this.referencesModel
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

      return references;
    } catch (error) {
      this.logger.logError(error, undefined, 'AdsService');
      throw error;
    }
  }

  async findByCompany(companyName: string): Promise<References[]> {
    const startTime = Date.now();
    this.logger.debug(`Finding references by company: ${companyName}`);

    try {
      const references = await this.referencesModel
        .find({ companyName })
        .exec();

      this.logger.logDatabaseOperation(
        'find',
        'references',
        Date.now() - startTime,
        'references',
        { companyName },
      );

      return references;
    } catch (error) {
      this.logger.logError(error, undefined, 'references', { companyName });
      throw error;
    }
  }
}
