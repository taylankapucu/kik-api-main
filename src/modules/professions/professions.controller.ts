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
import { ProfessionsService } from './professions.service';
import { Professions } from '../../models/professions.schema';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CreateProfessionDto } from 'src/dtos';
import { Roles } from 'src/common/decorators/roles.decorator';
import { RolesGuard } from 'src/common/guards/roles.guard';
import { Role } from 'src/common/enums/role.enum';
import { Public } from 'src/common/decorators/public.decorator';

@ApiTags('Professions')
@Controller('professions')
@UseGuards(RolesGuard)
@Roles(Role.SuperAdmin)
export class ProfessionsController {
  constructor(private readonly professionsService: ProfessionsService) {}

  @Get()
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get all professions' })
  @Public()
  async getAll(@Query('category') category?: string): Promise<Professions[]> {
    if (category) {
      return this.professionsService.find({ category });
    }

    return this.professionsService.findAll();
  }

  @Post()
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create profession (admin only)' })
  async createProfession(@Body() createDto: CreateProfessionDto) {
    return this.professionsService.create(createDto);
  }

  @Get(':id')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get profession by ID' })
  async getProfessionById(@Param('id') id: string): Promise<Professions> {
    return this.professionsService.findByID(id);
  }

  @Put(':id')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update profession (admin only)' })
  async updateProfession(
    @Param('id') id: string,
    @Body() updateData: Partial<CreateProfessionDto>,
  ) {
    return this.professionsService.update(id, updateData);
  }

  @Delete(':id')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete profession (admin only)' })
  async deleteProfession(@Param('id') id: string) {
    return await this.professionsService.delete(id);
  }
}
