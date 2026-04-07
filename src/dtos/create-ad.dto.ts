import { IsString, IsOptional, IsBoolean, IsUrl } from 'class-validator';

export class CreateAdDto {
  @IsString()
  title: string;

  @IsString()
  description: string;

  @IsString()
  companyName: string;

  @IsOptional()
  @IsString()
  imageUrl?: string;

  @IsOptional()
  @IsUrl()
  link?: string;

  @IsString()
  cta: string;

  @IsString()
  type: 'job' | 'course' | 'service' | 'product';

  @IsString()
  category: 'sponsor' | 'other';

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
