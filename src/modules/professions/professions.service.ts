import { Injectable } from '@nestjs/common';
import { Professions } from '../../models/professions.schema';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { CreateProfessionDto } from 'src/dtos';
import { ResourceService } from 'src/services/resource.service';
import { CustomLoggerService } from 'src/common/services/logger.service';

@Injectable()
export class ProfessionsService extends ResourceService<
  Professions,
  CreateProfessionDto,
  Partial<CreateProfessionDto>
> {
  private readonly logger = new CustomLoggerService('ProfessionsService');

  constructor(
    @InjectModel(Professions.name) private professionsModel: Model<Professions>,
  ) {
    super(professionsModel);
  }
}
