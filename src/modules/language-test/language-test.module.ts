import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { LanguageTestController } from './language-test.controller';
import { LanguageTestService } from './language-test.service';
import {
  LanguageTest,
  LanguageTestSchema,
} from '../../models/language-test.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: LanguageTest.name, schema: LanguageTestSchema },
    ]),
  ],
  controllers: [LanguageTestController],
  providers: [LanguageTestService],
  exports: [LanguageTestService],
})
export class LanguageTestModule {}
