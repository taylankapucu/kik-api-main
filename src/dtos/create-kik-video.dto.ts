import { IsString, IsNotEmpty, IsNumber, IsOptional } from 'class-validator';

export class CreateKikVideoDto {
  @IsString()
  @IsNotEmpty()
  title: string;

  @IsString()
  @IsNotEmpty()
  videoUrl: string;

  @IsString()
  @IsNotEmpty()
  description: string;

  @IsString()
  @IsNotEmpty()
  category: string;

  @IsNumber()
  @IsNotEmpty()
  order: number;

  @IsOptional()
  isActive?: boolean;
}
