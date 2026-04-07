import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ timestamps: true })
export class References extends Document {
  @Prop()
  imageUrl?: string;

  @Prop()
  link?: string;

  @Prop()
  title?: string;

  @Prop({ default: true })
  isActive: boolean;
}

export const ReferencesSchema = SchemaFactory.createForClass(References);
