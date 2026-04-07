import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiTags,
  ApiQuery,
  ApiParam,
} from '@nestjs/swagger';
import { PaymentsService } from './payments.service';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { Role } from '../../common/enums/role.enum';

@ApiTags('Payments')
@Controller('payments')
@UseGuards(RolesGuard)
@ApiBearerAuth()
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  @Get()
  @ApiOperation({
    summary: 'Get all payments (Admin only)',
    description:
      'Retrieve all payment records with pagination and search functionality',
  })
  @Roles(Role.SuperAdmin)
  @ApiQuery({
    name: 'page',
    required: false,
    type: Number,
    description: 'Page number',
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    type: Number,
    description: 'Items per page',
  })
  @ApiQuery({
    name: 'search',
    required: false,
    type: String,
    description: 'Search term',
  })
  @ApiQuery({
    name: 'sortBy',
    required: false,
    type: String,
    description:
      'Field to sort by (createdAt, amount, status, firstName, lastName, email, certificateName)',
  })
  @ApiQuery({
    name: 'sortOrder',
    required: false,
    type: String,
    description: 'Sort order',
    enum: ['asc', 'desc'],
  })
  async getAllPayments(@Query() paginationQuery: any) {
    return this.paymentsService.getAllPayments(paginationQuery);
  }

  @Get('subscriptions')
  @ApiOperation({
    summary: 'Get all subscriptions (Admin only)',
    description:
      'Retrieve all subscription records with pagination and search functionality',
  })
  @Roles(Role.SuperAdmin)
  @ApiQuery({
    name: 'page',
    required: false,
    type: Number,
    description: 'Page number',
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    type: Number,
    description: 'Items per page',
  })
  @ApiQuery({
    name: 'search',
    required: false,
    type: String,
    description: 'Search term',
  })
  @ApiQuery({
    name: 'status',
    required: false,
    type: String,
    description:
      'Filter by subscription status (ACTIVE, PENDING, CANCELLED, EXPIRED, FAILED)',
  })
  @ApiQuery({
    name: 'userId',
    required: false,
    type: String,
    description: 'Filter by user ID',
  })
  @ApiQuery({
    name: 'sortBy',
    required: false,
    type: String,
    description: 'Field to sort by',
  })
  @ApiQuery({
    name: 'sortOrder',
    required: false,
    type: String,
    description: 'Sort order',
    enum: ['asc', 'desc'],
  })
  async getAllSubscriptions(@Query() paginationQuery: any) {
    return this.paymentsService.getAllSubscriptions(paginationQuery);
  }

  @Get('payment/:id')
  @ApiOperation({
    summary: 'Get payment details by ID (Admin only)',
    description: 'Retrieve detailed information about a specific payment',
  })
  @Roles(Role.SuperAdmin)
  @ApiParam({ name: 'id', description: 'Payment ID' })
  async getPaymentById(@Param('id') id: string) {
    return this.paymentsService.getPaymentById(id);
  }

  @Get('subscription/:id')
  @ApiOperation({
    summary: 'Get subscription details by ID (Admin only)',
    description: 'Retrieve detailed information about a specific subscription',
  })
  @Roles(Role.SuperAdmin)
  @ApiParam({ name: 'id', description: 'Subscription ID' })
  async getSubscriptionById(@Param('id') id: string) {
    return this.paymentsService.getSubscriptionById(id);
  }
}
