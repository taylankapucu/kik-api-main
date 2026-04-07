import { Module } from '@nestjs/common';
import { PreRegistrationService } from './pre-registration.service';
import { PreRegistrationController } from './pre-registration.controller';
import { MongooseModule } from '@nestjs/mongoose';
import {
  PreRegistration,
  PreRegistrationSchema,
} from 'src/models/pre-registration.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: PreRegistration.name, schema: PreRegistrationSchema },
    ]),
  ],
  providers: [PreRegistrationService],
  controllers: [PreRegistrationController],
  exports: [PreRegistrationService, MongooseModule],
})
export class PreRegistrationModule {}
