import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { LanguageTest } from '../../models/language-test.schema';
import { CustomLoggerService } from '../../common/services/logger.service';

@Injectable()
export class LanguageTestService {
  private readonly logger = new CustomLoggerService('LanguageTestService');

  constructor(
    @InjectModel(LanguageTest.name)
    private languageTestModel: Model<LanguageTest>,
  ) {}

  async createLanguageTest(userId: string): Promise<any> {
    this.logger.debug(`Creating language test for user: ${userId}`);

    const existingTest = await this.languageTestModel.findOne({
      userId,
    });

    if (existingTest) {
      return existingTest;
    }

    return await this.languageTestModel.create({
      userId,
      attempts: [],
      totalAttempts: 0,
      status: 'active',
    });
  }

  async startTest(userId: string, sessionId: string): Promise<any> {
    let languageTest = await this.languageTestModel.findOne({
      userId,
    });

    if (!languageTest) {
      languageTest = await this.createLanguageTest(userId);
    }

    const existingSession = languageTest.attempts.find(
      (attempt) => attempt.sessionId === sessionId,
    );

    if (existingSession) {
      throw new BadRequestException(
        'Bu oturum zaten başlatılmış. Lütfen yeni bir oturum başlatın.',
      );
    }

    if (languageTest.totalAttempts >= 3) {
      throw new BadRequestException('Bütün deneme haklarınız dolmuştur.');
    }

    const newAttempt = {
      startedAt: new Date(),
      duration: 0,
      activities: [],
      status: 'in_progress',
      resultLevel: 'A1',
      sessionId,
    };

    languageTest.attempts.push(newAttempt as any);
    languageTest.totalAttempts += 1;

    await languageTest.save();

    return {
      testId: languageTest._id,
      attemptIndex: languageTest.attempts.length - 1,
      sessionId,
      maxDuration: 240,
    };
  }

  async getUserLanguageTests(userId: string): Promise<any[]> {
    const startTime = Date.now();
    this.logger.debug(`Getting language tests for user: ${userId}`);

    try {
      const tests = await this.languageTestModel.find({ userId }).exec();

      this.logger.logDatabaseOperation(
        'find',
        'language-test',
        Date.now() - startTime,
        'LanguageTestService',
        { userId },
      );

      return tests;
    } catch (error) {
      this.logger.logError(error, undefined, 'LanguageTestService', { userId });
      throw error;
    }
  }

  async getTestStatus(testId: string): Promise<any> {
    const startTime = Date.now();
    this.logger.debug(`Getting test status: ${testId}`);

    try {
      const test = await this.languageTestModel.findById(testId);
      if (!test) {
        throw new NotFoundException('Language test not found');
      }

      const result = {
        testId: test._id,
        currentLevel: test.currentLevel,
        totalAttempts: test.totalAttempts,
        remainingAttempts: Math.max(0, 3 - test.totalAttempts),
        status: test.status,
        lastTestDate: test.lastTestDate,
      };

      this.logger.logDatabaseOperation(
        'find',
        'language-test',
        Date.now() - startTime,
        'LanguageTestService',
        { testId },
      );

      return result;
    } catch (error) {
      this.logger.logError(error, undefined, 'LanguageTestService', { testId });
      throw error;
    }
  }

  async saveTestResult(userId: string, resultData: any): Promise<any> {
    try {
      const languageTest = await this.languageTestModel.findOne({ userId });

      if (!languageTest) {
        throw new NotFoundException('Language test not found for this user');
      }

      const existingAttemptIndex = languageTest.attempts.findIndex(
        (attempt) => attempt.sessionId === resultData.sessionId,
      );

      if (existingAttemptIndex === -1) {
        throw new NotFoundException(
          `Test session not found. Please start a new test. Session ID: ${resultData.sessionId} ${JSON.stringify(resultData)} ||| ${JSON.stringify(languageTest)}`,
        );
      }

      const existingAttempt = languageTest.attempts[existingAttemptIndex];

      existingAttempt.completedAt = new Date(
        resultData.timestamp || Date.now(),
      );
      existingAttempt.duration = Math.min(resultData.duration || 0, 240);
      existingAttempt.totalScore = resultData.successScore || 0;
      existingAttempt.resultLevel =
        this.getEnglishLevel(existingAttempt.totalScore) || 'A1';
      existingAttempt.status = resultData.endedReason;
      existingAttempt.aiEvaluation = JSON.stringify(resultData);

      if (resultData.englishLevel) {
        languageTest.currentLevel = resultData.englishLevel;
      }

      languageTest.lastTestDate = new Date();

      const savedTest = await languageTest.save();

      this.logger.log(
        `Test result saved successfully for user ${userId}, sessionId: ${resultData.sessionId}. Total attempts: ${languageTest.totalAttempts}, Level: ${existingAttempt.resultLevel}`,
      );

      return savedTest;
    } catch (error) {
      this.logger.logError(error, undefined, 'LanguageTestService', {
        userId,
        sessionId: resultData.sessionId,
        resultData: { ...resultData, messages: 'truncated' },
      });
      throw error;
    }
  }

  private getEnglishLevel(
    score: number,
  ): 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2' {
    if (score <= 25) return 'A1';
    if (score <= 40) return 'A2';
    if (score <= 55) return 'B1';
    if (score <= 70) return 'B2';
    if (score <= 85) return 'C1';
    return 'C2';
  }

  async getTestResults(userId: string): Promise<any> {
    this.logger.debug(`Getting test results for user: ${userId}`);

    try {
      const languageTest = await this.languageTestModel
        .findOne({ userId })
        .select('attempts totalAttempts lastTestDate');

      if (!languageTest) {
        return {
          message: 'No test results found for this user',
          userId,
          totalAttempts: 0,
          attempts: [],
          currentLevel: null,
        };
      }

      const formattedAttempts = languageTest.attempts.map((attempt, index) => {
        return {
          attemptNumber: index + 1,
          date: attempt.startedAt,
          duration: attempt.duration,
          score: attempt.totalScore,
          level: attempt.resultLevel,
          status: attempt.status,
          completedAt: attempt.completedAt,
        };
      });

      return {
        userId,
        totalAttempts: languageTest.totalAttempts,
        currentLevel: languageTest.currentLevel,
        lastTestDate: languageTest.lastTestDate,
        attempts: formattedAttempts,
      };
    } catch (error) {
      this.logger.logError(error, undefined, 'LanguageTestService', {
        userId,
      });
      throw error;
    }
  }
}
