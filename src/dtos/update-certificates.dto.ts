import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNumber, IsOptional, Min } from 'class-validator';

export class UpdateCertificateDto {
  @ApiProperty({
    description: 'Sertifika adı',
    example: 'JavaScript Geliştiricisi Sertifikası',
    required: false,
  })
  @IsOptional()
  @IsString({ message: 'Sertifika adı alanı bir metin olmalıdır.' })
  name?: string;

  @ApiProperty({
    description: 'Sertifika ücreti (TL)',
    example: 299.99,
    required: false,
    minimum: 0,
  })
  @IsOptional()
  @IsNumber({}, { message: 'Ücret bir sayı olmalıdır.' })
  @Min(0, { message: 'Ücret 0 veya pozitif bir değer olmalıdır.' })
  price?: number;

  @ApiProperty({
    description: 'Sertifika süresi (dakika)',
    example: 180,
    required: false,
    minimum: 1,
  })
  @IsOptional()
  @IsNumber({}, { message: 'Süre bir sayı olmalıdır.' })
  @Min(1, { message: 'Süre minimum 1 dakika olmalıdır.' })
  duration?: number;

  @IsOptional()
  @IsString({ message: 'Açıklama alanı bir metin olmalıdır.' })
  description?: string;
}
