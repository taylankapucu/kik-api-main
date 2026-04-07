import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  Put,
  Query,
} from '@nestjs/common';
import { KikVideosService } from './kik-videos.service';
import { CreateKikVideoDto } from '../../dtos/create-kik-video.dto';
import { UpdateKikVideoDto } from '../../dtos/update-kik-video.dto';
import { Roles } from 'src/common/decorators/roles.decorator';
import { Role } from 'src/common/enums/role.enum';

@Controller('kik-videos')
export class KikVideosController {
  constructor(private readonly kikVideosService: KikVideosService) {}

  @Post()
  @Roles(Role.SuperAdmin)
  create(@Body() createKikVideoDto: CreateKikVideoDto) {
    return this.kikVideosService.create(createKikVideoDto);
  }

  @Get()
  @Roles(Role.SuperAdmin, Role.JobSeeker, Role.Employer)
  findAll(
    @Query('category') category: string,
    @Query('sortBy') sortBy: string = 'order',
    @Query('sortOrder') sortOrder: 'asc' | 'desc' = 'asc',
  ) {
    if (category === undefined) {
      return this.kikVideosService.findAllVideos(sortBy, sortOrder);
    }

    return this.kikVideosService.findByCategory(category, sortBy, sortOrder);
  }

  @Get('categories')
  @Roles(Role.SuperAdmin, Role.JobSeeker, Role.Employer)
  getCategories() {
    return this.kikVideosService.getCategories();
  }

  @Get(':id')
  @Roles(Role.SuperAdmin)
  findOne(@Param('id') id: string) {
    return this.kikVideosService.findByID(id);
  }

  @Put(':id')
  @Roles(Role.SuperAdmin)
  update(
    @Param('id') id: string,
    @Body() updateKikVideoDto: UpdateKikVideoDto,
  ) {
    return this.kikVideosService.update(id, updateKikVideoDto);
  }

  @Delete(':id')
  @Roles(Role.SuperAdmin)
  remove(@Param('id') id: string) {
    return this.kikVideosService.delete(id);
  }
}
