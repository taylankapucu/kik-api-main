import { Module } from '@nestjs/common';
import { CompanyService } from './company.service';
import { CompanyController } from './company.controller';
import { MongooseModule } from '@nestjs/mongoose';
import {
  Company,
  CompanySchema,
  CompanyReview,
  CompanyReviewSchema,
} from 'src/models/company.schema';
import { User, UserSchema } from 'src/models/user.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Company.name, schema: CompanySchema },
      { name: CompanyReview.name, schema: CompanyReviewSchema },
      { name: User.name, schema: UserSchema },
    ]),
  ],
  providers: [CompanyService],
  controllers: [CompanyController],
  exports: [CompanyService, MongooseModule],
})
export class CompanyModule {}
