import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNumber, Min, IsOptional } from 'class-validator';

export class CreateCertificateDto {
  @ApiProperty({
    description: 'Sertifika adı',
    example: 'JavaScript Geliştiricisi Sertifikası',
    required: true,
  })
  @IsString({ message: 'Sertifika adı alanı bir metin olmalıdır.' })
  name: string;

  @ApiProperty({
    description: 'Sertifika ücreti (TL)',
    example: 299.99,
    required: true,
    minimum: 0,
  })
  @IsNumber({}, { message: 'Ücret bir sayı olmalıdır.' })
  @Min(0, { message: 'Ücret 0 veya pozitif bir değer olmalıdır.' })
  price: number;

  @ApiProperty({
    description: 'Sertifika süresi (dakika)',
    example: 180,
    required: true,
    minimum: 1,
  })
  @IsNumber({}, { message: 'Süre bir sayı olmalıdır.' })
  @Min(1, { message: 'Süre minimum 1 dakika olmalıdır.' })
  duration: number;

  @IsOptional()
  description?: string;
}
