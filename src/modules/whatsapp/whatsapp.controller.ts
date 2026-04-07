import { WhatsappService } from 'src/modules/whatsapp/whatsapp.service';
import {
  Body,
  Controller,
  Get,
  HttpStatus,
  Post,
  Query,
  Res,
  Param,
  UseGuards,
} from '@nestjs/common';
import { Public } from 'src/common/decorators/public.decorator';
import { Roles } from 'src/common/decorators/roles.decorator';
import { Role } from 'src/common/enums/role.enum';
import { RolesGuard } from 'src/common/guards/roles.guard';
import { ApiBearerAuth, ApiOperation } from '@nestjs/swagger';

@Controller('whatsapp')
export class WhatsappController {
  constructor(private readonly whatsappService: WhatsappService) {}

  @Get('callback')
  @Public()
  async verifyWebhook(
    @Query('hub.mode') mode: string,
    @Query('hub.challenge') challenge: string,
    @Query('hub.verify_token') token: string,
    @Res() res: any,
  ) {
    try {
      console.log(
        'Verifying webhook... get',
        mode,
        token,
        challenge,
        JSON.stringify(res),
      );
      await this.whatsappService.verifyWebhook(mode, token, challenge, res);
    } catch {
      return res.sendStatus(HttpStatus.FORBIDDEN);
    }
  }

  @Post('callback')
  @Public()
  async postCallback(@Body() body: any, @Res() res: any) {
    try {
      console.log('Received webhook callback:', JSON.stringify(body));
      await this.whatsappService.callback(body);
      return res.sendStatus(HttpStatus.OK);
    } catch (error) {
      console.error('Error processing webhook callback:', error);
      return res.sendStatus(HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Get('templates')
  async getTemplates(@Res() res: any) {
    try {
      const templates = await this.whatsappService.getTemplates();
      return res.status(HttpStatus.OK).json(templates);
    } catch {
      return res.sendStatus(HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Get('analytics')
  @UseGuards(RolesGuard)
  @Roles(Role.SuperAdmin)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Mesaj analizi (Sadece Süper Admin)' })
  async getMessageAnalytics(
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
    @Query('recipientId') recipientId?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('user') userFilter?: string,
    @Query('sortBy') sortBy?: string,
    @Query('sortOrder') sortOrder?: string,
    @Query('latestStatus') latestStatus?: string,
    @Query('user.role') userRole?: string,
    @Res() res?: any,
  ) {
    try {
      const start = startDate ? new Date(startDate) : undefined;
      const end = endDate ? new Date(endDate) : undefined;
      const pageNum = page ? parseInt(page, 10) : 1;
      const limitNum = limit ? parseInt(limit, 10) : 10;

      const analytics = await this.whatsappService.getMessageAnalytics(
        start,
        end,
        recipientId,
        pageNum,
        limitNum,
        userFilter,
        sortBy,
        sortOrder,
        latestStatus,
        userRole,
      );
      return res.status(HttpStatus.OK).json(analytics);
    } catch (error) {
      return res
        .status(HttpStatus.INTERNAL_SERVER_ERROR)
        .json({ message: error.message });
    }
  }

  @Get('analytics/recipient/:recipientId')
  @UseGuards(RolesGuard)
  @Roles(Role.SuperAdmin)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Alıcı bazlı analiz (Sadece Süper Admin)' })
  async getRecipientAnalytics(
    @Param('recipientId') recipientId: string,
    @Res() res: any,
  ) {
    try {
      const analytics =
        await this.whatsappService.getRecipientAnalytics(recipientId);
      return res.status(HttpStatus.OK).json(analytics);
    } catch (error) {
      return res
        .status(HttpStatus.INTERNAL_SERVER_ERROR)
        .json({ message: error.message });
    }
  }

  @Get('analytics/statistics')
  @UseGuards(RolesGuard)
  @Roles(Role.SuperAdmin)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Genel istatistikler (Sadece Süper Admin)' })
  async getOverallStatistics(@Res() res: any) {
    try {
      const statistics = await this.whatsappService.getOverallStatistics();
      return res.status(HttpStatus.OK).json(statistics);
    } catch (error) {
      return res
        .status(HttpStatus.INTERNAL_SERVER_ERROR)
        .json({ message: error.message });
    }
  }
}
