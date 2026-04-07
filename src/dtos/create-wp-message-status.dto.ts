import { IsString, IsOptional, IsObject } from 'class-validator';

export class CreateWpMessageStatusDto {
  @IsString()
  messageId: string;

  @IsString()
  status: string;

  @IsString()
  recipientId: string;

  @IsString()
  timestamp: string;

  @IsOptional()
  @IsObject()
  conversation?: {
    id: string;
    origin: {
      type: string;
    };
  };

  @IsOptional()
  @IsObject()
  pricing?: {
    billable: boolean;
    pricing_model: string;
    category: string;
    type: string;
  };

  @IsOptional()
  @IsString()
  displayPhoneNumber?: string;

  @IsOptional()
  @IsString()
  phoneNumberId?: string;

  @IsOptional()
  @IsString()
  businessAccountId?: string;

  @IsOptional()
  @IsObject()
  rawData?: any;
}
