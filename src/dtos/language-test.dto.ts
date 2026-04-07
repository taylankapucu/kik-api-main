import {
  IsString,
  IsOptional,
  IsEnum,
  IsNumber,
  Min,
  Max,
} from 'class-validator';

export class StartLanguageTestDto {
  @IsString()
  userId: string;
}

export class CompleteLanguageTestDto {
  @IsString()
  userId: string;

  @IsString()
  sessionId: string;
}

export class TestResponseDto {
  @IsString()
  activityType: string;

  @IsString()
  userResponse: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(100)
  score?: number;
}

export class CreateLanguageTestDto {
  @IsString()
  userId: string;

  @IsOptional()
  @IsEnum(['english', 'german', 'french', 'spanish', 'italian'])
  language?: string;
}
