import { Module } from '@nestjs/common';
import { ProfessionsService } from './professions.service';
import { ProfessionsController } from './professions.controller';
import { MongooseModule } from '@nestjs/mongoose';
import { Professions, ProfessionsSchema } from 'src/models/professions.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Professions.name, schema: ProfessionsSchema },
    ]),
  ],
  providers: [ProfessionsService],
  controllers: [ProfessionsController],
  exports: [ProfessionsService, MongooseModule],
})
export class ProfessionsModule {}
