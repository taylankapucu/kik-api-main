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
import { AdsService } from './ads.service';
import { CreateAdDto } from '../../dtos/create-ad.dto';
import { UpdateAdDto } from '../../dtos/update-ad.dto';
import { Roles } from 'src/common/decorators/roles.decorator';
import { Role } from 'src/common/enums/role.enum';

@Controller('ads')
export class AdsController {
  constructor(private readonly adsService: AdsService) {}

  @Post()
  @Roles(Role.SuperAdmin)
  create(@Body() createAdDto: CreateAdDto) {
    return this.adsService.create(createAdDto);
  }

  @Get()
  @Roles(Role.SuperAdmin)
  findAll(@Query('isActive') isActive: boolean, @Query('type') type: string) {
    if (isActive === undefined && type === undefined) {
      return this.adsService.findAll();
    }

    return this.adsService.find({
      ...(isActive !== undefined && { isActive }),
      ...(type !== undefined && { type }),
    });
  }

  @Get('active')
  findActive() {
    return this.adsService.findActive(true);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.adsService.findByID(id);
  }

  @Put(':id')
  @Roles(Role.SuperAdmin)
  update(@Param('id') id: string, @Body() updateAdDto: UpdateAdDto) {
    return this.adsService.update(id, updateAdDto);
  }

  @Delete(':id')
  @Roles(Role.SuperAdmin)
  remove(@Param('id') id: string) {
    return this.adsService.delete(id);
  }
}
