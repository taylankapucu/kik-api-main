import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema } from 'mongoose';

@Schema({ timestamps: true })
export class Payment extends Document {
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User', required: true })
  userId: MongooseSchema.Types.ObjectId;

  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: 'Certificates',
    required: true,
  })
  certificateId: MongooseSchema.Types.ObjectId;

  @Prop({ required: true })
  originalAmount: number;

  @Prop()
  shippingAmount: number;

  @Prop()
  includeShipping: boolean;

  @Prop({ required: true })
  status: string;

  @Prop({ required: true })
  iyzicoToken: string;

  @Prop({ required: true })
  iyzicoConversationId: string;
}

export const PaymentSchema = SchemaFactory.createForClass(Payment);
