import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import {
  CreateCertificateSettingsDto,
  UpdateCertificateSettingsDto,
} from 'src/dtos';
import { ResourceService } from 'src/services/resource.service';
import { CustomLoggerService } from 'src/common/services/logger.service';
import { CertificateSettings } from 'src/models/certificate-settings.schema';

@Injectable()
export class CertificateSettingsService extends ResourceService<
  CertificateSettings,
  CreateCertificateSettingsDto,
  UpdateCertificateSettingsDto
> {
  private readonly logger = new CustomLoggerService(
    'CertificateSettingsService',
  );

  constructor(
    @InjectModel(CertificateSettings.name)
    private certificateSettingsModel: Model<CertificateSettings>,
  ) {
    super(certificateSettingsModel);
  }
}
