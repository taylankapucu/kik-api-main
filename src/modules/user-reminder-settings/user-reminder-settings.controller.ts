import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { UserReminderSettingsService } from './user-reminder-settings.service';
import { CreateUserReminderSettingsDto } from 'src/dtos/create-user-reminder-settings.dto';
import { UpdateUserReminderSettingsDto } from 'src/dtos/update-user-reminder-settings.dto';
import { Roles } from 'src/common/decorators/roles.decorator';
import { Role } from 'src/common/enums/role.enum';
import { RolesGuard } from 'src/common/guards/roles.guard';
import { UserReminderSettings } from 'src/models/user-reminder-settings.schema';

@ApiTags('User Reminder Settings')
@Controller('user-reminder-settings')
@UseGuards(RolesGuard)
@Roles(Role.SuperAdmin)
export class UserReminderSettingsController {
  constructor(
    private readonly userReminderSettingsService: UserReminderSettingsService,
  ) {}

  @Post()
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Hatırlatıcı ayarı oluştur (Sadece Süper Admin)',
  })
  async create(
    @Body() createDto: CreateUserReminderSettingsDto,
  ): Promise<UserReminderSettings> {
    return this.userReminderSettingsService.create(createDto);
  }

  @Get()
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Tüm hatırlatıcı ayarlarını listele (Sadece Süper Admin)',
  })
  async findAll(): Promise<UserReminderSettings[]> {
    return this.userReminderSettingsService.findAll();
  }

  @Get('active')
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Aktif hatırlatıcı ayarlarını listele (Sadece Süper Admin)',
  })
  async findActiveSettings(): Promise<UserReminderSettings[]> {
    return this.userReminderSettingsService.find({ isActive: true });
  }

  @Get('by-period')
  @ApiBearerAuth()
  @ApiOperation({
    summary:
      'Belirli periyottaki hatırlatıcı ayarlarını listele (Sadece Süper Admin)',
  })
  async findByPeriod(
    @Query('period') period: number,
  ): Promise<UserReminderSettings[]> {
    return this.userReminderSettingsService.find({ period });
  }

  @Get(':id')
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'ID ile hatırlatıcı ayarını getir (Sadece Süper Admin)',
  })
  async findById(@Param('id') id: string): Promise<UserReminderSettings> {
    return this.userReminderSettingsService.findById(id);
  }

  @Put(':id')
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Hatırlatıcı ayarını güncelle (Sadece Süper Admin)',
  })
  async update(
    @Param('id') id: string,
    @Body() updateDto: UpdateUserReminderSettingsDto,
  ): Promise<UserReminderSettings> {
    return this.userReminderSettingsService.updateWithValidation(id, updateDto);
  }

  @Patch(':id/toggle-status')
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Hatırlatıcı aktif/pasif durumunu değiştir (Sadece Süper Admin)',
  })
  async toggleActiveStatus(
    @Param('id') id: string,
    @Body('isActive') isActive: boolean,
  ): Promise<UserReminderSettings> {
    return this.userReminderSettingsService.toggleActiveStatus(id, isActive);
  }

  @Delete(':id')
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Hatırlatıcı ayarını sil (Sadece Süper Admin)',
  })
  async delete(@Param('id') id: string): Promise<{ message: string }> {
    return this.userReminderSettingsService.deleteWithValidation(id);
  }
}
