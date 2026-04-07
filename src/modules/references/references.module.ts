import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ReferencesController } from './references.controller';
import { ReferencesService } from './references.service';
import { References, ReferencesSchema } from './../../models/references.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: References.name, schema: ReferencesSchema },
    ]),
  ],
  controllers: [ReferencesController],
  providers: [ReferencesService],
  exports: [ReferencesService],
})
export class ReferencesModule {}
