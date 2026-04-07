import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ timestamps: true })
export class KikVideos extends Document {
  @Prop()
  title: string;

  @Prop()
  videoUrl: string;

  @Prop()
  description: string;

  @Prop()
  category: string;

  @Prop()
  order: number;
}

export const KikVideosSchema = SchemaFactory.createForClass(KikVideos);
