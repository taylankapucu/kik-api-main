import {
  Controller,
  Post,
  Body,
  Param,
  UseGuards,
  Res,
  Req,
  Get,
  Query,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

import { IyzicoService } from './iyzico.service';
import { RolesGuard } from 'src/common/guards/roles.guard';
import { Public } from 'src/common/decorators/public.decorator';
import { Roles } from 'src/common/decorators/roles.decorator';
import { Role } from 'src/common/enums/role.enum';
import { CreatePaymentDto } from 'src/dtos/create-payment.dto';
import { CreateSubscriptionDto } from 'src/dtos/create-subscription.dto';
import { AssignSubscriptionDto } from 'src/dtos/assign-subscription.dto';

@Controller('iyzico')
@UseGuards(RolesGuard)
export class IyzicoController {
  constructor(
    private iyzicoService: IyzicoService,
    private readonly configService: ConfigService,
  ) {}

  @Post('create-payment')
  async createPayment(@Body() createPaymentDto: CreatePaymentDto, @Req() req) {
    return this.iyzicoService.createCertificatePayment(
      createPaymentDto,
      req.user.userId,
    );
  }

  @Post('callback/:id')
  @Public()
  async callback(@Param('id') id: string, @Body() body: any, @Res() res) {
    const result = await this.iyzicoService.handleCallback(id, body);

    if (result.paymentStatus === 'SUCCESS') {
      return res.redirect(`${result.url}/basarili`);
    }

    return res.redirect(`${result.url}/basarisiz`);
  }

  // Abonelik İşlemleri
  @Post('subscription/create')
  async createSubscription(
    @Body() createSubscriptionDto: CreateSubscriptionDto,
    @Req() req,
  ) {
    return this.iyzicoService.createSubscriptionPayment(
      createSubscriptionDto,
      req.user.userId,
    );
  }

  // Kullanıcının Tüm Aboneliklerini Listele
  @Get('subscriptions')
  async getAllUserSubscriptions(
    @Req() req,
    @Query('status') status?: string,
    @Query('plan') plan?: string,
  ) {
    const filters: any = {};
    if (status) filters.status = status;
    if (plan) filters.plan = plan;

    return this.iyzicoService.getMySubscription(req.user.userId, filters);
  }

  // Süper Admin: Kullanıcıya Abonelik Ata
  @Post('admin/assign-subscription')
  @Roles(Role.SuperAdmin)
  async assignSubscriptionToUser(
    @Body() assignSubscriptionDto: AssignSubscriptionDto,
  ) {
    return this.iyzicoService.assignSubscriptionToUser(assignSubscriptionDto);
  }
}
