import { ApiProperty } from '@nestjs/swagger';
import { IsString } from 'class-validator';

export class CreateProfessionDto {
  @ApiProperty({
    description: 'Mesleğin adı',
    example: 'Yazılım Mühendisi',
    required: true,
  })
  @IsString({ message: 'Meslek adı alanı bir metin olmalıdır.' })
  name: string;

  @ApiProperty({
    description: 'Mesleğin kategorisi',
    example: 'Yazılım',
    required: true,
  })
  @IsString({ message: 'Kategori alanı bir metin olmalıdır.' })
  category: string;
}
