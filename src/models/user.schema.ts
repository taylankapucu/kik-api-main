import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema } from 'mongoose';
import { Role } from 'src/common/enums/role.enum';

@Schema({ _id: false })
export class WorkingExperience {
  @Prop({ required: true })
  companyName: string;

  @Prop({ required: true })
  position: string;

  @Prop({ required: true })
  startDate: Date;

  @Prop()
  endDate?: Date;

  @Prop()
  description?: string;
}

@Schema({ _id: false })
export class ProfessionExperience {
  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: 'Professions',
    required: true,
  })
  id: MongooseSchema.Types.ObjectId;

  @Prop({ enum: [1, 2, 3, 4], required: true })
  experienceLevel: number;
}

@Schema({
  timestamps: true,
  strict: true,
  minimize: true,
})
export class User extends Document {
  @Prop({ required: true })
  firstName: string;

  @Prop({ required: true })
  lastName: string;

  @Prop({ required: true, unique: true })
  email: string;

  @Prop()
  phone: string;

  @Prop({ required: true })
  password: string;

  @Prop({ required: true, enum: Role })
  role: Role;

  @Prop()
  profileUrl: string;

  @Prop()
  passwordResetToken: string;

  @Prop()
  tokenExpiresAt: Date;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Company' })
  companyId: MongooseSchema.Types.ObjectId;

  // admin tarafından belirtilir kullanıcı müsaitlik durumu değildir
  @Prop({ default: true })
  isActive: boolean;

  @Prop({
    type: {
      newApplications: { type: Boolean, default: true },
      marketingEmails: { type: Boolean, default: true },
    },
  })
  emailNotifications: {
    newApplications: boolean;
    marketingEmails: boolean;
  };

  @Prop()
  rating: number;

  @Prop()
  isTurkishCitizen: boolean;

  @Prop()
  hasWorkPermit: boolean;

  @Prop()
  hasResidencePermit: boolean;

  @Prop()
  city: string[];

  @Prop()
  district: string[];

  @Prop()
  cvFile: string;

  @Prop({ default: undefined })
  certificates?: string[];

  @Prop({ default: undefined })
  diplomas?: string[];

  @Prop()
  coverLetter: string;

  @Prop({ default: undefined })
  portfolio?: string[];

  @Prop()
  references: string;

  @Prop({ type: [ProfessionExperience], default: undefined })
  professions?: ProfessionExperience[];

  @Prop({ type: [WorkingExperience], default: undefined })
  workingExperiences: WorkingExperience[];

  @Prop({
    enum: ['partially_available', 'not_available', 'available'],
  })
  availabilityStatus: string;

  @Prop({ default: undefined })
  preferredSectors?: string[];

  @Prop({ default: undefined })
  workingTimePreferences?: string[];

  @Prop({ default: undefined })
  shiftPreferences?: string[];

  @Prop({ default: undefined })
  preferredLocations?: string[];

  @Prop()
  englishLevel: string;

  @Prop()
  address?: string;

  @Prop()
  identityNumber?: string;

  @Prop()
  postalCode?: string;

  @Prop()
  lastControlDate: Date;

  @Prop()
  deactivatedAt: Date;

  @Prop()
  lastReminderSent: Date;

  @Prop()
  reminderPeriodDays: number;

  // Günlük kullanım sayaçları
  @Prop({ default: 0 })
  monthlyJobSeekerViews: number;

  @Prop({ type: Date, default: Date.now })
  lastResetDate: Date;
}

export const UserSchema = SchemaFactory.createForClass(User);

UserSchema.index({ lastControlDate: 1, role: 1, isActive: 1 });
UserSchema.index({ phone: 1, role: 1, isActive: 1 });
