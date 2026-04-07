import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema } from 'mongoose';

@Schema({ timestamps: true })
export class certificateEnrollment extends Document {
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User' })
  userId: MongooseSchema.Types.ObjectId;

  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: 'Certificates',
  })
  certificateId: MongooseSchema.Types.ObjectId;
}

export const certificateEnrollmentSchema = SchemaFactory.createForClass(
  certificateEnrollment,
);
