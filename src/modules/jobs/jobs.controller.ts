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
  Patch,
} from '@nestjs/common';
import { JobsService } from './jobs.service';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiTags,
  ApiQuery,
} from '@nestjs/swagger';
import { CreateJobDto, UpdateApplicantStatusDto } from 'src/dtos';
import { Roles } from 'src/common/decorators/roles.decorator';
import { RolesGuard } from 'src/common/guards/roles.guard';
import { Role } from 'src/common/enums/role.enum';
import { ApplicantStatus } from 'src/common/enums/applicant.enum';

@ApiTags('Jobs')
@Controller('jobs')
export class JobsController {
  constructor(private readonly jobsService: JobsService) {}

  @Get()
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get all jobs' })
  async getAll(
    @Req() req: any,
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10,
    @Query('workType') workType?: string,
    @Query('professionCategory') professionCategory?: string,
    @Query('startDate') startDate?: string,
    @Query('urgency') urgency?: string,
    @Query('city') city?: string,
    @Query('district') district?: string,
    @Query('search') search?: string,
  ) {
    const queries: any = {
      ...(workType && {
        workType: { $in: workType.split(',') },
      }),
      ...(professionCategory && {
        professionCategory: { $in: professionCategory.split(',') },
      }),
      ...(startDate && { startDate: new Date(startDate) }),
      ...(urgency && { urgency }),
      ...(city && { city: { $in: city.split(',') } }),
      ...(district && { district: { $in: district.split(',') } }),
      ...(search && {
        $or: [
          { title: { $regex: search, $options: 'i' } },
          { description: { $regex: search, $options: 'i' } },
        ],
      }),
    };

    if (req.user && req.user.role === Role.Employer) {
      queries.userId = req.user.userId;
    }

    if (req.user && req.user.role === Role.JobSeeker) {
      return this.jobsService.paginateWithUserApplicants(
        page,
        limit,
        { ...queries, isActive: true },
        req.user.userId,
      );
    }

    return this.jobsService.paginate(page, limit, queries);
  }

  @Get('my-jobs')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get my job IDs and titles (employer only)' })
  @UseGuards(RolesGuard)
  @Roles(Role.Employer)
  async getMyJobs(@Req() req) {
    return this.jobsService.getMyJobsList(req.user.userId);
  }

  @Get('recent-applications')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get last 6 recent applications from all jobs' })
  @UseGuards(RolesGuard)
  @Roles(Role.Employer)
  async getRecentApplications(@Req() req) {
    return this.jobsService.getRecentApplications(req.user.userId);
  }

  @Get(':id')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get job by ID' })
  @UseGuards(RolesGuard)
  @Roles(Role.Employer)
  async getJobById(@Param('id') id: string) {
    return this.jobsService.findByID(id, undefined, [
      { path: 'professions.id', select: 'name category' },
    ]);
  }

  @Post()
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create job (employer only)' })
  @UseGuards(RolesGuard)
  @Roles(Role.Employer)
  async createJob(@Body() createDto: CreateJobDto, @Req() req) {
    return this.jobsService.create({
      ...createDto,
      userId: req.user.userId,
    });
  }

  @Patch(':id/apply')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Apply for a job' })
  @UseGuards(RolesGuard)
  @Roles(Role.JobSeeker)
  async applyJob(@Param('id') id: string, @Req() req) {
    return this.jobsService.apply(id, req.user.userId);
  }

  @Get(':id/applicants')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get job applicants for employers' })
  @ApiQuery({
    name: 'page',
    required: false,
    type: Number,
    description: 'Page number (default: 1)',
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    type: Number,
    description: 'Items per page (default: 10)',
  })
  @ApiQuery({
    name: 'status',
    required: false,
    type: String,
    description: 'Filter by application status (applied, hired, rejected)',
  })
  @ApiQuery({
    name: 'search',
    required: false,
    type: String,
    description: 'Search by name or phone number',
  })
  @UseGuards(RolesGuard)
  @Roles(Role.Employer)
  async getJobApplicants(
    @Param('id') id: string,
    @Req() req,
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10,
    @Query('status') status?: ApplicantStatus,
    @Query('search') search?: string,
  ) {
    return this.jobsService.getJobApplicants(
      id,
      req.user.userId,
      page,
      limit,
      status,
      search,
    );
  }

  @Patch(':id/applicants/:applicantId/status')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update applicant status' })
  @UseGuards(RolesGuard)
  @Roles(Role.Employer)
  async updateApplicantStatus(
    @Param('id') id: string,
    @Param('applicantId') applicantId: string,
    @Req() req,
    @Body() updateStatusDto: UpdateApplicantStatusDto,
  ) {
    return this.jobsService.updateApplicantStatus(
      id,
      applicantId,
      req.user.userId,
      updateStatusDto.status,
    );
  }

  @Put(':id')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update job (admin only)' })
  @UseGuards(RolesGuard)
  @Roles(Role.Employer)
  async updateJob(
    @Req() req,
    @Param('id') id: string,
    @Body() updateData: Partial<CreateJobDto>,
  ) {
    return this.jobsService.update(id, {
      ...updateData,
      userId: req.user.userId,
    });
  }

  @Delete(':id')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete job (admin only)' })
  @UseGuards(RolesGuard)
  @Roles(Role.Employer)
  async deleteJob(@Param('id') id: string) {
    return await this.jobsService.delete(id);
  }
}
