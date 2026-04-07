import {
  IsString,
  IsEnum,
  IsOptional,
  IsArray,
  IsDateString,
  IsBoolean,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

export class ProfessionDto {
  @ApiProperty({
    description: 'Meslek ID',
    example: '68921fc8d4025ac365238360',
    required: true,
  })
  @IsString({ message: 'Meslek ID alanı bir metin olmalıdır.' })
  id: string;

  @ApiProperty({ description: 'Deneyim seviyesi', example: 1, required: true })
  @IsOptional()
  experienceLevel?: number;
}

export class LanguageRequirementDto {
  @ApiProperty({
    description: 'Dil adı',
    example: 'İngilizce',
    required: true,
  })
  @IsString({ message: 'Dil adı alanı bir metin olmalıdır.' })
  language: string;

  @ApiProperty({
    description: 'Dil seviyesi',
    example: 'B2',
    enum: ['A1', 'A2', 'B1', 'B2', 'C1', 'C2', 'Ana dil'],
    required: true,
  })
  @IsEnum(['A1', 'A2', 'B1', 'B2', 'C1', 'C2', 'Ana dil'], {
    message: 'Dil seviyesi geçerli bir değer olmalıdır.',
  })
  level: string;

  @ApiProperty({
    description: 'Dil zorunlu mu?',
    example: false,
    required: true,
  })
  @IsBoolean({ message: 'Zorunluluk alanı boolean olmalıdır.' })
  required: boolean;
}

export class CreateJobDto {
  @ApiProperty({
    description: 'İş ilanının başlığı',
    example: 'Yazılım Mühendisi',
    required: true,
  })
  @IsString({ message: 'Başlık alanı bir metin olmalıdır.' })
  title: string;

  @ApiProperty({
    description: 'Çalışma türü',
    example: ['permanent'],
    enum: ['seasonal', 'permanent', 'part-time', 'internship', 'contract'],
    required: true,
    type: [String],
  })
  @IsArray({ message: 'Çalışma türü bir dizi olmalıdır.' })
  @IsEnum(['seasonal', 'permanent', 'part-time', 'internship', 'contract'], {
    each: true,
    message: 'Her çalışma türü geçerli bir değer olmalıdır.',
  })
  workType: string[];

  @ApiProperty({
    description: 'İlanın aciliyet durumu',
    example: 'low',
    enum: ['low', 'medium', 'high'],
    required: false,
    default: 'low',
  })
  @IsOptional()
  @IsEnum(['low', 'medium', 'high'], {
    message: 'Aciliyet durumu geçerli bir değer olmalıdır.',
  })
  urgency?: string;

  @ApiProperty({
    description: 'Şehirler',
    example: ['İstanbul', 'Ankara'],
    required: true,
    type: [String],
  })
  @IsArray({ message: 'Şehirler bir dizi olmalıdır.' })
  @IsString({ each: true, message: 'Her şehir bir metin olmalıdır.' })
  city: string[];

  @ApiProperty({
    description: 'İlçeler',
    example: ['Kadıköy', 'Çankaya'],
    required: true,
    type: [String],
  })
  @IsArray({ message: 'İlçeler bir dizi olmalıdır.' })
  @IsString({ each: true, message: 'Her ilçe bir metin olmalıdır.' })
  district: string[];

  @ApiProperty({
    description: 'İş açıklaması',
    example: 'Deneyimli yazılım mühendisi aranmaktadır...',
    required: true,
  })
  @IsString({ message: 'Açıklama alanı bir metin olmalıdır.' })
  description: string;

  @ApiProperty({
    description: 'İş gereksinimleri',
    example: ['React.js bilgisi', 'Takım çalışmasına yatkınlık'],
    required: false,
    type: [String],
  })
  @IsOptional()
  @IsArray({ message: 'Gereksinimler bir dizi olmalıdır.' })
  @IsString({ each: true, message: 'Her gereksinim bir metin olmalıdır.' })
  requirements?: string[];

  @ApiProperty({
    description: 'Dil gereksinimleri',
    required: false,
    type: [LanguageRequirementDto],
  })
  @IsOptional()
  @IsArray({ message: 'Diller bir dizi olmalıdır.' })
  @ValidateNested({ each: true })
  @Type(() => LanguageRequirementDto)
  languages?: LanguageRequirementDto[];

  @ApiProperty({
    description: 'Deneyim seviyesi',
    example: '1-3',
    enum: ['0-1', '1-3', '3-5', '5-10', '10+'],
    required: false,
    default: '0-1',
  })
  @IsOptional()
  @IsEnum(['0-1', '1-3', '3-5', '5-10', '10+'], {
    message: 'Deneyim seviyesi geçerli bir değer olmalıdır.',
  })
  experience?: string;

  @ApiProperty({
    description: 'İşe başlama tarihi',
    example: '2024-01-15',
    required: true,
  })
  @IsDateString(
    {},
    { message: 'Başlama tarihi geçerli bir tarih formatında olmalıdır.' },
  )
  startDate: string;

  @ApiProperty({
    description: 'İş bitiş tarihi (mevsimlik işler için)',
    example: '2024-06-15',
    required: false,
  })
  @IsOptional()
  endDate?: string;

  @ApiProperty({
    description: 'Çalışma izni gerekli mi?',
    example: false,
    required: false,
    default: false,
  })
  @IsOptional()
  @IsBoolean({ message: 'Çalışma izni alanı boolean olmalıdır.' })
  requiresWorkPermit?: boolean;

  @ApiProperty({
    description: 'Türk olmayan adayları kabul ediyor mu?',
    example: true,
    required: false,
    default: true,
  })
  @IsOptional()
  @IsBoolean({ message: 'Türk olmayan kabul alanı boolean olmalıdır.' })
  acceptsNonTurkish?: boolean;

  @ApiProperty({
    description: 'İş ilanı aktif mi?',
    example: true,
    required: false,
    default: true,
  })
  @IsOptional()
  @IsBoolean({ message: 'Aktiflik durumu alanı boolean olmalıdır.' })
  isActive?: boolean;

  @IsString()
  @IsOptional()
  userId?: string;

  @ApiProperty({
    description: 'Meslekler',
    required: false,
    type: [ProfessionDto],
    example: [
      {
        id: '68921fc8d4025ac365238360',
        experienceLevel: 1,
      },
    ],
  })
  @IsOptional()
  @IsArray({ message: 'Meslekler bir dizi olmalıdır.' })
  @ValidateNested({ each: true })
  @Type(() => ProfessionDto)
  professions?: ProfessionDto[];
}
