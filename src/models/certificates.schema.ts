import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ timestamps: true })
export class Certificates extends Document {
  @Prop({ required: true })
  name: string;

  @Prop()
  description: string;

  @Prop({ required: true, min: 0 })
  price: number;

  @Prop({ required: true, min: 1 })
  duration: number;

  @Prop({ default: false })
  isDeleted: boolean;
}

export const CertificatesSchema = SchemaFactory.createForClass(Certificates);
