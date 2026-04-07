import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  IsOptional,
  IsNumber,
  IsBoolean,
  Min,
  Max,
} from 'class-validator';

export class CreateCompanyReviewDto {
  @ApiProperty({
    description: "Yorum yapan kullanıcının ID'si",
    example: '507f1f77bcf86cd799439011',
    required: true,
  })
  @IsString({ message: 'Tam ad alanı bir metin olmalıdır.' })
  fullName: string;

  @ApiProperty({
    description: 'Şirket hakkında yorum',
    example: 'Çok iyi bir çalışma ortamı, maaşlar uygun',
    required: true,
  })
  @IsString({ message: 'Yorum alanı bir metin olmalıdır.' })
  comment: string;

  @ApiProperty({
    description: 'Yan haklar puanı (1-5)',
    example: 4.0,
    minimum: 1,
    maximum: 5,
    required: true,
  })
  @IsNumber({}, { message: 'Puan bir sayı olmalıdır.' })
  @Min(0, { message: 'Yan haklar puanı en az 1 olmalıdır.' })
  @Max(5, { message: 'Yan haklar puanı en fazla 5 olmalıdır.' })
  benefits: number;

  @ApiProperty({
    description: 'Yönetim puanı (1-5)',
    example: 4.5,
    minimum: 1,
    maximum: 5,
    required: true,
  })
  @IsNumber({}, { message: 'Puan bir sayı olmalıdır.' })
  @Min(0, { message: 'Yönetim puanı en az 1 olmalıdır.' })
  @Max(5, { message: 'Yönetim puanı en fazla 5 olmalıdır.' })
  management: number;

  @ApiProperty({
    description: 'Genel değerlendirme puanı (1-5)',
    example: 4.5,
    minimum: 1,
    maximum: 5,
    required: true,
  })
  @IsNumber({}, { message: 'Puan bir sayı olmalıdır.' })
  @Min(0, { message: 'Genel değerlendirme puanı en az 1 olmalıdır.' })
  @Max(5, { message: 'Genel değerlendirme puanı en fazla 5 olmalıdır.' })
  overall: number;

  @ApiProperty({
    description: 'Genel puan (1-5)',
    example: 4.5,
    minimum: 1,
    maximum: 5,
    required: true,
  })
  @IsNumber({}, { message: 'Puan bir sayı olmalıdır.' })
  @Min(0, { message: 'Genel puan en az 1 olmalıdır.' })
  @Max(5, { message: 'Genel puan en fazla 5 olmalıdır.' })
  rating: number;

  @ApiProperty({
    description: 'Maaş puanı (1-5)',
    example: 4.0,
    minimum: 1,
    maximum: 5,
    required: true,
  })
  @IsNumber({}, { message: 'Puan bir sayı olmalıdır.' })
  @Min(0, { message: 'Maaş puanı en az 1 olmalıdır.' })
  @Max(5, { message: 'Maaş puanı en fazla 5 olmalıdır.' })
  salary: number;

  @ApiProperty({
    description: 'Çalışma ortamı puanı (1-5)',
    example: 3.5,
    minimum: 1,
    maximum: 5,
    required: true,
  })
  @IsNumber({}, { message: 'Puan bir sayı olmalıdır.' })
  @Min(0, { message: 'Çalışma ortamı puanı en az 1 olmalıdır.' })
  @Max(5, { message: 'Çalışma ortamı puanı en fazla 5 olmalıdır.' })
  workEnvironment: number;

  @ApiProperty({
    description: 'İş-yaşam dengesi puanı (1-5)',
    example: 4.5,
    minimum: 1,
    maximum: 5,
    required: true,
  })
  @IsNumber({}, { message: 'Puan bir sayı olmalıdır.' })
  @Min(0, { message: 'İş-yaşam dengesi puanı en az 1 olmalıdır.' })
  @Max(5, { message: 'İş-yaşam dengesi puanı en fazla 5 olmalıdır.' })
  workLifeBalance: number;

  @ApiProperty({
    description: "Değerlendirilen şirketin ID'si",
    example: '507f1f77bcf86cd799439012',
    required: true,
  })
  @IsString()
  @IsOptional()
  companyId?: string;

  @ApiProperty({
    description: 'Yorumun onaylanıp onaylanmadığı',
    example: true,
    required: false,
    default: true,
  })
  @IsOptional()
  @IsBoolean({ message: 'Onay durumu boolean olmalıdır.' })
  isApproved?: boolean;
}

export class CreateCompanyDto {
  @ApiProperty({
    description: 'Şirket adı',
    example: 'Acme Corporation',
    required: true,
  })
  @IsString({ message: 'Şirket adı bir metin olmalıdır.' })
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
    description: "Şirket logosu URL'si",
    example: 'https://example.com/logo.png',
    required: false,
  })
  @IsOptional()
  @IsString({ message: "Logo URL'si bir metin olmalıdır." })
  logo?: string;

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

export class UpdateCompanyDto {
  @ApiProperty({
    description: 'Şirket adı',
    example: 'Acme Corporation',
    required: false,
  })
  @IsOptional()
  @IsString({ message: 'Şirket adı bir metin olmalıdır.' })
  name?: string;

  @ApiProperty({
    description: 'Şirket açıklaması',
    example: 'Teknoloji alanında öncü bir şirket',
    required: false,
  })
  @IsOptional()
  @IsString({ message: 'Açıklama alanı bir metin olmalıdır.' })
  description?: string;

  @ApiProperty({
    description: "Şirket logosu URL'si",
    example: 'https://example.com/logo.png',
    required: false,
  })
  @IsOptional()
  @IsString({ message: "Logo URL'si bir metin olmalıdır." })
  logo?: string;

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

export class UpdateCompanyReviewDto {
  @ApiProperty({
    description: 'Şirket hakkında yorum',
    example: 'Çok iyi bir çalışma ortamı, maaşlar uygun',
    required: false,
  })
  @IsOptional()
  @IsString({ message: 'Yorum alanı bir metin olmalıdır.' })
  comment?: string;

  @ApiProperty({
    description: 'Genel değerlendirme puanı (1-5)',
    example: 4.5,
    minimum: 1,
    maximum: 5,
    required: false,
  })
  @IsOptional()
  @IsNumber({}, { message: 'Puan bir sayı olmalıdır.' })
  @Min(1, { message: 'Puan en az 1 olmalıdır.' })
  @Max(5, { message: 'Puan en fazla 5 olmalıdır.' })
  rating?: number;

  @ApiProperty({
    description: 'Yorumun onaylanıp onaylanmadığı',
    example: true,
    required: false,
  })
  @IsOptional()
  @IsBoolean({ message: 'Onay durumu boolean olmalıdır.' })
  isApproved?: boolean;
}
