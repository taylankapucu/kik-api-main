import { ApiProperty } from '@nestjs/swagger';
import { IsArray, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateNotificationDto {
  @ApiProperty({
    description: 'Hatırlatıcı ayarının adı',
    example: 'İstanbul İş Arayanları',
  })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiProperty({
    description: 'Hedeflenen kullanıcı rolü',
    example: 'job-seeker',
  })
  @IsString()
  @IsNotEmpty()
  role: string;

  @ApiProperty({
    description: 'Hatırlatma periyodu (gün cinsinden)',
  })
  @IsString()
  description: string;

  @ApiProperty({
    description: 'Meslekler listesi',
    example: ['yazilim-gelistirici', 'veri-analisti'],
    required: false,
    type: [String],
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  imgUrls?: string[];
}
