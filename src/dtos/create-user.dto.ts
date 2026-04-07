import { ApiProperty } from '@nestjs/swagger';
import {
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
} from 'class-validator';
import { Role } from 'src/common/enums/role.enum';

export class CreateUserDto {
  @ApiProperty({
    description: 'Kullanıcının adı',
    example: 'Ahmet',
    required: true,
  })
  @IsString({ message: 'Ad alanı bir metin olmalıdır.' })
  firstName: string;

  @ApiProperty({
    description: 'Kullanıcının soyadı',
    example: 'Yılmaz',
    required: true,
  })
  @IsString({ message: 'Soyad alanı bir metin olmalıdır.' })
  lastName: string;

  @ApiProperty({
    description: 'Kullanıcının e-posta adresi',
    example: 'ahmet.yilmaz@example.com',
    format: 'email',
    required: true,
  })
  @IsEmail({}, { message: 'Geçerli bir e-posta adresi giriniz.' })
  email: string;

  @ApiProperty({
    description: 'Kullanıcının telefon numarası',
    example: '+905551234567',
    required: true,
  })
  @IsString({ message: 'Telefon numarası alanı bir metin olmalıdır.' })
  phone: string;

  @ApiProperty({
    description: 'Kullanıcının sistem rolü',
    enum: Role,
    example: Role.SuperAdmin,
    required: true,
  })
  @IsEnum(Role, {
    message: 'Rol, yalnızca Role.SuperAdmin veya Role.Admin olmalıdır.',
  })
  role: Role;

  @ApiProperty({
    description: 'Kullanıcının giriş şifresi',
    example: 'güvenliŞifre123',
    minLength: 1,
    required: true,
  })
  @IsNotEmpty({ message: 'Şifre alanı boş bırakılamaz.' })
  password: string;

  @IsOptional()
  address?: string;

  @IsOptional()
  identityNumber?: string;

  @IsOptional()
  postalCode?: string;

  @IsOptional()
  englishLevel?: string;

  @IsOptional()
  @IsString({ message: 'Rating alanı bir metin olmalıdır.' })
  rating?: string;

  @IsOptional()
  availabilityStatus?: string;

  @IsOptional()
  lastControlDate?: Date;

  @IsOptional()
  lastReminderSent?: Date;

  @IsOptional()
  deactivatedAt?: Date;
}
