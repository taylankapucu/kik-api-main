import { Body, Controller, Get, Put, Param, UseGuards } from '@nestjs/common';
import { CertificateSettingsService } from './certificate-settings.service';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { UpdateCertificateSettingsDto } from 'src/dtos';
import { Roles } from 'src/common/decorators/roles.decorator';
import { RolesGuard } from 'src/common/guards/roles.guard';
import { Role } from 'src/common/enums/role.enum';

@ApiTags('Certificate Settings')
@Controller('certificate-settings')
@UseGuards(RolesGuard)
export class CertificateSettingsController {
  constructor(
    private readonly certificateSettingsService: CertificateSettingsService,
  ) {}

  @Get()
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get certificate settings' })
  @Roles(Role.SuperAdmin, Role.JobSeeker, Role.Employer)
  async get() {
    return this.certificateSettingsService.findOne(
      {},
      {
        exampleCertificateImages: 1,
        shippingPrice: 1,
        _id: 0,
      },
    );
  }

  @Get(':id')
  @ApiBearerAuth()
  @Roles(Role.SuperAdmin, Role.JobSeeker, Role.Employer)
  async getById(@Param('id') id: string) {
    return this.certificateSettingsService.findByID(id);
  }

  @Put(':id')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update certificate settings (admin only)' })
  @Roles(Role.SuperAdmin)
  async updateCertificateSettings(
    @Param('id') id: string,
    @Body() updateData: UpdateCertificateSettingsDto,
  ) {
    return this.certificateSettingsService.update(id, updateData);
  }
}
