import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import { NotificationService } from './notification.service';
import { CreateNotificationDto } from 'src/dtos/create-notification.dto';
import { UpdateNotificationDto } from 'src/dtos/update-notification.dto';
import { Roles } from 'src/common/decorators/roles.decorator';
import { Role } from 'src/common/enums/role.enum';
import { RolesGuard } from 'src/common/guards/roles.guard';
import { Notification } from 'src/models/notification.schema';

@ApiTags('notification')
@Controller('notification')
export class NotificationController {
  constructor(private readonly NotificationService: NotificationService) {}

  @Post()
  @ApiBearerAuth()
  @UseGuards(RolesGuard)
  @Roles(Role.SuperAdmin)
  @ApiOperation({
    summary: 'Hatırlatıcı ayarı oluştur (Sadece Süper Admin)',
  })
  async create(
    @Body() createDto: CreateNotificationDto,
  ): Promise<Notification> {
    return this.NotificationService.create(createDto);
  }

  @Get()
  @ApiBearerAuth()
  @UseGuards(RolesGuard)
  @ApiQuery({ name: 'role', required: false, description: 'Filter by role' })
  @Roles(Role.SuperAdmin)
  @ApiOperation({
    summary: 'Tüm hatırlatıcı ayarlarını listele (Sadece Süper Admin)',
  })
  async findAll(
    @Query('page') page: string = '1',
    @Query('limit') limit: string = '10',
    @Query('role') role?: string,
    @Query('sortBy') sortBy: string = 'createdAt',
    @Query('sortOrder') sortOrder: 'asc' | 'desc' = 'desc',
  ) {
    const pageNumber = parseInt(page, 10) || 1;
    const limitNumber = parseInt(limit, 10) || 10;
    return this.NotificationService.getAllNotificationWithPagination(
      pageNumber,
      limitNumber,
      role,
      sortBy,
      sortOrder,
    );
  }

  @Get('last')
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Son hatırlatıcıyı getir (Sadece Süper Admin)',
  })
  async getLastNotification(
    @Query('role') role: string,
  ): Promise<Notification> {
    return this.NotificationService.getLastNotification(role);
  }

  @Get(':id')
  @ApiBearerAuth()
  @UseGuards(RolesGuard)
  @Roles(Role.SuperAdmin)
  @ApiOperation({
    summary: 'Tüm hatırlatıcı ayarlarını listele (Sadece Süper Admin)',
  })
  async findById(@Param('id') id: string): Promise<Notification> {
    return this.NotificationService.findByID(id);
  }

  @Put(':id')
  @ApiBearerAuth()
  @UseGuards(RolesGuard)
  @Roles(Role.SuperAdmin)
  @ApiOperation({
    summary: 'Hatırlatıcı ayarını güncelle (Sadece Süper Admin)',
  })
  async update(
    @Param('id') id: string,
    @Body() updateDto: UpdateNotificationDto,
  ): Promise<Notification> {
    return this.NotificationService.updateWithValidation(id, updateDto);
  }

  @Delete(':id')
  @ApiBearerAuth()
  @UseGuards(RolesGuard)
  @Roles(Role.SuperAdmin)
  @ApiOperation({
    summary: 'Hatırlatıcı ayarını sil (Sadece Süper Admin)',
  })
  async delete(@Param('id') id: string): Promise<{ message: string }> {
    return this.NotificationService.deleteWithValidation(id);
  }
}
