import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, MinLength } from 'class-validator';

export class ResetPasswordDto {
  @ApiProperty({
    description: "Şifre sıfırlama token'ı",
    example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
    required: true,
  })
  @IsNotEmpty({ message: 'Token zorunludur.' })
  token: string;

  @ApiProperty({
    description: 'Kullanıcının yeni şifresi',
    example: 'yeniGüvenliŞifre123',
    minLength: 6,
    required: true,
  })
  @IsNotEmpty({ message: 'Şifre zorunludur.' })
  @MinLength(6, { message: 'Şifre en az 6 karakter olmalıdır.' })
  newPassword: string;
}
