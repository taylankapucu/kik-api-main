import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Logger,
  Req,
} from '@nestjs/common';
import { LanguageTestService } from './language-test.service';
import { Roles } from 'src/common/decorators/roles.decorator';
import { Role } from 'src/common/enums/role.enum';
import { Public } from 'src/common/decorators/public.decorator';

@Controller('language-test')
export class LanguageTestController {
  private readonly logger = new Logger(LanguageTestController.name);

  constructor(private readonly languageTestService: LanguageTestService) {}

  @Post('start/:sessionId')
  @Roles(Role.JobSeeker, Role.SuperAdmin)
  async startTest(@Req() req: any, @Param('sessionId') sessionId: string) {
    return this.languageTestService.startTest(req.user.userId, sessionId);
  }

  @Get('user/:userId')
  @Roles(Role.JobSeeker, Role.SuperAdmin)
  async getUserLanguageTests(@Param('userId') userId: string) {
    return this.languageTestService.getUserLanguageTests(userId);
  }

  @Get('status/:testId')
  @Roles(Role.JobSeeker, Role.SuperAdmin)
  async getTestStatus(@Param('testId') testId: string) {
    return this.languageTestService.getTestStatus(testId);
  }

  @Get('results')
  @Roles(Role.JobSeeker, Role.SuperAdmin)
  async getTestResults(@Req() req: any) {
    return this.languageTestService.getTestResults(req.user.userId);
  }

  @Post('callback')
  @Public()
  async callbackPost(@Body() body: any) {
    try {
      if (body?.message?.type === 'end-of-call-report') {
        const callData = body.message;
        const userId = body.message?.call?.assistantOverrides?.metadata?.userId;
        const sessionId =
          body.message?.call?.assistantOverrides?.metadata?.sessionId;
        const analysis = callData.analysis;

        this.logger.debug('Received end-of-call report:', callData);

        if (userId && sessionId && analysis) {
          const testResult = await this.languageTestService.saveTestResult(
            userId,
            {
              sessionId,
              callId: callData.call?.id,
              transcript: callData.transcript,
              englishLevel: analysis.structuredData?.english_level,
              summary: analysis.summary,
              successScore: parseInt(analysis.successEvaluation) || 0,
              duration: callData.durationSeconds,
              cost: callData.cost,
              endedReason:
                callData.durationSeconds >= 240
                  ? 'completed'
                  : callData.endedReason === 'silence-timed-out'
                    ? 'silence'
                    : 'abandoned',
              recordingUrl: callData.recordingUrl,
              stereoRecordingUrl: callData.stereoRecordingUrl,
              performanceMetrics: callData.performanceMetrics,
              messages: callData.messages,
              timestamp: new Date(),
            },
          );

          return {
            message: 'Language test result processed and saved successfully',
            testResultId: testResult._id,
            userId: userId,
            sessionId: sessionId,
            englishLevel: analysis.structuredData?.english_level,
            timestamp: new Date().toISOString(),
          };
        } else {
          this.logger.error('❌ Missing required data for test result');
          return {
            message: 'Missing required data for test result',
            error: 'No userId, sessionId or analysis data found',
            timestamp: new Date().toISOString(),
          };
        }
      }
    } catch (error) {
      this.logger.error('❌ Error processing callback:', error.message);
      return {
        message: 'Error processing callback',
        error: error.message,
        timestamp: new Date().toISOString(),
      };
    }

    return {
      message: 'Callback processed successfully',
      timestamp: new Date().toISOString(),
      type: body?.message?.type || 'unknown',
    };
  }
}
