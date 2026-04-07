import { Controller, Get, Req, UseGuards } from '@nestjs/common';
import { StatsService } from './stats.service';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { RolesGuard } from 'src/common/guards/roles.guard';
import { Roles } from 'src/common/decorators/roles.decorator';
import { Role } from 'src/common/enums/role.enum';

@ApiTags('Stats')
@Controller('stats')
export class StatsController {
  constructor(private readonly statsService: StatsService) {}

  @Get('job-seeker-dashboard')
  @UseGuards(RolesGuard)
  @Roles(Role.JobSeeker, Role.SuperAdmin)
  async getJobSeekerDashboardStats(@Req() req: any) {
    return this.statsService.getJobSeekerDashboardStats(req.user.userId);
  }

  @Get('employer-dashboard')
  @UseGuards(RolesGuard)
  @Roles(Role.Employer, Role.SuperAdmin)
  async getEmployerDashboardStats(@Req() req: any) {
    return this.statsService.getEmployerDashboardStats(req.user.userId);
  }

  @Get('employer-profile')
  @UseGuards(RolesGuard)
  @Roles(Role.Employer, Role.SuperAdmin)
  async getEmployerProfileStats(@Req() req: any) {
    return this.statsService.getEmployerProfileStats(req.user.userId);
  }

  @Get('admin/payment-analytics')
  @UseGuards(RolesGuard)
  @Roles(Role.SuperAdmin)
  @ApiOperation({
    summary: 'Get comprehensive payment analytics for admin panel',
  })
  @ApiResponse({
    status: 200,
    description:
      'Payment analytics including revenue, trends, status breakdown, and top certificates',
  })
  async getPaymentAnalytics() {
    return this.statsService.getPaymentAnalytics();
  }

  @Get('admin/subscription-analytics')
  @UseGuards(RolesGuard)
  @Roles(Role.SuperAdmin)
  @ApiOperation({
    summary: 'Get comprehensive subscription analytics for admin panel',
  })
  @ApiResponse({
    status: 200,
    description:
      'Subscription analytics including metrics, plan breakdown, trends, and churn analysis',
  })
  async getSubscriptionAnalytics(): Promise<any> {
    return this.statsService.getSubscriptionAnalytics();
  }

  @Get('admin/system-analytics')
  @UseGuards(RolesGuard)
  @Roles(Role.SuperAdmin)
  @ApiOperation({
    summary: 'Get comprehensive system analytics for admin panel',
  })
  @ApiResponse({
    status: 200,
    description:
      'System analytics including user metrics, job statistics, growth trends, and platform overview',
  })
  async getSystemAnalytics() {
    return this.statsService.getSystemAnalytics();
  }
}
