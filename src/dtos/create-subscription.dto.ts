import { IsString, IsEmail, IsOptional, IsEnum } from 'class-validator';
import { SubscriptionPlan } from 'src/common/enums/subscription.enum';

export class CreateSubscriptionDto {
  @IsString()
  firstName: string;

  @IsString()
  lastName: string;

  @IsEmail()
  email: string;

  @IsString()
  phone: string;

  @IsString()
  identityNumber: string;

  @IsString()
  streetAddress: string;

  @IsString()
  district: string;

  @IsString()
  city: string;

  @IsString()
  country: string;

  @IsOptional()
  @IsString()
  postalCode?: string;

  @IsEnum(SubscriptionPlan)
  subscriptionPlan: SubscriptionPlan;

  @IsOptional()
  @IsString()
  subscriptionInitialStatus?: 'PENDING' | 'ACTIVE';
}
