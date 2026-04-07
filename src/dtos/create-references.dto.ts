import { IsString, IsOptional, IsBoolean, IsUrl } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateReferencesDto {
  @ApiProperty({
    description: 'Image URL for the reference',
    example: 'https://example.com/image.jpg',
    required: false,
  })
  @IsOptional()
  @IsString()
  imageUrl?: string;

  @ApiProperty({
    description: 'Link URL for the reference',
    example: 'https://example.com',
    required: false,
  })
  @IsOptional()
  @IsString()
  @IsUrl()
  link?: string;

  @ApiProperty({
    description: 'Title of the reference',
    example: 'Our Amazing Project',
    required: false,
  })
  @IsOptional()
  @IsString()
  title?: string;

  @ApiProperty({
    description: 'Whether the reference is active',
    example: true,
    default: true,
    required: false,
  })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
