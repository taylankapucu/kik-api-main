import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  IsEmail,
  IsNotEmpty,
  MinLength,
  IsOptional,
} from 'class-validator';

export class CreatePaymentDto {
  @ApiProperty({
    description: 'Sertifika ID',
    example: '687e1ab2e5a7b50b30d0ed41',
    required: true,
  })
  @IsString({ message: 'Sertifika ID alanı bir metin olmalıdır.' })
  @IsNotEmpty({ message: 'Sertifika ID alanı boş olamaz.' })
  certificateId: string;

  @ApiProperty({
    description: 'Ad',
    example: 'Yiğit',
    required: true,
  })
  @IsString({ message: 'Ad alanı bir metin olmalıdır.' })
  @IsNotEmpty({ message: 'Ad alanı boş olamaz.' })
  @MinLength(2, { message: 'Ad en az 2 karakter olmalıdır.' })
  firstName: string;

  @ApiProperty({
    description: 'Soyad',
    example: 'Koltuk',
    required: true,
  })
  @IsString({ message: 'Soyad alanı bir metin olmalıdır.' })
  @IsNotEmpty({ message: 'Soyad alanı boş olamaz.' })
  @MinLength(2, { message: 'Soyad en az 2 karakter olmalıdır.' })
  lastName: string;

  @ApiProperty({
    description: 'E-posta adresi',
    example: 'yigit@example.com',
    required: true,
  })
  @IsEmail({}, { message: 'Geçerli bir e-posta adresi giriniz.' })
  @IsNotEmpty({ message: 'E-posta alanı boş olamaz.' })
  email: string;

  @ApiProperty({
    description: 'Telefon numarası',
    example: '+90 555 123 45 67',
    required: true,
  })
  @IsString({ message: 'Telefon numarası alanı bir metin olmalıdır.' })
  @IsNotEmpty({ message: 'Telefon numarası alanı boş olamaz.' })
  phone: string;

  @ApiProperty({
    description: 'Sokak adresi',
    example: 'Atatürk Caddesi No: 123',
    required: true,
  })
  @IsString({ message: 'Sokak adresi alanı bir metin olmalıdır.' })
  @IsOptional()
  streetAddress: string;

  @ApiProperty({
    description: 'İlçe',
    example: 'Şişli',
    required: true,
  })
  @IsString({ message: 'İlçe alanı bir metin olmalıdır.' })
  @IsOptional()
  district: string;

  @ApiProperty({
    description: 'Posta kodu',
    example: '34394',
    required: true,
  })
  @IsString({ message: 'Posta kodu alanı bir metin olmalıdır.' })
  @IsOptional()
  postalCode: string;

  @ApiProperty({
    description: 'Şehir',
    example: 'İstanbul',
    required: true,
  })
  @IsString({ message: 'Şehir alanı bir metin olmalıdır.' })
  @IsOptional()
  city: string;

  @ApiProperty({
    description: 'Ülke',
    example: 'Türkiye',
    required: true,
  })
  @IsString({ message: 'Ülke alanı bir metin olmalıdır.' })
  @IsNotEmpty({ message: 'Ülke alanı boş olamaz.' })
  country: string;

  @IsOptional()
  identityNumber?: string;

  @IsOptional()
  includeShipping?: boolean;
}
