import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ timestamps: true })
export class Ads extends Document {
  @Prop({ required: true })
  title: string;

  @Prop({ required: true })
  description: string;

  @Prop({ required: true })
  companyName: string;

  @Prop()
  imageUrl: string;

  @Prop()
  link: string;

  @Prop({ required: true })
  cta: string;

  @Prop({ required: true, enum: ['job', 'course', 'service', 'product'] })
  type: 'job' | 'course' | 'service' | 'product';

  @Prop({ default: 'other', enum: ['sponsor', 'other'] })
  category: 'sponsor' | 'other';

  @Prop({ default: true })
  isActive: boolean;
}

export const AdsSchema = SchemaFactory.createForClass(Ads);
