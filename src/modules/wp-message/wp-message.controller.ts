import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import { WpMessageService } from './wp-message.service';
import { CreateWpMessageDto } from 'src/dtos/create-wp-message.dto';
import { Roles } from 'src/common/decorators/roles.decorator';
import { Role } from 'src/common/enums/role.enum';
import { RolesGuard } from 'src/common/guards/roles.guard';
import { WpMessage } from 'src/models/wp-message.schema';

@ApiTags('User Reminder Settings')
@Controller('wp-message')
@UseGuards(RolesGuard)
@Roles(Role.SuperAdmin)
export class WpMessageController {
  constructor(private readonly wpMessageService: WpMessageService) {}

  @Post()
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Hatırlatıcı ayarı oluştur (Sadece Süper Admin)',
  })
  async create(@Body() createDto: CreateWpMessageDto): Promise<WpMessage> {
    return this.wpMessageService.sendMessage(createDto);
  }

  @Get()
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Tüm hatırlatıcı ayarlarını listele (Sadece Süper Admin)',
  })
  @ApiQuery({
    name: 'page',
    required: false,
    description: 'Page number (default: 1)',
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    description: 'Items per page (default: 10)',
  })
  @ApiQuery({
    name: 'name',
    required: false,
    description: 'Search by campaign name',
  })
  @ApiQuery({
    name: 'sortBy',
    required: false,
    description: 'Sort field (default: createdAt)',
  })
  @ApiQuery({
    name: 'sortOrder',
    required: false,
    description: 'Sort order: asc or desc (default: desc)',
  })
  async findAll(
    @Query('page') page: string = '1',
    @Query('limit') limit: string = '10',
    @Query('name') name?: string,
    @Query('sortBy') sortBy: string = 'createdAt',
    @Query('sortOrder') sortOrder: 'asc' | 'desc' = 'desc',
  ) {
    const pageNumber = parseInt(page, 10) || 1;
    const limitNumber = parseInt(limit, 10) || 10;

    return this.wpMessageService.getAllWithPagination(
      pageNumber,
      limitNumber,
      name,
      sortBy,
      sortOrder,
    );
  }

  @Get(':id')
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'ID ile hatırlatıcı ayarını getir (Sadece Süper Admin)',
  })
  async findById(@Param('id') id: string): Promise<WpMessage> {
    return this.wpMessageService.findById(id);
  }

  @Delete(':id')
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'ID ile hatırlatıcı ayarını sil (Sadece Süper Admin)',
  })
  async delete(@Param('id') id: string): Promise<any> {
    return this.wpMessageService.delete(id);
  }

  @Get('analytics/all')
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Tüm kampanyaların analizi (Sadece Süper Admin)',
  })
  async getAllCampaignsAnalytics(): Promise<any> {
    return this.wpMessageService.getAllCampaignsAnalytics();
  }

  @Get('analytics/:id')
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Kampanya detaylı analizi (Sadece Süper Admin)',
  })
  async getCampaignAnalytics(@Param('id') id: string): Promise<any> {
    return this.wpMessageService.getCampaignAnalytics(id);
  }
}
