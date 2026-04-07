import {
  IsEnum,
  IsMongoId,
  IsNotEmpty,
  IsOptional,
  IsDateString,
} from 'class-validator';
import { SubscriptionPlan } from 'src/common/enums/subscription.enum';

export class AssignSubscriptionDto {
  @IsNotEmpty()
  @IsMongoId()
  userId: string;

  @IsNotEmpty()
  @IsEnum(SubscriptionPlan)
  plan: SubscriptionPlan;

  @IsNotEmpty()
  @IsDateString()
  endDate: string;

  @IsOptional()
  metadata?: any;
}
