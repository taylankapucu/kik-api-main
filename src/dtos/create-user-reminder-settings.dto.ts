import { ApiProperty } from '@nestjs/swagger';
import {
  IsArray,
  IsBoolean,
  IsDateString,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';

export class CreateUserReminderSettingsDto {
  @ApiProperty({
    description: 'Hatırlatıcı ayarının adı',
    example: 'İstanbul İş Arayanları',
  })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({
    description: 'Hatırlatma periyodu (gün cinsinden)',
    example: 7,
    minimum: 1,
  })
  @IsNumber()
  @Min(1)
  period: number;

  @ApiProperty({
    description: 'Hatırlatıcı aktif mi?',
    example: true,
    default: true,
  })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @ApiProperty({
    description: 'Türk vatandaşı mı?',
    example: 'yes',
    required: false,
    enum: ['yes', 'no', null],
  })
  @IsOptional()
  @IsEnum(['yes', 'no', null])
  isTurkishCitizen?: 'yes' | 'no' | null;

  @ApiProperty({
    description: 'İkamet izni var mı?',
    example: 'yes',
    required: false,
    enum: ['yes', 'no', null],
  })
  @IsOptional()
  @IsEnum(['yes', 'no', null])
  hasResidencePermit?: 'yes' | 'no' | null;

  @ApiProperty({
    description: 'Çalışma izni var mı?',
    example: 'yes',
    required: false,
    enum: ['yes', 'no', null],
  })
  @IsOptional()
  @IsEnum(['yes', 'no', null])
  hasWorkPermit?: 'yes' | 'no' | null;

  @ApiProperty({
    description: 'Meslekler listesi',
    example: ['yazilim-gelistirici', 'veri-analisti'],
    required: false,
    type: [String],
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  professions?: string[];

  @ApiProperty({
    description: 'Şehirler listesi',
    example: ['İstanbul', 'Ankara'],
    required: false,
    type: [String],
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  cities?: string[];

  @ApiProperty({
    description: 'İlçeler listesi',
    example: ['Kadıköy', 'Beşiktaş'],
    required: false,
    type: [String],
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  districts?: string[];

  @ApiProperty({
    description: 'İngilizce seviyesi',
    example: 'C1',
    required: false,
  })
  @IsOptional()
  @IsString()
  englishLevel?: string;

  @ApiProperty({
    description: 'Tercih edilen sektörler',
    example: ['turizm', 'teknoloji'],
    required: false,
    type: [String],
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  preferredSectors?: string[];

  @ApiProperty({
    description: 'Çalışma zamanı tercihleri',
    example: ['long_term', 'part_time'],
    required: false,
    type: [String],
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  workingTimePreferences?: string[];

  @ApiProperty({
    description: 'Vardiya tercihleri',
    example: ['night_shift', 'day_shift'],
    required: false,
    type: [String],
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  shiftPreferences?: string[];

  @ApiProperty({
    description: 'Kayıt tarih aralığı',
    example: ['2025-10-10T21:00:00.000Z', '2025-10-11T21:00:00.000Z'],
    required: false,
    type: [String],
  })
  @IsOptional()
  @IsArray()
  @IsDateString({}, { each: true })
  registrationDateRange?: Date[];
}
