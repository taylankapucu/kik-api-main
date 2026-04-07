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
} from '@nestjs/common';
import { PreRegistrationService } from './pre-registration.service';
import { PreRegistration } from '../../models/pre-registration.schema';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Roles } from 'src/common/decorators/roles.decorator';
import { RolesGuard } from 'src/common/guards/roles.guard';
import { Role } from 'src/common/enums/role.enum';
import { Public } from 'src/common/decorators/public.decorator';
import { CreatePreRegistrationDto, UpdatePreRegistrationDto } from 'src/dtos';

@ApiTags('PreRegistration')
@Controller('pre-registration')
@UseGuards(RolesGuard)
@Roles(Role.SuperAdmin)
export class PreRegistrationController {
  constructor(
    private readonly preRegistrationService: PreRegistrationService,
  ) {}

  @Get()
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get all pre-registrations' })
  async getAll(
    @Query('userType') userType?: string,
  ): Promise<PreRegistration[]> {
    if (userType === 'employer') {
      return this.preRegistrationService.findWithCompany();
    }

    if (userType === 'jobseeker') {
      return this.preRegistrationService.findWithoutCompany();
    }

    return this.preRegistrationService.findAll();
  }

  @Get(':id')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get pre-registration by ID' })
  async getById(@Param('id') id: string): Promise<PreRegistration> {
    return this.preRegistrationService.findByID(id);
  }

  @Post()
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create pre-registration' })
  @Public()
  async createPreRegistration(@Body() createDto: CreatePreRegistrationDto) {
    return this.preRegistrationService.create(createDto);
  }

  @Put(':id')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update pre-registration' })
  async updatePreRegistration(
    @Param('id') id: string,
    @Body() updateData: UpdatePreRegistrationDto,
  ) {
    return this.preRegistrationService.update(id, updateData);
  }

  @Delete(':id')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete pre-registration' })
  async deletePreRegistration(@Param('id') id: string) {
    return await this.preRegistrationService.delete(id);
  }
}
