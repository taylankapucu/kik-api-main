import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  IsNumber,
  Min,
  IsArray,
  ValidateNested,
  IsDateString,
} from 'class-validator';
import { Type } from 'class-transformer';

class TrainingPdfDto {
  @ApiProperty({
    description: "PDF dosyasının URL'si",
    example: 'https://example.com/training.pdf',
    required: true,
  })
  @IsString({ message: "PDF URL'si bir metin olmalıdır." })
  url: string;

  @ApiProperty({
    description: 'PDF dosyasının adı',
    example: 'Eğitim Materyali 1',
    required: true,
  })
  @IsString({ message: 'PDF adı bir metin olmalıdır.' })
  name: string;

  @ApiProperty({
    description: 'PDF dosyasının yüklenme tarihi',
    example: '2023-12-01T10:00:00.000Z',
    required: true,
  })
  @IsDateString({}, { message: 'Geçerli bir tarih formatı giriniz.' })
  uploadedAt: Date;
}

export class CreateCertificateSettingsDto {
  @ApiProperty({
    description: 'Eğitim PDF dosyalarının listesi',
    type: [TrainingPdfDto],
    required: true,
  })
  @IsArray({ message: 'Eğitim PDF listesi bir dizi olmalıdır.' })
  @ValidateNested({ each: true })
  @Type(() => TrainingPdfDto)
  trainingPdfUrls: TrainingPdfDto[];

  @ApiProperty({
    description: 'Basım ve kargo ücreti (TL)',
    example: 25.5,
    required: true,
    minimum: 0,
  })
  @IsNumber({}, { message: 'Basım kargo ücreti bir sayı olmalıdır.' })
  @Min(0, { message: 'Basım kargo ücreti 0 veya pozitif bir değer olmalıdır.' })
  shippingPrice: number;

  @ApiProperty({
    description: 'Sertifika örnek görselleri',
    type: [String],
    required: true,
  })
  @IsArray({ message: 'Sertifika örnek görselleri bir dizi olmalıdır.' })
  exampleCertificateImages: string[];
}
