import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema } from 'mongoose';

@Schema({ _id: true })
export class TestAttempt {
  @Prop({ required: true, default: Date.now })
  startedAt: Date;

  @Prop()
  completedAt?: Date;

  @Prop({ required: true, min: 0 })
  duration: number;

  @Prop({ min: 0, max: 100 })
  totalScore?: number;

  @Prop({
    enum: ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'],
    required: true,
  })
  resultLevel: string;

  @Prop({
    enum: ['completed', 'in_progress', 'abandoned'],
    default: 'in_progress',
  })
  status: string;

  @Prop()
  aiEvaluation?: string;

  @Prop({ required: true, unique: true })
  sessionId: string;
}

@Schema({
  timestamps: true,
  strict: true,
  minimize: true,
})
export class LanguageTest extends Document {
  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: 'User',
    required: true,
  })
  userId: MongooseSchema.Types.ObjectId;

  @Prop({ type: [TestAttempt], default: [] })
  attempts: TestAttempt[];

  @Prop({ default: 0, max: 3 })
  totalAttempts: number;

  @Prop({
    enum: ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'],
  })
  currentLevel?: string;

  @Prop()
  lastTestDate?: Date;

  @Prop({
    enum: ['active', 'completed', 'blocked'],
    default: 'active',
  })
  status: string;
}

export const LanguageTestSchema = SchemaFactory.createForClass(LanguageTest);

LanguageTestSchema.index({ userId: 1, language: 1 }, { unique: true });
LanguageTestSchema.index({ lastTestDate: 1 });
LanguageTestSchema.index({ status: 1 });
LanguageTestSchema.index({ 'attempts.sessionId': 1 }, { unique: true });
