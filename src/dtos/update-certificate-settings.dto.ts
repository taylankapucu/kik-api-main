import { PartialType } from '@nestjs/mapped-types';
import { CreateCertificateSettingsDto } from './create-certificate-settings.dto';

export class UpdateCertificateSettingsDto extends PartialType(
  CreateCertificateSettingsDto,
) {}
