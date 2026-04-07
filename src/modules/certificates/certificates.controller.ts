import {
  Body,
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Param,
  UseGuards,
  Query,
  Req,
} from '@nestjs/common';
import { CertificatesService } from './certificates.service';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CreateCertificateDto, UpdateCertificateDto } from 'src/dtos';
import { Roles } from 'src/common/decorators/roles.decorator';
import { RolesGuard } from 'src/common/guards/roles.guard';
import { Role } from 'src/common/enums/role.enum';

@ApiTags('Certificates')
@Controller('certificates')
@UseGuards(RolesGuard)
export class CertificatesController {
  constructor(private readonly certificatesService: CertificatesService) {}

  @Get()
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get all certificates' })
  @Roles(Role.SuperAdmin, Role.JobSeeker, Role.Employer)
  async getAll(
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10,
  ) {
    return this.certificatesService.paginate(page, limit);
  }

  @Get('my-certificates')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get my certificates' })
  @Roles(Role.JobSeeker)
  async getMyCertificates(
    @Req() req: any,
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10,
  ) {
    return this.certificatesService.findMyCertificates(req.user?.userId, {
      page,
      limit,
    });
  }

  @Get(':id')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get certificate by ID' })
  @Roles(Role.SuperAdmin, Role.JobSeeker)
  async getCertificateById(@Param('id') id: string) {
    return this.certificatesService.findByID(id);
  }

  @Post()
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create certificate (admin only)' })
  @Roles(Role.SuperAdmin)
  async createCertificate(@Body() createDto: CreateCertificateDto) {
    return this.certificatesService.create(createDto);
  }

  @Put(':id')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update certificate (admin only)' })
  @Roles(Role.SuperAdmin)
  async updateCertificate(
    @Param('id') id: string,
    @Body() updateData: UpdateCertificateDto,
  ) {
    return this.certificatesService.update(id, updateData);
  }

  @Delete(':id')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete certificate (admin only)' })
  @Roles(Role.SuperAdmin)
  async deleteCertificate(@Param('id') id: string) {
    return this.certificatesService.delete(id);
  }
}
