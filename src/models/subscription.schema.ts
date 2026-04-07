import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema } from 'mongoose';
import {
  SubscriptionPlan,
  SubscriptionStatus,
} from 'src/common/enums/subscription.enum';

@Schema({ timestamps: true })
export class Subscription extends Document {
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User', required: true })
  userId: MongooseSchema.Types.ObjectId;

  @Prop({ enum: SubscriptionPlan, required: true })
  plan: SubscriptionPlan;

  @Prop({ enum: SubscriptionStatus, default: SubscriptionStatus.PENDING })
  status: SubscriptionStatus;

  @Prop({ required: true })
  amount: number;

  @Prop({ default: 'TRY' })
  currency: string;

  @Prop()
  iyzicoToken: string;

  @Prop()
  iyzicoConversationId: string;

  @Prop()
  referenceCode: string;

  @Prop()
  parentReferenceCode: string;

  @Prop()
  pricingPlanReferenceCode: string;

  @Prop()
  customerReferenceCode: string;

  @Prop()
  startDate: Date;

  @Prop()
  endDate: Date;

  @Prop()
  trialEndDate: Date;

  @Prop({ default: false })
  isTrialActive: boolean;

  @Prop({ default: false })
  autoRenew: boolean;

  @Prop()
  cancelledAt: Date;

  @Prop()
  lastPaymentDate: Date;

  @Prop()
  nextPaymentDate: Date;

  @Prop({ type: Object })
  metadata: any;
}

export const SubscriptionSchema = SchemaFactory.createForClass(Subscription);
