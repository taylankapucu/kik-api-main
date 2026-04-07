import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema } from 'mongoose';
import { ApplicantStatus } from 'src/common/enums/applicant.enum';
@Schema({ _id: false })
export class Professions {
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Professions' })
  id: MongooseSchema.Types.ObjectId;

  @Prop({ enum: [-1, 1, 2, 3, 4], required: true })
  experienceLevel: number;
}

@Schema({ _id: false })
export class LanguageRequirement {
  @Prop({ required: true })
  language: string;

  @Prop({
    enum: ['A1', 'A2', 'B1', 'B2', 'C1', 'C2', 'Ana dil'],
    required: true,
  })
  level: string;

  @Prop({ default: false })
  required: boolean;
}

@Schema({ _id: false })
class JobApplicant {
  @Prop({ required: true })
  userId: MongooseSchema.Types.ObjectId;

  @Prop({ required: true })
  appliedAt: Date;

  @Prop({
    enum: Object.values(ApplicantStatus),
    default: ApplicantStatus.APPLIED,
  })
  status: ApplicantStatus;
}

@Schema({ timestamps: true })
export class Jobs extends Document {
  @Prop({ required: true })
  title: string;

  @Prop({
    required: true,
    type: [String],
    enum: ['seasonal', 'permanent', 'part-time', 'internship', 'contract'],
  })
  workType: string[];

  @Prop({ type: [Professions], default: [] })
  professions: Professions[];

  @Prop({
    enum: ['low', 'medium', 'high'],
    default: 'low',
  })
  urgency: string;

  @Prop({ required: true })
  city: string[];

  @Prop({ required: true })
  district: string[];

  @Prop({ required: true })
  description: string;

  @Prop({ type: [String], default: [] })
  requirements: string[];

  @Prop()
  languages: LanguageRequirement[];

  @Prop({
    enum: ['0-1', '1-3', '3-5', '5-10', '10+'],
    default: '0-1',
  })
  experience: string;

  @Prop({ required: true })
  startDate: Date;

  @Prop({ default: null })
  endDate: Date;

  @Prop({ default: false })
  requiresWorkPermit: boolean;

  @Prop({ default: true })
  acceptsNonTurkish: boolean;

  @Prop({ default: true })
  isActive: boolean;

  @Prop({
    type: [JobApplicant],
    default: [],
  })
  applicants: JobApplicant[];

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User', required: true })
  userId: MongooseSchema.Types.ObjectId;
}

export const JobsSchema = SchemaFactory.createForClass(Jobs);
