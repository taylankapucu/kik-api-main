import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ timestamps: true })
export class UserReminderSettings extends Document {
  @Prop({ required: true })
  name: string;

  @Prop({ required: true })
  period: number;

  @Prop({ default: true })
  isActive: boolean;

  @Prop({ type: String, enum: ['yes', 'no', null], default: null })
  isTurkishCitizen?: 'yes' | 'no' | null;

  @Prop({ type: String, enum: ['yes', 'no', null], default: null })
  hasWorkPermit?: 'yes' | 'no' | null;

  @Prop({ type: String, enum: ['yes', 'no', null], default: null })
  hasResidencePermit?: 'yes' | 'no' | null;

  @Prop({ type: [String], default: undefined })
  professions?: string[];

  @Prop({ type: [String], default: undefined })
  cities?: string[];

  @Prop({ type: [String], default: undefined })
  districts?: string[];

  @Prop()
  englishLevel?: string;

  @Prop({ type: [String], default: undefined })
  preferredSectors?: string[];

  @Prop({ type: [String], default: undefined })
  workingTimePreferences?: string[];

  @Prop({ type: [String], default: undefined })
  shiftPreferences?: string[];

  @Prop({ type: [Date], default: undefined })
  registrationDateRange?: Date[];
}

export const UserReminderSettingsSchema =
  SchemaFactory.createForClass(UserReminderSettings);
