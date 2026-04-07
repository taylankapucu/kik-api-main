import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

@Schema({ timestamps: true })
export class CompanyReview extends Document {
  @Prop()
  fullName: string;

  @Prop({ required: true })
  comment: string;

  @Prop()
  benefits: number;

  @Prop()
  management: number;

  @Prop()
  overall: number;

  @Prop()
  rating: number;

  @Prop()
  salary: number;

  @Prop()
  workEnvironment: number;

  @Prop()
  workLifeBalance: number;

  @Prop({ type: Types.ObjectId, ref: 'Company', required: true })
  companyId: Types.ObjectId;

  @Prop({ default: true })
  isApproved: boolean;
}

@Schema({ _id: false })
export class CompanyAverageRatings {
  @Prop({ default: 0 })
  workEnvironment: number;

  @Prop({ default: 0 })
  management: number;

  @Prop({ default: 0 })
  salary: number;

  @Prop({ default: 0 })
  benefits: number;

  @Prop({ default: 0 })
  workLifeBalance: number;

  @Prop({ default: 0 })
  overall: number;
}

@Schema({ _id: false })
export class RatingStats {
  @Prop({ default: 0 })
  oneStar: number;

  @Prop({ default: 0 })
  twoStar: number;

  @Prop({ default: 0 })
  threeStar: number;

  @Prop({ default: 0 })
  fourStar: number;

  @Prop({ default: 0 })
  fiveStar: number;

  @Prop({ default: 0 })
  totalReviews: number;
}

@Schema({ timestamps: true })
export class Company extends Document {
  @Prop({ required: true })
  name: string;

  @Prop()
  description: string;

  @Prop()
  logo: string;

  @Prop()
  website: string;

  @Prop()
  sector: string;

  @Prop()
  size: string;

  @Prop()
  foundationYear: number;

  @Prop()
  taxNumber: string;

  @Prop()
  address: string;

  @Prop({ type: CompanyAverageRatings, default: () => ({}) })
  averageRatings: CompanyAverageRatings;

  @Prop({ type: RatingStats, default: () => ({}) })
  ratingStats: RatingStats;

  @Prop([{ type: Types.ObjectId, ref: 'CompanyReview' }])
  recentReviews: Types.ObjectId[];
}

export const CompanyReviewSchema = SchemaFactory.createForClass(CompanyReview);
export const CompanySchema = SchemaFactory.createForClass(Company);
