import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema } from 'mongoose';

export type WpMessageStatusDocument = WpMessageStatus & Document;

@Schema({ timestamps: true })
export class WpMessageStatus {
  @Prop({ required: true })
  messageId: string;

  @Prop({ required: true })
  status: string; // sent, delivered, read, failed

  @Prop({ required: true })
  recipientId: string;

  @Prop({ required: true })
  timestamp: string;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'WpMessage' })
  campaignId?: MongooseSchema.Types.ObjectId;

  @Prop()
  campaignName?: string;

  @Prop({ type: Object })
  conversation: {
    id: string;
    origin: {
      type: string;
    };
  };

  @Prop({ type: Object })
  pricing: {
    billable: boolean;
    pricing_model: string;
    category: string;
    type: string;
  };

  @Prop()
  displayPhoneNumber: string;

  @Prop()
  phoneNumberId: string;

  @Prop()
  businessAccountId: string;

  @Prop({ type: Object })
  rawData: any; // Tüm ham veriyi saklamak için
}

export const WpMessageStatusSchema =
  SchemaFactory.createForClass(WpMessageStatus);
