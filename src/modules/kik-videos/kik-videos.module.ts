import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { KikVideosController } from './kik-videos.controller';
import { KikVideosService } from './kik-videos.service';
import { KikVideos, KikVideosSchema } from '../../models/kik-videos.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: KikVideos.name, schema: KikVideosSchema },
    ]),
  ],
  controllers: [KikVideosController],
  providers: [KikVideosService],
  exports: [KikVideosService],
})
export class KikVideosModule {}
