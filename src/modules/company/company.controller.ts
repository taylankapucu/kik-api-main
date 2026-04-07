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
import { CompanyService } from './company.service';
import { Company } from '../../models/company.schema';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CreateCompanyDto, CreateCompanyReviewDto } from 'src/dtos';
import { Roles } from 'src/common/decorators/roles.decorator';
import { RolesGuard } from 'src/common/guards/roles.guard';
import { Role } from 'src/common/enums/role.enum';

@ApiTags('Company')
@Controller('company')
@UseGuards(RolesGuard)
export class CompanyController {
  constructor(private readonly companyService: CompanyService) {}

  @Get()
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get all companies' })
  @Roles(Role.SuperAdmin)
  async getAll(
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10,
  ) {
    return this.companyService.paginate(page, limit, {});
  }

  @Get('review/:id')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get company reviews by company ID' })
  @Roles(Role.SuperAdmin)
  async getCompanyReviews(@Param('id') id: string) {
    return this.companyService.getCompanyReviews(id);
  }

  @Get(':id')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get company by ID' })
  @Roles(Role.SuperAdmin, Role.Employer)
  async getById(@Param('id') id: string): Promise<Company> {
    return this.companyService.findByID(id);
  }

  @Post()
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create company (admin only)' })
  @Roles(Role.SuperAdmin, Role.Employer)
  async createCompany(@Body() createDto: CreateCompanyDto) {
    return this.companyService.create(createDto, undefined);
  }

  @Post('review/:id')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create company review' })
  @Roles(Role.SuperAdmin)
  async createReview(
    @Param('id') id: string,
    @Body() createDto: CreateCompanyReviewDto,
  ) {
    return this.companyService.createReview({ ...createDto, companyId: id });
  }

  @Put('/review/:id')
  @Roles(Role.SuperAdmin)
  async updateReview(
    @Param('id') id: string,
    @Body() updateDto: CreateCompanyReviewDto,
  ) {
    return this.companyService.updateReview(id, updateDto);
  }

  @Delete('/review/:id')
  @Roles(Role.SuperAdmin)
  async deleteReview(@Param('id') id: string) {
    return this.companyService.deleteReview(id);
  }

  @Put(':id')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update company (admin only)' })
  @Roles(Role.SuperAdmin, Role.Employer)
  async updateCompany(
    @Param('id') id: string,
    @Body() updateData: Partial<Company>,
  ) {
    updateData.averageRatings = undefined;
    updateData.ratingStats = undefined;
    updateData.recentReviews = undefined;

    return this.companyService.update(id, updateData);
  }

  @Delete(':id')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete company (admin only)' })
  @Roles(Role.SuperAdmin)
  async deleteCompany(@Param('id') id: string) {
    return await this.companyService.deleteCompany(id);
  }
}
