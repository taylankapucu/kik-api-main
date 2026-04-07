import { ApiProperty } from '@nestjs/swagger';
import {
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  MinLength,
  IsNumber,
  Min,
  Max,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { Role } from 'src/common/enums/role.enum';

export class CompanyInfoDto {
  @ApiProperty({
    description: 'Şirket adı',
    example: 'Acme Corporation',
    required: true,
  })
  @IsString({ message: 'Şirket adı bir metin olmalıdır.' })
  @IsNotEmpty({ message: 'Şirket adı boş bırakılamaz.' })
  name: string;

  @ApiProperty({
    description: 'Şirket açıklaması',
    example: 'Teknoloji alanında öncü bir şirket',
    required: false,
  })
  @IsOptional()
  @IsString({ message: 'Açıklama alanı bir metin olmalıdır.' })
  description?: string;

  @ApiProperty({
    description: 'Şirket web sitesi',
    example: 'https://www.acmecorp.com',
    required: false,
  })
  @IsOptional()
  @IsString({ message: 'Web sitesi alanı bir metin olmalıdır.' })
  website?: string;

  @ApiProperty({
    description: 'Şirketin faaliyet gösterdiği sektör',
    example: 'Teknoloji',
    required: false,
  })
  @IsOptional()
  @IsString({ message: 'Sektör alanı bir metin olmalıdır.' })
  sector?: string;

  @ApiProperty({
    description: 'Şirket büyüklüğü',
    example: '50-100 çalışan',
    enum: ['1-10', '11-50', '51-200', '201-500', '501-1000', '1000+'],
    required: false,
  })
  @IsOptional()
  @IsString({ message: 'Şirket büyüklüğü bir metin olmalıdır.' })
  size?: string;

  @ApiProperty({
    description: 'Şirketin kuruluş yılı',
    example: 2015,
    required: false,
  })
  @IsOptional()
  @IsNumber({}, { message: 'Kuruluş yılı bir sayı olmalıdır.' })
  @Min(1800, { message: "Kuruluş yılı 1800'den büyük olmalıdır." })
  @Max(new Date().getFullYear(), {
    message: 'Kuruluş yılı gelecek bir tarih olamaz.',
  })
  foundationYear?: number;

  @ApiProperty({
    description: 'Şirket vergi numarası',
    example: '1234567890',
    required: false,
  })
  @IsOptional()
  @IsString({ message: 'Vergi numarası bir metin olmalıdır.' })
  taxNumber?: string;

  @ApiProperty({
    description: 'Şirket adresi',
    example: 'İstanbul, Türkiye',
    required: false,
  })
  @IsOptional()
  @IsString({ message: 'Adres alanı bir metin olmalıdır.' })
  address?: string;
}

export class RegisterDto {
  @ApiProperty({
    description: 'Kullanıcının adı',
    example: 'Ahmet',
    required: true,
  })
  @IsString({ message: 'Ad alanı bir metin olmalıdır.' })
  @IsNotEmpty({ message: 'Ad alanı boş bırakılamaz.' })
  firstName: string;

  @ApiProperty({
    description: 'Kullanıcının soyadı',
    example: 'Yılmaz',
    required: true,
  })
  @IsString({ message: 'Soyad alanı bir metin olmalıdır.' })
  @IsNotEmpty({ message: 'Soyad alanı boş bırakılamaz.' })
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
    required: false,
  })
  @IsOptional()
  @IsString({ message: 'Telefon numarası alanı bir metin olmalıdır.' })
  phone?: string;

  @ApiProperty({
    description: 'Kullanıcının giriş şifresi',
    example: 'güvenliŞifre123',
    minLength: 6,
    required: true,
  })
  @IsNotEmpty({ message: 'Şifre alanı boş bırakılamaz.' })
  @MinLength(6, { message: 'Şifre en az 6 karakter olmalıdır.' })
  password: string;

  @ApiProperty({
    description: 'Kullanıcının sistem rolü',
    enum: [Role.JobSeeker, Role.Employer],
    example: Role.JobSeeker,
    required: false,
  })
  @IsOptional()
  @IsEnum([Role.JobSeeker, Role.Employer], {
    message:
      'Rol sadece iş arayan (job_seeker) veya işveren (employer) olabilir.',
  })
  role?: Role;

  @ApiProperty({
    description: 'Şirket bilgileri (Employer rolü için zorunlu)',
    type: CompanyInfoDto,
    required: false,
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => CompanyInfoDto)
  companyInfo?: CompanyInfoDto;
}
