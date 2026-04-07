import { Body, Controller, Post, Req } from '@nestjs/common';
import { AuthService } from './auth.service';
import {
  ChangePasswordDto,
  LoginDto,
  LoginResponseDto,
  RegisterDto,
  ResetPasswordDto,
} from 'src/dtos';
import { Public } from 'src/common/decorators/public.decorator';

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Public()
  @Post('register/job-seeker')
  async register(@Body() registerDto: RegisterDto): Promise<LoginResponseDto> {
    return await this.authService.registerJobSeeker(registerDto);
  }

  @Public()
  @Post('register/employer')
  async registerEmployer(
    @Body() registerDto: RegisterDto,
  ): Promise<LoginResponseDto> {
    return await this.authService.registerEmployer(registerDto);
  }

  @Public()
  @Post('login')
  async login(@Body() loginDto: LoginDto): Promise<LoginResponseDto> {
    return await this.authService.login(loginDto);
  }

  @Public()
  @Post('forgot-password')
  forgotPassword(
    @Body() data: { email: string; type: 'jobseeker' | 'employer' },
  ) {
    return this.authService.forgotPassword(data);
  }

  @Public()
  @Post('reset-password')
  resetPassword(@Body() resetPasswordDto: ResetPasswordDto) {
    return this.authService.resetPassword(resetPasswordDto);
  }

  @Post('change-password')
  async changePassword(
    @Body() changePasswordDto: ChangePasswordDto,
    @Req() req: any,
  ) {
    const userId = req.user.userId;
    return this.authService.changePassword(userId, changePasswordDto);
  }
}
