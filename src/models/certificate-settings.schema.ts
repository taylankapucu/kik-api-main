import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ timestamps: true })
export class CertificateSettings extends Document {
  @Prop({ required: true })
  trainingPdfUrls: { url: string; name: string; uploadedAt: Date }[];

  @Prop({ required: true, min: 0 })
  shippingPrice: number;

  @Prop({ type: [String], required: true })
  exampleCertificateImages: string[];
}

export const CertificateSettingsSchema =
  SchemaFactory.createForClass(CertificateSettings);
