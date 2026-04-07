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
import { ReferencesService } from './references.service';
import { Roles } from 'src/common/decorators/roles.decorator';
import { Role } from 'src/common/enums/role.enum';
import { CreateReferencesDto } from 'src/dtos/create-references.dto';

@Controller('references')
export class ReferencesController {
  constructor(private readonly referencesService: ReferencesService) {}

  @Post()
  @Roles(Role.SuperAdmin)
  create(@Body() createReferenceDto: CreateReferencesDto) {
    return this.referencesService.create(createReferenceDto);
  }

  @Get()
  @Roles(Role.SuperAdmin)
  findAll(@Query('isActive') isActive: boolean, @Query('type') type: string) {
    if (isActive === undefined && type === undefined) {
      return this.referencesService.findAll();
    }

    return this.referencesService.find({
      ...(isActive !== undefined && { isActive }),
      ...(type !== undefined && { type }),
    });
  }

  @Get('active')
  findActive() {
    return this.referencesService.findActive(true);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.referencesService.findByID(id);
  }

  @Put(':id')
  @Roles(Role.SuperAdmin)
  update(@Param('id') id: string, @Body() updateAdDto: CreateReferencesDto) {
    return this.referencesService.update(id, updateAdDto);
  }

  @Delete(':id')
  @Roles(Role.SuperAdmin)
  remove(@Param('id') id: string) {
    return this.referencesService.delete(id);
  }
}
