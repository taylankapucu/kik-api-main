import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ timestamps: true })
export class Professions extends Document {
  @Prop({ required: true })
  name: string;

  @Prop({ required: true, enum: ['turizm', 'ticaret', 'metal', 'diger'] })
  category: string;
}

export const ProfessionsSchema = SchemaFactory.createForClass(Professions);
